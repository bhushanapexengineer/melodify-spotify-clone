/* ═══════════════════════════════════════════════
   UI — Rendering helpers
═══════════════════════════════════════════════ */

/* ── Toast ── */
let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { el.classList.remove("show"); }, 2000);
}

/* ── Make a card element ── */
function makeCard(playlist, onClick) {
  const card = document.createElement("div");
  card.className = "card";

  const art = document.createElement("div");
  art.className = "card-art" + (playlist._round ? " round" : "");
  art.style.background = playlist.color || "#282828";
  art.textContent = playlist.emoji || "🎵";

  // equalizer overlay (shown when this playlist is playing)
  const eq = document.createElement("div");
  eq.className = "equalizer";
  eq.dataset.plid = playlist.id;
  for (let i = 0; i < 4; i++) {
    const bar = document.createElement("div");
    bar.className = "eq-bar";
    eq.appendChild(bar);
  }
  art.appendChild(eq);

  const playBtn = document.createElement("button");
  playBtn.className = "card-play";
  playBtn.innerHTML = "▶";
  playBtn.title = "Play " + playlist.name;

  const name = document.createElement("div");
  name.className = "card-name";
  name.textContent = playlist.name;

  const desc = document.createElement("div");
  desc.className = "card-desc";
  desc.textContent = playlist.desc || "";

  card.appendChild(art);
  card.appendChild(playBtn);
  card.appendChild(name);
  card.appendChild(desc);

  card.addEventListener("click", function (e) {
    if (e.target === playBtn || playBtn.contains(e.target)) {
      e.stopPropagation();
      playPlaylist(playlist, 0);
    } else {
      onClick(playlist);
    }
  });

  playBtn.addEventListener("click", function (e) {
    e.stopPropagation();
    playPlaylist(playlist, 0);
  });

  return card;
}

/* ── Play a playlist ── */
function playPlaylist(playlist, startIndex) {
  const tracks = playlist.songIds.map(function (id) {
    return TRACKS.find(function (t) { return t.id === id; });
  }).filter(Boolean);
  if (!tracks.length) { showToast("No tracks in this playlist"); return; }
  Player.setQueue(tracks, startIndex || 0, true);
  showToast("Playing " + playlist.name);
}

/* ── Quick picks ── */
function renderQuickPicks() {
  const container = document.getElementById("quickPicks");
  container.innerHTML = "";
  // Pick 6 playlists for the top grid
  PLAYLISTS.slice(0, 6).forEach(function (pl) {
    const item = document.createElement("div");
    item.className = "quick-pick";
    item.innerHTML = '<div class="qp-art" style="background:' + pl.color + '">' + pl.emoji + '</div>' +
                     '<span class="qp-title">' + pl.name + '</span>';
    const btn = document.createElement("button");
    btn.className = "qp-play";
    btn.innerHTML = "▶";
    item.appendChild(btn);

    item.addEventListener("click", function () { openPlaylist(pl); });
    btn.addEventListener("click", function (e) { e.stopPropagation(); playPlaylist(pl, 0); });
    container.appendChild(item);
  });
}

/* ── Cards row ── */
function renderRow(containerId, playlists) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = "";
  playlists.forEach(function (pl) {
    container.appendChild(makeCard(pl, openPlaylist));
  });
}

/* ── Greeting ── */
function setGreeting() {
  const h = new Date().getHours();
  let g = "Good morning";
  if (h >= 12 && h < 17) g = "Good afternoon";
  else if (h >= 17) g = "Good evening";
  document.getElementById("greetingText").textContent = g;
}

/* ── Sidebar playlists ── */
function renderSidebarPlaylists() {
  const container = document.getElementById("sidebarPlaylists");
  container.innerHTML = "";
  PLAYLISTS.forEach(function (pl) {
    const item = document.createElement("div");
    item.className = "sidebar-playlist-item";
    item.dataset.plid = pl.id;
    item.textContent = pl.name;
    item.addEventListener("click", function () { openPlaylist(pl); });
    container.appendChild(item);
  });
}

