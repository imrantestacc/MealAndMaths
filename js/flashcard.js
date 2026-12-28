// =========================================================
// MATH FLASH CARD QUIZ & RESCUE FLOW
// =========================================================

let currentFlashCard = null;
let flashCardTimer = null;
let deferredFlashAction = null;

function scheduleFlashAction(fn, delayMs) {
    clearFlashCardTimers();
    flashCardTimer = setTimeout(() => {
        flashCardTimer = null;
        if (state.isSystemPaused) {
            deferredFlashAction = fn;
            return;
        }
        fn();
    }, delayMs);
}

function runDeferredFlashAction() {
    if (!deferredFlashAction || state.isSystemPaused) return;
    const action = deferredFlashAction;
    deferredFlashAction = null;
    action();
}

function playCelebrationSound() {
    playTone(523, "sine", 0.12);
    setTimeout(() => playTone(659, "sine", 0.12), 90);
    setTimeout(() => playTone(784, "sine", 0.22), 180);
}

function playWrongSound() {
    playTone(260, "triangle", 0.18);
    setTimeout(() => playTone(190, "triangle", 0.28), 140);
}

function clearFlashCardTimers() {
    if (flashCardTimer) {
        clearTimeout(flashCardTimer);
        flashCardTimer = null;
    }
    deferredFlashAction = null;
}

function hideFlashCard() {
    clearFlashCardTimers();
    state.isFlashCardOpen = false;
    state.isAwaitingWallTurn = false;
    currentFlashCard = null;
    if (dom.flashCardModal) dom.flashCardModal.classList.add("hidden");
    if (dom.flashCardBox) dom.flashCardBox.classList.remove("fc-celebrate", "fc-shake");
}

function openFlashCard(deathInfo) {
    clearFlashCardTimers();
    state.isRunning = false;
    state.isAwaitingWallTurn = false;
    state.isFlashCardOpen = true;
    state.pendingDeath = deathInfo;
    currentFlashCard = generateGradeFlashCard(state.gradeLevel);

    dom.fcLevel.textContent = currentFlashCard.levelName;
    if (dom.fcTopic) dom.fcTopic.textContent = currentFlashCard.topic;

    if (dom.fcVisual) {
        if (currentFlashCard.visual) {
            dom.fcVisual.textContent = currentFlashCard.visual;
            dom.fcVisual.classList.remove("hidden");
        } else {
            dom.fcVisual.textContent = "";
            dom.fcVisual.classList.add("hidden");
        }
    }

    dom.fcQuestion.textContent = currentFlashCard.question;
    dom.fcFeedback.textContent = "";
    dom.fcFeedback.className = "fc-feedback";
    dom.flashCardBox.classList.remove("fc-celebrate", "fc-shake");

    // Render 4 kid-friendly answer buttons
    dom.fcOptions.innerHTML = "";
    currentFlashCard.choices.forEach((choice) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "fc-opt-btn";
        btn.textContent = String(choice);
        btn.addEventListener("click", () => handleFlashCardAnswer(choice, btn));
        dom.fcOptions.appendChild(btn);
    });

    dom.flashCardModal.classList.remove("hidden");
}

