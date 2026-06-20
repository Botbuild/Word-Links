const storageKey = "word-links:save:v1";
const todayKey = new Date().toISOString().slice(0, 10);

const puzzles = [
  {
    title: "Crystal Grove",
    seed: "grove",
    nodes: [
      ["s", "S", 16, 22, 0], ["p", "P", 34, 18, 0], ["a", "A", 52, 24, 0], ["r", "R", 70, 18, 0], ["k", "K", 84, 32, 0],
      ["m", "M", 20, 48, 0], ["o", "O", 39, 45, 0], ["n", "N", 58, 49, 1], ["g", "G", 76, 52, 1],
      ["l", "L", 18, 75, 1], ["i", "I", 39, 73, 1], ["t", "T", 59, 78, 1], ["h", "H", 79, 76, 1],
      ["c", "C", 50, 62, 2], ["e", "E", 66, 64, 2]
    ],
    links: ["s-p","p-a","a-r","r-k","s-m","m-o","o-a","o-n","n-g","m-l","l-i","i-t","t-h","n-c","c-e","e-h","a-n","r-g","i-c","g-e","o-c","g-h","n-i","t-s","i-g","h-i","t-o","n-e"],
    words: [
      { word: "SPARK", category: "Magic starter", unlocks: 1 },
      { word: "MOAN", category: "Spooky sound", unlocks: 1 },
      { word: "LIGHT", category: "Bright thing", unlocks: 2 },
      { word: "CONE", category: "Forest shape", unlocks: 2 },
      { word: "STONE", category: "Trail object", unlocks: 2 },
      { word: "THING", category: "Mystery noun", unlocks: 2 }
    ]
  },
  {
    title: "Skyforge Harbor",
    seed: "harbor",
    nodes: [
      ["b", "B", 18, 24, 0], ["r", "R", 35, 18, 0], ["i", "I", 54, 24, 0], ["d", "D", 72, 20, 0], ["g", "G", 84, 39, 0],
      ["w", "W", 20, 51, 0], ["a", "A", 40, 46, 0], ["v", "V", 60, 50, 1], ["e", "E", 78, 59, 1],
      ["c", "C", 21, 78, 1], ["l", "L", 43, 74, 1], ["o", "O", 64, 78, 2], ["u", "U", 82, 78, 2],
      ["s", "S", 51, 62, 2], ["t", "T", 67, 34, 2]
    ],
    links: ["b-r","r-i","i-d","d-g","w-a","a-v","v-e","b-w","w-c","c-l","l-o","o-u","u-d","a-s","s-t","t-e","i-v","g-e","l-s","r-a","e-s","s-o","v-i","a-l","t-o","o-v"],
    words: [
      { word: "BRIDGE", category: "Crossing", unlocks: 1 },
      { word: "WAVE", category: "Water", unlocks: 1 },
      { word: "CLOUD", category: "Sky", unlocks: 2 },
      { word: "VEST", category: "Gear", unlocks: 2 },
      { word: "STOVE", category: "Camp tool", unlocks: 2 },
      { word: "RIVAL", category: "Game role", unlocks: 2 }
    ]
  }
];

const achievements = [
  ["first", "First Link", "Find your first hidden word.", "1"],
  ["combo3", "Combo Spark", "Find three words without a miss.", "3x"],
  ["perfect", "Portal Clear", "Complete a daily puzzle.", "✓"],
  ["noHints", "Bright Brain", "Complete a puzzle without spending hints.", "★"],
  ["streak3", "Three-Day Trail", "Reach a 3 day streak.", "3"],
  ["level3", "Apprentice Linker", "Reach player level 3.", "LV"]
];

const themes = [
  ["neon", "Neon Grove", "Default arcade glow"],
  ["sunforge", "Sunforge", "Unlocks at level 2"],
  ["tideglass", "Tideglass", "Unlocks at level 4"]
];