/* ── Open playlist detail page ── */
function openPlaylist(pl) {
  navigateTo("playlist");
  document.getElementById("playlistHeroTitle").textContent = pl.name;
  document.getElementById("playlistHeroDesc").textContent = pl.desc || "";

  const artEl = document.getElementById("playlistHeroArt");
  artEl.style.background = pl.color || "#282828";
  artEl.textContent = pl.emoji;

  const totalSecs = pl.songIds.reduce(function (acc, id) {
    const t = TRACKS.find(function (t) { return t.id === id; });
    return acc + (t ? t.duration : 0);
  }, 0);
  const metaParts = [];
  if (pl.followers) metaParts.push(pl.followers + " likes");
  metaParts.push(pl.songIds.length + " songs");
  metaParts.push("about " + Math.round(totalSecs / 60) + " min");
  document.getElementById("playlistHeroMeta").textContent = metaParts.join("  •  ");

  // Track table
  const tbody = document.getElementById("playlistTrackBody");
  tbody.innerHTML = "";
  pl.songIds.forEach(function (id, i) {
    const track = TRACKS.find(function (t) { return t.id === id; });
    if (!track) return;
    const tr = document.createElement("tr");
    tr.dataset.trackId = track.id;
    const activeTr = Player.getCurrentTrack() && Player.getCurrentTrack().id === track.id;
    if (activeTr) tr.classList.add("active-track");

    tr.innerHTML =
      '<td class="track-num">' + (i + 1) + '</td>' +
      '<td><div class="track-title-cell">' +
        '<div class="track-art" style="background:' + track.color + '">' + track.emoji + '</div>' +
        '<div class="track-name-wrap"><div class="t-name">' + track.title + '</div><div class="t-artist">' + track.artist + '</div></div>' +
      '</div></td>' +
      '<td class="track-album-cell">' + track.album + '</td>' +
      '<td class="track-date-cell">' + randomDate() + '</td>' +
      '<td class="track-dur-cell">' + fmtTime(track.duration) + '</td>';

    tr.addEventListener("click", function () {
      const tracks = pl.songIds.map(function (sid) {
        return TRACKS.find(function (t) { return t.id === sid; });
      }).filter(Boolean);
      const idx = tracks.indexOf(track);
      Player.setQueue(tracks, idx, true);
    });

    tbody.appendChild(tr);
  });

  // Play / Shuffle buttons
  document.getElementById("playPlaylistBtn").onclick = function () { playPlaylist(pl, 0); };
  document.getElementById("shufflePlaylistBtn").onclick = function () {
    const tracks = pl.songIds.map(function (id) {
      return TRACKS.find(function (t) { return t.id === id; });
    }).filter(Boolean);
    if (!tracks.length) return;
    const idx = Math.floor(Math.random() * tracks.length);
    Player.setQueue(tracks, idx, true);
    showToast("Shuffling " + pl.name);
  };
}

/* ── Search ── */
function renderSearchResults(query) {
  const container = document.getElementById("searchResults");
  const hint = document.getElementById("searchHint");
  container.innerHTML = "";
  if (!query) { hint.style.display = ""; return; }
  hint.style.display = "none";

  const q = query.toLowerCase();
  const results = TRACKS.filter(function (t) {
    return t.title.toLowerCase().includes(q) ||
           t.artist.toLowerCase().includes(q) ||
           t.album.toLowerCase().includes(q);
  });

  if (!results.length) {
    container.innerHTML = '<p style="color:var(--text-subdued);padding:12px 0">No results for "' + query + '"</p>';
    return;
  }

  results.forEach(function (track, i) {
    const row = document.createElement("div");
    row.className = "result-row";
    row.innerHTML =
      '<div class="result-num">' + (i + 1) + '</div>' +
      '<div class="result-art" style="background:' + track.color + '">' + track.emoji +
        '<div class="result-play">▶</div>' +
      '</div>' +
      '<div class="result-info">' +
        '<div class="result-name">' + track.title + '</div>' +
        '<div class="result-artist">' + track.artist + '</div>' +
      '</div>' +
      '<div class="result-duration">' + fmtTime(track.duration) + '</div>';

    row.addEventListener("click", function () {
      Player.setQueue(results, i, true);
    });
    container.appendChild(row);
  });
}

