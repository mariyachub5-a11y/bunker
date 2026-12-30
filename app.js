const MQTT_URL = "wss://broker.emqx.io:8084/mqtt";
const MQTT_CDN = atob("aHR0cHM6Ly9jZG5qcy5jbG91ZGZsYXJlLmNvbS9hamF4L2xpYnMvbXF0dC81LjE4LjEvbXF0dC5taW4uanM=");
const TOPIC_PREFIX = "bunker-ru-game-v3/";
const VOTE_SECONDS = 120;
const SKIP_TARGET = "__skip__";
const MIN_PLAYERS = 3;
const MAX_PLAYERS = 20;
const THEME_TRACKS = {
  winter: "winter.mp3",
  summer: "summer.mp3",
  normal: "normal.mp3"
};
const CATS = Array.of(
  Array.of("profession", "Профессия"),
  Array.of("biology", "Раса и пол"),
  Array.of("physique", "Телосложение"),
  Array.of("health", "Здоровье"),
  Array.of("trait", "Человеческая черта"),
  Array.of("hobby", "Хобби"),
  Array.of("phobia", "Фобия"),
  Array.of("baggage", "Багаж"),
  Array.of("fact", "Факт"),
  Array.of("special", "Особое условие")
);
const BUILTIN_SPECIALS = Array.of(
  "Поменяйся здоровьем с соседом",
  "Заставь игрока открыть случайную карту",
  "Иммунитет на этом голосовании",
  "Смени свой багаж на новый",
  "Посмотри закрытую профессию соседа",
  "Твой голос считается за два",
  "Отмени чужую способность",
  "Поменяйся хобби с любым игроком"
);
const BUILTIN_PHYSIQUE = Array.of(
  "Атлетичное",
  "Худощавое",
  "Плотное",
  "Коренастое",
  "Жилистое",
  "Крупное (под 120 кг)",
  "Хрупкое",
  "Сутулое",
  "Широкоплечее",
  "Полное",
  "Высокое (под 2 метра)",
  "Низкорослое"
);
const BUILTIN_TRAITS = Array.of(
  "Хладнокровный",
  "Вспыльчивый",
  "Упрямый",
  "Щедрый",
  "Мстительный",
  "Душа компании",
  "Подозрительный",
  "Спокойный как танк",
  "Болтливый",
  "Расчётливый",
  "Саркастичный",
  "Умеет мирить людей"
);
const DEFAULT_PACK = {
  title: "Базовый пак",
  races: Array.of("Человек"),
  catastrophes: Array.of(
    "Солнечная вспышка сожгла электросети на всей планете.",
    "Резкое похолодание опустило температуру до -45°C."
  ),
  catastropheStories: Array.of(
    "За три минуты погасли спутники, связь и подстанции. Города остались без воды и отопления, а на восстановление базовой инфраструктуры уйдут годы.",
    "Аномальный атмосферный фронт накрыл оба полушария за неделю. Снаружи выжить можно только в герметичных отапливаемых помещениях."
  ),
  bunkers: Array.of(
    "Старая ветка метро: герметичный тоннель и резервная скважина.",
    "Подземная школа: бетонные перекрытия и дизель-генератор."
  ),
  bunkerDetails: Array.of(
    {
      size: "240 м²",
      roomsCount: 5,
      rooms: "жилой отсек, медблок, склад пайков, насосная, мастерская",
      foodMonths: 14,
      foodText: "консервы, крупы и очищенная вода на 14 мес."
    },
    {
      size: "310 м²",
      roomsCount: 6,
      rooms: "2 спальни, столовая, генераторная, оранжерея, кладовая, шлюз",
      foodMonths: 18,
      foodText: "сублиматы, соленья и гидропоника на 18 мес."
    }
  ),
  bunkerStories: Array.of(
    "Гермодвери закрываются автоматически после отбора группы. Внутри придётся вручную следить за вентиляцией и распределять пайки.",
    "Бывшее учебное убежище переоборудовали под автономную базу. Дизеля хватит на год экономной работы, но каждый лишний человек ускоряет расход запасов."
  ),
  cards: {
    profession: Array.of("Электрик", "Хирург", "Агроном", "Повар", "Сварщик", "Учитель", "Слесарь", "Медсестра", "Инженер связи", "Водопроводчик"),
    biology: Array.of("Мужчина, 28 лет", "Женщина, 34 года", "Мужчина, 41 год", "Женщина, 23 года", "Мужчина, 19 лет", "Женщина, 52 года", "Мужчина, 36 лет", "Женщина, 29 лет"),
    physique: BUILTIN_PHYSIQUE,
    health: Array.of("Здоров", "Астма", "Близорукость", "Аллергия на пыль", "Крепкий иммунитет", "Болит колено", "Мигрени", "Низкое давление"),
    trait: BUILTIN_TRAITS,
    hobby: Array.of("Пчеловодство", "Ремонт радио", "Шитьё", "Рыбалка", "Садоводство", "Шахматы", "Кулинария", "Резьба по дереву"),
    phobia: Array.of("Клаустрофобия", "Боязнь темноты", "Боязнь крови", "Арахнофобия", "Высотобоязнь", "Нет фобии", "Боязнь воды", "Боязнь шума"),
    baggage: Array.of("Набор отвёрток", "Аптечка", "Фонарик", "Семена томатов", "Фильтр для воды", "Спальник", "Мультитул", "Спички"),
    fact: Array.of("Знает азбуку Морзе", "Варит мыло", "Знает грибы", "Водит грузовик", "Умеет паять", "Первая помощь", "Знает 3 языка", "Чинит замки"),
    special: BUILTIN_SPECIALS
  }
};

const byId = (id) => document.getElementById(id);
const el = (t, c, x) => {
  const n = document.createElement(t);
  if (c) n.className = c;
  if (x !== undefined) n.textContent = x;
  return n;
};

const clampPct = (val, fallback) => {
  const n = Number(val);
  if (Number.isNaN(n)) return fallback;
  return Math.min(100, Math.max(0, Math.round(n)));
};

let themeMode = localStorage.getItem("bunker_theme") || "auto";
let soundOn = localStorage.getItem("bunker_sound") !== "off";
let musicVolume = clampPct(localStorage.getItem("bunker_music_vol") ?? 35, 35);
let sfxVolume = clampPct(localStorage.getItem("bunker_sfx_vol") ?? 70, 70);
let bgAudio = null;
let currentTrackSrc = "";
let sfxCtx = null;

const getSfxCtx = () => {
  if (!soundOn || sfxVolume <= 0) return null;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (!sfxCtx) sfxCtx = new AC();
  if (sfxCtx.state === "suspended") sfxCtx.resume().catch(() => {});
  return sfxCtx;
};

const playSfxNote = (freq, endFreq, type, startOffset, dur, vol) => {
  const ctx = getSfxCtx();
  if (!ctx) return;
  const scaledVol = Math.max(0.0001, vol * (sfxVolume / 100));
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq && endFreq !== freq) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + dur);
  }
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(scaledVol, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + dur + 0.02);
};

const playClickSfx = (soft) => {
  if (!soundOn || sfxVolume <= 0) return;
  if (soft) {
    playSfxNote(460, 320, "triangle", 0, 0.05, 0.065);
  } else {
    playSfxNote(560, 230, "triangle", 0, 0.065, 0.095);
    playSfxNote(1120, 740, "sine", 0, 0.03, 0.032);
  }
};

const playWindowSfx = (kind) => {
  if (!soundOn || sfxVolume <= 0) return;
  if (kind === "win") {
    playSfxNote(392.0, 392.0, "triangle", 0, 0.18, 0.11);
    playSfxNote(493.88, 493.88, "triangle", 0.12, 0.2, 0.11);
    playSfxNote(587.33, 587.33, "triangle", 0.24, 0.24, 0.12);
    playSfxNote(783.99, 783.99, "sine", 0.38, 0.55, 0.13);
  } else if (kind === "lose") {
    playSfxNote(329.63, 311.13, "sawtooth", 0, 0.24, 0.07);
    playSfxNote(261.63, 246.94, "sawtooth", 0.2, 0.28, 0.07);
    playSfxNote(196.0, 146.83, "triangle", 0.42, 0.58, 0.12);
  } else if (kind === "kick") {
    playSfxNote(260, 175, "sawtooth", 0, 0.18, 0.065);
    playSfxNote(175, 110, "triangle", 0.16, 0.34, 0.11);
  } else if (kind === "safe") {
    playSfxNote(349.23, 349.23, "sine", 0, 0.16, 0.09);
    playSfxNote(440.0, 440.0, "triangle", 0.11, 0.28, 0.09);
  } else {
    playSfxNote(300, 440, "triangle", 0, 0.11, 0.08);
    playSfxNote(520, 620, "sine", 0.08, 0.16, 0.07);
  }
};

