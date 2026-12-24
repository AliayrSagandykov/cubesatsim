// Small shared pieces of the UI: finding and making elements, escaping text, line icons. No state.
// Used by every file of this folder.
// Must not import anything.

export const $ = (s) => document.querySelector(s);
export const h = (tag, cls, html) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html != null) e.innerHTML = html;
  return e;
};
export const esc = (s) =>
  String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const CHECK = '<svg viewBox="0 0 16 16"><path d="M3 8.5l3 3 7-7"/></svg>';
export const LOCK =
  '<svg class="lk" viewBox="0 0 16 16"><rect x="3" y="7" width="10" height="7" rx="1.5"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2"/></svg>';
export const CROSS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
// line icons of the main menu (the set of the CanSat simulator)
export const MENU_ICON = {
  play: '<path d="M8 5l11 7-11 7z"/>',
  fresh: '<path d="M5 12a7 7 0 1 0 2.2-5.1M7 3v4h4"/>',
  free: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/><path d="M11 7.5h4a2 2 0 0 1 2 2V13"/>',
  inspect: '<circle cx="11" cy="11" r="6"/><path d="M16 16l4 4"/>',
  book: '<path d="M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h10"/>',
  settings:
    '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>',
};
// simple line icons for the tools bar (drawn here, no icon font)
export const ICON = {
  hand: '<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11M11 10V4a1.5 1.5 0 0 1 3 0v6M14 10V5.5a1.5 1.5 0 0 1 3 0V12M17 11V8a1.5 1.5 0 0 1 3 0v6c0 4-3 7-7 7h-1c-3 0-4.5-1.5-6-4l-2.6-4.5a1.5 1.5 0 0 1 2.6-1.5L8 13"/>',
  flux: '<path d="M14 3l7 7M16.5 5.5l-9 9-3 1 1-3 9-9M5.5 15.5L3 21M18 3l3 3"/>',
  iron: '<path d="M3 21l5-5M8 16l2.5-2.5M10.5 13.5l7-7a2.1 2.1 0 0 1 3 3l-7 7z"/><path d="M5 12c1-1 .5-2 1.5-3M8.5 9.5c1-1 .5-2 1.5-3"/>',
  solder: '<circle cx="9" cy="12" r="6"/><circle cx="9" cy="12" r="2"/><path d="M15 12c3 0 3 4 6 4"/>',
  stripper: '<path d="M7 3l3 8M17 3l-3 8M10 11a2 2 0 0 0 4 0M9 13l-4 8M15 13l4 8M11 7h2"/>',
  cutters: '<path d="M8 3c1 3 2 6 4 8M16 3c-1 3-2 6-4 8M12 11l-4 10M12 11l4 10"/>',
  driver: '<path d="M14 4l6 6-3 3-6-6zM11 7l-7 7a1.4 1.4 0 0 0 0 2l2 2a1.4 1.4 0 0 0 2 0l7-7M4 20l2-2"/>',
  mm: '<rect x="6" y="2.5" width="12" height="19" rx="2"/><rect x="8.5" y="5" width="7" height="4" rx="1"/><circle cx="12" cy="14" r="3"/><path d="M12 14l1.6-1.6"/>',
};