const defaultSave = {
  xp: 0,
  level: 1,
  hints: 3,
  streak: 0,
  lastPlayed: "",
  lastReward: "",
  theme: "neon",
  achievements: [],
  totals: { words: 0, bestScore: 0 },
  daily: {}
};

let save = loadSave();
let puzzle = getDailyPuzzle();
let daily = getDailyState();
let selected = [];
let dragging = false;
let combo = 1;
let misses = 0;
let soundOn = true;
let hintPath = [];
let levelLayer = daily.layer || 0;
let startTime = Date.now();

const els = {
  body: document.body,
  starfield: document.querySelector("#starfield"),
  tabs: [...document.querySelectorAll(".tab-button")],
  panels: [...document.querySelectorAll("[data-view-panel]")],
  puzzleTitle: document.querySelector("#puzzleTitle"),
  board: document.querySelector("#letterBoard"),
  svg: document.querySelector("#linkSvg"),
  currentWord: document.querySelector("#currentWord"),
  clearPath: document.querySelector("#clearPath"),
  submitWord: document.querySelector("#submitWord"),
  slots: document.querySelector("#wordSlots"),
  progressText: document.querySelector("#progressText"),
  progressBar: document.querySelector("#progressBar"),
  score: document.querySelector("#scoreCount"),
  combo: document.querySelector("#comboLabel"),
  hints: document.querySelector("#hintCount"),
  streak: document.querySelector("#streakCount"),
  level: document.querySelector("#levelCount"),
  xp: document.querySelector("#xpLabel"),
  leaderboard: document.querySelector("#leaderboard"),
  bestScore: document.querySelector("#bestScore"),
  totalWords: document.querySelector("#totalWords"),
  trophyTotal: document.querySelector("#trophyTotal"),
  weekly: document.querySelector("#weeklyGrid"),
  archive: document.querySelector("#archiveGrid"),
  badges: document.querySelector("#badgeGrid"),
  themes: document.querySelector("#themeRow"),
  achievement: document.querySelector("#achievementPop"),
  toast: document.querySelector("#toast"),
  reward: document.querySelector("#dailyReward"),
  claimReward: document.querySelector("#claimReward"),
  soundToggle: document.querySelector("#soundToggle"),
  themeButton: document.querySelector("#themeButton"),
  unlockFlash: document.querySelector("#unlockFlash")
};

function loadSave() {
  try {
    return { ...structuredClone(defaultSave), ...(JSON.parse(localStorage.getItem(storageKey)) || {}) };
  } catch {
    return structuredClone(defaultSave);
  }
}

function persist() {
  save.daily[todayKey] = daily;
  localStorage.setItem(storageKey, JSON.stringify(save));
}

function getDailyPuzzle() {
  const index = Math.abs(hash(todayKey)) % puzzles.length;
  return puzzles[index];
}

function getDailyState() {
  const existing = save.daily[todayKey];
  if (existing) return existing;
  return { found: [], score: 0, layer: 0, spentHints: 0, completed: false };
}

function hash(text) {
  return [...text].reduce((value, char) => ((value << 5) - value + char.charCodeAt(0)) | 0, 0);
}

function availableNodes() {
  return puzzle.nodes.filter((node) => node[4] <= levelLayer);
}

function availableNodeIds() {
  return new Set(availableNodes().map((node) => node[0]));
}

function isVisibleWord(item) {
  const lettersVisible = [...item.word.toLowerCase()].every((letter) => availableNodeIds().has(letter));
  return lettersVisible || daily.found.includes(item.word);
}

function edgeId(a, b) {
  return [a, b].sort().join("-");
}

function isLinked(a, b) {
  const direct = `${a}-${b}`;
  const reverse = `${b}-${a}`;
  return puzzle.links.includes(direct) || puzzle.links.includes(reverse);
}

function renderBoard() {
  const visible = availableNodeIds();
  els.board.innerHTML = puzzle.nodes.map(([id, letter, x, y]) => `
    <button class="letter-node ${visible.has(id) ? "" : "locked"} ${levelLayer > 0 && y > 45 ? "new" : ""}" type="button" data-id="${id}" style="--x:${x};--y:${y}" aria-label="Letter ${letter}">
      ${letter}
    </button>
  `).join("");
  drawLinks();
}