function handleFlashCardAnswer(selected, clickedBtn) {
    if (!currentFlashCard || !state.isFlashCardOpen) return;

    const card = currentFlashCard;
    currentFlashCard = null; // Prevent double clicks

    const buttons = dom.fcOptions.querySelectorAll("button");
    buttons.forEach((btn) => {
        btn.disabled = true;
        if (String(btn.textContent) === String(card.answer)) {
            btn.classList.add("correct");
        }
    });

    if (String(selected) === String(card.answer)) {
        // Right answer: celebrate and grant an extra life!
        state.flashCardsSolved += 1;
        state.dailyFlashSolved += 1;
        updateDailyDisplay();
        savePlayerData();

        const praises = [
            "Awesome! +1 Life! 🎉",
            "Great Job! Keep Going! ⭐",
            "Super Smart! 🌟",
            "Woohoo! You Saved It! 🚀"
        ];
        dom.fcFeedback.textContent = praises[qRand(0, praises.length - 1)];
        dom.fcFeedback.className = "fc-feedback right";
        dom.flashCardBox.classList.add("fc-celebrate");
        playCelebrationSound();

        const head = state.snake[0];
        if (head) {
            spawnParticles(head.x, head.y, ["#7ae582", "#fee440", "#4cc9f0", "#ff66b3"], false);
            spawnFloatingText(head.x, head.y, "⭐ +1 LIFE!", "#fee440");
        }

        scheduleFlashAction(() => {
            applyRescueAndResume();
        }, 1250);
    } else {
        // Wrong answer: gentle shake, show right answer, then game over
        if (clickedBtn) clickedBtn.classList.add("wrong");
        dom.fcFeedback.textContent = `Nice try! ${card.solutionText}`;
        dom.fcFeedback.className = "fc-feedback wrong";
        dom.flashCardBox.classList.add("fc-shake");
        playWrongSound();

        const reason = state.pendingDeath ? state.pendingDeath.reason : "Wrong answer!";
        scheduleFlashAction(() => {
            hideFlashCard();
            state.pendingDeath = null;
            gameOver(reason);
        }, 1850);
    }
}

function relocateObstacle(obsIndex) {
    if (obsIndex >= 0 && obsIndex < state.obstacles.length) {
        state.obstacles.splice(obsIndex, 1);
    }
    state.obstacles.push(getRandomFreeCell());
}

function isSafeWallTurn(nx, ny) {
    // Prevent reversing directly into neck or straight back out of bounds
    if (nx === -state.dir.x && ny === -state.dir.y) return false;
    const head = state.snake[0];
    const tx = head.x + nx;
    const ty = head.y + ny;
    return tx >= 0 && tx < CONFIG.GRID_COUNT && ty >= 0 && ty < CONFIG.GRID_COUNT;
}

function chooseWallTurn(nx, ny) {
    if (!state.isAwaitingWallTurn) return false;
    if (!isSafeWallTurn(nx, ny)) return false;

    state.dir = { x: nx, y: ny };
    state.nextDir = { x: nx, y: ny };
    state.isAwaitingWallTurn = false;
    state.invincibleUntil = performance.now() + 1000;
    state.isRunning = true;
    state.lastTick = performance.now();
    return true;
}

function applyRescueAndResume() {
    const death = state.pendingDeath;
    state.pendingDeath = null;
    hideFlashCard();

    if (!death) {
        state.isRunning = true;
        state.lastTick = performance.now();
        return;
    }

    if (death.cause === "obstacle") {
        relocateObstacle(death.obstacleIndex);
        state.invincibleUntil = performance.now() + 1200;
        state.isRunning = true;
        state.lastTick = performance.now();
        return;
    }

    if (death.cause === "self") {
        state.invincibleUntil = performance.now() + 1800;
        state.isRunning = true;
        state.lastTick = performance.now();
        return;
    }

    if (death.cause === "wall") {
        // Seamless turn directly on the game screen (no popup!)
        state.isAwaitingWallTurn = true;
        state.isRunning = false;
        const head = state.snake[0];
        if (head) {
            spawnFloatingText(head.x, Math.max(1, head.y - 0.8), "Turn!", "#fee440");
        }
        return;
    }

    if (death.cause === "junk") {
        const anchor = state.snake[0] || {
            x: Math.floor(CONFIG.GRID_COUNT / 2),
            y: Math.floor(CONFIG.GRID_COUNT / 2)
        };
        while (state.snake.length < 3) {
            state.snake.push({ x: anchor.x, y: anchor.y });
        }
        updateHud();
        spawnFood(false);
        state.invincibleUntil = performance.now() + 1200;
        state.isRunning = true;
        state.lastTick = performance.now();
        return;
    }

    state.isRunning = true;
    state.lastTick = performance.now();
}
