window.dom = {
  qs(selector, scope = document) {
    return scope.querySelector(selector);
  },
  qsa(selector, scope = document) {
    return Array.from(scope.querySelectorAll(selector));
  },
  createEl(tag, className) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    return el;
  },
  clear(el) {
    while (el.firstChild) el.removeChild(el.firstChild);
  },
};
