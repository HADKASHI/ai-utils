// Loaded first by every variant. Settings come from the comparison page, or from the
// address when the file is opened alone: a.html#situation=empty&per=team
window.proto = (() => {
  const settings = Object.fromEntries(new URLSearchParams(location.hash.slice(1) || window.name));
  const handlers = {};
  addEventListener("message", (e) => {
    if (e.source !== parent || !e.data || !e.data.proto) return;
    (handlers[e.data.type] || []).forEach((fn) => fn(e.data.data));
  });
  return {
    settings,
    send: (type, data) => parent !== window && parent.postMessage({ proto: true, type, data }, "*"),
    on: (type, fn) => (handlers[type] = handlers[type] || []).push(fn),
  };
})();
