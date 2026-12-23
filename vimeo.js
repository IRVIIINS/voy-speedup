// Vimeo player frame (extension side): passes the speed setting to vimeo-main.js,
// autoplays, and tells the course page when the video has ended.
(() => {
  const ancestors = [...(location.ancestorOrigins || [])];
  if (!ancestors.some((o) => /^https:\/\/(www\.)?visionofyou\.org$/.test(o))) return;

  const DEFAULTS = { enabled: true, speed: 10 };
  let settings = { ...DEFAULTS };
  const wired = new WeakSet();

  const setSpeed = () => {
    document.documentElement.dataset.voySpeed = settings.enabled ? String(settings.speed) : "1";
  };

  function wire(video) {
    if (wired.has(video)) return;
    wired.add(video);
    video.addEventListener("ended", () => window.parent.postMessage({ voy: "ended" }, "*"));
    if (settings.enabled && video.paused) {
      video.play().catch(() => { video.muted = true; video.play().catch(() => {}); });
    }
  }
  const scan = () => document.querySelectorAll("video").forEach(wire);

  chrome.storage.sync.get(DEFAULTS, (s) => {
    settings = s;
    setSpeed();
    scan();
    new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true });
  });
  chrome.storage.onChanged.addListener((changes) => {
    for (const [k, v] of Object.entries(changes)) settings[k] = v.newValue;
    setSpeed();
  });
})();