function drawLinks() {
  const visible = availableNodeIds();
  const foundEdges = new Set();
  daily.found.forEach((word) => pathForWord(word).forEach((id, index, path) => {
    if (path[index + 1]) foundEdges.add(edgeId(id, path[index + 1]));
  }));

  const activeEdges = new Set();
  selected.forEach((id, index, path) => {
    if (path[index + 1]) activeEdges.add(edgeId(id, path[index + 1]));
  });

  const hintEdges = new Set();
  hintPath.forEach((id, index, path) => {
    if (path[index + 1]) hintEdges.add(edgeId(id, path[index + 1]));
  });

  els.svg.innerHTML = puzzle.links.map((link) => {
    const [a, b] = link.split("-");
    const canonical = edgeId(a, b);
    const nodeA = puzzle.nodes.find((node) => node[0] === a);
    const nodeB = puzzle.nodes.find((node) => node[0] === b);
    if (!visible.has(a) || !visible.has(b)) return "";
    const kind = activeEdges.has(canonical) ? "active-link" : hintEdges.has(canonical) ? "hint-link" : foundEdges.has(canonical) ? "found-link" : "base-link";
    return `<line class="${kind}" x1="${nodeA[2]}" y1="${nodeA[3]}" x2="${nodeB[2]}" y2="${nodeB[3]}"></line>`;
  }).join("");
}

function renderSlots() {
  els.slots.innerHTML = puzzle.words.map((item) => {
    const found = daily.found.includes(item.word);
    const visible = isVisibleWord(item);
    const display = found ? item.word : visible ? maskWord(item.word) : "LOCKED";
    return `
      <article class="word-slot ${found ? "found" : ""} ${visible ? "" : "locked"}">
        <strong>${display}</strong>
        <span>${found ? item.category : visible ? `${item.word.length} letters` : "Hidden"}</span>
      </article>
    `;
  }).join("");
}

function maskWord(word) {
  return [...word].map((letter, index) => {
    if (daily.revealed?.[word]?.includes(index)) return letter;
    return "•";
  }).join("");
}

function renderStats() {
  const foundCount = daily.found.length;
  const percent = Math.round((foundCount / puzzle.words.length) * 100);
  els.progressText.textContent = `${percent}%`;
  els.progressBar.style.width = `${percent}%`;
  els.score.textContent = daily.score;
  els.combo.textContent = `x${combo} combo`;
  els.hints.textContent = save.hints;
  els.streak.textContent = save.streak;
  els.level.textContent = save.level;
  els.xp.textContent = `${save.xp} XP`;
  els.bestScore.textContent = save.totals.bestScore;
  els.totalWords.textContent = save.totals.words;
  els.trophyTotal.textContent = save.achievements.length;
  els.puzzleTitle.textContent = puzzle.title;
  els.reward.textContent = save.lastReward === todayKey ? "Reward claimed" : "Daily reward ready";
}

function renderLeaderboard() {
  const rivals = [
    ["Nova", 1220], ["Pixel", 980], ["Zara", 760], ["Kai", 520]
  ];
  const rows = [...rivals, ["You", daily.score]].sort((a, b) => b[1] - a[1]).slice(0, 5);
  els.leaderboard.innerHTML = rows.map((row, index) => `
    <li class="${row[0] === "You" ? "you" : ""}">
      <span class="rank">${index + 1}</span>
      <span>${row[0]}</span>
      <strong>${row[1]}</strong>
    </li>
  `).join("");
}

