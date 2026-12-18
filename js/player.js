/* ═══════════════════════════════════════════════
   PLAYER — simulated music player
   (No actual audio — simulates progress with setInterval)
═══════════════════════════════════════════════ */

const Player = (function () {
  /* ── State ── */
  let currentTrack = null;   // track object
  let currentQueue = [];     // array of track objects
  let currentIndex = 0;
  let isPlaying = false;
  let isShuffle = false;
  let repeatMode = 0;        // 0 = off, 1 = all, 2 = one
  let isMuted = false;
  let volume = 0.7;          // 0–1
  let progress = 0;          // seconds
  let timer = null;
  let likedIds = new Set(JSON.parse(localStorage.getItem("melodify_liked") || "[]"));

  /* ── DOM refs ── */
  const playPauseBtn = document.getElementById("playPauseBtn");
  const playIcon = playPauseBtn.querySelector(".play-icon");
  const pauseIcon = playPauseBtn.querySelector(".pause-icon");
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const shuffleBtn = document.getElementById("shuffleBtn");
  const repeatBtn = document.getElementById("repeatBtn");
  const muteBtn = document.getElementById("muteBtn");
  const volIcon = muteBtn.querySelector(".vol-icon");
  const muteIcon = muteBtn.querySelector(".mute-icon");
  const volumeTrack = document.getElementById("volumeTrack");
  const volumeFill = document.getElementById("volumeFill");
  const progressTrack = document.getElementById("progressTrack");
  const progressFill = document.getElementById("progressFill");
  const progressThumb = document.getElementById("progressThumb");
  const timeCurrent = document.getElementById("timeCurrent");
  const timeTotal = document.getElementById("timeTotal");
  const playerTrackName = document.getElementById("playerTrackName");
  const playerTrackArtist = document.getElementById("playerTrackArtist");
  const playerArt = document.getElementById("playerArt");
  const heartBtn = document.getElementById("heartBtn");

  /* ── Helpers ── */
  function updatePlayButton() {
    if (isPlaying) {
      playIcon.style.display = "none";
      pauseIcon.style.display = "";
    } else {
      playIcon.style.display = "";
      pauseIcon.style.display = "none";
    }
  }

  function updateProgressUI() {
    if (!currentTrack) return;
    const pct = (progress / currentTrack.duration) * 100;
    progressFill.style.width = pct + "%";
    progressThumb.style.left = pct + "%";
    timeCurrent.textContent = fmtTime(progress);
  }

  function updateVolumeUI() {
    volumeFill.style.width = (isMuted ? 0 : volume * 100) + "%";
    if (isMuted) {
      volIcon.style.display = "none";
      muteIcon.style.display = "";
    } else {
      volIcon.style.display = "";
      muteIcon.style.display = "none";
    }
  }

  function updateHeartUI() {
    if (!currentTrack) return;
    heartBtn.classList.toggle("liked", likedIds.has(currentTrack.id));
    heartBtn.textContent = likedIds.has(currentTrack.id) ? "♥" : "♡";
  }

  function startTimer() {
    clearInterval(timer);
    timer = setInterval(function () {
      if (!isPlaying || !currentTrack) return;
      progress += 1;
      if (progress >= currentTrack.duration) {
        progress = 0;
        if (repeatMode === 2) {
          // repeat one — restart
          startTimer();
        } else if (currentIndex < currentQueue.length - 1) {
          next();
        } else if (repeatMode === 1) {
          currentIndex = 0;
          loadTrack(currentQueue[0], false);
          play();
        } else {
          pause();
        }
        return;
      }
      updateProgressUI();
    }, 1000);
  }

  function loadTrack(track, autoPlay) {
    currentTrack = track;
    progress = 0;

    // Update player bar
    playerTrackName.textContent = track.title;
    playerTrackArtist.textContent = track.artist;
    playerArt.innerHTML = '<span style="font-size:1.8rem">' + track.emoji + '</span>';
    playerArt.style.background = track.color;
    timeTotal.textContent = fmtTime(track.duration);
    updateProgressUI();
    updateHeartUI();

    // Fire custom event so ui.js can highlight active track
    document.dispatchEvent(new CustomEvent("trackLoaded", { detail: { track } }));

    if (autoPlay) play();
  }

  function play() {
    isPlaying = true;
    updatePlayButton();
    playerArt.classList.add("spinning");
    startTimer();
    document.dispatchEvent(new CustomEvent("playStateChanged", { detail: { isPlaying: true } }));
  }

  function pause() {
    isPlaying = false;
    clearInterval(timer);
    updatePlayButton();
    playerArt.classList.remove("spinning");
    document.dispatchEvent(new CustomEvent("playStateChanged", { detail: { isPlaying: false } }));
  }

  function next() {
    if (currentQueue.length === 0) return;
    if (isShuffle) {
      let idx;
      do { idx = Math.floor(Math.random() * currentQueue.length); } while (idx === currentIndex && currentQueue.length > 1);
      currentIndex = idx;
    } else {
      currentIndex = (currentIndex + 1) % currentQueue.length;
    }
    loadTrack(currentQueue[currentIndex], true);
  }

  function prev() {
    if (progress > 3) {
      // restart current track if >3 s in
      progress = 0;
      updateProgressUI();
      return;
    }
    if (currentQueue.length === 0) return;
    currentIndex = (currentIndex - 1 + currentQueue.length) % currentQueue.length;
    loadTrack(currentQueue[currentIndex], true);
  }

  /* ── Progress seek ── */
  let seeking = false;

  function seekTo(e) {
    if (!currentTrack) return;
    const rect = progressTrack.getBoundingClientRect();
    const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    progress = pct * currentTrack.duration;
    updateProgressUI();
  }

  progressTrack.addEventListener("mousedown", function (e) {
    seeking = true;
    seekTo(e);
  });
  document.addEventListener("mousemove", function (e) {
    if (seeking) seekTo(e);
  });
  document.addEventListener("mouseup", function () { seeking = false; });

  /* ── Volume seek ── */
  let seekingVol = false;
  function setVolFromEvent(e) {
    const rect = volumeTrack.getBoundingClientRect();
    volume = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    isMuted = volume === 0;
    updateVolumeUI();
  }
  volumeTrack.addEventListener("mousedown", function (e) {
    seekingVol = true; setVolFromEvent(e);
  });
  document.addEventListener("mousemove", function (e) {
    if (seekingVol) setVolFromEvent(e);
  });
  document.addEventListener("mouseup", function () { seekingVol = false; });

  /* ── Button listeners ── */
  playPauseBtn.addEventListener("click", function () {
    if (!currentTrack && TRACKS.length) {
      setQueue(TRACKS, 0, true);
      return;
    }
    isPlaying ? pause() : play();
  });

  prevBtn.addEventListener("click", prev);
  nextBtn.addEventListener("click", next);

  shuffleBtn.addEventListener("click", function () {
    isShuffle = !isShuffle;
    shuffleBtn.classList.toggle("active", isShuffle);
    showToast(isShuffle ? "Shuffle on" : "Shuffle off");
  });

  repeatBtn.addEventListener("click", function () {
    repeatMode = (repeatMode + 1) % 3;
    repeatBtn.classList.toggle("active", repeatMode > 0);
    const labels = ["Repeat off", "Repeat all", "Repeat one"];
    showToast(labels[repeatMode]);
  });

  muteBtn.addEventListener("click", function () {
    isMuted = !isMuted;
    updateVolumeUI();
  });

  heartBtn.addEventListener("click", function () {
    if (!currentTrack) return;
    if (likedIds.has(currentTrack.id)) {
      likedIds.delete(currentTrack.id);
      showToast("Removed from Liked Songs");
    } else {
      likedIds.add(currentTrack.id);
      showToast("Added to Liked Songs");
    }
    // persist
    localStorage.setItem("melodify_liked", JSON.stringify([...likedIds]));
    updateHeartUI();
    // update liked playlist
    const lp = PLAYLISTS.find(p => p.id === "liked");
    if (lp) lp.songIds = [...likedIds];
    document.dispatchEvent(new CustomEvent("likedChanged"));
  });

  /* ── Keyboard shortcuts ── */
  document.addEventListener("keydown", function (e) {
    // Don't fire when typing in an input
    if (e.target.tagName === "INPUT") return;
    if (e.code === "Space") {
      e.preventDefault();
      isPlaying ? pause() : play();
    }
    if (e.code === "ArrowRight") { e.preventDefault(); next(); }
    if (e.code === "ArrowLeft")  { e.preventDefault(); prev(); }
    if (e.code === "KeyM")       { isMuted = !isMuted; updateVolumeUI(); }
  });

  /* ── Public API ── */
  function setQueue(tracks, startIndex, autoPlay) {
    currentQueue = tracks;
    currentIndex = startIndex;
    loadTrack(tracks[startIndex], autoPlay);
  }

  function getCurrentTrack() { return currentTrack; }
  function getIsPlaying() { return isPlaying; }
  function getLikedIds() { return likedIds; }
  function getQueue() { return currentQueue; }
  function getCurrentIndex() { return currentIndex; }

  // init volume UI
  updateVolumeUI();

  return {
    setQueue,
    getCurrentTrack,
    getIsPlaying,
    getLikedIds,
    getQueue,
    getCurrentIndex,
    next,
    prev,
  };
})();
