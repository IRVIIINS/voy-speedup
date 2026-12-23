// Vision of You page: settings bridge, auto-Next after a video ends, keyboard shortcuts.
const DEFAULTS = { enabled: true, speed: 10, autoNext: true };
let settings = { ...DEFAULTS };

function applySettings() {
  const root = document.documentElement;
  if (root) root.dataset.voySpeed = settings.enabled ? String(settings.speed) : "1";
}

chrome.storage.sync.get(DEFAULTS, (s) => { settings = s; applySettings(); });
chrome.storage.onChanged.addListener((changes) => {
  for (const [k, v] of Object.entries(changes)) settings[k] = v.newValue;
  applySettings();
});

const buttonByText = (re) =>
  [...document.querySelectorAll("button")].find((b) => re.test(b.innerText.trim()));
const nextButton = () => buttonByText(/^(Next|Finish)\b/);
const prevButton = () => buttonByText(/^Previous$/);

// --- Auto-Next when a video finishes -------------------------------------
let pendingAdvance = null;
window.addEventListener("message", (e) => {
  if (!/^https:\/\/player\.vimeo\.com$/.test(e.origin)) return;
  if (!e.data || e.data.voy !== "ended") return;
  if (!settings.enabled || !settings.autoNext) return;

  const frame = [...document.querySelectorAll("iframe")].find((f) => f.contentWindow === e.source);
  if (!frame) return;
  clearInterval(pendingAdvance);
  const started = Date.now();
  // Wait for the countdown (if any) to finish, then click Next — but only if
  // we're still on the same video and it isn't the end-of-topic "Finish" button.
  pendingAdvance = setInterval(() => {
    const btn = nextButton();
    if (!frame.isConnected || Date.now() - started > 120000) return clearInterval(pendingAdvance);
    if (btn && !btn.disabled && /^Next$/.test(btn.innerText.trim())) {
      clearInterval(pendingAdvance);
      btn.click();
    }
  }, 250);
});

// --- Keyboard shortcuts --------------------------------------------------
// → or N: Next   ← or P: Previous   1–9: pick answer choice   Enter: Submit
document.addEventListener("keydown", (e) => {
  if (!settings.enabled || e.ctrlKey || e.metaKey || e.altKey) return;
  const el = document.activeElement;
  const typing = el && (el.tagName === "TEXTAREA" ||
    (el.tagName === "INPUT" && !["radio", "checkbox", "button", "submit"].includes(el.type)) ||
    el.isContentEditable);
  if (typing) return;

  const click = (b) => { if (b && !b.disabled) { b.click(); e.preventDefault(); } };
  const k = e.key;

  if (k === "ArrowRight" || k.toLowerCase() === "n") return click(nextButton());
  if (k === "ArrowLeft" || k.toLowerCase() === "p") return click(prevButton());
  if (k === "Enter") return click(document.querySelector('button[type="submit"]'));
  if (/^[1-9]$/.test(k)) {
    const choices = [...document.querySelectorAll('input[type="radio"], input[type="checkbox"]')]
      .filter((i) => !i.disabled && i.offsetParent !== null);
    const target = choices[Number(k) - 1];
    if (target) { target.click(); target.focus(); e.preventDefault(); }
  }
}, true);
