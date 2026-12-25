// The red box with mistakes in notes.js. It only shows on the computer the files are on, never on her site.

export const complain = (mistakes) => {
  console.warn('notes.js:\n' + mistakes.join('\n'));
  if (!['localhost', '127.0.0.1'].includes(location.hostname)) return;
  const box = document.createElement('pre');
  box.id = 'mistakes';
  box.textContent = 'Fix in notes.js (tap to hide)\n\n' + mistakes.join('\n');
  box.style.cssText =
    'position:fixed;inset:12px 12px auto;z-index:999;margin:0;padding:12px;max-height:50vh;overflow:auto;white-space:pre-wrap;background:#b3202a;color:#fff;font:14px/1.5 monospace';
  box.onclick = () => box.remove();
  document.body.append(box);
};