function renderMetaViews() {
  const weekday = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const today = new Date();
  els.weekly.innerHTML = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(today);
    date.setDate(today.getDate() - today.getDay() + i);
    const key = date.toISOString().slice(0, 10);
    const complete = save.daily[key]?.completed;
    return `<article class="weekly-card ${complete ? "complete" : ""}"><span>${weekday[i]}</span><strong>${complete ? "Portal Charged" : "Realm Waiting"}</strong><span>${key}</span></article>`;
  }).join("");

  els.archive.innerHTML = Array.from({ length: 8 }, (_, i) => {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    const key = date.toISOString().slice(0, 10);
    const state = save.daily[key];
    return `<article class="archive-card ${state?.completed ? "complete" : ""}"><span>${key}</span><strong>${puzzles[Math.abs(hash(key)) % puzzles.length].title}</strong><span>${state ? `${state.found.length} words found` : "Unplayed"}</span></article>`;
  }).join("");

  els.badges.innerHTML = achievements.map(([id, title, copy, icon]) => {
    const unlocked = save.achievements.includes(id);
    return `<article class="badge-card ${unlocked ? "unlocked" : "locked"}"><div class="badge-icon">${icon}</div><strong>${title}</strong><span>${copy}</span></article>`;
  }).join("");

  els.themes.innerHTML = themes.map(([id, title, copy]) => {
    const locked = (id === "sunforge" && save.level < 2) || (id === "tideglass" && save.level < 4);
    return `<button class="theme-chip ${save.theme === id ? "active" : ""}" type="button" data-theme="${id}" ${locked ? "disabled" : ""}><strong>${title}</strong><span>${locked ? "Locked" : copy}</span></button>`;
  }).join("");
}

function refresh() {
  applyTheme();
  renderBoard();
  renderSlots();
  renderStats();
  renderLeaderboard();
  renderMetaViews();
  drawLinks();
}

function selectNode(id) {
  if (!availableNodeIds().has(id)) return;
  const last = selected[selected.length - 1];
  if (selected.includes(id)) {
    if (selected[selected.length - 2] === id) selected.pop();
    updateSelection();
    return;
  }
  if (last && !isLinked(last, id)) {
    miss("Letters must follow a glowing path.");
    return;
  }
  selected.push(id);
  playTone(420 + selected.length * 80, 0.04, "sine");
  updateSelection();
}

function updateSelection() {
  document.querySelectorAll(".letter-node").forEach((node) => {
    node.classList.toggle("selected", selected.includes(node.dataset.id));
  });
  const word = selected.map((id) => puzzle.nodes.find((node) => node[0] === id)[1]).join("");
  els.currentWord.textContent = word || "Choose a starting letter";
  drawLinks();
}

function submitSelection() {
  const word = selected.map((id) => puzzle.nodes.find((node) => node[0] === id)[1]).join("");
  const target = puzzle.words.find((item) => item.word === word);
  if (!target) {
    miss(word ? `${word} is not hidden in this portal.` : "Link letters to form a word.");
    return;
  }
  if (daily.found.includes(word)) {
    miss(`${word} is already glowing.`);
    return;
  }

  daily.found.push(word);
  const speedBonus = Math.max(0, 120 - Math.floor((Date.now() - startTime) / 1000));
  const points = word.length * 90 * combo + speedBonus;
  daily.score += points;
  save.xp += word.length * 12;
  save.totals.words += 1;
  combo += 1;
  levelLayer = Math.max(levelLayer, target.unlocks);
  daily.layer = levelLayer;
  hintPath = [];
  levelUpIfNeeded();
  updateStreak();
  unlockAchievement("first");
  if (combo >= 4) unlockAchievement("combo3");
  createParticlesForSelection();
  showToast(`+${points} points: ${word}`);
  playChord();
  selected = [];
  if (target.unlocks > daily.layer - 1) showUnlock();
  checkComplete();
  persist();
  refresh();
  updateSelection();
}

function miss(message) {
  misses += 1;
  combo = 1;
  showToast(message);
  playTone(150, 0.09, "sawtooth");
  selected = [];
  updateSelection();
  renderStats();
}

function pathForWord(word) {
  return [...word.toLowerCase()];
}

