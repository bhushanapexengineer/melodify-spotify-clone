# 🎵 Melodify — Spotify UI Clone

A feature-rich **Spotify UI clone** built with **pure HTML, CSS, and vanilla JavaScript** — no frameworks, no libraries, no build tools. Just the fundamentals.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)

---

## 🚀 Live Demo

> Open `index.html` directly in any browser — no server needed.

---

## 📸 Features

| Feature | Details |
|---|---|
| 🏠 **Home Page** | Time-based greeting, Quick Picks grid, Featured / Recently Played / Trending rows |
| 🔍 **Search** | Live search across 20 tracks (title, artist, album) with debounce + 12 browse categories |
| 📚 **Library** | Playlists / Albums / Artists tabs |
| 🎵 **Playlist Detail** | Hero art, full track table with #, title, album, date added, duration |
| ▶️ **Music Player** | Play/Pause, Previous/Next, click-to-seek progress bar, drag-to-seek volume slider |
| 🔀 **Shuffle & Repeat** | Shuffle mode, Repeat Off / Repeat All / Repeat One |
| ♥️ **Liked Songs** | Heart any track — saved to `localStorage`, survives page refresh |
| 📋 **Queue Panel** | Slide-out panel showing Now Playing + Next Up |
| ⌨️ **Keyboard Shortcuts** | `Space` Play/Pause · `→` Next · `←` Prev · `M` Mute |
| 🎨 **Animations** | Vinyl spin on album art, equalizer bounce bars, card hover play button |
| 🔔 **Toast Notifications** | Feedback for every action (shuffle on, added to liked, etc.) |
| 🔙 **Navigation** | Back / Forward history stack, just like a real browser |

---

## 📂 Project Structure

```
melodify-spotify-clone/
│
├── index.html          → Full page layout & semantic markup
│
├── css/
│   ├── style.css       → Root tokens, layout, topbar, pages, search, library
│   ├── sidebar.css     → Sidebar navigation & playlists
│   ├── player.css      → Now-playing bar & controls
│   └── cards.css       → Album cards & equalizer animation
│
└── js/
    ├── data.js         → 20 tracks, 7 playlists, 12 categories (data layer)
    ├── player.js       → Music player engine (IIFE module, simulated playback)
    ├── ui.js           → All render functions & DOM updates
    └── app.js          → Page routing, event wiring, initialization
```

---

## 🛠️ How to Run

**Option 1 — Direct open**
```
Double-click index.html
```

**Option 2 — VS Code Live Server**
1. Install the [Live Server extension](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer)
2. Right-click `index.html` → **Open with Live Server**

---

## 💡 Key JavaScript Concepts Used

### IIFE Module Pattern
The entire player is wrapped in a self-executing function. External code only touches the public API (`setQueue`, `next`, `prev`). All state — the timer, progress, queue — is private.

```js
const Player = (function () {
  let isPlaying = false;  // private
  let progress = 0;       // private

  function play() { ... } // private

  return { setQueue, next, prev }; // public API
})();
```

### Custom DOM Events (Observer Pattern)
The player and UI are fully decoupled. The player fires events; the UI listens.

```js
// player.js fires:
document.dispatchEvent(new CustomEvent("trackLoaded", { detail: { track } }));

// ui.js listens:
document.addEventListener("trackLoaded", function(e) {
  highlightActiveRow(e.detail.track);
});
```

### State-Driven Rendering
Every change goes: **mutate state → save → re-render**. The UI always reflects the data array.

```js
function addLike(id) {
  likedIds.add(id);
  localStorage.setItem("melodify_liked", JSON.stringify([...likedIds]));
  updateHeartUI(); // re-render from state
}
```

### Event Delegation
One listener on the parent `<ul>` handles clicks for every row — including rows added later.

```js
list.addEventListener("click", function(e) {
  const row = e.target.closest(".track-table tr");
  if (row) playTrack(Number(row.dataset.trackId));
});
```

---

## ⌨️ Keyboard Shortcuts

| Key | Action |
|---|---|
| `Space` | Play / Pause |
| `→` | Next track |
| `←` | Previous track |
| `M` | Mute / Unmute |

---

## 🧰 Built With

- **HTML5** — Semantic elements, forms, data attributes, aria-labels
- **CSS3** — Grid, Flexbox, Custom Properties, `@keyframes`, `backdrop-filter`, `position: sticky`
- **Vanilla JavaScript** — DOM API, Custom Events, localStorage, setInterval, IIFE, ES6+

---

## 👨‍💻 Author

**Bhushankumar Dhuppe**  
[GitHub](https://github.com/bhushanapexengineer) · [Email](mailto:apex.engineer.bd@gmail.com)

---

> *Built to demonstrate core frontend fundamentals — the kind of project where every line is hand-written and understood.*