/* ── Categories ── */
function renderCategories() {
  const grid = document.getElementById("categoriesGrid");
  grid.innerHTML = "";
  CATEGORIES.forEach(function (cat) {
    const card = document.createElement("div");
    card.className = "category-card";
    card.style.background = cat.color;
    card.innerHTML = cat.name + '<span class="cat-emoji">' + cat.emoji + '</span>';
    card.addEventListener("click", function () {
      document.getElementById("searchInput").value = cat.name;
      renderSearchResults(cat.name);
    });
    grid.appendChild(card);
  });
}

/* ── Library ── */
function renderLibrary(tab) {
  const container = document.getElementById("libraryList");
  container.innerHTML = "";
  let items = [];

  if (tab === "playlists") {
    items = PLAYLISTS.map(function (pl) {
      return { emoji: pl.emoji, color: pl.color, name: pl.name, sub: "Playlist • " + pl.owner, pl: pl };
    });
  } else if (tab === "albums") {
    // Unique albums from tracks
    const seen = new Set();
    TRACKS.forEach(function (t) {
      if (!seen.has(t.album)) {
        seen.add(t.album);
        items.push({ emoji: t.emoji, color: t.color, name: t.album, sub: "Album • " + t.artist, pl: null, track: t });
      }
    });
  } else if (tab === "artists") {
    const seen = new Set();
    TRACKS.forEach(function (t) {
      const a = t.artist.split(" ft.")[0].trim();
      if (!seen.has(a)) {
        seen.add(a);
        items.push({ emoji: t.emoji, color: t.color, name: a, sub: "Artist", round: true, pl: null });
      }
    });
  }

  items.forEach(function (item) {
    const row = document.createElement("div");
    row.className = "lib-row";
    const artClass = "lib-art" + (item.round ? " round" : "");
    row.innerHTML =
      '<div class="' + artClass + '" style="background:' + item.color + '">' + item.emoji + '</div>' +
      '<div class="lib-info"><div class="lib-name">' + item.name + '</div><div class="lib-sub">' + item.sub + '</div></div>';
    if (item.pl) row.addEventListener("click", function () { openPlaylist(item.pl); });
    container.appendChild(row);
  });
}

/* ── Queue panel ── */
function renderQueue() {
  const queue = Player.getQueue();
  const idx = Player.getCurrentIndex();
  const nowDiv = document.getElementById("queueNowPlaying");
  const nextDiv = document.getElementById("queueNextList");

  nowDiv.innerHTML = "";
  nextDiv.innerHTML = "";

  if (!queue.length) return;

  // Now playing
  const curr = queue[idx];
  const nEl = document.createElement("div");
  nEl.className = "queue-track";
  nEl.innerHTML = '<div class="q-art" style="background:' + curr.color + '">' + curr.emoji + '</div>' +
    '<div class="q-info"><div class="q-name">' + curr.title + '</div><div class="q-artist">' + curr.artist + '</div></div>';
  nowDiv.appendChild(nEl);

  // Next up
  const upcoming = queue.slice(idx + 1, idx + 8);
  if (!upcoming.length) {
    nextDiv.innerHTML = '<p style="font-size:.8rem;color:var(--text-subdued);padding:8px">Nothing next</p>';
    return;
  }
  upcoming.forEach(function (track, i) {
    const el = document.createElement("div");
    el.className = "queue-track";
    el.innerHTML = '<div class="q-art" style="background:' + track.color + '">' + track.emoji + '</div>' +
      '<div class="q-info"><div class="q-name">' + track.title + '</div><div class="q-artist">' + track.artist + '</div></div>';
    el.addEventListener("click", function () {
      Player.setQueue(queue, idx + 1 + i, true);
      renderQueue();
    });
    nextDiv.appendChild(el);
  });
}

/* ── Highlight active track in table ── */
document.addEventListener("trackLoaded", function (e) {
  const track = e.detail.track;
  // remove all active rows
  document.querySelectorAll(".track-table tbody tr.active-track").forEach(function (r) {
    r.classList.remove("active-track");
  });
  const row = document.querySelector('.track-table tbody tr[data-track-id="' + track.id + '"]');
  if (row) row.classList.add("active-track");

  renderQueue();
});
