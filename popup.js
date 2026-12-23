const DEFAULTS = { enabled: true, speed: 10, autoNext: true };
const $ = (id) => document.getElementById(id);

chrome.storage.sync.get(DEFAULTS, (s) => {
  $("enabled").checked = s.enabled;
  $("speed").value = String(s.speed);
  $("autoNext").checked = s.autoNext;
});

$("enabled").addEventListener("change", (e) => chrome.storage.sync.set({ enabled: e.target.checked }));
$("speed").addEventListener("change", (e) => chrome.storage.sync.set({ speed: Number(e.target.value) }));
$("autoNext").addEventListener("change", (e) => chrome.storage.sync.set({ autoNext: e.target.checked }));
