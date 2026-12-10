// Generated from tokens/tokens.json by npm run build. Do not edit.
// Adds or removes the Clear Paper style when this site is in the saved list.
const CSS = "html { color-scheme: light !important; background: #FAF7F0 !important; }\nbody { background: #FAF7F0 !important; color: #1A1713 !important; line-height: 1.6 !important; }\nbody *:not(img, video, svg, svg *, canvas, picture, iframe, embed, object) {\n  background-color: transparent !important;\n  background-image: none !important;\n  color: #1A1713 !important;\n  border-color: #8C8373 !important;\n  text-shadow: none !important;\n  font-style: normal !important;\n  letter-spacing: normal !important;\n}\nbody :is(p, li, dd, dt, td, th, label, blockquote, h1, h2, h3, h4, h5, h6, a, span, div, button, input, textarea, select) { font-family: \"Atkinson Hyperlegible Next Variable\", \"Atkinson Hyperlegible Next\", \"Noto Sans Devanagari\", \"Noto Sans Oriya\", system-ui, sans-serif !important; }\nbody :is(code, kbd, samp, pre, pre *) { font-family: \"Atkinson Hyperlegible Mono Variable\", \"Atkinson Hyperlegible Mono\", ui-monospace, \"Cascadia Mono\", Consolas, monospace !important; background-color: #F1EBDD !important; }\nbody :is(p, li, dd, blockquote) { line-height: 1.6 !important; }\nbody *::before, body *::after { color: inherit !important; background-color: transparent !important; background-image: none !important; text-shadow: none !important; }\nbody ::placeholder { color: #4E473D !important; opacity: 1 !important; }\nbody :is(em, i, cite) { font-weight: 700 !important; }\nbody :is(input, textarea, select) { background-color: #FFFDF8 !important; border: 2px solid #8C8373 !important; }\nbody :is(button, [role=\"button\"], input[type=\"submit\"], input[type=\"button\"]) { border: 2px solid #8C8373 !important; }\nbody a, body a * { color: #2F5FD0 !important; text-decoration: underline !important; text-underline-offset: 0.2em !important; }\nbody a:hover, body a:hover * { color: #1F45A8 !important; }\n:focus-visible { outline: 2px solid #1F45A8 !important; outline-offset: 2px !important; }\n::selection { background: #F5E08C !important; color: #1A1713 !important; }\n@media (prefers-reduced-motion: reduce) {\n  *, *::before, *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; }\n}\n";
const ID = 'clear-paper-style';
function apply(sites) {
  const on = Array.isArray(sites) && sites.includes(location.hostname);
  const el = document.getElementById(ID);
  if (on && !el) {
    const style = document.createElement('style');
    style.id = ID;
    style.textContent = CSS;
    (document.head || document.documentElement).appendChild(style);
  } else if (!on && el) {
    el.remove();
  }
}
chrome.storage.sync.get('sites').then(({ sites }) => apply(sites));
chrome.storage.onChanged.addListener((changes, area) => { if (area === 'sync' && changes.sites) apply(changes.sites.newValue); });
