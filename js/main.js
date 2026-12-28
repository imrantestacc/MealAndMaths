// =========================================================
// ENTRY POINT: BOOTSTRAP & START GAME LOOP
// =========================================================

async function init() {
    setupPlayablesHooks();
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);
    window.addEventListener("orientationchange", resizeCanvas);
    if (window.visualViewport) {
        window.visualViewport.addEventListener("resize", resizeCanvas);
    }
    bindControls();

    state.snake = createInitialSnake();
    spawnObstacles();
    spawnAllFoods();
    draw(performance.now());

    notifyFirstFrameReady();
    await loadPlayerData();
    notifyGameReady();

    requestAnimationFrame(gameLoop);
}

init();
