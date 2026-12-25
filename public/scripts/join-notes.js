// Joins the two tables in notes.js: puts each note into the machine that lists its number.
// Returns the mistakes it found, in plain words. A row with a mistake is skipped, the rest works.

export function joinNotes(notes, machines) {
  const mistakes = [], byId = new Map(), home = new Map();
  let last = null;
  for (const row of notes) {
    const after = last == null ? "at the top of the list" : `right after note ${last}`;
    if (!Array.isArray(row)) { mistakes.push(`A note ${after} can't be read. A comma is probably missing at the end of a line there.`); continue; }
    const [id, rarity, text] = row;
    if (!Number.isInteger(id)) { mistakes.push(`The note ${after} has no number.`); continue; }
    last = id;
    if (byId.has(id)) mistakes.push(`Two notes have the number ${id}. Give one of them a new number.`);
    else if (!["common", "rare", "mythical"].includes(rarity)) mistakes.push(`Note ${id} needs C, R or M after its number.`);
    else if (typeof text != "string" || !text.trim()) mistakes.push(`Note ${id} has no text.`);
    else byId.set(id, row);
  }
  for (const m of machines) {
    const rows = [];
    for (const id of m.notes) {
      if (home.has(id)) mistakes.push(`Number ${id} is listed twice, in "${home.get(id).label}" and "${m.label}". Keep one.`);
      else if (!byId.has(id)) mistakes.push(`"${m.label}" lists number ${id}, but there is no working note with that number.`);
      else { home.set(id, m); rows.push(byId.get(id)); }
    }
    m.rows = rows;
  }
  for (const id of byId.keys()) if (!home.has(id)) mistakes.push(`Note ${id} isn't in any machine yet, so she can't get it. Add ${id} to one.`);
  return mistakes;
}
