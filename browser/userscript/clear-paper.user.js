// ==UserScript==
// @name         Clear Paper
// @namespace    https://github.com/chirag127/clear-paper
// @version      0.2.0
// @description  Light, high-contrast reading style for the sites you choose. Use the menu command to turn it on or off per site.
// @license      MIT
// @match        *://*/*
// @run-at       document-start
// @noframes
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @homepageURL  https://github.com/chirag127/clear-paper
// @downloadURL  https://raw.githubusercontent.com/chirag127/clear-paper/main/browser/userscript/clear-paper.user.js
// ==/UserScript==
// Generated from tokens/tokens.json by npm run build. Do not edit.
(function () {
  'use strict';
  const CSS = "html { color-scheme: light !important; background: #FAF7F0 !important; }\nbody { background: #FAF7F0 !important; color: #1A1713 !important; line-height: 1.7 !important; }\nbody *:not(img, video, svg, svg *, canvas, picture, iframe, embed, object) {\n  background-color: transparent !important;\n  background-image: none !important;\n  color: #1A1713 !important;\n  border-color: #5C5346 !important;\n  text-shadow: none !important;\n  font-style: normal !important;\n  letter-spacing: 0.02em !important;\n}\nbody :is(p, li, dd, dt, td, th, label, blockquote, h1, h2, h3, h4, h5, h6, a, span, div, button, input, textarea, select) { font-family: \"Atkinson Hyperlegible\", \"Noto Sans Devanagari\", \"Noto Sans Oriya\", Verdana, system-ui, sans-serif !important; }\nbody :is(code, kbd, samp, pre, pre *) { font-family: \"Atkinson Hyperlegible Mono\", ui-monospace, \"Cascadia Mono\", Consolas, monospace !important; background-color: #F1EBDD !important; }\nbody :is(p, li, dd, blockquote) { line-height: 1.7 !important; }\nbody *::before, body *::after { color: inherit !important; background-color: transparent !important; background-image: none !important; text-shadow: none !important; }\nbody ::placeholder { color: #3D372F !important; opacity: 1 !important; }\nbody :is(em, i, cite) { font-weight: 700 !important; }\nbody :is(input, textarea, select) { background-color: #FFFDF8 !important; border: 2px solid #5C5346 !important; }\nbody :is(button, [role=\"button\"], input[type=\"submit\"], input[type=\"button\"]) { border: 2px solid #5C5346 !important; }\nbody a, body a * { color: #0A3C8C !important; text-decoration: underline !important; text-decoration-thickness: 2px !important; text-underline-offset: 3px !important; }\nbody a:visited, body a:visited * { color: #5A2A82 !important; }\n:focus-visible { outline: 3px solid #1A1713 !important; outline-offset: 3px !important; box-shadow: 0 0 0 6px #FFD21F !important; }\n::selection { background: #0A3C8C !important; color: #FFFFFF !important; }\n*, *::before, *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; }\n";
  const host = location.hostname;
  const sites = GM_getValue('sites', []);
  const on = sites.includes(host);
  if (on) {
    const style = document.createElement('style');
    style.id = 'clear-paper-style';
    style.textContent = CSS;
    (document.head || document.documentElement).appendChild(style);
  }
  GM_registerMenuCommand(on ? 'Turn Clear Paper off for this site' : 'Turn Clear Paper on for this site', function () {
    const latest = GM_getValue('sites', []);
    const isOn = latest.includes(host);
    GM_setValue('sites', isOn ? latest.filter(function (s) { return s !== host; }) : latest.concat(host));
    location.reload();
  });
})();
