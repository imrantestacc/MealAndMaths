// =========================================================
// SPAWNERS: DANGER SIGNS, FOOD, PARTICLES & FLOATING TEXT
// =========================================================

function isCellOccupied(x, y) {
    if (state.snake.some((s) => s.x === x && s.y === y)) return true;
    if (state.obstacles.some((o) => o.x === x && o.y === y)) return true;
    if (state.foods.some((f) => f.x === x && f.y === y)) return true;
    return false;
}

function getRandomFreeCell() {
    for (let attempts = 0; attempts < 400; attempts++) {
        const rx = Math.floor(Math.random() * CONFIG.GRID_COUNT);
        const ry = Math.floor(Math.random() * CONFIG.GRID_COUNT);
        if (!isCellOccupied(rx, ry)) {
            return { x: rx, y: ry };
        }
    }
    return { x: 0, y: 0 };
}

function pickFoodType(isHealthy) {
    const list = isHealthy ? CONFIG.HEALTHY_ITEMS : CONFIG.UNHEALTHY_ITEMS;
    // Prefer a food type not already on screen for more variety
    const used = new Set(state.foods.filter((f) => f.isHealthy === isHealthy).map((f) => f.type));
    const available = list.filter((item) => !used.has(item));
    const pool = available.length > 0 ? available : list;
    return pool[Math.floor(Math.random() * pool.length)];
}

function spawnFood(isHealthy) {
    const pos = getRandomFreeCell();
    state.foods.push({
        x: pos.x,
        y: pos.y,
        type: pickFoodType(isHealthy),
        isHealthy
    });
}

function spawnAllFoods() {
    state.foods = [];
    for (let i = 0; i < CONFIG.HEALTHY_FOOD_COUNT; i++) {
        spawnFood(true);
    }
    for (let i = 0; i < CONFIG.UNHEALTHY_FOOD_COUNT; i++) {
        spawnFood(false);
    }
}

function spawnObstacles() {
    state.obstacles = [];
    const mid = Math.floor(CONFIG.GRID_COUNT / 2);

    for (let i = 0; i < CONFIG.OBSTACLE_COUNT; i++) {
        let pos = getRandomFreeCell();
        // Keep the snake's starting lane clear
        while (pos.y === mid && pos.x >= 2 && pos.x <= 13) {
            pos = getRandomFreeCell();
        }
        state.obstacles.push(pos);
    }
}

function spawnParticles(gx, gy, colors, isFart = false) {
    const cx = (gx + 0.5) * state.tileSize;
    const cy = (gy + 0.5) * state.tileSize;
    const count = isFart ? 16 : 10;

    for (let i = 0; i < count; i++) {
        const angle = isFart
            ? Math.atan2(-state.dir.y, -state.dir.x) + (Math.random() - 0.5) * 1.4
            : (Math.PI * 2 * i) / count + Math.random() * 0.4;
        const speed = isFart ? 1.2 + Math.random() * 2.2 : 1.5 + Math.random() * 2.5;

        state.particles.push({
            x: cx,
            y: cy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            size: isFart ? 5 + Math.random() * 5 : 3.5,
            life: 1.0,
            decay: isFart ? 0.028 : 0.05,
            color: colors[i % colors.length]
        });
    }
}

function spawnFloatingText(gx, gy, text, color) {
    state.floatingTexts.push({
        x: (gx + 0.5) * state.tileSize,
        y: gy * state.tileSize,
        text,
        color,
        life: 1.0
    });
}