function checkComplete() {
  if (daily.found.length !== puzzle.words.length || daily.completed) return;
  daily.completed = true;
  save.totals.bestScore = Math.max(save.totals.bestScore, daily.score);
  save.hints += 1;
  unlockAchievement("perfect");
  if (daily.spentHints === 0) unlockAchievement("noHints");
  showAchievement("Portal Complete", "Bonus hint earned. The whole network is awake.");
}

function levelUpIfNeeded() {
  const nextLevel = Math.floor(save.xp / 150) + 1;
  if (nextLevel > save.level) {
    save.level = nextLevel;
    showAchievement("Level Up", `You reached level ${save.level}.`);
    playTone(740, 0.08, "triangle");
    if (save.level >= 3) unlockAchievement("level3");
  }
}

function updateStreak() {
  if (save.lastPlayed === todayKey) return;
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yKey = yesterday.toISOString().slice(0, 10);
  save.streak = save.lastPlayed === yKey ? save.streak + 1 : 1;
  save.lastPlayed = todayKey;
  if (save.streak >= 3) unlockAchievement("streak3");
}

function unlockAchievement(id) {
  if (save.achievements.includes(id)) return;
  save.achievements.push(id);
  const achievement = achievements.find((item) => item[0] === id);
  if (achievement) showAchievement(achievement[1], achievement[2]);
}

function showAchievement(title, copy) {
  els.achievement.innerHTML = `<strong>${title}</strong><span>${copy}</span>`;
  els.achievement.classList.add("show");
  clearTimeout(showAchievement.timer);
  showAchievement.timer = setTimeout(() => els.achievement.classList.remove("show"), 3200);
}

function showUnlock() {
  els.unlockFlash.classList.remove("show");
  void els.unlockFlash.offsetWidth;
  els.unlockFlash.classList.add("show");
}

function spendHint(type) {
  if (save.hints <= 0) {
    showToast("No hint charges left. Claim rewards or clear a portal.");
    return;
  }
  const target = puzzle.words.find((item) => !daily.found.includes(item.word) && isVisibleWord(item));
  if (!target) {
    showToast("Unlock more paths first.");
    return;
  }
  save.hints -= 1;
  daily.spentHints += 1;
  if (type === "category") {
    showToast(`Category: ${target.category}`);
  } else if (type === "path") {
    hintPath = pathForWord(target.word);
    showToast("A possible path is glowing gold.");
  } else {
    daily.revealed = daily.revealed || {};
    daily.revealed[target.word] = daily.revealed[target.word] || [];
    const next = [...target.word].findIndex((_, index) => !daily.revealed[target.word].includes(index));
    if (next >= 0) daily.revealed[target.word].push(next);
    showToast("A letter shimmered into view.");
  }
  persist();
  refresh();
}

function claimReward() {
  if (save.lastReward === todayKey) {
    showToast("Daily reward already claimed.");
    return;
  }
  save.lastReward = todayKey;
  save.hints += 1;
  save.xp += 40;
  levelUpIfNeeded();
  showAchievement("Daily Reward", "+1 hint and +40 XP added.");
  persist();
  refresh();
}

function switchView(view) {
  els.tabs.forEach((tab) => tab.classList.toggle("active", tab.dataset.view === view));
  els.panels.forEach((panel) => panel.classList.toggle("active", panel.dataset.viewPanel === view));
}

function cycleTheme() {
  const unlocked = themes.filter(([id]) => !(id === "sunforge" && save.level < 2) && !(id === "tideglass" && save.level < 4));
  const index = unlocked.findIndex(([id]) => id === save.theme);
  save.theme = unlocked[(index + 1) % unlocked.length][0];
  persist();
  refresh();
}

function applyTheme() {
  els.body.classList.remove("theme-sunforge", "theme-tideglass");
  if (save.theme !== "neon") els.body.classList.add(`theme-${save.theme}`);
}

