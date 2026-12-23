# Vision of You Speed-Up

A small Chrome extension that plays a course site's videos faster, shortens the Next-button countdown and adds keyboard shortcuts. You still answer the questions yourself.

> Some courses require watch time. Check the course rules before using it for credit.

## Install

1. Open `chrome://extensions` and turn on **Developer mode**.
2. Click **Load unpacked** and pick this folder.

## Shortcuts

| Key | Action |
|---|---|
| Right arrow or N | next |
| Left arrow or P | previous |
| 1 to 9 | pick an answer |
| Enter | submit |

## How it works

| File | Job |
|---|---|
| `content.js` | reads settings, clicks Next after a video ends, handles shortcuts |
| `timers.js` | runs in the page itself and shortens timers of 500 ms or more |
| `vimeo-main.js` | keeps the playback speed inside the player |
| `vimeo.js` | autoplays and reports when a video ends |
| `popup.html`, `popup.js` | on/off switch and speed |

## What I learned

- Extension scripts run in an isolated world. Changing the page's own `setTimeout` needs a script in the `MAIN` world.
- Always check `event.origin` before trusting a `postMessage`.
- It asks for one permission, `storage`.
