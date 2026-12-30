(() => {
  const BS = String.fromCharCode(92);
  const STORE_KEY = "bunker_thermostat9_v6";
  const CHANNEL_NAME = "term95_lobby_vote_v1";
  const SLASHES = ["|", "/", "-", BS];

  const MEDIA = {
    windowOpen: "media/window.mp3",
    loadLoop: "media/load.mp3",
    error: "media/type.mp3",
    type: "media/error.mp3",
    goodImg: "media/good.jpeg",
    badImg: "media/bad.jpeg"
  };

  const LOAD_CLIP_START = 0.0;
  const LOAD_CLIP_DURATION = 2.0;
  const TYPE_CLIP_START = 0.0;
  const TYPE_CLIP_DURATION = 0.07;

  let lastTypeAt = 0;
  function playAudio(src, volume, throttleMs) {
    const now = Date.now();
    if (throttleMs && now - lastTypeAt < throttleMs) return;
    if (throttleMs) lastTypeAt = now;
    try {
      const a = new Audio(src);
      a.volume = volume === undefined ? 0.55 : volume;
      if (src === MEDIA.type) a.currentTime = TYPE_CLIP_START;
      const p = a.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
      if (src === MEDIA.type) {
        setTimeout(() => {
          try {
            a.pause();
            a.currentTime = TYPE_CLIP_START;
          } catch (e) {}
        }, Math.round(TYPE_CLIP_DURATION * 1000));
      }
    } catch (e) {}
  }

  function startLoadLoop(volume) {
    let audio = null;
    let clipTimer = null;
    let stopped = false;

    try {
      audio = new Audio(MEDIA.loadLoop);
      audio.volume = volume === undefined ? 0.45 : volume;
      audio.currentTime = LOAD_CLIP_START;
      const p = audio.play();
      if (p && typeof p.catch === "function") p.catch(() => {});

      clipTimer = setInterval(() => {
        if (stopped || !audio) return;
        try {
          if (audio.ended || audio.currentTime >= LOAD_CLIP_START + LOAD_CLIP_DURATION) {
            audio.currentTime = LOAD_CLIP_START;
            const rp = audio.play();
            if (rp && typeof rp.catch === "function") rp.catch(() => {});
          }
        } catch (e) {}
      }, 60);
    } catch (e) {}

    return () => {
      stopped = true;
      if (clipTimer) {
        clearInterval(clipTimer);
        clipTimer = null;
      }
      if (!audio) return;
      try {
        audio.pause();
        audio.currentTime = 0;
      } catch (e) {}
      audio = null;
    };
  }

  const FILES = {
    CAPS: {
      mask: "#######",
      file: "CHILD_04.LOG",
      lines: [
        "Загрузка в капсулу: 4 года. Плакала. Спрашивала, где мама.",
        "Подставили запись дождя. Уснула через шесть минут."
      ]
    },
    MIRR: {
      mask: "######",
      file: "HELIOS.XLS",
      lines: [
        "Орбитальные зеркала продавали тёплую зиму по тарифу.",
        "Когда контур сорвало, подписку никто не отменил."
      ]
    },
    HELI: {
      mask: "########",
      file: "SKY_DEAD.TXT",
      lines: [
        "Днём асфальт течёт и обжигает лёгкие.",
        "Ночью небо пустое — земля выстывает до мёртвого льда."
      ]
    },
    DATE: {
      mask: "#########",
      file: "ACT_1999.DOC",
      lines: [
        "Бетон и фильтры верхнего яруса приняли за четыре года до аварии.",
        "Наверх в те дни ещё шли обычные прогнозы погоды."
      ]
    },
    GOLD: {
      mask: "######",
      file: "UPPER.LST",
      lines: [
        "Над нами сидят те, кто подписал запуск.",
        "Им страшно выходить. Они слушают, как мы спорим в темноте."
      ]
    },
    ECHO: {
      mask: "#######",
      file: "RX_0500.MSG",
      lines: [
        "«Если кто-то внизу ещё дышит — не выключайте свет.",
        "Мы сидим в подвалах. Нас осталось пятьсот миллионов»."
      ]
    },
    HALF: {
      mask: "########",
      file: "PANEL_IO.SYS",
      lines: [
        "«Мы дошли до щитков солнечных панелей.",
        "Без ключей верхнего яруса они не слушаются. Руки мёрзнут»."
      ]
    },
    LOCK: {
      mask: "#######",
      file: "DEZHURNY.NFO",
      lines: [
        "Я оставил мост к поверхности и к ядрам бункера.",
        "Мне больше нечем дышать. Решите вместе в лобби."
      ]
    },
    CORE: {
      mask: "######",
      file: "CORE_BUS.EXE",
      choice: true
    }
  };

  const EASTER_NOTES = [
    "[СЕКТОР 04] Не верьте прогнозу погоды в сводке.",
    "[ЦЕНЗУРА] Слово «небо» заменено на «верхний контур».",
    "[ПАСХАЛКА] В карточке багажа у двоих одинаковый серийный номер.",
    "[АРХИВ] Датчик снаружи: "
  ];

  const RUN_CODES = {
    2: "CAPS",
    3: "MIRR",
    4: "HELI",
    5: "DATE",
    6: "GOLD",
    7: "ECHO",
    8: "HALF",
    9: "LOCK",
    10: "CORE"
  };

  function defaultState() {
    return {
      mode: "exe",
      runs: 1,
      consoleActivated: false,
      storyCompleted: false,
      unlocked: [],
      found: [],
      triggeredRuns: [],
      meltdownDone: false,
      votes: { good: 0, bad: 0 },
      myVote: null
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return Object.assign(defaultState(), parsed, {
        triggeredRuns: Array.isArray(parsed.triggeredRuns) ? parsed.triggeredRuns : [],
        votes: Object.assign({ good: 0, bad: 0 }, parsed.votes || {})
      });
    } catch (e) {
      return defaultState();
    }
  }

  function saveState(st) {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(st));
    } catch (e) {}
  }

  const state = loadState();
  const bus = typeof BroadcastChannel === "function" ? new BroadcastChannel(CHANNEL_NAME) : null;

  function isExeMode() {
    return state.mode === "exe";
  }

  function isVisibleNode(node) {
    return Boolean(node && !node.classList.contains("hide") && node.getClientRects().length > 0);
  }

  function addUnique(arr, val) {
    if (val && !arr.includes(val)) arr.push(val);
  }

  function surfaceSensorLine() {
    const h = new Date().getHours();
    const isDay = h >= 7 && h < 19;
    return isDay ? "+78°C · ЗЕРКАЛА НЕ СБРОШЕНЫ" : "-94°C · ТЕПЛОВОЙ СЛОЙ МЁРТВ";
  }

  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  const cssRules = [
    "@keyframes classicIconPop { 0% { opacity: 0; transform: scale(0.35); outline: 1px dotted #ffffff; outline-offset: 6px; } 45% { opacity: 1; transform: scale(1.06); outline: 1px dotted #000080; outline-offset: 2px; } 75% { transform: scale(0.97); outline: 1px solid transparent; } 100% { opacity: 1; transform: scale(1); outline: none; } }",
    "#argHomeBar { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; max-width: 500px; margin: 0 auto 14px; }",
    "#argHomeBar button { flex: 1 1 160px; margin: 0 !important; padding: 10px 14px !important; }",
    "#argEndingLeaveBtn { margin-top: 8px !important; }",
    "#argModeSwitch { display: flex; gap: 8px; flex-wrap: wrap; margin: 10px 0 6px; padding: 8px; border-radius: 12px; background: var(--card-top, rgba(255,255,255,0.04)); border: 1px solid var(--line-b, rgba(255,255,255,0.14)); }",
    "#argModeSwitch button { flex: 1 1 135px; min-height: 38px; margin: 0 !important; padding: 8px 10px !important; font-size: 12px !important; font-weight: 800 !important; letter-spacing: 0.03em; touch-action: manipulation; }",
    "#argModeSwitch button.arg-mode-active { border-color: var(--warn, #f59e0b) !important; color: var(--warn, #f59e0b) !important; box-shadow: inset 0 0 0 1px var(--warn, #f59e0b); }",
    "#argWinBtn { position: fixed; left: max(10px, env(safe-area-inset-left)); bottom: max(10px, env(safe-area-inset-bottom)); z-index: 1150; width: auto !important; margin: 0 !important; padding: 7px 11px !important; background: #c0c0c0 !important; color: #000000 !important; border-top: 2px solid #ffffff !important; border-left: 2px solid #ffffff !important; border-right: 2px solid #404040 !important; border-bottom: 2px solid #404040 !important; border-radius: 0 !important; box-shadow: 2px 2px 0 #000000 !important; font-family: 'Courier New', monospace !important; font-size: 12px !important; font-weight: 700 !important; letter-spacing: 0 !important; text-transform: none !important; cursor: pointer; touch-action: manipulation; animation: classicIconPop 0.28s steps(4, end) both; }",
    "#argWinBtn::before, #argWinBtn::after { display: none !important; }",
    "@keyframes argCardTwitch { 0%, 100% { transform: translate(0,0); filter: none; } 25% { transform: translate(-4px,1px) skewX(-2deg); filter: contrast(1.45); } 55% { transform: translate(4px,-2px) skewX(2deg); filter: invert(0.16); } 80% { transform: translate(-2px,2px); filter: saturate(0.15); } }",
    ".arg-card-glitch { animation: argCardTwitch 0.2s steps(2, end) infinite !important; }",
    ".arg-censor-stamp { color: #f87171; font-family: 'Courier New', monospace; font-size: 12px; margin-left: 6px; }",
    "@keyframes argDecay1 { 0%, 92%, 100% { transform: translate(0,0); filter: none; } 94% { transform: translate(-2px, 1px); filter: contrast(1.18); } 97% { transform: translate(2px, -1px) skewX(-0.5deg); } }",
    "@keyframes argDecay2 { 0%, 80%, 100% { transform: translate(0,0); filter: none; } 83% { transform: translate(-4px, 2px) skewX(-1deg); filter: contrast(1.35) hue-rotate(12deg); } 88% { transform: translate(4px, -2px) skewX(1deg); filter: invert(0.08); } 93% { transform: translate(-2px, -2px); } }",
    "@keyframes argDecay3 { 0%, 62%, 100% { transform: translate(0,0); filter: none; } 66% { transform: translate(-7px, 4px) skewX(-1.8deg); filter: contrast(1.55) hue-rotate(-24deg); } 74% { transform: translate(7px, -4px) skewX(1.8deg); filter: invert(0.14) saturate(0.25); } 82% { transform: translate(-5px, -3px); filter: contrast(1.65); } }",
    "body.arg-decay-1 .wrap { animation: argDecay1 4.2s steps(2, end) infinite; }",
    "body.arg-decay-2 .wrap { animation: argDecay2 2.4s steps(2, end) infinite; }",
    "body.arg-decay-3 .wrap { animation: argDecay3 1.25s steps(2, end) infinite; }",
".arg-minor-toast { position: fixed; z-index: 1210; max-width: min(230px, 66vw); pointer-events: none; background: #c0c0c0; color: #000000; border-top: 2px solid #ffffff; border-left: 2px solid #ffffff; border-right: 2px solid #404040; border-bottom: 2px solid #404040; box-shadow: 3px 3px 0 #000000; font-family: 'Courier New', monospace; font-size: 11px; animation: classicIconPop 0.2s steps(3, end) both; }",
".arg-minor-toast-bar { background: #800000; color: #ffffff; padding: 2px 5px; font-weight: 700; }",
".arg-minor-toast-body { padding: 5px 6px; word-break: break-word; }",
".w95-backdrop { position: fixed; inset: 0; z-index: 1250; display: flex; align-items: center; justify-content: center; padding: max(12px, env(safe-area-inset-top)) 12px max(12px, env(safe-area-inset-bottom)); background: rgba(0,0,0,0.78); }",
".w95-win { position: relative; width: 100%; max-width: 470px; max-height: 86dvh; overflow-y: auto; background: #c0c0c0; color: #000000; border-top: 2px solid #ffffff; border-left: 2px solid #ffffff; border-right: 2px solid #404040; border-bottom: 2px solid #404040; box-shadow: 4px 4px 0 #000000; padding: 3px; font-family: 'Courier New', monospace; font-size: 13px; line-height: 1.45; animation: classicIconPop 0.22s steps(4, end) both; }",
".w95-title { display: flex; align-items: center; justify-content: space-between; gap: 8px; background: #000080; color: #ffffff; padding: 5px 6px; font-weight: 700; font-size: 12px; word-break: break-word; }",
".w95-x { flex-shrink: 0; width: 26px !important; height: 24px !important; margin: 0 !important; padding: 0 !important; background: #c0c0c0 !important; color: #000000 !important; border-radius: 0 !important; border-top: 1px solid #ffffff !important; border-left: 1px solid #ffffff !important; border-right: 1px solid #404040 !important; border-bottom: 1px solid #404040 !important; box-shadow: none !important; font-size: 12px !important; line-height: 22px !important; }",
".w95-x::before, .w95-x::after { display: none !important; }",
".w95-body { padding: 10px; }",
".w95-crt { position: relative; background: #041006; color: #7dff8b; border-top: 2px solid #404040; border-left: 2px solid #404040; border-right: 2px solid #ffffff; border-bottom: 2px solid #ffffff; padding: 12px; margin-bottom: 10px; overflow: hidden; word-break: break-word; background-image: repeating-linear-gradient(0deg, rgba(0,0,0,0.24) 0 1px, transparent 1px 3px); }",
".w95-video { display: block; width: 100%; max-height: 240px; margin-bottom: 8px; object-fit: cover; background: #000000; border: 1px solid #404040; }",
".w95-pixel-mask { position: absolute; inset: 0; pointer-events: none; z-index: 4; background-image: linear-gradient(90deg, #000000 50%, transparent 50%), linear-gradient(0deg, #000000 50%, transparent 50%); background-size: 8px 8px; animation: w95PixelAssemble 0.36s steps(5, end) forwards; }",
"@keyframes w95PixelAssemble { 0% { opacity: 1; background-size: 20px 20px; } 100% { opacity: 0; background-size: 2px 2px; visibility: hidden; } }",
".w95-input { width: 100% !important; margin: 6px 0 !important; padding: 9px 8px !important; background: #ffffff !important; color: #000000 !important; border-radius: 0 !important; border-top: 2px solid #404040 !important; border-left: 2px solid #404040 !important; border-right: 2px solid #ffffff !important; border-bottom: 2px solid #ffffff !important; box-shadow: none !important; font-family: 'Courier New', monospace !important; font-size: 18px !important; font-weight: 700 !important; letter-spacing: 0.24em !important; text-align: center !important; text-transform: uppercase !important; }",
".w95-btn { width: 100% !important; min-height: 40px !important; margin: 6px 0 0 !important; padding: 9px 10px !important; background: #c0c0c0 !important; color: #000000 !important; border-radius: 0 !important; border-top: 2px solid #ffffff !important; border-left: 2px solid #ffffff !important; border-right: 2px solid #404040 !important; border-bottom: 2px solid #404040 !important; box-shadow: none !important; font-family: 'Courier New', monospace !important; font-size: 12px !important; font-weight: 700 !important; text-transform: none !important; }",
".w95-btn::before, .w95-btn::after { display: none !important; }",
".w95-code-line { margin-top: 8px; padding: 8px; border: 1px dashed #7dff8b; text-align: center; font-size: 12px; color: #b8ffbf; }",
".w95-code-chip { display: inline-block; padding: 2px 8px; margin: 3px 0 0 4px; background: #7dff8b; color: #041006; font-weight: 900; font-size: 15px; letter-spacing: 0.2em; }",
".w95-grid5 { display: grid; grid-template-columns: repeat(5, 1fr); gap: 5px; margin: 6px 0; }",
"@keyframes argRareBlink { 0%, 86%, 100% { opacity: 1; } 90%, 95% { opacity: 0.2; } }",
".arg-blink-rare { animation: argRareBlink 2.8s steps(1, end) infinite; }",
"@keyframes argSiteShake { 0% { transform: translate(0,0) skewX(0deg) scale(1); filter: none; } 20% { transform: translate(-12px,7px) skewX(-3.2deg) scale(1.02); filter: contrast(1.8) hue-rotate(35deg); } 40% { transform: translate(14px,-9px) skewX(3.5deg) scale(0.99); filter: invert(0.22) contrast(1.9); } 60% { transform: translate(-14px,4px) skewX(-3.6deg) scale(1.02); filter: invert(0.16) brightness(1.25); } 80% { transform: translate(8px,-12px) skewX(2.1deg) scale(1.01); filter: contrast(1.9) hue-rotate(80deg); } 100% { transform: translate(0,0) skewX(0deg) scale(1); filter: none; } }",
"body.arg-meltdown { animation: argSiteShake 0.14s steps(2, end) infinite !important; overflow: hidden !important; }",
"#argMeltLayer { position: fixed; inset: 0; z-index: 1400; pointer-events: none; overflow: hidden; background-image: repeating-linear-gradient(0deg, rgba(255,25,25,0.16) 0 3px, rgba(0,0,0,0.34) 3px 6px), repeating-linear-gradient(90deg, rgba(0,255,110,0.08) 0 2px, transparent 2px 14px); }",
".arg-melt-popup { position: absolute; width: min(245px, 68vw); background: #c0c0c0; color: #000000; border-top: 2px solid #ffffff; border-left: 2px solid #ffffff; border-right: 2px solid #404040; border-bottom: 2px solid #404040; box-shadow: 4px 4px 0 #000000; font-family: 'Courier New', monospace; font-size: 11px; line-height: 1.3; }",
".arg-melt-popup-bar { background: #800000; color: #ffffff; padding: 2px 5px; font-weight: 700; }",
".arg-melt-popup-body { padding: 5px 6px; word-break: break-word; }",
"#argLobbyPackBar { margin: 8px 0 2px; }",
"#argLobbyPackStatus { margin-top: 6px; font-size: 12px; color: var(--muted); text-align: center; }"
];
const style = document.createElement("style");
style.textContent = cssRules.join("\n");
document.head.appendChild(style);
function startSlash(node) {
let i = 0;
node.textContent = SLASHES[0];
return setInterval(() => {
i = (i + 1) % SLASHES.length;
node.textContent = SLASHES[i];
}, 180);
}
function buildCodeRow(code, mask) {
const row = el("div", "w95-code-line");
row.appendChild(document.createTextNode("ДОСТУП К " + (mask || "######") + " — "));
row.appendChild(el("span", "w95-code-chip", code));
return row;
}
function makeEndingImage(src, altText) {
const img = document.createElement("img");
img.className = "w95-video";
img.src = src;
img.alt = altText || "";
img.onerror = () => img.remove();
return img;
}
function makeSiteModal(titleText, sections) {
const modal = el("div", "modal");
const card = el("div", "modal-card");
card.appendChild(el("h2", "", titleText));
sections.forEach((sec) => {
const box = el("div", "world");
if (sec.label) box.appendChild(el("div", "card-cat", sec.label));
box.appendChild(el("p", "", sec.text));
card.appendChild(box);
});
const closeBtn = el("button", "sec", "Закрыть");
closeBtn.type = "button";
closeBtn.onclick = () => modal.remove();
card.appendChild(closeBtn);
modal.onclick = (e) => {
if (e.target === modal) modal.remove();
};
modal.appendChild(card);
document.body.appendChild(modal);
}
function openRulesModal() {
makeSiteModal("Правила игры «Бункер»", [
{ label: "Цель", text: "Мест в бункере меньше, чем игроков (2–4 места). Нужно убедить стол, что именно твои навыки и черты помогут группе пережить катастрофу." },
{ label: "1-й раунд", text: "Каждый игрок открывает 2 карты. Карту «Раса и пол» нужно открыть первой." },
{ label: "Дальше", text: "Со 2-го раунда все живые игроки открывают по 1 обычной карте за раунд, обсуждают пользу и голосуют." },
{ label: "Голосование", text: "На выбор даётся 2 минуты. Можно выгнать одного игрока или проголосовать за скип. При равенстве голосов или иммунитете никто не выбывает." },
{ label: "Особые условия", text: "Карту способности можно применить в любой момент открытия карт, но нельзя во время голосования." },
{ label: "Финал", text: "Когда число выживших сравнивается с числом мест в бункере, игра считает запасы еды, полезные навыки и шанс продолжить род." }
]);
}
function openFullStoryModal() {
makeSiteModal("Проект «Погода+»", [
{
label: "Капсулы нижнего яруса",
text: "Никто из игроков не помнит ни улицы, ни настоящего неба, ни того, как пахнет дождь. Их загнали в капсулы нижнего яруса ещё детьми — до того, как успели сложиться первые осознанные воспоминания. Для них вся жизнь с самого начала сводилась к ровным стенам, мягкому гулу вентиляции и привычной карточной игре «Бункер», где нужно спорить за место, разбирать профессии, фобии и багаж, голосовать на выбывание и запускать новые сценарии — от суровых до совершенно безумных. Никакой памятки про «миссию спасения» им не показывали: они вообще не подозревают, что находятся под землёй, что над ними есть ещё один этаж и что за пределами их экранов существует настоящий мир."
},
{
label: "Проект «Гелиос»",
text: "А наверху, на глубине четырёхсот метров под выжженной коркой, сидят депутаты, высшие чины и богатейшие владельцы корпораций. Когда-то они решили взять под контроль саму погоду — запустили закрытую орбитальную сеть зеркал и аэрозольных станций «Гелиос», чтобы продавать государствам ровный климат, урожаи и дожди по подписке, а заодно прижать неугодные регионы засухой. Система пошла вразнос в первую же зиму. Управляющий контур сорвало: зеркальные полосы зависли над освещённой стороной и начали днём фокусировать солнечный жар так, что асфальт течёт и воздух обжигает лёгкие, а защитный тепловой слой атмосферы выгорел — и ночью земля мгновенно выстывает до мёртвого ледяного вакуума."
},
{
label: "Симуляция вслепую",
text: "Сама верхушка заранее спустилась в главный подземный комплекс, построенный на закрытые бюджетные деньги ещё за годы до срыва «Гелиоса». Выращенных внизу детей подключили к серверам симуляции вслепую: пока игроки думают, что просто рубятся в смешные партии, нейросеть снимает их решения в кризисах и пытается нащупать способ стабилизировать ядра главного бункера и откатить ошибку верхушки."
},
{
label: "Утечка логов",
text: "Но серверы стареют и начинают протекать. Посреди обычных раундов и голосований сквозь интерфейс прорываются сырые строки отладки, оборванные логи и короткие коды доступа. Если собрать их и ввести в скрытое поле кода доступа, открываются закрытые записки — и шаг за шагом всплывает правда: про детство в капсулах, про проект «Гелиос», про температурные качели на поверхности и про то, кто именно подписал запуск."
},
{
label: "Последняя записка и развилка",
text: "В последней записке дежурный инженер оставил прямой доступ к терминалу и две команды — без свидетелей и без голосования:"
},
{
label: "Хорошая концовка — «Открытая частота»",
text: "ты рассекречиваешь всю организацию и сливаешь архивы «Гелиоса», сметы и подписанные приказы на поверхность по аварийным маякам. В ответ впервые за десятилетия приходит живой сигнал сверху. Оказывается, пока верхушка пряталась в бетоне, снаружи осталось 500 миллионов человек — не полтора миллиарда, как значилось в старых сводках, но они не сдались. Они научились смягчать дневной жар и ночной холод: ушли в полуподземные кварталы, перестроили быт под короткие сумеречные окна и живут уже совсем не так, как раньше, но по-новому и свободно. Слитые данные лишают верхний ярус последней власти и легенды."
},
{
label: "Плохая концовка — «Перезапуск ядра»",
text: "ты решаешь никому ничего не рассказывать и запускаешь перезагрузку ядер главного бункера прямо через серверы симуляции. Нагрузка выжигает узлы жизнеобеспечения и аварийные контуры — связь обрывается, и человечество вымирает полностью, до последнего человека. Экран на несколько секунд замирает в тишине, после чего срабатывает аварийный буфер памяти: идёт автоматический откат прямо к экрану выбора концовки (либо появляется отдельный код возврата, который перематывает терминал обратно к развилке, не заставляя заново собирать все прошлые записки)."
}
]);
}
function ensureHomeButtons() {
const home = document.getElementById("homeScreen");
const existing = document.getElementById("argHomeBar");
if (!home || home.classList.contains("hide")) {
if (existing) existing.remove();
return;
}
let bar = existing;
if (!bar) {
bar = el("div", "");
bar.id = "argHomeBar";
const rulesBtn = el("button", "sec", "Правила игры");
rulesBtn.type = "button";
rulesBtn.id = "argRulesBtn";
rulesBtn.onclick = openRulesModal;
bar.appendChild(rulesBtn);
home.insertBefore(bar, home.firstChild);
}
const storyBtn = document.getElementById("argStoryBtn");
if (state.storyCompleted && !storyBtn) {
const btn = el("button", "sec", "Сюжет");
btn.type = "button";
btn.id = "argStoryBtn";
btn.onclick = openFullStoryModal;
bar.appendChild(btn);
} else if (!state.storyCompleted && storyBtn) {
storyBtn.remove();
}
}
function enhanceEndingModal() {
const modal = document.getElementById("endingModal");
if (!modal || modal.classList.contains("hide")) return;
const closeBtn = document.getElementById("endingCloseBtn");
if (closeBtn && !closeBtn.classList.contains("hide")) {
closeBtn.classList.add("hide");
}
const restartBtn = document.getElementById("endingRestartBtn");
if (!restartBtn || !restartBtn.parentElement) return;
if (!document.getElementById("argEndingLeaveBtn")) {
const leaveBtn = el("button", "sec", "Выйти из лобби");
leaveBtn.type = "button";
leaveBtn.id = "argEndingLeaveBtn";
leaveBtn.onclick = () => {
modal.classList.add("hide");
const realLeave = document.getElementById("leaveGameBtn") || document.getElementById("leaveLobbyBtn");
if (realLeave) realLeave.click();
};
restartBtn.parentElement.insertBefore(leaveBtn, restartBtn.nextSibling);
}
}
function makeWin(titleText, onClose, locked) {
playAudio(MEDIA.windowOpen, 0.55);
const backdrop = el("div", "w95-backdrop");
const win = el("div", "w95-win");
const title = el("div", "w95-title");
title.appendChild(el("span", "", titleText));
let isLocked = Boolean(locked);
const close = () => {
if (isLocked) return;
if (typeof onClose === "function") onClose();
backdrop.remove();
};
const xBtn = el("button", "w95-x", "X");
xBtn.type = "button";
xBtn.disabled = isLocked;
xBtn.style.opacity = isLocked ? "0.35" : "1";
xBtn.style.cursor = isLocked ? "not-allowed" : "pointer";
xBtn.onclick = close;
title.appendChild(xBtn);
const unlock = () => {
isLocked = false;
xBtn.disabled = false;
xBtn.style.opacity = "1";
xBtn.style.cursor = "pointer";
};
const body = el("div", "w95-body");
win.appendChild(title);
win.appendChild(body);
backdrop.appendChild(win);
document.body.appendChild(backdrop);
return { backdrop, win, body, close, unlock };
}
function typeLines(target, lines) {
lines.forEach((line, idx) => {
const p = el("p", "", "");
p.style.margin = "5px 0";
target.appendChild(p);
setTimeout(() => {
let pos = 0;
const iv = setInterval(() => {
pos += 2;
p.textContent = line.slice(0, pos);
playAudio(MEDIA.type, 0.25, 45);
if (pos >= line.length) clearInterval(iv);
}, 8);
}, 40 + idx * 140);
});
}
function spawnMinorBugToast(text) {
const box = el("div", "arg-minor-toast");
const maxX = Math.max(8, window.innerWidth - 235);
const maxY = Math.max(8, window.innerHeight - 90);
box.style.left = Math.floor(Math.random() * maxX) + "px";
box.style.top = Math.floor(Math.random() * maxY) + "px";
box.appendChild(el("div", "arg-minor-toast-bar", "SYS_WARN"));
box.appendChild(el("div", "arg-minor-toast-body", text));
document.body.appendChild(box);
setTimeout(() => box.remove(), 2200);
}
function updateSiteDecay(inRound) {
const want =
!isExeMode() || !inRound || meltdownActive || state.runs >= 9
? ""
: state.runs === 5
? "arg-decay-1"
: state.runs === 6
? "arg-decay-2"
: state.runs === 7
? "arg-decay-3"
: "";
["arg-decay-1", "arg-decay-2", "arg-decay-3"].forEach((cls) => {
const has = document.body.classList.contains(cls);
if (cls === want && !has) document.body.classList.add(cls);
if (cls !== want && has) document.body.classList.remove(cls);
});
}
function injectRoundCensorshipAndEasterEgg(runNum, roundNum) {
if (!isExeMode() || runNum < 2 || runNum >= 9) return;
const vals = Array.from(document.querySelectorAll("#myCardsList .card-val"));
const countToCensor = Math.min(vals.length, runNum >= 6 ? 3 : runNum >= 4 ? 2 : 1);
for (let i = 0; i < countToCensor; i++) {
const target = vals[(runNum + roundNum + i) % vals.length];
if (!target || target.querySelector(".arg-censor-stamp")) continue;
const stamp = el("span", "arg-censor-stamp", runNum >= 4 ? "[ДАННЫЕ ИЗЪЯТЫ]" : "[#####]");
target.appendChild(stamp);
setTimeout(() => stamp.remove(), 6500);
}
const ev = document.getElementById("lastEvent");
if (ev && runNum >= 3) {
const noteIdx = (runNum + roundNum) % EASTER_NOTES.length;
const suffix = noteIdx === 3 ? surfaceSensorLine() : "";
ev.textContent = EASTER_NOTES[noteIdx] + suffix;
}
}
function pulseCardLag(durationMs) {
if (state.runs >= 9) return;
const cards = Array.from(document.querySelectorAll(".card")).filter(isVisibleNode);
if (!cards.length) return;
const count = Math.min(cards.length, Math.max(1, state.runs - 1));
const picked = cards.slice(0, count);
picked.forEach((c) => c.classList.add("arg-card-glitch"));
setTimeout(() => {
picked.forEach((c) => c.classList.remove("arg-card-glitch"));
}, durationMs || 2600);
}
function openPixelFileWindow(code) {
const item = FILES[code];
if (!item || item.choice) return;
const stopLoad = startLoadLoop(0.4);
const { body, close } = makeWin("A:" + BS + "ARCHIVE" + BS + item.file, stopLoad);
setTimeout(stopLoad, 360);
const crt = el("div", "w95-crt");
crt.appendChild(el("div", "w95-pixel-mask"));
body.appendChild(crt);
typeLines(crt, item.lines);
const okBtn = el("button", "w95-btn", "OK");
okBtn.type = "button";
okBtn.onclick = close;
body.appendChild(okBtn);
}
function showPartyEndNote(titleText, lines, code, rareBlink, isError) {
if (isError) playAudio(MEDIA.error, 0.55);
const stopLoad = startLoadLoop(0.42);
const { body, close } = makeWin(titleText, stopLoad);
setTimeout(stopLoad, 360);
const crt = el("div", "w95-crt");
crt.appendChild(el("div", "w95-pixel-mask"));
const status = el("div", rareBlink ? "arg-blink-rare" : "");
const slash = el("span", "", "|");
status.appendChild(slash);
status.appendChild(document.createTextNode(" " + titleText));
crt.appendChild(status);
typeLines(crt, lines);
if (code && FILES[code]) crt.appendChild(buildCodeRow(code, FILES[code].mask));
body.appendChild(crt);
const sTimer = startSlash(slash);
const okBtn = el("button", "w95-btn", "ЗАКРЫТЬ");
okBtn.type = "button";
okBtn.onclick = () => {
clearInterval(sTimer);
close();
};
body.appendChild(okBtn);
}
function showReboot15s(code) {
const stopLoad = startLoadLoop(0.48);
let iv = null;
let sTimer = null;
const { body, close, unlock } = makeWin(
"IBM-BIOS :: REBOOT 00:15",
() => {
if (iv) clearInterval(iv);
if (sTimer) clearInterval(sTimer);
stopLoad();
},
true
);
const crt = el("div", "w95-crt");
const head = el("div", "");
const slash = el("span", "", "|");
const sec = el("span", "", "00:15");
head.appendChild(slash);
head.appendChild(document.createTextNode(" ПЕРЕЗАГРУЗКА УЗЛА · "));
head.appendChild(sec);
crt.appendChild(head);
const logBox = el("div", "");
logBox.appendChild(el("p", "", "Не отключайте питание капсул."));
crt.appendChild(logBox);
body.appendChild(crt);
sTimer = startSlash(slash);
let left = 15;
iv = setInterval(() => {
left -= 1;
sec.textContent = "00:" + String(Math.max(0, left)).padStart(2, "0");
if (left <= 0) {
clearInterval(iv);
clearInterval(sTimer);
stopLoad();
unlock();
logBox.textContent = "";
typeLines(logBox, [
"Учёный-1: Они всё ещё смеются и спорят за место.",
"Учёный-2: Тише. Никто из них ни разу не видел дождь."
]);
crt.appendChild(buildCodeRow(code, FILES[code].mask));
const closeBtn = el("button", "w95-btn", "ЗАКРЫТЬ");
closeBtn.type = "button";
closeBtn.onclick = close;
body.appendChild(closeBtn);
}
}, 1000);
}
function showMassCrash6s(code) {
playAudio(MEDIA.error, 0.7);
const stopLoad = startLoadLoop(0.45);
const { body, close, unlock } = makeWin("STOP 0x0000004F", stopLoad, true);
const crt = el("div", "w95-crt");
crt.style.color = "#ff7b7b";
const head = el("div", "");
const slash = el("span", "", "|");
head.appendChild(slash);
head.appendChild(document.createTextNode(" ПЕРЕПОЛНЕНИЕ БУФЕРА"));
crt.appendChild(head);
const dump = el("div", "");
for (let i = 0; i < 18; i++) {
const hex = (0x4f00 + i * 17).toString(16).toUpperCase();
dump.appendChild(
el("div", i === 3 || i === 12 ? "arg-blink-rare" : "", "ERR_0x" + hex + " MEMORY_LOST_NODE_" + ((i % 6) + 1))
);
}
crt.appendChild(dump);
body.appendChild(crt);
const sTimer = startSlash(slash);
setTimeout(() => {
clearInterval(sTimer);
stopLoad();
unlock();
crt.style.color = "#7dff8b";
dump.textContent = "";
crt.appendChild(el("div", "w95-pixel-mask"));
typeLines(dump, [
"Снаружи тихо. Нас осталось пятьсот миллионов.",
"Если слышите — не гасите канал."
]);
crt.appendChild(buildCodeRow(code, FILES[code].mask));
const closeBtn = el("button", "w95-btn", "ЗАКРЫТЬ");
closeBtn.type = "button";
closeBtn.onclick = close;
body.appendChild(closeBtn);
}, 6000);
}
let meltdownActive = false;
function showFullSiteMeltdown10s(code) {
if (meltdownActive) return;
meltdownActive = true;
playAudio(MEDIA.error, 0.65);
const stopLoad = startLoadLoop(0.5);
document.body.classList.remove("arg-decay-1", "arg-decay-2", "arg-decay-3");
document.body.classList.add("arg-meltdown");
const layer = el("div", "");
layer.id = "argMeltLayer";
document.body.appendChild(layer);
const snippets = [
"FAULT AT 0028:C0011E36 · КАПСУЛА НЕ ОТВЕЧАЕТ",
"ПАМЯТЬ О ДОЖДЕ ПОВРЕЖДЕНА",
"ТЕМПЕРАТУРА СНАРУЖИ: " + surfaceSensorLine(),
"КТО-ТО СТУЧИТ В ВЕРХНИЙ ЛЮК",
"HEAP_CORRUPT :: CHILD_04.LOG",
"СИГНАЛ 500 000 000 ПРЕРВАН",
"PAGE_FAULT_IN_NONPAGED_AREA · 0x00000050",
"ЗЕРКАЛА «ГЕЛИОС»: СБРОС ОТКЛОНЁН"
];
const headers = ["KERNEL_ERR #", "FATAL_SYS #", "STACK_OVERFLOW #", "BIOS_PANIC #"];
let spawnCount = 0;
const spawner = setInterval(() => {
const batch = spawnCount > 35 ? 3 : 2;
for (let b = 0; b < batch; b++) {
spawnCount += 1;
const pop = el("div", "arg-melt-popup");
const popW = Math.min(245, Math.floor(window.innerWidth * 0.68));
const maxX = Math.max(0, window.innerWidth - popW + 24);
const maxY = Math.max(0, window.innerHeight - 62);
pop.style.left = Math.floor(Math.random() * maxX - 12) + "px";
pop.style.top = Math.floor(Math.random() * maxY - 6) + "px";
const bar = el("div", "arg-melt-popup-bar", headers[spawnCount % headers.length] + spawnCount);
if (spawnCount % 3 === 0) bar.style.background = "#000080";
pop.appendChild(bar);
pop.appendChild(el("div", "arg-melt-popup-body", snippets[spawnCount % snippets.length]));
layer.appendChild(pop);
}
while (layer.children.length > 95) layer.removeChild(layer.firstChild);
playAudio(MEDIA.error, 0.45);
}, 110);
setTimeout(() => {
clearInterval(spawner);
stopLoad();
document.body.classList.remove("arg-meltdown");
layer.remove();
meltdownActive = false;
if (code) addUnique(state.found, code);
saveState(state);
const { body, close } = makeWin("A:" + BS + "RECOVER" + BS + "PANEL_IO.SYS");
const crt = el("div", "w95-crt");
crt.appendChild(el("div", "w95-pixel-mask"));
typeLines(crt, [
"Всё стихло. Карты на месте, будто ничего не было.",
"«Мы дошли до щитков солнечных панелей. Руки мёрзнут»."
]);
if (code && FILES[code]) crt.appendChild(buildCodeRow(code, FILES[code].mask));
body.appendChild(crt);
const okBtn = el("button", "w95-btn", "ДАЛЬШЕ");
okBtn.type = "button";
okBtn.onclick = close;
body.appendChild(okBtn);
}, 10000);
}
function broadcastVotes() {
if (bus) bus.postMessage({ type: "votes", votes: state.votes });
}
function broadcastMode() {
if (bus) bus.postMessage({ type: "mode", mode: state.mode });
}
if (bus) {
bus.onmessage = (ev) => {
if (!ev.data) return;
if (ev.data.type === "votes" && ev.data.votes) {
state.votes = ev.data.votes;
saveState(state);
const slot = document.getElementById("w95VoteSlot");
if (slot) renderLobbyVote(slot);
} else if (ev.data.type === "mode" && (ev.data.mode === "classic" || ev.data.mode === "exe")) {
state.mode = ev.data.mode;
saveState(state);
syncModeButtons();
ensureWinButton();
}
};
}
function renderLobbyVote(container) {
container.id = "w95VoteSlot";
container.textContent = "";
const crt = el("div", "w95-crt");
crt.appendChild(el("div", "w95-pixel-mask"));
crt.appendChild(el("p", "", "ГОЛОСОВАНИЕ В ЛОББИ · КАНАЛ ЯДЕР"));
crt.appendChild(el("p", "", "СЛИТЬ НАВЕРХ: " + state.votes.good + "  |  ПЕРЕЗАГРУЗИТЬ ЯДРА: " + state.votes.bad));
container.appendChild(crt);
const voteGood = el("button", "w95-btn", "Голос: слить архив и ключи на поверхность");
voteGood.type = "button";
voteGood.onclick = () => {
if (state.myVote === "bad" && state.votes.bad > 0) state.votes.bad -= 1;
if (state.myVote !== "good") state.votes.good += 1;
state.myVote = "good";
saveState(state);
broadcastVotes();
renderLobbyVote(container);
};
const voteBad = el("button", "w95-btn", "Голос: перезагрузить ядра через симуляцию");
voteBad.type = "button";
voteBad.onclick = () => {
if (state.myVote === "good" && state.votes.good > 0) state.votes.good -= 1;
if (state.myVote !== "bad") state.votes.bad += 1;
state.myVote = "bad";
saveState(state);
broadcastVotes();
renderLobbyVote(container);
};
const applyBtn = el("button", "w95-btn", "Ведущий: выполнить итог голосования");
applyBtn.type = "button";
applyBtn.onclick = () => {
if (state.votes.good === 0 && state.votes.bad === 0) return;
state.storyCompleted = true;
saveState(state);
ensureHomeButtons();
if (state.votes.good >= state.votes.bad) {
const stopLoad = startLoadLoop(0.4);
setTimeout(stopLoad, 360);
container.textContent = "";
const winCrt = el("div", "w95-crt");
winCrt.appendChild(el("div", "w95-pixel-mask"));
winCrt.appendChild(makeEndingImage(MEDIA.goodImg, "Открытая частота"));
typeLines(winCrt, [
"Архив и ключи ушли на поверхность.",
"Пятьсот миллионов человек починили управление солнечными панелями.",
"Днём больше не горит воздух. Ночью можно дышать. Они живут по-новому."
]);
container.appendChild(winCrt);
} else {
playAudio(MEDIA.error, 0.7);
const stopLoad = startLoadLoop(0.45);
const black = el("div", "w95-backdrop");
black.style.background = "#000000";
const deadCrt = el("div", "w95-crt");
deadCrt.style.color = "#ff7b7b";
deadCrt.style.maxWidth = "440px";
deadCrt.appendChild(makeEndingImage(MEDIA.badImg, "Перегрузка ядер"));
deadCrt.appendChild(el("p", "arg-blink-rare", "ПЕРЕГРУЗКА ЯДЕР ЗАВЕРШЕНА."));
deadCrt.appendChild(el("p", "", "Никто ничего не узнал. Контуры выгорели. Выживших: 0."));
const back = el("p", "", "Откат буфера к голосованию через 5 сек...");
deadCrt.appendChild(back);
black.appendChild(deadCrt);
document.body.appendChild(black);
let left = 5;
const iv = setInterval(() => {
left -= 1;
back.textContent = "Откат буфера к голосованию через " + Math.max(0, left) + " сек...";
if (left <= 0) {
clearInterval(iv);
stopLoad();
black.remove();
renderLobbyVote(container);
}
}, 1000);
}
};
container.appendChild(voteGood);
container.appendChild(voteBad);
container.appendChild(applyBtn);
}
function findLobbyHostBox() {
const lobby = document.getElementById("lobbyScreen");
if (!lobby || lobby.classList.contains("hide")) return null;
const limitWrap = document.getElementById("lobbyLimitWrap");
if (!limitWrap || limitWrap.classList.contains("hide")) return null;
return limitWrap.closest(".box") || limitWrap.parentElement;
}
function ensureModeSwitch() {
const hostBox = findLobbyHostBox();
const existing = document.getElementById("argModeSwitch");
if (!hostBox) {
if (existing) existing.remove();
return;
}
if (existing && existing.parentElement === hostBox) {
syncModeButtons();
return;
}
if (existing) existing.remove();
const bar = el("div", "");
bar.id = "argModeSwitch";
const classicBtn = el("button", "sec", "Обычный бункер");
classicBtn.type = "button";
classicBtn.id = "argModeClassic";
classicBtn.onclick = () => {
state.mode = "classic";
saveState(state);
broadcastMode();
syncModeButtons();
ensureWinButton();
};
const exeBtn = el("button", "sec", "bunker.exe");
exeBtn.type = "button";
exeBtn.id = "argModeExe";
exeBtn.onclick = () => {
state.mode = "exe";
saveState(state);
broadcastMode();
syncModeButtons();
ensureWinButton();
};
bar.appendChild(classicBtn);
bar.appendChild(exeBtn);
const anchor = document.getElementById("startBtn") || document.getElementById("leaveLobbyBtn");
if (anchor && anchor.parentElement === hostBox) hostBox.insertBefore(bar, anchor);
else hostBox.appendChild(bar);
syncModeButtons();
}
function syncModeButtons() {
const c = document.getElementById("argModeClassic");
const e = document.getElementById("argModeExe");
const exe = isExeMode();
if (c && c.classList.contains("arg-mode-active") !== !exe) {
c.classList.toggle("arg-mode-active", !exe);
}
if (e && e.classList.contains("arg-mode-active") !== exe) {
e.classList.toggle("arg-mode-active", exe);
}
}
function ensureWinButton() {
const existing = document.getElementById("argWinBtn");
if (!isExeMode() || state.runs < 2) {
if (existing) existing.remove();
return;
}
if (existing) return;
const btn = el("button", "", "C:" + BS + "TERM.EXE");
btn.type = "button";
btn.id = "argWinBtn";
btn.onclick = () => openTerminal();
document.body.appendChild(btn);
}
function applyPackFileToGame(file, statusEl) {
const gameFileInput = document.querySelector("input[type='file']:not(#argLocalPackInput)");
if (gameFileInput) {
try {
const dt = new DataTransfer();
dt.items.add(file);
gameFileInput.files = dt.files;
gameFileInput.dispatchEvent(new Event("input", { bubbles: true }));
gameFileInput.dispatchEvent(new Event("change", { bubbles: true }));
statusEl.textContent = "Пак загружен: " + file.name;
return;
} catch (e) {}
}
const reader = new FileReader();
reader.onload = () => {
const text = String(reader.result || "");
const ta = document.querySelector("textarea");
const loadTextBtn = document.getElementById("loadTextBtn");
if (ta && loadTextBtn) {
ta.value = text;
ta.dispatchEvent(new Event("input", { bubbles: true }));
loadTextBtn.click();
statusEl.textContent = "Пак применён: " + file.name;
} else {
statusEl.textContent = "Выбран файл: " + file.name;
}
};
reader.readAsText(file, "UTF-8");
}
function ensureLobbyPackSwitcher() {
const hostBox = findLobbyHostBox();
const existing = document.getElementById("argLobbyPackBar");
if (!hostBox) {
if (existing) existing.remove();
return;
}
if (existing && existing.parentElement === hostBox) return;
if (existing) existing.remove();
const panel = el("div", "");
panel.id = "argLobbyPackBar";
const localInput = document.createElement("input");
localInput.type = "file";
localInput.accept = ".json,application/json";
localInput.style.display = "none";
localInput.id = "argLocalPackInput";
const status = el("div", "", "");
status.id = "argLobbyPackStatus";
localInput.onchange = () => {
const file = localInput.files && localInput.files.item(0);
if (!file) return;
applyPackFileToGame(file, status);
};
const pickBtn = el("button", "sec", "Сменить пак (.json)");
pickBtn.type = "button";
pickBtn.onclick = () => localInput.click();
panel.appendChild(localInput);
panel.appendChild(pickBtn);
panel.appendChild(status);
const anchor = document.getElementById("startBtn") || document.getElementById("leaveLobbyBtn");
if (anchor && anchor.parentElement === hostBox) hostBox.insertBefore(panel, anchor);
else hostBox.appendChild(panel);
}
function openTerminal() {
const { body, close } = makeWin("C:" + BS + "WINDOWS" + BS + "SYSTEM32" + BS + "TERM95.EXE");
const crt = el("div", "w95-crt");
crt.appendChild(el("p", "", "RUNS=" + state.runs + "/10"));
if (!state.consoleActivated) {
crt.appendChild(el("p", "", "CONSOLE LOCKED · ВВЕДИТЕ КОМАНДУ START"));
} else {
crt.appendChild(el("p", "", "CODES: " + (state.found.length ? state.found.join(" ") : "NONE")));
}
body.appendChild(crt);
const input = el("input", "w95-input");
input.type = "text";
input.maxLength = 6;
input.placeholder = state.consoleActivated ? "XXXX" : "START";
input.setAttribute("autocapitalize", "characters");
input.setAttribute("autocomplete", "off");
input.setAttribute("spellcheck", "false");
body.appendChild(input);
const runBtn = el("button", "w95-btn", "ENTER");
runBtn.type = "button";
body.appendChild(runBtn);
const status = el("div", "");
status.style.marginTop = "6px";
status.style.fontSize = "12px";
body.appendChild(status);
const voteSlot = el("div",
"");
body.appendChild(voteSlot);
if (state.consoleActivated && state.unlocked.includes("CORE")) renderLobbyVote(voteSlot);
if (state.consoleActivated) {
state.unlocked.forEach((c) => {
if (FILES[c] && !FILES[c].choice) {
const openBtn = el("button", "w95-btn", "OPEN " + FILES[c].file);
openBtn.type = "button";
openBtn.onclick = () => openPixelFileWindow(c);
body.appendChild(openBtn);
}
});
}
runBtn.onclick = () => {
const code = (input.value || "").trim().toUpperCase();
if (code === "TEST") {
close();
openTestMenu();
return;
}
if (!state.consoleActivated) {
if (code === "START" || code === "СТАРТ") {
state.consoleActivated = true;
saveState(state);
close();
openTerminal();
return;
}
playAudio(MEDIA.error, 0.55);
status.textContent = "TYPE START TO ACTIVATE.";
return;
}
if (code === "UNDO" && state.unlocked.includes("CORE")) {
status.textContent = "BUFFER RESTORED.";
renderLobbyVote(voteSlot);
return;
}
if (!FILES[code]) {
playAudio(MEDIA.error, 0.55);
status.textContent = "BAD COMMAND OR FILE NAME.";
return;
}
addUnique(state.unlocked, code);
addUnique(state.found, code);
saveState(state);
if (FILES[code].choice) renderLobbyVote(voteSlot);
else openPixelFileWindow(code);
};
}
function openTestMenu() {
const { body, close } = makeWin("A:" + BS + "DEBUG" + BS + "RUNS.BAT");
const grid = el("div", "w95-grid5");
for (let r = 1; r <= 10; r++) {
const b = el("button", "w95-btn", String(r));
b.type = "button";
b.onclick = () => {
close();
state.mode = "exe";
state.runs = Math.max(state.runs, r);
state.triggeredRuns = state.triggeredRuns.filter((x) => x !== r);
saveState(state);
triggerPartyEndNote(r);
};
grid.appendChild(b);
}
body.appendChild(grid);
const lagBtn = el("button", "w95-btn", "ЛАГ САЙТА 10 СЕК (8 ПАРТИЯ)");
lagBtn.type = "button";
lagBtn.onclick = () => {
close();
showFullSiteMeltdown10s("HALF");
};
body.appendChild(lagBtn);
const allBtn = el("button", "w95-btn", "UNLOCK ALL + C:" + BS + "TERM.EXE");
allBtn.type = "button";
allBtn.onclick = () => {
state.mode = "exe";
state.runs = 10;
state.consoleActivated = true;
state.storyCompleted = true;
Object.keys(FILES).forEach((c) => {
addUnique(state.found, c);
addUnique(state.unlocked, c);
});
saveState(state);
ensureWinButton();
ensureHomeButtons();
close();
openTerminal();
};
body.appendChild(allBtn);
const resetBtn = el("button", "w95-btn", "FORMAT / RESET (1)");
resetBtn.type = "button";
resetBtn.onclick = () => {
localStorage.removeItem(STORE_KEY);
Object.assign(state, defaultState());
syncModeButtons();
ensureWinButton();
ensureHomeButtons();
close();
};
body.appendChild(resetBtn);
}
function triggerPartyEndNote(runNum) {
if (!isExeMode() || runNum < 2) return;
if (state.triggeredRuns.includes(runNum)) return;
state.triggeredRuns.push(runNum);
const code = RUN_CODES[runNum];
if (code) addUnique(state.found, code);
saveState(state);
ensureWinButton();
if (runNum === 2) {
showPartyEndNote("SYS_ERR.COM", ["В углу экрана появилась C:" + BS + "TERM.EXE. Активация: START"], "CAPS", true, true);
} else if (runNum === 3) {
showReboot15s("MIRR");
} else if (runNum === 4) {
showPartyEndNote("CENSOR.SYS", ["Слово [##### ########] вырезано верхним ярусом."], "HELI", false, false);
} else if (runNum === 5) {
showPartyEndNote("ACT_1999.DOC", ["Бункер над нами достроили за четыре года до аварии."], "DATE", false, true);
} else if (runNum === 6) {
showPartyEndNote("UPPER.LOG", ["«Детей наверх не поднимать. Пусть считают, что это игра»."], "GOLD", false, true);
} else if (runNum === 7) {
showMassCrash6s("ECHO");
} else if (runNum === 8) {
if (!state.meltdownDone) {
state.meltdownDone = true;
saveState(state);
showFullSiteMeltdown10s("HALF");
}
} else if (runNum === 9) {
showPartyEndNote("DEZHURNY.NFO", ["Мост откроется на следующем прогоне. Решайте в лобби."], "LOCK", false, false);
} else if (runNum === 10) {
showPartyEndNote("CORE_BUS.EXE", ["Откройте C:" + BS + "TERM.EXE в лобби и проголосуйте (откат: UNDO)."], "CORE", false, false);
}
}
let titleClicks = 0;
let titleTimer = null;
document.addEventListener("click", (e) => {
const t = e.target && e.target.closest && e.target.closest(".hero-main, h1");
if (!t) return;
titleClicks += 1;
clearTimeout(titleTimer);
titleTimer = setTimeout(() => {
titleClicks = 0;
}, 900);
if (titleClicks >= 3) {
titleClicks = 0;
openTestMenu();
}
});
function getActiveRoundNumber() {
const badge = document.getElementById("roundBadge");
if (!isVisibleNode(badge)) return 0;
const m = /Раунд\s+(\d+)/i.exec(badge.textContent || "");
return m ? Number(m[1]) : 0;
}
let lastSeenRoundKey = "";
let endingWasVisible = false;
let lastMinorBugAt = 0;
function tick() {
ensureHomeButtons();
ensureModeSwitch();
ensureWinButton();
ensureLobbyPackSwitcher();
enhanceEndingModal();
const endModal = document.getElementById("endingModal");
const isEnded = Boolean(endModal && !endModal.classList.contains("hide"));
if (isEnded && !endingWasVisible) {
endingWasVisible = true;
if (isExeMode()) {
const finishedRun = state.runs;
state.runs += 1;
saveState(state);
ensureWinButton();
if (finishedRun >= 2) {
triggerPartyEndNote(finishedRun);
}
}
} else if (!isEnded) {
endingWasVisible = false;
}
const roundNum = getActiveRoundNumber();
const inRound = roundNum > 0;
updateSiteDecay(inRound);
if (isExeMode() && inRound && state.runs === 8 && !state.meltdownDone && !meltdownActive) {
state.meltdownDone = true;
state.triggeredRuns.push(8);
saveState(state);
showFullSiteMeltdown10s("HALF");
}
if (isExeMode() && inRound && state.runs >= 5 && state.runs <= 7 && !meltdownActive) {
const gap = state.runs === 7 ? 3200 : state.runs === 6 ? 5000 : 7500;
if (Date.now() - lastMinorBugAt > gap) {
lastMinorBugAt = Date.now();
pulseCardLag(1600);
const warnings = [
"DESYNC_NODE :: " + surfaceSensorLine(),
"CENSOR_HOOK :: КАРТА ПРОВЕРЕНА",
"MEM_LEAK_0x4F :: КОНТУР НЕСТАБИЛЕН",
"HELIOS_SYNC :: ОШИБКА КАЛИБРОВКИ"
];
spawnMinorBugToast(warnings[Math.floor(Math.random() * warnings.length)]);
}
}
if (isExeMode() && inRound && state.runs >= 2 && state.runs < 9) {
const roundKey = state.runs + ":" + roundNum;
if (roundKey !== lastSeenRoundKey) {
lastSeenRoundKey = roundKey;
setTimeout(() => {
if (isExeMode() && state.runs < 9 && getActiveRoundNumber() === roundNum) {
injectRoundCensorshipAndEasterEgg(state.runs, roundNum);
if (state.runs >= 3) pulseCardLag(1800);
}
}, 1200 + Math.floor(Math.random() * 1400));
}
}
}
let tickQueued = false;
function scheduleTick() {
if (tickQueued) return;
tickQueued = true;
requestAnimationFrame(() => {
tickQueued = false;
tick();
});
}
function init() {
tick();
const observer = new MutationObserver(scheduleTick);
observer.observe(document.body, { childList: true, subtree: true });
setInterval(tick, 900);
}
if (document.readyState === "loading") {
document.addEventListener("DOMContentLoaded", init);
} else {
init();
}
})();