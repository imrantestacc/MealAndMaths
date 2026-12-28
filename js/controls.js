// =========================================================
// CONTROLS: FULL-SCREEN TOUCH/SWIPE, KEYBOARD & UI BUTTONS
// =========================================================

function setDirection(nx, ny) {
    if (state.isSystemPaused || state.isFlashCardOpen || state.isDailyModalOpen) return;

    // Seamless wall-turn resume using normal movement controls
    if (state.isAwaitingWallTurn) {
        chooseWallTurn(nx, ny);
        return;
    }

    if (!state.isRunning) return;
    // Prevent reversing directly into the opposite direction
    if (nx === -state.dir.x && ny === -state.dir.y) return;
    state.nextDir = { x: nx, y: ny };
}

function handleKeyDown(e) {
    if (dom.playerNameInput && e.target === dom.playerNameInput) {
        if (e.key === "Enter") {
            e.preventDefault();
            saveNicknameFromInput();
            dom.playerNameInput.blur();
        }
        return;
    }

    if (state.isDailyModalOpen) {
        if (e.key === "Escape") {
            e.preventDefault();
            closeDailyModal();
        }
        return;
    }

    if (state.isFlashCardOpen) return;

    if ((e.key === "Enter" || e.key === " ") && !state.isRunning && !state.isAwaitingWallTurn && !state.isSystemPaused) {
        e.preventDefault();
        startGame();
        return;
    }

    if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
        e.preventDefault();
        setDirection(0, -1);
    } else if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") {
        e.preventDefault();
        setDirection(0, 1);
    } else if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        e.preventDefault();
        setDirection(-1, 0);
    } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        e.preventDefault();
        setDirection(1, 0);
    }
}

let pointerStartX = 0;
let pointerStartY = 0;
let pointerActive = false;

function shouldIgnoreScreenControl(target) {
    if (!target || typeof target.closest !== "function") return false;
    return Boolean(target.closest("button, input, #overlay, #flashCardModal, #dailyScoreModal"));
}

function handlePointerDown(e) {
    if (shouldIgnoreScreenControl(e.target)) {
        pointerActive = false;
        return;
    }
    pointerActive = true;
    pointerStartX = e.clientX;
    pointerStartY = e.clientY;
}

function handlePointerUp(e) {
    if (!pointerActive) return;
    pointerActive = false;

    const canControl = (state.isRunning || state.isAwaitingWallTurn) && !state.isSystemPaused && !state.isFlashCardOpen && !state.isDailyModalOpen;
    if (!canControl) return;

    const dx = e.clientX - pointerStartX;
    const dy = e.clientY - pointerStartY;

    if (Math.abs(dx) > CONFIG.SWIPE_THRESHOLD || Math.abs(dy) > CONFIG.SWIPE_THRESHOLD) {
        // Full-screen swipe gesture
        if (Math.abs(dx) > Math.abs(dy)) {
            setDirection(dx > 0 ? 1 : -1, 0);
        } else {
            setDirection(0, dy > 0 ? 1 : -1);
        }
    } else {
        // Full-screen tap relative to snake head
        const rect = dom.canvas.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const clickY = e.clientY - rect.top;
        const headPxX = (state.snake[0].x + 0.5) * state.tileSize;
        const headPxY = (state.snake[0].y + 0.5) * state.tileSize;

        if (state.dir.x !== 0) {
            setDirection(0, clickY < headPxY ? -1 : 1);
        } else {
            setDirection(clickX < headPxX ? -1 : 1, 0);
        }
    }
}

function handleTouchMove(e) {
    // Block page scroll & pull-to-refresh while actively playing on mobile
    if (shouldIgnoreScreenControl(e.target)) return;
    if (e.cancelable) {
        e.preventDefault();
    }
}

function saveNicknameFromInput() {
    if (!dom.playerNameInput) return;
    const nextName = cleanPlayerName(dom.playerNameInput.value);
    if (nextName !== state.playerName) {
        state.playerName = nextName;
        dom.playerNameInput.value = nextName;
        updateBestDisplay();
        savePlayerData();
    }
}

function toggleGlasses() {
    state.hasGlasses = !state.hasGlasses;
    dom.glassesBtn.textContent = state.hasGlasses ? "🕶️ ON" : "🕶️ OFF";
    dom.glassesBtn.setAttribute("aria-pressed", String(state.hasGlasses));
    dom.glassesBtn.classList.toggle("active", state.hasGlasses);
}

function toggleFlashCard() {
    state.flashCardEnabled = !state.flashCardEnabled;
    dom.flashCardBtn.textContent = state.flashCardEnabled ? "🧠 ON" : "🧠 OFF";
    dom.flashCardBtn.setAttribute("aria-pressed", String(state.flashCardEnabled));
    dom.flashCardBtn.classList.toggle("active", state.flashCardEnabled);
}

function selectGrade(gradeKey) {
    if (!(gradeKey in GRADE_INFO)) return;
    state.gradeLevel = gradeKey;
    updateGradeButtonsUI();
    savePlayerData();
}

function openDailyModal() {
    if (!dom.dailyScoreModal || state.isDailyModalOpen) return;
    updateDailyDisplay();
    state.wasRunningBeforeDaily = state.isRunning;
    state.isRunning = false;
    state.isDailyModalOpen = true;
    dom.dailyScoreModal.classList.remove("hidden");
}

function closeDailyModal() {
    if (!dom.dailyScoreModal) return;
    state.isDailyModalOpen = false;
    dom.dailyScoreModal.classList.add("hidden");
    if (state.wasRunningBeforeDaily && !state.isFlashCardOpen && !state.isAwaitingWallTurn) {
        state.isRunning = true;
        state.lastTick = performance.now();
    }
    state.wasRunningBeforeDaily = false;
}

function bindControls() {
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("touchmove", handleTouchMove, { passive: false });

    dom.playBtn.addEventListener("click", startGame);
    dom.glassesBtn.addEventListener("click", toggleGlasses);
    if (dom.flashCardBtn) dom.flashCardBtn.addEventListener("click", toggleFlashCard);
    if (dom.dailyBtn) dom.dailyBtn.addEventListener("click", openDailyModal);
    if (dom.dailyCloseBtn) dom.dailyCloseBtn.addEventListener("click", closeDailyModal);

    if (dom.gradeSelect) {
        dom.gradeSelect.querySelectorAll(".grade-btn").forEach((btn) => {
            btn.addEventListener("click", () => selectGrade(btn.dataset.grade));
        });
    }

    if (dom.playerNameInput) {
        dom.playerNameInput.addEventListener("change", saveNicknameFromInput);
        dom.playerNameInput.addEventListener("blur", saveNicknameFromInput);
    }
}
