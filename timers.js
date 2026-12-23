// Runs in the page itself. Shortens long timers (like the "Next in 0:30" countdown)
// by the speed factor that content.js writes to <html data-voy-speed="...">.
(() => {
  const origTimeout = window.setTimeout;
  const origInterval = window.setInterval;
  const MIN_DELAY = 500; // leave short UI timers alone

  const factor = () => {
    // Default to 10x until content.js reports the real setting ("1" when switched off).
    const f = parseFloat(document.documentElement?.dataset.voySpeed ?? "10");
    return Number.isFinite(f) && f > 1 ? f : 1;
  };
  const scale = (d) => {
    d = Number(d) || 0;
    return d >= MIN_DELAY ? Math.max(MIN_DELAY / 10, d / factor()) : d;
  };

  window.setTimeout = function (fn, delay, ...args) {
    return origTimeout.call(this, fn, scale(delay), ...args);
  };
  window.setInterval = function (fn, delay, ...args) {
    return origInterval.call(this, fn, scale(delay), ...args);
  };
})();
