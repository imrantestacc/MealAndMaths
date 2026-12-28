// =========================================================
// YOUTUBE PLAYABLES SDK WRAPPER & STORAGE
// =========================================================
// Swap these functions later to connect Google Play Games,
// Apple Game Center, Firebase, or Supabase.

const STORAGE_KEY = "yt_snake_data";
const LEGACY_BEST_KEY = "yt_snake_best";
const inPlayables = typeof ytgame !== "undefined" && Boolean(ytgame.IN_PLAYABLES_ENV);
let isCloudDataLoaded = !inPlayables;
let pausedAt = 0;

function getTodayKey() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
}

function syncDailyDate() {
    const today = getTodayKey();
    if (state.dailyDate !== today) {
        state.dailyDate = today;
        state.dailyScore = 0;
        state.dailyFlashSolved = 0;
    }
}

function cleanPlayerName(raw) {
    return String(raw || "").trim().slice(0, 16);
}

function updateBestDisplay() {
    if (dom.bestLabel) {
        dom.bestLabel.textContent = state.playerName
            ? `BEST · ${state.playerName}`
            : "BEST";
    }
    dom.bestEl.textContent = state.bestScore;
}

function updateDailyDisplay() {
    syncDailyDate();
    if (dom.dailyHudVal) dom.dailyHudVal.textContent = state.dailyScore;
    if (dom.overlayDailyScore) dom.overlayDailyScore.textContent = state.dailyScore;
    if (dom.dailyModalScore) dom.dailyModalScore.textContent = state.dailyScore;
    if (dom.dailyModalBest) dom.dailyModalBest.textContent = state.bestScore;
    if (dom.dailyModalSolved) dom.dailyModalSolved.textContent = state.dailyFlashSolved;
}

function updateGradeButtonsUI() {
    if (!dom.gradeSelect) return;
    dom.gradeSelect.querySelectorAll(".grade-btn").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.grade === state.gradeLevel);
    });
}

async function loadPlayerData() {
    const today = getTodayKey();
    try {
        let parsed = null;

        if (inPlayables) {
            const raw = await ytgame.game.loadData();
            if (raw) parsed = JSON.parse(raw);
        } else {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) {
                parsed = JSON.parse(raw);
            } else {
                const legacyBest = Number(localStorage.getItem(LEGACY_BEST_KEY)) || 0;
                parsed = { playerName: "", bestScore: legacyBest, gradeLevel: "prek" };
            }
        }

        if (parsed) {
            state.bestScore = Number(parsed.bestScore) || 0;
            state.playerName = cleanPlayerName(parsed.playerName);
            state.gradeLevel = typeof parsed.gradeLevel === "string" && parsed.gradeLevel in GRADE_INFO
                ? parsed.gradeLevel
                : "prek";

            if (parsed.dailyDate === today) {
                state.dailyDate = today;
                state.dailyScore = Number(parsed.dailyScore) || 0;
                state.dailyFlashSolved = Number(parsed.dailyFlashSolved) || 0;
            } else {
                state.dailyDate = today;
                state.dailyScore = 0;
                state.dailyFlashSolved = 0;
            }
        }
    } catch (e) {
        state.bestScore = 0;
        state.playerName = "";
        state.gradeLevel = "prek";
        state.dailyDate = today;
        state.dailyScore = 0;
        state.dailyFlashSolved = 0;
    }

    if (dom.playerNameInput) {
        dom.playerNameInput.value = state.playerName;
    }
    isCloudDataLoaded = true;
    updateGradeButtonsUI();
    updateBestDisplay();
    updateDailyDisplay();
}

async function savePlayerData() {
    if (inPlayables && !isCloudDataLoaded) return;
    syncDailyDate();
    const payload = JSON.stringify({
        playerName: state.playerName,
        bestScore: state.bestScore,
        gradeLevel: state.gradeLevel,
        dailyDate: state.dailyDate,
        dailyScore: state.dailyScore,
        dailyFlashSolved: state.dailyFlashSolved
    });

    try {
        if (inPlayables) {
            await ytgame.game.saveData(payload);
        } else {
            localStorage.setItem(STORAGE_KEY, payload);
        }
    } catch (e) { }
}

async function reportScore(score) {
    try {
        if (inPlayables) {
            await ytgame.engagement.sendScore({ value: Math.max(0, Math.floor(score)) });
        }
    } catch (e) { }
}

async function saveAndReportScore(newBest) {
    state.bestScore = newBest;
    await savePlayerData();
    await reportScore(newBest);
}

function addDailyScore(points) {
    syncDailyDate();
    state.dailyScore += points;
    updateDailyDisplay();
    savePlayerData();
}

function setupPlayablesHooks() {
    if (!inPlayables) return;

    state.isAudioEnabled = ytgame.system.isAudioEnabled();
    if (!state.isAudioEnabled && typeof suspendAudioIfNeeded === "function") {
        suspendAudioIfNeeded();
    }
    ytgame.system.onAudioEnabledChange((enabled) => {
        state.isAudioEnabled = enabled;
        if (enabled && !state.isSystemPaused) {
            resumeAudioIfNeeded();
        } else {
            suspendAudioIfNeeded();
        }
    });
    ytgame.system.onPause(() => {
        state.isSystemPaused = true;
        pausedAt = performance.now();
        suspendAudioIfNeeded();
        savePlayerData();
    });
    ytgame.system.onResume(() => {
        const now = performance.now();
        if (pausedAt > 0 && state.invincibleUntil > pausedAt) {
            state.invincibleUntil += now - pausedAt;
        }
        pausedAt = 0;
        state.isSystemPaused = false;
        state.lastTick = now;
        if (state.isAudioEnabled) {
            resumeAudioIfNeeded();
        }
        if (typeof runDeferredFlashAction === "function") {
            runDeferredFlashAction();
        }
    });
}

function notifyFirstFrameReady() {
    if (inPlayables) {
        ytgame.game.firstFrameReady();
    }
}

function notifyGameReady() {
    if (inPlayables) {
        ytgame.game.gameReady();
    }
}
