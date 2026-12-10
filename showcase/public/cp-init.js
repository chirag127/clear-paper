// Clear Paper text size init.
// Load this as a plain, blocking script in <head> so the size applies before
// the first paint (no flash). It reads localStorage key "cp-text-size" and
// sets the html font-size to one of 100, 112.5, 125, 137.5 or 150 percent.
// window.cpTextSize lets the TextSizeControl read and change the size.
(() => {
  var KEY = 'cp-text-size';
  var SIZES = ['100', '112.5', '125', '137.5', '150'];
  var root = document.documentElement;

  function apply(size) {
    var value = SIZES.indexOf(String(size)) === -1 ? '100' : String(size);
    root.style.fontSize = value + '%';
    root.setAttribute('data-text-size', value);
    return value;
  }

  var stored = null;
  try {
    stored = window.localStorage.getItem(KEY);
  } catch (_error) {
    stored = null;
  }
  apply(stored || '100');

  window.cpTextSize = {
    sizes: SIZES.slice(),
    get: () => root.getAttribute('data-text-size') || '100',
    set: size => {
      var value = apply(size);
      try {
        window.localStorage.setItem(KEY, value);
      } catch (_error) {
        // Storage can be blocked. The size still applies for this page.
      }
      return value;
    },
  };
})();
