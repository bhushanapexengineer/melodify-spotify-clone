/* ═══════════════════════════════════════════════
   DATA — All tracks, playlists, categories
   (Simulated library — no real audio files needed)
═══════════════════════════════════════════════ */

const TRACKS = [
  { id:1,  title:"Blinding Lights",   artist:"The Weeknd",         album:"After Hours",       duration:200, emoji:"🌃", color:"#1a0a2e" },
  { id:2,  title:"Shape of You",      artist:"Ed Sheeran",         album:"÷ (Divide)",        duration:234, emoji:"🎸", color:"#1a2a0a" },
  { id:3,  title:"Stay",              artist:"The Kid LAROI",      album:"F*CK LOVE 3",       duration:141, emoji:"💔", color:"#2a0a0a" },
  { id:4,  title:"Levitating",        artist:"Dua Lipa",           album:"Future Nostalgia",  duration:203, emoji:"🪐", color:"#0a1a2a" },
  { id:5,  title:"Peaches",           artist:"Justin Bieber",      album:"Justice",           duration:198, emoji:"🍑", color:"#2a1a0a" },
  { id:6,  title:"Good 4 U",          artist:"Olivia Rodrigo",     album:"SOUR",              duration:178, emoji:"💚", color:"#0a2a0a" },
  { id:7,  title:"Montero",           artist:"Lil Nas X",          album:"Montero",           duration:137, emoji:"🏹", color:"#2a0a1a" },
  { id:8,  title:"Kiss Me More",      artist:"Doja Cat ft. SZA",   album:"Planet Her",        duration:208, emoji:"💋", color:"#1a0a2a" },
  { id:9,  title:"Dynamite",          artist:"BTS",                album:"BE",                duration:199, emoji:"✨", color:"#0a0a2a" },
  { id:10, title:"Drivers License",   artist:"Olivia Rodrigo",     album:"SOUR",              duration:242, emoji:"🚗", color:"#1a1a2a" },
  { id:11, title:"Mood",              artist:"24kGoldn ft. iann",  album:"El Dorado",         duration:140, emoji:"🌙", color:"#2a1a0a" },
  { id:12, title:"Save Your Tears",   artist:"The Weeknd",         album:"After Hours",       duration:215, emoji:"😢", color:"#1a0a2e" },
  { id:13, title:"Watermelon Sugar",  artist:"Harry Styles",       album:"Fine Line",         duration:174, emoji:"🍉", color:"#2a0a0a" },
  { id:14, title:"Butter",            artist:"BTS",                album:"Butter",            duration:164, emoji:"🧈", color:"#2a1a00" },
  { id:15, title:"Astronaut",         artist:"Ava Max",            album:"Heaven & Hell",     duration:193, emoji:"🚀", color:"#0a1a2a" },
  { id:16, title:"Cruel Summer",      artist:"Taylor Swift",       album:"Lover",             duration:178, emoji:"☀️", color:"#2a0a1a" },
  { id:17, title:"Heat Waves",        artist:"Glass Animals",      album:"Dreamland",         duration:238, emoji:"🌊", color:"#0a2a2a" },
  { id:18, title:"Shy Away",          artist:"Twenty One Pilots",  album:"Scaled and Icy",   duration:189, emoji:"🎪", color:"#0a2a0a" },
  { id:19, title:"Bad Habits",        artist:"Ed Sheeran",         album:"=",                 duration:231, emoji:"🧛", color:"#1a0a0a" },
  { id:20, title:"Industry Baby",     artist:"Lil Nas X",          album:"Montero",           duration:212, emoji:"🏭", color:"#2a1a00" },
];

const PLAYLISTS = [
  {
    id: "p1", name: "Today's Top Hits", emoji: "🔥",
    desc: "The most popular songs right now.",
    color: "#1a3a2e", songIds: [1,2,4,6,8,13,16,17,19],
    owner: "Melodify", followers: "32,456,780",
  },
  {
    id: "p2", name: "Vibe Check ✅", emoji: "😎",
    desc: "Feel-good tracks for every mood.",
    color: "#2a1a3a", songIds: [3,5,7,9,11,14,15,20],
    owner: "Melodify", followers: "9,120,340",
  },
  {
    id: "p3", name: "Late Night Drive", emoji: "🌙",
    desc: "Cruising at midnight never felt so good.",
    color: "#0a0a2a", songIds: [1,10,12,17,2,19],
    owner: "Melodify", followers: "7,654,210",
  },
  {
    id: "p4", name: "Pop Rising", emoji: "⭐",
    desc: "Up-and-coming pop stars taking over.",
    color: "#2a0a0a", songIds: [6,10,13,16,18],
    owner: "Melodify", followers: "5,002,900",
  },
  {
    id: "p5", name: "Global Top 50", emoji: "🌍",
    desc: "What the world is listening to right now.",
    color: "#002a1a", songIds: [1,2,3,4,5,6,7,8,9,10],
    owner: "Melodify", followers: "14,890,000",
  },
  {
    id: "p6", name: "My Mix #1",      emoji: "💜",
    desc: "Made for you based on your taste.",
    color: "#1a0a2a", songIds: [4,7,8,11,15,17,20],
    owner: "You", followers: null,
  },
  {
    id: "liked", name: "Liked Songs", emoji: "💚",
    desc: "Songs you've hearted.",
    color: "#1a0a3a", songIds: [],
    owner: "You", followers: null,
  },
];

const CATEGORIES = [
  { name:"Pop",         color:"#1db954", emoji:"🎤" },
  { name:"Hip-Hop",     color:"#e91429", emoji:"🎧" },
  { name:"R&B",         color:"#8d67ab", emoji:"🎵" },
  { name:"Dance/EDM",   color:"#2d46b9", emoji:"🎛️" },
  { name:"K-Pop",       color:"#e8115b", emoji:"🌸" },
  { name:"Indie",       color:"#148a08", emoji:"🌿" },
  { name:"Workout",     color:"#e63000", emoji:"💪" },
  { name:"Chill",       color:"#1073e5", emoji:"❄️" },
  { name:"Party",       color:"#c62e65", emoji:"🎉" },
  { name:"Focus",       color:"#56823a", emoji:"🧠" },
  { name:"Sleep",       color:"#355680", emoji:"😴" },
  { name:"Latin",       color:"#e8115b", emoji:"💃" },
];

// format seconds → "m:ss"
function fmtTime(sec) {
  const m = Math.floor(sec / 60);
  const s = String(Math.floor(sec % 60)).padStart(2, "0");
  return m + ":" + s;
}

// random date string for "date added"
function randomDate() {
  const days = Math.floor(Math.random() * 180) + 1;
  const d = new Date(Date.now() - days * 86400000);
  return d.toLocaleDateString("en-US", { year:"numeric", month:"short", day:"numeric" });
}
