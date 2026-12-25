// Serves the site and remembers which notes have been found.
//
// There is no login. The long random key in the link is what lets someone in:
//   https://.../HER_KEY/    her site and her almanac
//   https://.../TEST_KEY/   the same site with a separate almanac, for trying things out
// Any other address gets a plain 404, so the notes can't be found by guessing the site name.
import { DurableObject } from "cloudflare:workers";

// One small database per almanac. Each found note is its own row, so two devices
// saving at the same moment can't overwrite each other.
export class Almanac extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    ctx.storage.sql.exec("CREATE TABLE IF NOT EXISTS found (id INTEGER PRIMARY KEY, at TEXT DEFAULT CURRENT_TIMESTAMP)");
    ctx.storage.sql.exec("CREATE TABLE IF NOT EXISTS favs (id INTEGER PRIMARY KEY, at TEXT DEFAULT CURRENT_TIMESTAMP)");
  }
  list() {
    const ids = table => this.ctx.storage.sql.exec(`SELECT id FROM ${table} ORDER BY at, id`).toArray().map(r => r.id);
    return { found: ids("found"), favs: ids("favs") };
  }
  // favs maps a note number to true (hearted) or false (heart removed)
  add(found, favs) {
    for (const [id, on] of Object.entries(favs)) this.ctx.storage.sql.exec(on ? "INSERT OR IGNORE INTO favs (id) VALUES (?)" : "DELETE FROM favs WHERE id = ?", Number(id));
    for (const id of found) this.ctx.storage.sql.exec("INSERT OR IGNORE INTO found (id) VALUES (?)", id);
    return this.list();
  }
  clear() {
    this.ctx.storage.sql.exec("DELETE FROM found");
    this.ctx.storage.sql.exec("DELETE FROM favs");
    return this.list();
  }
}

// The page, the notes, and whatever is in the folders of public. Nothing else is handed out.
const SITE = /^(notes\.js|(scripts|styles|images|fonts)\/[\w/-]+\.(js|css|png|otf))?$/;

const HEADERS = {
  "referrer-policy": "no-referrer",       // never tell other sites the link
  "x-robots-tag": "noindex, nofollow",    // keep it out of search engines
  "cache-control": "no-cache",            // new notes show up right after a deploy
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const [, key, ...rest] = url.pathname.split("/");
    const file = rest.length ? rest.join("/") : undefined;
    const who = key && key === env.HER_KEY ? "her" : key && key === env.TEST_KEY ? "test" : null;
    if (!who) return new Response("Not found", { status: 404, headers: HEADERS });
    if (file === undefined) return Response.redirect(`${url.origin}/${key}/`, 302);

    if (file === "found") {
      const book = env.ALMANAC.get(env.ALMANAC.idFromName(who));
      const reply = async lists => Response.json({ who, ...await lists }, { headers: { ...HEADERS, "cache-control": "no-store" } });
      if (request.method === "GET") return reply(book.list());
      if (request.method === "POST") {
        const { found = [], favs = {} } = await request.json().catch(() => null) ?? { found: null };
        const id = n => Number.isInteger(n) && n > 0 && n < 100000;
        const ok = Array.isArray(found) && found.length <= 2000 && found.every(id)
          && favs && typeof favs === "object" && Object.keys(favs).length <= 2000 && Object.entries(favs).every(([k, v]) => id(Number(k)) && typeof v === "boolean");
        return ok ? reply(book.add(found, favs)) : new Response("Bad request", { status: 400, headers: HEADERS });
      }
      // Only the testing almanac can be emptied from the site.
      if (request.method === "DELETE" && who === "test") return reply(book.clear());
      return new Response("Not allowed", { status: 405, headers: HEADERS });
    }

    if (!SITE.test(file)) return new Response("Not found", { status: 404, headers: HEADERS });
    const page = await env.ASSETS.fetch(new Request(`${url.origin}/${file}`, { headers: request.headers }));
    const out = new Response(page.body, page);
    for (const [k, v] of Object.entries(HEADERS)) out.headers.set(k, v);
    if (file !== "") return out;
    // Chat apps need full addresses for the link preview. They hold the key, so they are filled in here and not in index.html.
    const full = { element: tag => { tag.setAttribute("content", new URL(tag.getAttribute("content"), url).href); } };
    return new HTMLRewriter().on('meta[property="og:url"], meta[property="og:image"]', full).transform(out);
  },
};
