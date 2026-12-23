// Runs inside the Vimeo player frame's own page context (only when embedded on
// visionofyou.org). Vimeo resets playbackRate to 1x, so we take over the
// playbackRate setter: whatever Vimeo tries to set, the video gets our speed.
(() => {
  const ancestors = [...(location.ancestorOrigins || [])];
  if (!ancestors.some((o) => /^https:\/\/(www\.)?visionofyou\.org$/.test(o))) return;

  const proto = HTMLMediaElement.prototype;
  const rateDesc = Object.getOwnPropertyDescriptor(proto, "playbackRate");
  const defDesc = Object.getOwnPropertyDescriptor(proto, "defaultPlaybackRate");

  const want = () => {
    const v = parseFloat(document.documentElement?.dataset.voySpeed ?? "10");
    return Number.isFinite(v) && v >= 1 ? Math.min(16, v) : 10;
  };

  Object.defineProperty(proto, "playbackRate", {
    configurable: true,
    enumerable: rateDesc.enumerable,
    get() { return rateDesc.get.call(this); },
    set() { rateDesc.set.call(this, want()); },
  });
  Object.defineProperty(proto, "defaultPlaybackRate", {
    configurable: true,
    enumerable: defDesc.enumerable,
    get() { return defDesc.get.call(this); },
    set() { defDesc.set.call(this, want()); },
  });

  const apply = () => {
    for (const v of document.querySelectorAll("video")) {
      const r = want();
      if (Math.abs(rateDesc.get.call(v) - r) > 0.01) rateDesc.set.call(v, r);
      if (Math.abs(defDesc.get.call(v) - r) > 0.01) defDesc.set.call(v, r);
    }
  };
  setInterval(apply, 250);
  document.addEventListener("playing", apply, true);
  document.addEventListener("loadedmetadata", apply, true);
})();