const getResolvedTheme = (mode) => {
  const m = new Date().getMonth();
  const autoSeason = m === 11 || m === 0 || m === 1 ? "winter" : "summer";
  return mode === "auto" ? autoSeason : mode;
};

const getTrackForTheme = (mode) => {
  const resolved = getResolvedTheme(mode);
  if (resolved === "winter") return THEME_TRACKS.winter;
  if (resolved === "summer") return THEME_TRACKS.summer;
  return THEME_TRACKS.normal;
};

const syncSettingsModalUi = () => {
  const mInput = byId("musicVolInput");
  const mVal = byId("musicVolVal");
  const sInput = byId("sfxVolInput");
  const sVal = byId("sfxVolVal");
  const muteBtn = byId("settingsMuteBtn");
  if (mInput) mInput.value = String(musicVolume);
  if (mVal) mVal.textContent = musicVolume + "%";
  if (sInput) sInput.value = String(sfxVolume);
  if (sVal) sVal.textContent = sfxVolume + "%";
  if (muteBtn) {
    muteBtn.textContent = soundOn ? "Звук: включён (выключить)" : "Звук: выключен (включить)";
    muteBtn.classList.toggle("sec", !soundOn);
  }
};

const ensureSettingsModal = () => {
  let modal = byId("settingsModal");
  if (modal) return modal;
  modal = el("div", "modal hide");
  modal.id = "settingsModal";
  const card = el("div", "modal-card");
  card.appendChild(el("h2", "", "Настройки звука"));

  const mLabel = el("label", "field-label");
  mLabel.append("Громкость музыки: ");
  const mVal = el("b", "", musicVolume + "%");
  mVal.id = "musicVolVal";
  mLabel.appendChild(mVal);
  card.appendChild(mLabel);

  const mInput = el("input");
  mInput.id = "musicVolInput";
  mInput.type = "range";
  mInput.min = "0";
  mInput.max = "100";
  mInput.value = String(musicVolume);
  mInput.addEventListener("input", (e) => {
    musicVolume = clampPct(e.target.value, 35);
    localStorage.setItem("bunker_music_vol", String(musicVolume));
    syncSettingsModalUi();
    if (bgAudio) {
      bgAudio.volume = musicVolume / 100;
      if (musicVolume === 0) bgAudio.pause();
      else if (soundOn && isMusicAllowedScreen() && bgAudio.paused) tryPlayBgAudio();
    } else if (soundOn && musicVolume > 0 && isMusicAllowedScreen()) {
      startMusic();
    }
  });
  card.appendChild(mInput);

  const sLabel = el("label", "field-label");
  sLabel.style.marginTop = "14px";
  sLabel.append("Громкость звуков (кнопки и окна): ");
  const sVal = el("b", "", sfxVolume + "%");
  sVal.id = "sfxVolVal";
  sLabel.appendChild(sVal);
  card.appendChild(sLabel);

  const sInput = el("input");
  sInput.id = "sfxVolInput";
  sInput.type = "range";
  sInput.min = "0";
  sInput.max = "100";
  sInput.value = String(sfxVolume);
  sInput.addEventListener("input", (e) => {
    sfxVolume = clampPct(e.target.value, 70);
    localStorage.setItem("bunker_sfx_vol", String(sfxVolume));
    syncSettingsModalUi();
});
sInput.addEventListener("change", () => {
playClickSfx(false);
});
card.appendChild(sInput);
const muteBtn = el("button", "", "");
muteBtn.id = "settingsMuteBtn";
muteBtn.type = "button";
muteBtn.style.marginTop = "16px";
muteBtn.addEventListener("click", () => {
soundOn = !soundOn;
localStorage.setItem("bunker_sound", soundOn ? "on" : "off");
updateSettingsBtn();
syncSettingsModalUi();
if (soundOn) {
playClickSfx(true);
startMusic();
} else {
stopMusic();
}
});
card.appendChild(muteBtn);
const testBtn = el("button", "sec", "Проверить звук окон");
testBtn.type = "button";
testBtn.addEventListener("click", () => playWindowSfx("safe"));
card.appendChild(testBtn);
const closeBtn = el("button", "sec", "Закрыть");
closeBtn.type = "button";
closeBtn.addEventListener("click", () => modal.classList.add("hide"));
card.appendChild(closeBtn);
modal.addEventListener("click", (e) => {
if (e.target === modal) modal.classList.add("hide");
});
modal.appendChild(card);
document.body.appendChild(modal);
syncSettingsModalUi();
return modal;
};
const ensureSettingsBtn = () => {
let btn = byId("soundToggleBtn");
if (!btn) {
const bar = document.querySelector(".theme-bar");
if (!bar) return null;
btn = el("button", "sound-btn");
btn.id = "soundToggleBtn";
btn.type = "button";
btn.addEventListener("click", (e) => {
e.stopPropagation();
const modal = ensureSettingsModal();
syncSettingsModalUi();
modal.classList.remove("hide");
playWindowSfx("modal");
});
bar.appendChild(btn);
}
return btn;
};
const updateSettingsBtn = () => {
const btn = ensureSettingsBtn();
if (!btn) return;
btn.textContent = soundOn ? "Настройки" : "Настройки (выкл)";
btn.classList.toggle("muted", !soundOn);
};
const isMusicAllowedScreen = () =>
!byId("homeScreen").classList.contains("hide") ||
!byId("lobbyScreen").classList.contains("hide");
const stopMusic = () => {
if (bgAudio) bgAudio.pause();
};
const tryPlayBgAudio = () => {
if (!bgAudio || !soundOn || musicVolume <= 0 || !isMusicAllowedScreen()) return;
bgAudio.muted = false;
bgAudio.volume = musicVolume / 100;
const p = bgAudio.play();
if (p && typeof p.catch === "function") p.catch(() => {});
};
const startMusic = () => {
if (!soundOn || musicVolume <= 0 || !isMusicAllowedScreen()) {
stopMusic();
return;
}
const src = getTrackForTheme(themeMode);
if (!bgAudio) {
bgAudio = new Audio();
bgAudio.autoplay = true;
bgAudio.loop = true;
bgAudio.preload = "auto";
bgAudio.setAttribute("playsinline", "");
bgAudio.addEventListener("canplay", () => {
if (bgAudio && bgAudio.paused) tryPlayBgAudio();
});
}
if (currentTrackSrc !== src) {
currentTrackSrc = src;
bgAudio.src = src;
bgAudio.currentTime = 0;
bgAudio.load();
}
tryPlayBgAudio();
};
const unlockAudioOnFirstGesture = () => {
if (soundOn && musicVolume > 0 && isMusicAllowedScreen() && (!bgAudio || bgAudio.paused)) {
startMusic();
}
};
Array.of("pointerdown", "keydown", "touchstart", "wheel").forEach((evt) => {
document.addEventListener(evt, unlockAudioOnFirstGesture, { passive: true });
});
window.addEventListener("DOMContentLoaded", () => {
if (soundOn && musicVolume > 0 && isMusicAllowedScreen()) startMusic();
});
window.addEventListener("load", () => {
if (soundOn && musicVolume > 0 && isMusicAllowedScreen()) startMusic();
});
const applyTheme = (mode) => {
themeMode = mode;
localStorage.setItem("bunker_theme", mode);
const resolved = getResolvedTheme(mode);
document.body.classList.toggle("theme-winter", resolved === "winter");
document.body.classList.toggle("theme-summer", resolved === "summer");
document.querySelectorAll(".theme-btn").forEach((btn) => {
btn.classList.toggle("active", btn.dataset.theme === mode);
});
updateSettingsBtn();
const layer = byId("seasonLayer");
layer.replaceChildren();
if (resolved === "winter") {
for (let i = 0; i < 28; i++) {
const p = el("span", "particle");
const size = 4 + Math.floor(Math.random() * 5);
p.style.width = size + "px";
p.style.height = size + "px";
p.style.left = Math.floor(Math.random() * 100) + "vw";
p.style.animationDuration = (7 + Math.random() * 7).toFixed(1) + "s";
p.style.animationDelay = (-Math.random() * 12).toFixed(1) + "s";
layer.appendChild(p);
}
} else if (resolved === "summer") {
for (let i = 0; i < 30; i++) {
const p = el("span", "particle");
const size = 2 + Math.floor(Math.random() * 3);
p.style.width = size * 3 + "px";
p.style.height = size + "px";
p.style.top = Math.floor(Math.random() * 100) + "vh";
p.style.left = "-12vw";
p.style.animationDuration = (3.8 + Math.random() * 4.5).toFixed(1) + "s";
p.style.animationDelay = (-Math.random() * 8).toFixed(1) + "s";
layer.appendChild(p);
}
}
if (soundOn && musicVolume > 0 && isMusicAllowedScreen()) startMusic();
};
document.addEventListener("click", (e) => {
const clickedBtn = e.target.closest("button, .file-btn");
if (clickedBtn && !clickedBtn.disabled && clickedBtn.id !== "soundToggleBtn") {
const isSoft = clickedBtn.classList.contains("theme-btn") || clickedBtn.classList.contains("tab");
playClickSfx(isSoft);
}
const btn = e.target.closest(".theme-btn");
if (btn && btn.dataset.theme) applyTheme(btn.dataset.theme);
if (soundOn && musicVolume > 0 && isMusicAllowedScreen() && (!bgAudio || bgAudio.paused)) {
startMusic();
}
});
applyTheme(themeMode);
let pack = DEFAULT_PACK;
try {
const s = JSON.parse(localStorage.getItem("bunker_pack") || "null");
if (s && s.cards && s.cards.profession) {
const savedRaces = Array.isArray(s.races) && s.races.length
? s.races
: (Array.isArray(s.identities) && s.identities.length ? s.identities : DEFAULT_PACK.races);
s.races = s.title === "Базовый пак" ? Array.of("Человек") : savedRaces;
if (!Array.isArray(s.cards.physique) || !s.cards.physique.length) {
Object.defineProperty(s.cards, "physique", { value: BUILTIN_PHYSIQUE, enumerable: true, configurable: true, writable: true });
}
if (!Array.isArray(s.cards.trait) || !s.cards.trait.length) {
Object.defineProperty(s.cards, "trait", { value: BUILTIN_TRAITS, enumerable: true, configurable: true, writable: true });
}
Object.defineProperty(s.cards, "special", { value: BUILTIN_SPECIALS, enumerable: true, configurable: true, writable: true });
pack = s;
}
} catch (e) {}
const myId = "u-" + Math.random().toString(36).slice(2, 9);
let myName = localStorage.getItem("bunker_name") || "";
let maxPlayers = Math.min(MAX_PLAYERS, Math.max(MIN_PLAYERS, Number(localStorage.getItem("bunker_max") || 6)));
let client = null, topic = "", isHost = false, roomCode = "";
let uiTimer = null, voteEndsAt = 0, lastSnap = null, lastBannerId = 0, bannerTimeout = null;
let lastEndingShownId = 0, pendingAbility = null, mySecretNote = "";
let hostState = null;
let localIntroClicked = false;
let lastIntroSyncAt = 0;
const hostHands = new Map();
byId("nameInput").value = myName;
byId("maxPlayersInput").value = String(maxPlayers);
byId("maxPlayersVal").textContent = String(maxPlayers);
const setMsg = (id, t, ok) => {
const b = byId(id);
b.className = "msg " + (ok ? "ok" : "err");
b.textContent = t;
};
const updPack = (overrideTitle) => {
const shownTitle = overrideTitle || pack.title;
byId("heroPackName").textContent = shownTitle;
const raceList = Array.isArray(pack.races) && pack.races.length ? pack.races : DEFAULT_PACK.races;
byId("packInfo").textContent =
"Сейчас выбран: " + pack.title + " (" + pack.cards.profession.length + " карт · рас: " + raceList.length + " · категорий: " + CATS.length + ")";
};
updPack();
const calcSeats = (totalPlayers) => {
if (totalPlayers <= 5) return 2;
if (totalPlayers <= 10) return 3;
return 4;
};
const roundQuota = (r) => (r === 1 ? 2 : 1);
const alivePlayers = (st) => st.players.filter((p) => !p.out);
const closedRegularCount = (hand) => hand.filter((c) => c.key !== "special" && !c.revealed).length;
const needsBioFirst = (round, hand) => {
if (round !== 1) return false;
const bio = hand.find((c) => c.key === "biology");
return Boolean(bio && !bio.revealed);
};
const shuffle = (a) => {
const b = a.slice();
for (let i = b.length - 1; i > 0; i--) {
const j = Math.floor(Math.random() * (i + 1));
const tmp = b.at(i);
b.splice(i, 1, b.at(j));
b.splice(j, 1, tmp);
}
return b;
};
const drawDeck = (items, count, allowRepeatWithoutNumber) => {
const res = new Array();
let round = 0;
while (res.length < count) {
round += 1;
shuffle(items).forEach((item) => {
if (res.length < count) {
const val = round === 1 || allowRepeatWithoutNumber ? item : item + " #" + round;
res.push(val);
}
});
}
return res;
};
const detectAbilityKind = (text) => {
const low = String(text).toLowerCase();
if (low.includes("багаж")) return "set_baggage";
if (low.includes("здоров")) return "swap_health";
if (low.includes("хобби")) return "swap_hobby";
if (low.includes("случайн") && low.includes("карт")) return "force_reveal";
if (low.includes("професс")) return "peek_profession";
if (low.includes("иммунитет")) return "immunity";
if (low.includes("двойн") || low.includes("за два")) return "double_vote";
if (low.includes("отмени")) return "cancel_buff";
return "custom";
};
const formatDuration = (sec) => {
const total = Math.max(1, Math.round(sec));
const m = Math.floor(total / 60);
const s = total % 60;
return m + " мин " + String(s).padStart(2, "0") + " сек";
};
const formatBunkerMeta = (w) =>
"Размер: " + w.size + " · Комнат: " + w.roomsCount + " (" + w.rooms + ") · Еда: " + w.foodText;
const showBanner = (banner) => {
if (!banner || !banner.id || banner.id === lastBannerId) return;
lastBannerId = banner.id;
const isKick = banner.kind === "kick";
const box = byId("voteBanner");
box.className = "banner " + (isKick ? "kick" : "safe");
byId("bannerTag").textContent = "Итог голосования";
byId("bannerTitle").textContent = banner.title;
byId("bannerSub").textContent = banner.sub || "";
playWindowSfx(isKick ? "kick" : "safe");
if (bannerTimeout) clearTimeout(bannerTimeout);
bannerTimeout = setTimeout(() => { box.classList.add("hide"); }, 3400);
};
const renderEndingModal = (ending) => {
if (!ending) return;
const card = byId("endingModal").querySelector(".modal-card");
card.classList.toggle("win", ending.survived);
card.classList.toggle("lose", !ending.survived);
byId("endingVerdict").textContent = ending.survived ? "Группа выжила" : "Группа не выжила";
byId("endingReason").textContent = ending.reason;
const pills = byId("endingWinners");
pills.replaceChildren();
ending.survivors.forEach((name) => pills.appendChild(el("span", "pill host", name)));
const details = byId("endingDetails");
details.replaceChildren();
const addRow = (cls, label, val) => {
const row = el("div", cls);
row.appendChild(el("div", "card-cat", label));
row.appendChild(el("div", "card-val", val));
details.appendChild(row);
};
addRow("world", "Время партии", ending.durationText + " · Раундов: " + ending.rounds);
addRow("world bunk", "Запас еды и воды", "Хватит примерно на " + ending.foodMonths + " мес.");
addRow(
"world",
"Продолжение рода",
ending.canContinue
? "Да (мужчин: " + ending.men + ", женщин: " + ending.women + ")"
: "Нет (мужчин: " + ending.men + ", женщин: " + ending.women + ")"
);
addRow(
"world bunk",
"Полезные предметы и навыки",
ending.usefulItems.length ? ending.usefulItems.join(", ") : "Особых полезных предметов не оказалось"
);
if (Array.isArray(ending.roster) && ending.roster.length) {
details.appendChild(el("h2", "table-head", "Все игроки и их характеристики"));
ending.roster.forEach((pl) => {
const pBox = el("div", pl.out ? "box dead" : "box");
const statusText = pl.out ? " (выбыл)" : " (в бункере)";
pBox.appendChild(el("h2", "", pl.name + statusText));
pl.cards.forEach((c) => {
pBox.appendChild(el("p", "", c.label + ": " + c.value));
});
details.appendChild(pBox);
});
}
byId("endingRestartBtn").classList.remove("hide");
byId("endingModal").classList.remove("hide");
playWindowSfx(ending.survived ? "win" : "lose");
};
const computeEnding = (st) => {
const survivors = alivePlayers(st);
const count = Math.max(1, survivors.length);
let bonusMonths = 0;
let men = 0;
let women = 0;
const usefulItems = new Array();
const foodWords = Array.of("агроном", "повар", "рыбалк", "садовод", "пчеловод", "семен", "фильтр", "гриб");
const utilityWords = Array.of("хирург", "медсестр", "первая помощь", "аптеч", "электр", "сварщ", "слесар", "отвёрт", "мультитул", "фонар", "спичк", "паять", "радио", "инженер", "водопровод", "грузовик");
survivors.forEach((p) => {
const hand = hostHands.get(p.id) || new Array();
hand.forEach((c) => {
const low = String(c.value).toLowerCase();
if (c.key === "biology") {
if (low.includes("мужч")) men += 1;
if (low.includes("женщ")) women += 1;
}
if (foodWords.some((w) => low.includes(w))) bonusMonths += 3;
if (
(c.key === "baggage" || c.key === "profession" || c.key === "hobby" || c.key === "fact") &&
(foodWords.some((w) => low.includes(w)) || utilityWords.some((w) => low.includes(w)))
) {
usefulItems.push(p.name + ": " + c.value);
}
});
});
const roster = st.players.map((p) => {
const hand = hostHands.get(p.id) || new Array();
return {
name: p.name,
out: Boolean(p.out),
cards: hand.map((c) => ({ label: c.label, value: c.value }))
};
});
const baseMonths = Number(st.world.foodMonths || 12);
const foodMonths = Math.max(2, Math.round((baseMonths * st.seats) / count) + bonusMonths);
const canContinue = men > 0 && women > 0;
const survived = foodMonths >= 12 && (canContinue || usefulItems.length >= 2);
const reason = survived
? "Запасов и навыков хватает, чтобы продержаться первый год и наладить быт."
: "Слишком мало еды или критических специалистов — убежище не выдержит долгую изоляцию.";
return {
id: Date.now(),
survived,
reason,
survivors: survivors.map((p) => p.name),
roster,
rounds: st.round,
durationText: formatDuration((Date.now() - (st.startedAt || Date.now())) / 1000),
foodMonths,
men,
women,
canContinue,
usefulItems: usefulItems.slice(0, 10)
};
};
const openAbilityModal = (cardIndex, card) => {
if (!lastSnap) return;
const kind = detectAbilityKind(card.value);
const others = lastSnap.players.filter((p) => !p.out && p.id !== myId);
pendingAbility = { index: cardIndex, kind, card };
byId("abilityTitle").textContent = card.value;
setMsg("abilityMsg", "", true);
const body = byId("abilityBody");
body.replaceChildren();
const needsTarget = Array.of("swap_health", "swap_hobby", "force_reveal", "peek_profession", "cancel_buff").includes(kind);
if (kind === "set_baggage") {
byId("abilityHint").textContent = "Впиши любой предмет, который заменит твою текущую карту багажа.";
const inp = el("input");
inp.id = "abilityTextInput";
inp.type = "text";
inp.maxLength = 60;
inp.placeholder = "Например: Генератор или Запас антибиотиков";
body.appendChild(inp);
} else if (kind === "custom") {
byId("abilityHint").textContent = "Опиши результат применения способности — он появится в общем логе стола.";
const inp = el("input");
inp.id = "abilityTextInput";
inp.type = "text";
inp.maxLength = 80;
inp.placeholder = "Что именно ты меняешь или делаешь";
body.appendChild(inp);
} else if (needsTarget) {
byId("abilityHint").textContent = "Выбери живого игрока, на которого сработает способность.";
const sel = el("select");
sel.id = "abilityTargetSelect";
others.forEach((p) => {
const opt = el("option", "", p.name);
opt.value = p.id;
sel.appendChild(opt);
});
body.appendChild(sel);
} else if (kind === "immunity") {
byId("abilityHint").textContent = "В ближайшем голосовании тебя не смогут выгнать, даже если наберёшь больше всех голосов.";
} else if (kind === "double_vote") {
byId("abilityHint").textContent = "В ближайшем голосовании твой голос засчитается сразу за два.";
}
byId("abilityModal").classList.remove("hide");
playWindowSfx("modal");
};
const closeAbilityModal = () => {
pendingAbility = null;
byId("abilityModal").classList.add("hide");
};
const swHome = (t) => {
byId("tabHostBtn").classList.toggle("active", t === "host");
byId("tabJoinBtn").classList.toggle("active", t === "join");
byId("hostPanel").classList.toggle("hide", t !== "host");
byId("joinPanel").classList.toggle("hide", t !== "join");
};
const show = (n) => {
byId("homeScreen").classList.toggle("hide", n !== "home");
byId("lobbyScreen").classList.toggle("hide", n !== "lobby");
byId("introScreen").classList.toggle("hide", n !== "intro");
byId("gameScreen").classList.toggle("hide", n !== "game");
if (n === "home" || n === "lobby") startMusic();
else stopMusic();
};
const applyPack = (d) => {
if (!d || !d.cards || !Array.isArray(d.catastrophes) || !d.catastrophes.length || !Array.isArray(d.bunkers) || !d.bunkers.length) {
throw new Error("Нужны непустые поля catastrophes, bunkers и cards.");
}
const normalizedCards = {};
for (const pair of CATS) {
const k = pair.at(0);
if (k === "special") {
Object.defineProperty(normalizedCards, "special", { value: BUILTIN_SPECIALS, enumerable: true, configurable: true, writable: true });
continue;
}
const desc = Object.getOwnPropertyDescriptor(d.cards, k);
if (k === "physique" && (!desc || !Array.isArray(desc.value) || !desc.value.length)) {
Object.defineProperty(normalizedCards, "physique", { value: BUILTIN_PHYSIQUE, enumerable: true, configurable: true, writable: true });
continue;
}
if (k === "trait" && (!desc || !Array.isArray(desc.value) || !desc.value.length)) {
Object.defineProperty(normalizedCards, "trait", { value: BUILTIN_TRAITS, enumerable: true, configurable: true, writable: true });
continue;
}
if (!desc || !Array.isArray(desc.value) || !desc.value.length) throw new Error("Пустая категория: " + k);
Object.defineProperty(normalizedCards, k, { value: desc.value, enumerable: true, configurable: true, writable: true });
}
const customRaces = Array.isArray(d.races) && d.races.length
? d.races
: (Array.isArray(d.identities) && d.identities.length ? d.identities : DEFAULT_PACK.races);
pack = {
title: d.title || "Личный пак",
races: customRaces,
catastrophes: d.catastrophes,
catastropheStories: Array.isArray(d.catastropheStories) ? d.catastropheStories : new Array(),
bunkers: d.bunkers,
bunkerDetails: Array.isArray(d.bunkerDetails) ? d.bunkerDetails : new Array(),
bunkerStories: Array.isArray(d.bunkerStories) ? d.bunkerStories : new Array(),
cards: normalizedCards
};
localStorage.setItem("bunker_pack", JSON.stringify(pack));
updPack();
if (isHost && hostState && hostState.phase === "lobby") broadcastLobby();
setMsg("packMsg", "Загружен пак: " + pack.title + " (" + CATS.length + " категорий карт)", true);
};
const makeCode = () => {
const c = "ABCDEFGHJKLMNPQRSTUVWXYZ";
let o = "";
for (let i = 0; i < 4; i++) o += c.charAt(Math.floor(Math.random() * c.length));
return o;
};
const readName = () => {
const v = byId("nameInput").value.trim();
if (!v) { setMsg("statusMsg", "Впиши имя.", false); return null; }
myName = v;
localStorage.setItem("bunker_name", v);
setMsg("statusMsg", "", true);
return v;
};
const loadMqtt = () => new Promise((res, rej) => {
if (window.mqtt && window.mqtt.connect) return res();
const s = document.createElement("script");
s.src = MQTT_CDN;
s.onload = res;
s.onerror = () => rej(new Error("Не загрузился модуль связи MQTT."));
document.head.appendChild(s);
});
const pub = (event, payload) => {
if (client && topic) client.publish(topic, JSON.stringify({ event, from: myId, payload }), { qos: 1 });
};
const renderLobby = (players, title, limit) => {
byId("roomCodeText").textContent = roomCode;
byId("heroPackName").textContent = title || pack.title;
byId("lobbyPackText").textContent = "Пак: " + title + " · В бункер попадут: " + calcSeats(Math.max(MIN_PLAYERS, players.length));
byId("playersCount").textContent = String(players.length);
byId("playersMax").textContent = String(limit);
byId("lobbyLimitWrap").classList.toggle("hide", !isHost);
byId("lobbyMaxInput").value = String(limit);
byId("lobbyMaxVal").textContent = String(limit);
const w = byId("lobbyPlayers");
w.replaceChildren();
players.forEach((p) => {
w.appendChild(el("span", p.isHost ? "pill host" : "pill", p.name + (p.isHost ? " (ведущий)" : "")));
});
const startBtn = byId("startBtn");
startBtn.classList.toggle("hide", !isHost);
startBtn.disabled = players.length < MIN_PLAYERS;
startBtn.textContent = players.length < MIN_PLAYERS
? "Нужно минимум " + MIN_PLAYERS + " игрока (сейчас " + players.length + ")"
: "Начать игру (" + players.length + " из " + limit + ")";
byId("waitHostHint").classList.toggle("hide", isHost);
};
const updateTimerUi = () => {
if (!isHost && lastSnap && lastSnap.phase === "intro" && Date.now() - lastIntroSyncAt >= 2000) {
lastIntroSyncAt = Date.now();
if (localIntroClicked && !lastSnap.introReady.includes(myId)) {
pub("introReady", { id: myId });
}
pub("sync", { id: myId });
}
if (!lastSnap || lastSnap.phase !== "voting") {
byId("timerBox").classList.add("hide");
return;
}
const left = Math.max(0, Math.ceil((voteEndsAt - Date.now()) / 1000));
const mm = String(Math.floor(left / 60)).padStart(2, "0");
const ss = String(left % 60).padStart(2, "0");
byId("timerBox").classList.remove("hide");
byId("timerBox").textContent = mm + ":" + ss;
if (isHost && left === 0 && hostState && hostState.phase === "voting") finishVoting();
};
const act = (type, extra) => {
const payload = Object.assign({ id: myId }, extra || {});
if (isHost) handleHostAction(type, payload);
else pub(type, payload);
};
const renderSnapshot = (snap) => {
lastSnap = snap;
voteEndsAt = snap.voteEndsAt || 0;
if (snap.packTitle) byId("heroPackName").textContent = snap.packTitle;
if (snap.banner) showBanner(snap.banner);
if (snap.phase === "intro") {
byId("endingModal").classList.add("hide");
show("intro");
byId("introCat").textContent = snap.world.catastrophe;
byId("introCatStory").textContent = snap.world.catastropheStory;
byId("introBunk").textContent = snap.world.bunker;
byId("introBunkMeta").textContent = formatBunkerMeta(snap.world);
byId("introBunkStory").textContent = snap.world.bunkerStory;
byId("introSeats").textContent = "Мест в бункере: " + snap.seats + " из " + snap.players.length + ". В 1-м раунде открываем 2 карты (карта пола обязательна), дальше — по 1. Способность можно применить в любой момент, кроме голосования.";
const ready = snap.introReady.includes(myId) || localIntroClicked;
byId("introReadyBtn").disabled = ready;
byId("introReadyBtn").textContent = ready ? "Ожидаем остальных..." : "Понятно, к 1-му раунду";
byId("introWaitText").textContent = "Готовы: " + snap.introReady.length + " из " + snap.players.length;
return;
}
localIntroClicked = false;
show("game");
byId("roundBadge").textContent = "Раунд " + snap.round + " · Мест в бункере: " + snap.seats;
byId("catText").textContent = snap.world.catastrophe;
byId("bunkText").textContent = snap.world.bunker;
byId("bunkMeta").textContent = formatBunkerMeta(snap.world);
byId("lastEvent").textContent = snap.notice || "";
byId("newRoundBtn").classList.toggle("hide", snap.phase !== "ended");
const rematchList = Array.isArray(snap.rematchReady) ? snap.rematchReady : new Array();
const rematchPressed = rematchList.includes(myId);
const rematchLabel = rematchPressed
? "Ждём остальных (" + rematchList.length + "/" + snap.players.length + ")"
: "Новая партия с этим составом (" + rematchList.length + "/" + snap.players.length + ")";
byId("newRoundBtn").textContent = rematchLabel;
byId("endingRestartBtn").textContent = rematchLabel;
byId("newRoundBtn").disabled = rematchPressed;
byId("endingRestartBtn").disabled = rematchPressed;
const secretBox = byId("secretBox");
secretBox.classList.toggle("hide", !mySecretNote);
secretBox.textContent = mySecretNote;
const me = snap.players.find((p) => p.id === myId) || { name: myName, out: false, openedThisRound: 0, roundGoal: 0, voted: false };
const aliveList = snap.players.filter((p) => !p.out);
const aliveCount = aliveList.length;
const doneRevealCount = aliveList.filter((p) => p.openedThisRound >= p.roundGoal).length;
const votedCount = aliveList.filter((p) => p.voted).length;
const allVoted = aliveCount > 0 && votedCount >= aliveCount;
byId("aliveCounter").textContent = aliveCount + "/" + snap.players.length;
if (snap.phase === "voting") {
byId("progressLabel").textContent = "Проголосовали";
byId("progressCounter").textContent = votedCount + "/" + aliveCount;
} else if (snap.phase === "reveal") {
byId("progressLabel").textContent = "Открыли норму";
byId("progressCounter").textContent = doneRevealCount + "/" + aliveCount;
} else {
byId("progressLabel").textContent = "В бункере";
byId("progressCounter").textContent = aliveCount + "/" + snap.seats;
}
if (snap.phase === "reveal") {
byId("phaseTitle").textContent = "Открытие карт";
byId("phaseHint").textContent = "Когда все живые игроки выполнят норму раунда, автоматически начётся голосование на 2 минуты.";
} else if (snap.phase === "voting") {
byId("phaseTitle").textContent = "Голосование (" + votedCount + " из " + aliveCount + ")";
byId("phaseHint").textContent = "Выбери кандидата на изгнание или проголосуй за скип. Способности во время голосования недоступны.";
} else {
byId("phaseTitle").textContent = "Игра окончена";
byId("phaseHint").textContent = "В бункер попали оставшиеся выжившие.";
}
byId("skipVoteBtn").classList.toggle("hide", !(snap.phase === "voting" && allVoted));
byId("voteBox").classList.toggle("hide", snap.phase !== "voting");
if (snap.phase === "voting") {
const vl = byId("voteList");
vl.replaceChildren();
aliveList.forEach((p) => {
const btn = el("button", p.id === myId ? "sec" : "", p.name + " — голосов: " + p.votes);
btn.type = "button";
btn.disabled = Boolean(me.out || me.voted || p.id === myId);
btn.addEventListener("click", () => act("vote", { target: p.id }));
vl.appendChild(btn);
});
const skipBtn = el("button", "sec", "Скип (никого не кикать) — голосов: " + (snap.skipVotes || 0));
skipBtn.type = "button";
skipBtn.disabled = Boolean(me.out || me.voted);
skipBtn.addEventListener("click", () => act("vote", { target: SKIP_TARGET }));
vl.appendChild(skipBtn);
}
byId("endBox").classList.toggle("hide", snap.phase !== "ended");
if (snap.phase === "ended" && snap.ending) {
const wl = byId("winnersList");
wl.replaceChildren();
snap.ending.survivors.forEach((name) => wl.appendChild(el("span", "pill host", name)));
if (snap.ending.id !== lastEndingShownId) {
lastEndingShownId = snap.ending.id;
renderEndingModal(snap.ending);
}
}
const mustOpenBio = needsBioFirst(snap.round, snap.hand);
const leftQuota = Math.max(0, me.roundGoal - me.openedThisRound);
byId("myQuotaText").textContent = me.out
? "Ты выбыл из отбора и наблюдаешь за столом."
: snap.phase === "reveal"
? (mustOpenBio && leftQuota > 0
? "В 1-м раунде сначала обязательно открой карту «Раса и пол» (осталось карт: " + leftQuota + " из " + me.roundGoal + ")."
: "В этом раунде осталось открыть обычных карт: " + leftQuota + " из " + me.roundGoal)
: snap.phase === "voting"
? "Идёт голосование — применение способностей приостановлено."
: "Партия завершена.";
const list = byId("myCardsList");
list.replaceChildren();
snap.hand.forEach((c, i) => {
const isSpec = c.key === "special";
const blockedByBio = !isSpec && c.key !== "biology" && mustOpenBio;
const card = el("div", "card" + (c.revealed ? " open" : "") + (isSpec ? " special" : ""));
const catLabel = c.label + (c.key === "biology" && snap.round === 1 && !c.revealed ? " · обязательно" : "");
card.appendChild(el("div", "card-cat", catLabel));
card.appendChild(el("div", "card-val", c.value));
const btnText = c.revealed
? (isSpec ? "Способность применена" : "Открыта на столе")
: (isSpec
? (snap.phase === "voting" ? "Нельзя во время голосования" : "Применить способность")
: (blockedByBio ? "Сначала открой «Раса и пол»" : "Открыть для всех"));
const btn = el("button", isSpec ? "spec" : "", btnText);
btn.type = "button";
const canRevealRegular = !isSpec && !me.out && snap.phase === "reveal" && !c.revealed && leftQuota > 0 && !blockedByBio;
const canUseSpec = isSpec && !me.out && snap.phase === "reveal" && !c.revealed;
btn.disabled = !(canRevealRegular || canUseSpec);
btn.addEventListener("click", () => {
if (isSpec) openAbilityModal(i, c);
else act("reveal", { index: i });
});
card.appendChild(btn);
list.appendChild(card);
});
const table = byId("tablePlayers");
table.replaceChildren();
snap.players.forEach((p) => {
const box = el("div", p.out ? "box dead" : "box");
const flags = new Array();
if (p.immune) flags.push("иммунитет");
if (p.doubleVote) flags.push("голос ×2");
const badgeText = flags.length ? " (" + flags.join(", ") + ")" : "";
const status = p.out ? " (выбыл)" : (snap.phase === "reveal" ? " · " + p.openedThisRound + "/" + p.roundGoal : "");
box.appendChild(el("h2", "", p.name + status + badgeText));
if (!p.opened.length) box.appendChild(el("p", "muted", "Пока ничего не открыто"));
else p.opened.forEach((c) => box.appendChild(el("p", "", c.label + ": " + c.value)));
table.appendChild(box);
});
updateTimerUi();
};
const broadcastLobby = () => {
renderLobby(hostState.players, pack.title, hostState.maxPlayers);
pub("lobby", { players: hostState.players, packTitle: pack.title, maxPlayers: hostState.maxPlayers });
};
const broadcastState = () => {
const skipVotes = Object.entries(hostState.votes).reduce((sum, entry) => {
if (entry.at(1) !== SKIP_TARGET) return sum;
const voter = hostState.players.find((x) => x.id === entry.at(0));
return sum + (voter && voter.doubleVote ? 2 : 1);
}, 0);
const pubPlayers = hostState.players.map((p) => {
const hand = hostHands.get(p.id) || new Array();
const votes = Object.entries(hostState.votes).reduce((sum, entry) => {
if (entry.at(1) !== p.id) return sum;
const voter = hostState.players.find((x) => x.id === entry.at(0));
return sum + (voter && voter.doubleVote ? 2 : 1);
}, 0);
return {
id: p.id,
name: p.name,
out: Boolean(p.out),
immune: Boolean(p.immune),
doubleVote: Boolean(p.doubleVote),
openedThisRound: p.openedThisRound,
roundGoal: p.roundGoal,
voted: Boolean(Object.getOwnPropertyDescriptor(hostState.votes, p.id)),
votes,
opened: hand.filter((c) => c.revealed).map((c) => ({ key: c.key, label: c.label, value: c.value }))
};
});
hostState.players.forEach((p) => {
const snap = {
packTitle: pack.title,
phase: hostState.phase,
round: hostState.round,
seats: hostState.seats,
world: hostState.world,
introReady: hostState.introReady,
rematchReady: hostState.rematchReady || new Array(),
voteEndsAt: hostState.voteEndsAt,
skipVotes,
notice: hostState.notice,
banner: hostState.banner || null,
ending: hostState.ending || null,
players: pubPlayers,
hand: hostHands.get(p.id) || new Array()
};
if (p.id === myId) renderSnapshot(snap);
else pub("state", { to: p.id, snap });
});
};
const beginRound = (num) => {
hostState.phase = "reveal";
hostState.round = num;
hostState.votes = {};
const q = roundQuota(num);
alivePlayers(hostState).forEach((p) => {
p.openedThisRound = 0;
const avail = closedRegularCount(hostHands.get(p.id) || new Array());
p.roundGoal = Math.min(q, avail);
});
if (alivePlayers(hostState).every((p) => p.roundGoal === 0)) startVoting();
};
const startVoting = () => {
hostState.phase = "voting";
hostState.votes = {};
hostState.voteEndsAt = Date.now() + VOTE_SECONDS * 1000;
hostState.notice = "Все карты раунда открыты — идёт голосование (2 минуты).";
};
const finishVoting = () => {
const alive = alivePlayers(hostState);
const tally = new Map();
alive.forEach((p) => tally.set(p.id, 0));
let skipTotal = 0;
Object.entries(hostState.votes).forEach((entry) => {
const voter = hostState.players.find((x) => x.id === entry.at(0));
const target = entry.at(1);
const weight = voter && voter.doubleVote ? 2 : 1;
if (target === SKIP_TARGET) skipTotal += weight;
else if (tally.has(target)) tally.set(target, tally.get(target) + weight);
});
const eligible = alive.filter((p) => !p.immune);
let maxPlayerVotes = 0;
eligible.forEach((p) => {
const v = tally.get(p.id) || 0;
if (v > maxPlayerVotes) maxPlayerVotes = v;
});
const skipWins = skipTotal > 0 && skipTotal >= maxPlayerVotes;
const leaders = !skipWins && maxPlayerVotes > 0
? eligible.filter((p) => (tally.get(p.id) || 0) === maxPlayerVotes)
: new Array();
if (leaders.length === 1) {
const kicked = leaders.at(0);
kicked.out = true;
hostState.notice = "Кикнули игрока: " + kicked.name + ".";
hostState.banner = {
id: Date.now(),
kind: "kick",
title: "Кикнули: " + kicked.name,
sub: "Этот игрок остаётся снаружи бункера."
};
} else {
hostState.notice = "Никого не кикнули.";
hostState.banner = {
id: Date.now(),
kind: "safe",
title: "Никого не кикнули",
sub: skipWins ? "Большинство проголосовало за скип." : "Голоса разделились или сработал иммунитет."
};
}
alive.forEach((p) => {
p.immune = false;
p.doubleVote = false;
});
if (alivePlayers(hostState).length <= hostState.seats) {
hostState.phase = "ended";
hostState.rematchReady = new Array();
hostState.ending = computeEnding(hostState);
} else {
beginRound(hostState.round + 1);
}
broadcastState();
};
const sendSecret = (playerId, text) => {
if (playerId === myId) {
mySecretNote = text;
} else {
pub("secret", { to: playerId, text });
}
};
const handleHostAction = (type, p) => {
if (!hostState) return;
if (type === "introReady" && hostState.phase === "intro") {
if (!hostState.introReady.includes(p.id)) hostState.introReady.push(p.id);
if (hostState.introReady.length >= hostState.players.length) {
hostState.notice = "Раунд 1 начался: открой 2 карты (карта пола обязательна).";
beginRound(1);
broadcastState();
setTimeout(() => {
if (hostState && hostState.phase === "reveal") broadcastState();
}, 600);
} else {
broadcastState();
}
} else if (type === "rematch" && hostState.phase === "ended") {
if (!Array.isArray(hostState.rematchReady)) hostState.rematchReady = new Array();
if (!hostState.rematchReady.includes(p.id)) hostState.rematchReady.push(p.id);
if (hostState.rematchReady.length >= hostState.players.length) {
returnToLobby();
} else {
broadcastState();
}
} else if (type === "reveal") {
const pl = hostState.players.find((x) => x.id === p.id);
const hand = hostHands.get(p.id) || new Array();
const card = hand.at(p.index);
if (!pl || pl.out || !card || card.revealed) return;
if (card.key === "special") {
if (hostState.phase !== "reveal") return;
const kind = p.kind || detectAbilityKind(card.value);
const target = hostState.players.find((x) => x.id === p.target && !x.out && x.id !== pl.id);
const targetHand = target ? (hostHands.get(target.id) || new Array()) : new Array();
if (kind === "set_baggage") {
const customItem = String(p.text || "").trim().slice(0, 60);
if (!customItem) return;
const bag = hand.find((c) => c.key === "baggage");
if (bag) bag.value = customItem;
hostState.notice = pl.name + " сменил свой багаж на: «" + customItem + "».";
} else if (kind === "swap_health" && target) {
const myCard = hand.find((c) => c.key === "health");
const tgCard = targetHand.find((c) => c.key === "health");
if (myCard && tgCard) {
const tmp = myCard.value;
myCard.value = tgCard.value;
tgCard.value = tmp;
}
hostState.notice = pl.name + " поменялся картой здоровья с " + target.name + ".";
} else if (kind === "swap_hobby" && target) {
const myCard = hand.find((c) => c.key === "hobby");
const tgCard = targetHand.find((c) => c.key === "hobby");
if (myCard && tgCard) {
const tmp = myCard.value;
myCard.value = tgCard.value;
tgCard.value = tmp;
}
hostState.notice = pl.name + " поменялся хобби с " + target.name + ".";
} else if (kind === "force_reveal" && target) {
const closed = targetHand.filter((c) => c.key !== "special" && !c.revealed);
if (closed.length) {
const picked = closed.at(Math.floor(Math.random() * closed.length));
picked.revealed = true;
hostState.notice = pl.name + " заставил " + target.name + " открыть карту «" + picked.label + ": " + picked.value + "».";
} else {
hostState.notice = pl.name + " проверил " + target.name + ", но все обычные карты уже открыты.";
}
} else if (kind === "peek_profession" && target) {
const prof = targetHand.find((c) => c.key === "profession");
if (prof) sendSecret(pl.id, "Секретная разведка: профессия " + target.name + " — «" + prof.value + "».");
hostState.notice = pl.name + " тайно узнал профессию игрока " + target.name + ".";
} else if (kind === "immunity") {
pl.immune = true;
hostState.notice = pl.name + " активировал иммунитет на ближайшее голосование.";
} else if (kind === "double_vote") {
pl.doubleVote = true;
hostState.notice = pl.name + " активировал двойной голос на ближайшее голосование.";
} else if (kind === "cancel_buff" && target) {
target.immune = false;
target.doubleVote = false;
hostState.notice = pl.name + " отменил активные эффекты игрока " + target.name + ".";
} else {
const note = String(p.text || "").trim().slice(0, 80);
hostState.notice = pl.name + " применил способность: «" + card.value + "»" + (note ? " — " + note : ".");
}
card.revealed = true;
broadcastState();
return;
}
if (hostState.phase !== "reveal" || pl.openedThisRound >= pl.roundGoal) return;
if (card.key !== "biology" && needsBioFirst(hostState.round, hand)) return;
card.revealed = true;
pl.openedThisRound += 1;
if (alivePlayers(hostState).every((x) => x.openedThisRound >= x.roundGoal)) startVoting();
broadcastState();
} else if (type === "vote" && hostState.phase === "voting") {
const voter = hostState.players.find((x) => x.id === p.id);
if (!voter || voter.out || Object.getOwnPropertyDescriptor(hostState.votes, voter.id)) return;
if (p.target === SKIP_TARGET) {
Object.defineProperty(hostState.votes, voter.id, { value: SKIP_TARGET, enumerable: true, configurable: true, writable: true });
broadcastState();
return;
}
const target = hostState.players.find((x) => x.id === p.target && !x.out);
if (!target || voter.id === target.id) return;
Object.defineProperty(hostState.votes, voter.id, { value: target.id, enumerable: true, configurable: true, writable: true });
broadcastState();
} else if (type === "skipVote" && hostState.phase === "voting") {
if (alivePlayers(hostState).every((x) => Boolean(Object.getOwnPropertyDescriptor(hostState.votes, x.id)))) finishVoting();
}
};
const returnToLobby = () => {
if (!isHost || !hostState) return;
hostState.phase = "lobby";
hostState.round = 0;
hostState.votes = {};
hostState.voteEndsAt = 0;
hostState.introReady = new Array();
hostState.rematchReady = new Array();
hostState.notice = "";
hostState.banner = null;
hostState.ending = null;
localIntroClicked = false;
mySecretNote = "";
lastEndingShownId = 0;
byId("endingModal").classList.add("hide");
byId("voteBanner").classList.add("hide");
show("lobby");
broadcastLobby();
};
const startGame = () => {
if (!isHost) return;
if (hostState.players.length < MIN_PLAYERS) {
alert("Для старта нужно минимум " + MIN_PLAYERS + " игрока.");
return;
}
const n = hostState.players.length;
const decks = new Map();
for (const pair of CATS) {
const k = pair.at(0);
const desc = Object.getOwnPropertyDescriptor(pack.cards, k);
const source = k === "special"
? BUILTIN_SPECIALS
: (desc && Array.isArray(desc.value) && desc.value.length
? desc.value
: (k === "physique" ? BUILTIN_PHYSIQUE : BUILTIN_TRAITS));
decks.set(k, drawDeck(source, n, k === "special"));
}
const raceSource = Array.isArray(pack.races) && pack.races.length ? pack.races : DEFAULT_PACK.races;
const raceDeck = drawDeck(raceSource, n, true);
const catIdx = Math.floor(Math.random() * pack.catastrophes.length);
const bunkIdx = Math.floor(Math.random() * pack.bunkers.length);
const catText = pack.catastrophes.at(catIdx);
const bunkText = pack.bunkers.at(bunkIdx);
const detailsList = pack.bunkerDetails && pack.bunkerDetails.length ? pack.bunkerDetails : DEFAULT_PACK.bunkerDetails;
const detail = detailsList.at(bunkIdx % detailsList.length);
hostState.world = {
catastrophe: catText,
catastropheStory: (pack.catastropheStories && pack.catastropheStories.at(catIdx)) || "Связь с внешним миром прервана. Группе предстоит доказать, кто способен пережить последствия катастрофы: " + catText,
bunker: bunkText,
bunkerStory: (pack.bunkerStories && pack.bunkerStories.at(bunkIdx)) || "Гермозатвор рассчитан только на часть группы. Внутри придётся делить ресурсы и чинить системы: " + bunkText,
size: detail.size || "220 м²",
roomsCount: detail.roomsCount || 5,
rooms: detail.rooms || "спальня, кухня, склад, медблок, генераторная",
foodMonths: Number(detail.foodMonths || 12),
foodText: detail.foodText || "базовый запас пайков и воды на 12 мес."
};
hostState.seats = calcSeats(n);
hostState.phase = "intro";
hostState.round = 0;
hostState.startedAt = Date.now();
hostState.introReady = new Array();
hostState.rematchReady = new Array();
hostState.votes = {};
hostState.voteEndsAt = 0;
hostState.notice = "";
hostState.banner = null;
hostState.ending = null;
localIntroClicked = false;
mySecretNote = "";
lastEndingShownId = 0;
hostHands.clear();
hostState.players.forEach((p, idx) => {
p.out = false;
p.immune = false;
p.doubleVote = false;
p.openedThisRound = 0;
p.roundGoal = 2;
hostHands.set(
p.id,
CATS.map((pair) => {
const k = pair.at(0);
const label = pair.at(1);
const rawVal = decks.get(k).at(idx);
const value = k === "biology" ? raceDeck.at(idx) + " (" + rawVal + ")" : rawVal;
return { key: k, label, value, revealed: false };
})
);
});
broadcastState();
};
const leave = () => {
if (client) { client.end(true); client = null; }
hostState = null;
lastSnap = null;
lastBannerId = 0;
lastEndingShownId = 0;
localIntroClicked = false;
mySecretNote = "";
updPack();
closeAbilityModal();
byId("endingModal").classList.add("hide");
byId("voteBanner").classList.add("hide");
show("home");
};
const openRoom = async (hostMode, code) => {
if (!readName()) return;
setMsg("statusMsg", hostMode ? "Создаём комнату..." : "Подключаемся...", true);
try { await loadMqtt(); } catch (e) { setMsg("statusMsg", e.message, false); return; }
if (client) { client.end(true); client = null; }
isHost = hostMode;
roomCode = code;
topic = TOPIC_PREFIX + roomCode;
client = window.mqtt.connect(MQTT_URL, { clientId: "bunker_" + myId + "_" + Math.floor(Math.random() * 9999), clean: true });
client.on("connect", () => {
client.subscribe(topic, (err) => {
if (err) { setMsg("statusMsg", "Ошибка подписки на комнату.", false); return; }
if (isHost) {
hostState = {
players: Array.of({ id: myId, name: myName, isHost: true }),
phase: "lobby",
maxPlayers
};
setMsg("statusMsg", "", true);
show("lobby");
renderLobby(hostState.players, pack.title, hostState.maxPlayers);
} else {
pub("join", { id: myId, name: myName });
}
});
});
client.on("message", (_t, raw) => {
let msg;
try { msg = JSON.parse(raw.toString()); } catch (e) { return; }
if (!msg || msg.from === myId) return;
const p = msg.payload || {};
if (isHost && hostState) {
if (msg.event === "join" && hostState.phase === "lobby") {
if (!hostState.players.some((x) => x.id === p.id)) {
if (hostState.players.length >= hostState.maxPlayers) {
pub("roomFull", { to: p.id, max: hostState.maxPlayers });
return;
}
hostState.players.push({ id: p.id, name: String(p.name || "Игрок").slice(0, 18), isHost: false });
}
broadcastLobby();
} else if (msg.event === "bye") {
hostState.players = hostState.players.filter((x) => x.id !== p.id);
if (hostState.phase === "lobby") broadcastLobby();
else {
if (hostState.phase !== "ended" && hostState.phase !== "intro" && alivePlayers(hostState).length <= hostState.seats) {
hostState.phase = "ended";
hostState.rematchReady = new Array();
hostState.ending = computeEnding(hostState);
}
broadcastState();
}
} else if (msg.event === "sync") {
if (hostState.phase === "lobby") broadcastLobby();
else broadcastState();
} else if (Array.of("introReady", "reveal", "vote", "skipVote", "rematch").includes(msg.event)) {
handleHostAction(msg.event, p);
}
} else {
if (msg.event === "roomFull" && p.to === myId) {
leave();
setMsg("statusMsg", "Комната заполнена (лимит: " + p.max + ").", false);
} else if (msg.event === "secret" && p.to === myId) {
mySecretNote = String(p.text || "");
if (lastSnap) renderSnapshot(lastSnap);
} else if (msg.event === "lobby") {
setMsg("statusMsg", "", true);
localIntroClicked = false;
byId("endingModal").classList.add("hide");
show("lobby");
renderLobby(p.players, p.packTitle, p.maxPlayers || MAX_PLAYERS);
} else if (msg.event === "state" && p.to === myId) {
renderSnapshot(p.snap);
}
}
});
client.on("error", () => setMsg("statusMsg", "Нет связи с сервером комнат.", false));
};
if (!uiTimer) uiTimer = setInterval(updateTimerUi, 500);
byId("abilityCancelBtn").addEventListener("click", closeAbilityModal);
byId("abilityConfirmBtn").addEventListener("click", () => {
if (!pendingAbility) return;
const index = pendingAbility.index;
const kind = pendingAbility.kind;
const extra = { index, kind };
const textEl = byId("abilityTextInput");
const targetEl = byId("abilityTargetSelect");
if (kind === "set_baggage") {
const val = textEl ? textEl.value.trim() : "";
if (!val) {
setMsg("abilityMsg", "Впиши название нового багажа.", false);
return;
}
extra.text = val;
} else if (kind === "custom") {
extra.text = textEl ? textEl.value.trim() : "";
} else if (targetEl) {
extra.target = targetEl.value;
}
closeAbilityModal();
act("reveal", extra);
});
byId("endingCloseBtn").addEventListener("click", () => byId("endingModal").classList.add("hide"));
byId("endingRestartBtn").addEventListener("click", () => act("rematch"));
byId("openEndingBtn").addEventListener("click", () => {
if (lastSnap && lastSnap.ending) renderEndingModal(lastSnap.ending);
});
byId("maxPlayersInput").addEventListener("input", (e) => {
maxPlayers = Math.min(MAX_PLAYERS, Math.max(MIN_PLAYERS, Number(e.target.value)));
byId("maxPlayersVal").textContent = String(maxPlayers);
localStorage.setItem("bunker_max", String(maxPlayers));
});
byId("lobbyMaxInput").addEventListener("input", (e) => {
const val = Math.min(MAX_PLAYERS, Math.max(MIN_PLAYERS, Number(e.target.value)));
maxPlayers = val;
localStorage.setItem("bunker_max", String(val));
if (isHost && hostState && hostState.phase === "lobby") {
hostState.maxPlayers = Math.max(val, hostState.players.length);
broadcastLobby();
}
});
byId("tabHostBtn").addEventListener("click", () => swHome("host"));
byId("tabJoinBtn").addEventListener("click", () => swHome("join"));
byId("loadTextBtn").addEventListener("click", () => {
try { applyPack(JSON.parse(byId("jsonText").value)); }
catch (e) { setMsg("packMsg", e.message, false); }
});
byId("createBtn").addEventListener("click", () => openRoom(true, makeCode()));
byId("joinBtn").addEventListener("click", () => {
const code = byId("codeInput").value.trim().toUpperCase();
if (code.length !== 4) { setMsg("statusMsg", "Нужны 4 буквы кода.", false); return; }
openRoom(false, code);
});
byId("startBtn").addEventListener("click", startGame);
byId("newRoundBtn").addEventListener("click", () => act("rematch"));
byId("introReadyBtn").addEventListener("click", () => {
localIntroClicked = true;
byId("introReadyBtn").disabled = true;
byId("introReadyBtn").textContent = "Ожидаем остальных...";
act("introReady");
});
byId("skipVoteBtn").addEventListener("click", () => act("skipVote"));
byId("leaveLobbyBtn").addEventListener("click", () => { if (!isHost) pub("bye", { id: myId }); leave(); });
byId("leaveGameBtn").addEventListener("click", () => { if (!isHost) pub("bye", { id: myId }); leave(); });
byId("fileInput").addEventListener("change", (e) => {
const f = e.target.files.item(0);
if (!f) return;
const r = new FileReader();
r.onload = () => {
try { applyPack(JSON.parse(r.result)); }
catch (err) { setMsg("packMsg", err.message, false); }
};
r.readAsText(f);
});