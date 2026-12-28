// =========================================================
// CORE GAME LOGIC & LOOP
// =========================================================

function getViewportSize() {
    const vv = window.visualViewport;
    return {
        width: vv ? vv.width : window.innerWidth,
        height: vv ? vv.height : window.innerHeight
    };
}

function rescaleEffects(oldTileSize, newTileSize) {
    if (!oldTileSize || oldTileSize === newTileSize) return;
    const ratio = newTileSize / oldTileSize;

    state.particles.forEach((p) => {
        p.x *= ratio;
        p.y *= ratio;
        p.vx *= ratio;
        p.vy *= ratio;
        p.size *= ratio;
    });

    state.floatingTexts.forEach((ft) => {
        ft.x *= ratio;
        ft.y *= ratio;
    });
}

function resizeCanvas() {
    const { width: viewW, height: viewH } = getViewportSize();
    const hudHeight = dom.hud ? dom.hud.offsetHeight : 60;
    const sideMargin = Math.max(24, Math.min(40, viewW * 0.04 + 8));
    const bottomMargin = Math.max(20, Math.min(32, viewH * 0.03 + 8));

    const availW = viewW - sideMargin;
    const availH = viewH - hudHeight - bottomMargin;
    const maxSize = Math.min(availW, availH, CONFIG.MAX_BOARD_SIZE);

    const oldTileSize = state.tileSize;
    const newTileSize = Math.max(CONFIG.MIN_TILE_SIZE, Math.floor(maxSize / CONFIG.GRID_COUNT));
    const displaySize = newTileSize * CONFIG.GRID_COUNT;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    state.tileSize = newTileSize;
    state.displaySize = displaySize;

    dom.canvas.style.width = `${displaySize}px`;
    dom.canvas.style.height = `${displaySize}px`;
    dom.canvas.width = Math.round(displaySize * dpr);
    dom.canvas.height = Math.round(displaySize * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (dom.hud) {
        dom.hud.style.width = `${displaySize}px`;
    }

    rescaleEffects(oldTileSize, newTileSize);
}

function updateHud() {
    dom.scoreEl.textContent = state.score;
    dom.lengthEl.textContent = state.snake.length;
}

function createInitialSnake() {
    const mid = Math.floor(CONFIG.GRID_COUNT / 2);
    return [
        { x: 6, y: mid },
        { x: 5, y: mid },
        { x: 4, y: mid },
        { x: 3, y: mid }
    ];
}

function startGame() {
    if (state.isSystemPaused) return;
    resumeAudioIfNeeded();
    saveNicknameFromInput();
    hideFlashCard();
    closeDailyModal();

    state.snake = createInitialSnake();
    state.dir = { x: 1, y: 0 };
    state.nextDir = { x: 1, y: 0 };
    state.score = 0;
    state.moveInterval = CONFIG.INITIAL_MOVE_INTERVAL;
    state.particles = [];
    state.floatingTexts = [];
    state.foods = [];
    state.isDancing = false;
    state.isAwaitingWallTurn = false;
    state.flashCardsSolved = 0;
    state.invincibleUntil = 0;
    state.pendingDeath = null;

    updateHud();
    updateDailyDisplay();
    spawnObstacles();
    spawnAllFoods();

    state.isRunning = true;
    dom.overlay.classList.add("hidden");
    state.lastTick = performance.now();
}

function gameOver(reason) {
    state.isRunning = false;
    state.isDancing = true;
    playTone(150, "sawtooth", 0.35);

    // Keep at least 5 segments so the dance wave looks expressive
    const mid = Math.floor(CONFIG.GRID_COUNT / 2);
    const anchor = state.snake.length > 0 ? state.snake[0] : { x: mid, y: mid };
    while (state.snake.length < 5) {
        state.snake.push({ x: anchor.x, y: anchor.y });
    }

    if (state.score > state.bestScore) {
        state.bestScore = state.score;
        updateBestDisplay();
        saveAndReportScore(state.bestScore);
    } else {
        savePlayerData();
    }

    updateDailyDisplay();
    if (dom.overlayDailyWrap) {
        dom.overlayDailyWrap.classList.remove("hidden");
    }

    const playerTag = state.playerName ? `${state.playerName} • ` : "";
    dom.overlayTitle.textContent = "GAME OVER";
    dom.overlaySub.textContent = `${playerTag}${reason} • Final Score: ${state.score}`;
    dom.playBtn.textContent = "PLAY AGAIN";
    dom.overlay.classList.remove("hidden");
}

function handleHealthyFood(head) {
    state.score += CONFIG.HEALTHY_POINTS;
    addDailyScore(CONFIG.HEALTHY_POINTS);
    updateHud();
    playTone(640, "sine", 0.12);
    spawnParticles(head.x, head.y, ["#7ae582", "#fee440"], false);
    spawnFloatingText(head.x, head.y, "+1 GROW!", "#7ae582");
    state.moveInterval = Math.max(CONFIG.MIN_MOVE_INTERVAL, state.moveInterval - CONFIG.SPEED_STEP);
    spawnFood(true);
}

function handlePlayerCrash(cause, reason, extra = {}) {
    if (state.flashCardEnabled) {
        openFlashCard({ cause, reason, ...extra });
        return;
    }
    gameOver(reason);
}

function handleUnhealthyFood() {
    const tail = state.snake[state.snake.length - 1];
    playFartSound();
    spawnParticles(tail.x, tail.y, ["#9ef01a", "#70e000", "#b5e48c"], true);
    spawnFloatingText(tail.x, tail.y, "💨 PFFFT! -1", "#ff66b3");

    state.snake.pop();
    if (state.snake.length > 1) {
        state.snake.pop();
    } else {
        dom.lengthEl.textContent = 0;
        handlePlayerCrash("junk", "Ate too much junk food and shrank away!");
        return;
    }

    state.score = Math.max(0, state.score - CONFIG.JUNK_PENALTY);
    updateHud();
    spawnFood(false);
}

function update() {
    const now = performance.now();
    const isShielded = now < state.invincibleUntil;

    state.dir = state.nextDir;
    const head = {
        x: state.snake[0].x + state.dir.x,
        y: state.snake[0].y + state.dir.y
    };

    if (head.x < 0 || head.x >= CONFIG.GRID_COUNT || head.y < 0 || head.y >= CONFIG.GRID_COUNT) {
        // handlePlayerCrash("wall", "Hit the wall!");
        return;
    }

    const obstacleIndex = state.obstacles.findIndex((o) => o.x === head.x && o.y === head.y);
    if (obstacleIndex !== -1 && !isShielded) {
        // handlePlayerCrash("obstacle", "Bumped into a danger sign!", { obstacleIndex });
        return;
    }

    if (state.snake.some((seg) => seg.x === head.x && seg.y === head.y) && !isShielded) {
        handlePlayerCrash("self", "Bit your own tail!");
        return;
    }

    state.snake.unshift(head);

    const eatenIndex = state.foods.findIndex((f) => f.x === head.x && f.y === head.y);
    if (eatenIndex !== -1) {
        const eaten = state.foods.splice(eatenIndex, 1)[0];
        if (eaten.isHealthy) {
            handleHealthyFood(head);
        } else {
            handleUnhealthyFood();
        }
    } else {
        state.snake.pop();
    }
}

function gameLoop(now) {
    requestAnimationFrame(gameLoop);

    if (state.isRunning && !state.isSystemPaused && now - state.lastTick >= state.moveInterval) {
        state.lastTick = now;
        update();
    }

    draw(now);
}
