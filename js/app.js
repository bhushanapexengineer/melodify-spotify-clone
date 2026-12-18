/* ═══════════════════════════════════════════════
   APP — Page routing, initialization, event wiring
═══════════════════════════════════════════════ */

/* ── Navigation ── */
let currentPage = "home";
let pageHistory = ["home"];
let historyPos = 0;

function navigateTo(page) {
  // Hide all pages
  document.querySelectorAll(".page").forEach(function (p) {
    p.classList.remove("active");
  });
  const target = document.getElementById("page-" + page);
  if (target) target.classList.add("active");

  // Update sidebar
  document.querySelectorAll(".nav-item").forEach(function (item) {
    item.classList.toggle("active", item.dataset.page === page);
  });

  currentPage = page;

  // Track history
  if (pageHistory[historyPos] !== page) {
    pageHistory = pageHistory.slice(0, historyPos + 1);
    pageHistory.push(page);
    historyPos = pageHistory.length - 1;
  }

  // Update gradient bg for playlist page
  if (page === "home") {
    document.querySelector(".main-content").style.background =
      "linear-gradient(180deg, #1a3a2a 0%, var(--bg-base) 340px)";
  } else {
    document.querySelector(".main-content").style.background = "";
  }
}

/* ── Back / Forward ── */
document.getElementById("backBtn").addEventListener("click", function () {
  if (historyPos > 0) {
    historyPos--;
    navigateTo(pageHistory[historyPos]);
  }
});
document.getElementById("fwdBtn").addEventListener("click", function () {
  if (historyPos < pageHistory.length - 1) {
    historyPos++;
    navigateTo(pageHistory[historyPos]);
  }
});

/* ── Sidebar nav ── */
document.querySelectorAll(".nav-item").forEach(function (item) {
  item.addEventListener("click", function (e) {
    e.preventDefault();
    navigateTo(item.dataset.page);
    if (item.dataset.page === "library") renderLibrary("playlists");
    if (item.dataset.page === "search") renderCategories();
  });
});

/* ── Liked Songs button ── */
document.getElementById("likedSongsBtn").addEventListener("click", function () {
  const lp = PLAYLISTS.find(function (p) { return p.id === "liked"; });
  // sync liked track ids
  lp.songIds = [...Player.getLikedIds()];
  openPlaylist(lp);
});

/* ── Create Playlist ── */
document.getElementById("createPlaylistBtn").addEventListener("click", function () {
  showToast("Feature coming soon! 🎵");
});

/* ── Library tabs ── */
document.querySelectorAll(".lib-tab").forEach(function (tab) {
  tab.addEventListener("click", function () {
    document.querySelectorAll(".lib-tab").forEach(function (t) { t.classList.remove("active"); });
    tab.classList.add("active");
    renderLibrary(tab.dataset.tab);
  });
});

/* ── Search ── */
const searchInput = document.getElementById("searchInput");
const clearSearchBtn = document.getElementById("clearSearch");

let searchTimer = null;
searchInput.addEventListener("input", function () {
  clearTimeout(searchTimer);
  const q = searchInput.value.trim();
  clearSearchBtn.style.display = q ? "" : "none";
  if (currentPage !== "search") navigateTo("search");
  searchTimer = setTimeout(function () { renderSearchResults(q); }, 200);
});

clearSearchBtn.addEventListener("click", function () {
  searchInput.value = "";
  clearSearchBtn.style.display = "none";
  renderSearchResults("");
});

/* ── Queue panel ── */
const queuePanel = document.getElementById("queuePanel");
document.getElementById("queueBtn").addEventListener("click", function () {
  queuePanel.classList.toggle("open");
  renderQueue();
});
document.getElementById("closeQueueBtn").addEventListener("click", function () {
  queuePanel.classList.remove("open");
});

/* ── Fullscreen ── */
document.getElementById("fullscreenBtn").addEventListener("click", function () {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(function () {});
  } else {
    document.exitFullscreen().catch(function () {});
  }
});

/* ── Upgrade ── */
document.getElementById("upgradeBtn").addEventListener("click", function () {
  showToast("You're already on the free plan 🎉");
});

/* ── User menu ── */
document.getElementById("userMenuBtn").addEventListener("click", function () {
  showToast("Signed in as Prime");
});

/* ── Liked songs changed ── */
document.addEventListener("likedChanged", function () {
  const lp = PLAYLISTS.find(function (p) { return p.id === "liked"; });
  if (!lp) return;
  lp.songIds = [...Player.getLikedIds()];
});

/* ══════════════════════════════════
   INIT
══════════════════════════════════ */
(function init() {
  setGreeting();
  renderQuickPicks();

  // Featured / Recent / Trending — slice different parts of PLAYLISTS
  renderRow("featuredRow", PLAYLISTS.slice(0, 5));
  renderRow("recentRow",   PLAYLISTS.slice(2, 7));
  renderRow("trendingRow", PLAYLISTS.slice(1, 6));

  renderSidebarPlaylists();
  renderCategories();
  renderLibrary("playlists");

  // Auto-load first track so player bar shows something (but don't auto-play)
  Player.setQueue(TRACKS, 0, false);
})();