function createParticlesForSelection() {
  selected.forEach((id) => {
    const node = document.querySelector(`[data-id="${id}"]`);
    if (!node) return;
    const rect = node.getBoundingClientRect();
    for (let i = 0; i < 8; i += 1) {
      const particle = document.createElement("span");
      particle.className = "particle";
      particle.style.left = `${rect.left + rect.width / 2}px`;
      particle.style.top = `${rect.top + rect.height / 2}px`;
      particle.style.setProperty("--dx", `${Math.cos(i) * (38 + Math.random() * 42)}px`);
      particle.style.setProperty("--dy", `${Math.sin(i) * (38 + Math.random() * 42)}px`);
      particle.style.setProperty("--particle", i % 2 ? "var(--gold)" : "var(--cyan)");
      document.body.appendChild(particle);
      particle.addEventListener("animationend", () => particle.remove());
    }
  });
}

function playTone(frequency, duration, type = "sine") {
  if (!soundOn) return;
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;
  const ctx = playTone.ctx || (playTone.ctx = new AudioContext());
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = frequency;
  gain.gain.setValueAtTime(0.045, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + duration);
}

function playChord() {
  [520, 660, 790].forEach((tone, index) => setTimeout(() => playTone(tone, 0.08, "triangle"), index * 45));
}

function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => els.toast.classList.remove("show"), 2300);
}

function nodeFromPoint(event) {
  const point = event.touches?.[0] || event;
  const element = document.elementFromPoint(point.clientX, point.clientY);
  return element?.closest?.(".letter-node");
}

function bindEvents() {
  els.board.addEventListener("pointerdown", (event) => {
    const node = event.target.closest(".letter-node");
    if (!node) return;
    dragging = true;
    selectNode(node.dataset.id);
  });

  window.addEventListener("pointermove", (event) => {
    if (!dragging) return;
    const node = nodeFromPoint(event);
    if (node) selectNode(node.dataset.id);
  });

  window.addEventListener("pointerup", () => {
    dragging = false;
  });

  els.clearPath.addEventListener("click", () => {
    selected = [];
    updateSelection();
  });
  els.submitWord.addEventListener("click", submitSelection);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Enter") submitSelection();
    if (event.key === "Escape") {
      selected = [];
      updateSelection();
    }
  });
  document.querySelector(".hint-row").addEventListener("click", (event) => {
    const button = event.target.closest("[data-hint]");
    if (button) spendHint(button.dataset.hint);
  });
  els.tabs.forEach((tab) => tab.addEventListener("click", () => switchView(tab.dataset.view)));
  els.claimReward.addEventListener("click", claimReward);
  els.soundToggle.addEventListener("click", () => {
    soundOn = !soundOn;
    els.soundToggle.textContent = soundOn ? "♪" : "×";
    showToast(soundOn ? "Sound on." : "Sound off.");
  });
  els.themeButton.addEventListener("click", cycleTheme);
  els.themes.addEventListener("click", (event) => {
    const button = event.target.closest("[data-theme]");
    if (!button || button.disabled) return;
    save.theme = button.dataset.theme;
    persist();
    refresh();
  });
}

function setupStars() {
  const canvas = els.starfield;
  const ctx = canvas.getContext("2d");
  const stars = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random(), r: Math.random() * 1.8 + 0.4, s: Math.random() * 0.35 + 0.08 }));
  function resize() {
    canvas.width = window.innerWidth * devicePixelRatio;
    canvas.height = window.innerHeight * devicePixelRatio;
  }
  function frame() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    stars.forEach((star) => {
      star.y += star.s / 1000;
      if (star.y > 1) star.y = 0;
      ctx.beginPath();
      ctx.fillStyle = `rgba(246, 251, 255, ${0.35 + Math.sin(Date.now() / 500 + star.x * 8) * 0.25})`;
      ctx.arc(star.x * canvas.width, star.y * canvas.height, star.r * devicePixelRatio, 0, Math.PI * 2);
      ctx.fill();
    });
    requestAnimationFrame(frame);
  }
  resize();
  window.addEventListener("resize", resize);
  frame();
}

function init() {
  refresh();
  bindEvents();
  setupStars();
  updateSelection();
}

init();
