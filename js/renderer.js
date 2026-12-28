// =========================================================
// RENDERER: BOARD, OBSTACLES, FOOD, SNAKE & EFFECTS
// =========================================================

function drawBoard() {
    const { tileSize } = state;
    for (let row = 0; row < CONFIG.GRID_COUNT; row++) {
        for (let col = 0; col < CONFIG.GRID_COUNT; col++) {
            ctx.fillStyle = (row + col) % 2 === 0 ? "#243b22" : "#1f331d";
            ctx.fillRect(col * tileSize, row * tileSize, tileSize, tileSize);
        }
    }
}

function drawObstacles() {
    const { tileSize, obstacles } = state;
    obstacles.forEach((obs) => {
        const cx = (obs.x + 0.5) * tileSize;
        const cy = (obs.y + 0.5) * tileSize;
        const r = tileSize * 0.44;

        ctx.save();
        ctx.translate(cx, cy);

        // Soft ground shadow
        ctx.fillStyle = "rgba(0,0,0,0.28)";
        ctx.beginPath();
        ctx.ellipse(0, r * 0.82, r * 0.72, r * 0.24, 0, 0, Math.PI * 2);
        ctx.fill();

        // Friendly rounded yellow warning triangle (kid-friendly danger sign)
        ctx.lineJoin = "round";
        ctx.fillStyle = "#ffd60a";
        ctx.strokeStyle = "#f77f00";
        ctx.lineWidth = Math.max(2, tileSize * 0.11);
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.82);
        ctx.lineTo(r * 0.86, r * 0.68);
        ctx.lineTo(-r * 0.86, r * 0.68);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Inner bright highlight rim
        ctx.strokeStyle = "#fff3b0";
        ctx.lineWidth = Math.max(1, tileSize * 0.045);
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.62);
        ctx.lineTo(r * 0.64, r * 0.52);
        ctx.lineTo(-r * 0.64, r * 0.52);
        ctx.closePath();
        ctx.stroke();

        // Cute rounded exclamation mark (!)
        ctx.fillStyle = "#3d2c00";
        ctx.beginPath();
        ctx.roundRect(-r * 0.13, -r * 0.34, r * 0.26, r * 0.56, r * 0.13);
        ctx.fill();

        ctx.beginPath();
        ctx.arc(0, r * 0.4, r * 0.13, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    });
}

function drawSalad(r) {
    ctx.fillStyle = "#b07d4f";
    ctx.beginPath();
    ctx.arc(0, r * 0.05, r * 0.88, 0, Math.PI);
    ctx.fill();

    ctx.fillStyle = "#52b788";
    ctx.beginPath();
    ctx.arc(-r * 0.35, -r * 0.1, r * 0.45, 0, Math.PI * 2);
    ctx.arc(r * 0.35, -r * 0.1, r * 0.45, 0, Math.PI * 2);
    ctx.arc(0, -r * 0.28, r * 0.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ff4d6d";
    ctx.beginPath();
    ctx.arc(-r * 0.25, -r * 0.18, r * 0.18, 0, Math.PI * 2);
    ctx.arc(r * 0.28, -r * 0.12, r * 0.16, 0, Math.PI * 2);
    ctx.fill();
}

function drawBroccoli(r) {
    ctx.fillStyle = "#95d5b2";
    ctx.fillRect(-r * 0.22, 0, r * 0.44, r * 0.75);

    ctx.fillStyle = "#2d6a4f";
    ctx.beginPath();
    ctx.arc(-r * 0.38, -r * 0.15, r * 0.42, 0, Math.PI * 2);
    ctx.arc(r * 0.38, -r * 0.15, r * 0.42, 0, Math.PI * 2);
    ctx.arc(0, -r * 0.42, r * 0.48, 0, Math.PI * 2);
    ctx.fill();
}

function drawApple(r) {
    ctx.fillStyle = "#ff3b30";
    ctx.beginPath();
    ctx.arc(0, r * 0.1, r * 0.82, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#4cd964";
    ctx.beginPath();
    ctx.ellipse(r * 0.3, -r * 0.8, r * 0.32, r * 0.16, -0.4, 0, Math.PI * 2);
    ctx.fill();
}

function drawDonut(r) {
    ctx.fillStyle = "#e0a96d";
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.9, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ff66b3";
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.76, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#1f331d";
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2);
    ctx.fill();
}

function drawBurger(r) {
    ctx.fillStyle = "#d99b52";
    ctx.beginPath();
    ctx.roundRect(-r * 0.85, r * 0.25, r * 1.7, r * 0.38, 4);
    ctx.fill();

    ctx.fillStyle = "#5c2c16";
    ctx.beginPath();
    ctx.roundRect(-r * 0.9, 0, r * 1.8, r * 0.3, 4);
    ctx.fill();

    ctx.fillStyle = "#fee440";
    ctx.fillRect(-r * 0.88, -r * 0.12, r * 1.76, r * 0.14);

    ctx.fillStyle = "#e6a75c";
    ctx.beginPath();
    ctx.arc(0, -r * 0.08, r * 0.85, Math.PI, 0);
    ctx.fill();
}

function drawPizza(r, tileSize) {
    ctx.fillStyle = "#ffcc00";
    ctx.beginPath();
    ctx.moveTo(0, r * 0.92);
    ctx.lineTo(-r * 0.78, -r * 0.62);
    ctx.lineTo(r * 0.78, -r * 0.62);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "#d98a3c";
    ctx.lineWidth = Math.max(3, tileSize * 0.14);
    ctx.beginPath();
    ctx.moveTo(-r * 0.78, -r * 0.62);
    ctx.lineTo(r * 0.78, -r * 0.62);
    ctx.stroke();

    ctx.fillStyle = "#d62828";
    ctx.beginPath();
    ctx.arc(-r * 0.18, -r * 0.2, r * 0.17, 0, Math.PI * 2);
    ctx.arc(r * 0.2, r * 0.1, r * 0.15, 0, Math.PI * 2);
    ctx.fill();
}

function drawCarrot(r) {
    // Leafy green top
    ctx.fillStyle = "#52b788";
    ctx.beginPath();
    ctx.ellipse(-r * 0.18, -r * 0.72, r * 0.16, r * 0.34, -0.45, 0, Math.PI * 2);
    ctx.ellipse(r * 0.18, -r * 0.72, r * 0.16, r * 0.34, 0.45, 0, Math.PI * 2);
    ctx.fill();

    // Carrot body
    ctx.fillStyle = "#ff8c24";
    ctx.beginPath();
    ctx.moveTo(-r * 0.46, -r * 0.48);
    ctx.lineTo(r * 0.46, -r * 0.48);
    ctx.lineTo(0, r * 0.92);
    ctx.closePath();
    ctx.fill();

    // Cute horizontal stripes
    ctx.strokeStyle = "#e06d06";
    ctx.lineWidth = Math.max(1.2, r * 0.1);
    ctx.beginPath();
    ctx.moveTo(-r * 0.24, -r * 0.1);
    ctx.lineTo(r * 0.14, -r * 0.1);
    ctx.moveTo(-r * 0.12, r * 0.3);
    ctx.lineTo(r * 0.12, r * 0.3);
    ctx.stroke();
}

function drawBanana(r) {
    ctx.strokeStyle = "#ffd60a";
    ctx.lineWidth = r * 0.46;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(0, -r * 0.18, r * 0.76, 0.35, Math.PI - 0.35);
    ctx.stroke();

    // Inner bright highlight
    ctx.strokeStyle = "#fff3b0";
    ctx.lineWidth = r * 0.14;
    ctx.beginPath();
    ctx.arc(0, -r * 0.2, r * 0.72, 0.65, Math.PI - 0.65);
    ctx.stroke();

    // Tiny brown stem tip
    ctx.fillStyle = "#7f5539";
    ctx.beginPath();
    ctx.arc(-r * 0.68, r * 0.1, r * 0.13, 0, Math.PI * 2);
    ctx.fill();
}

function drawStrawberry(r) {
    // Berry body
    ctx.fillStyle = "#ff3b5c";
    ctx.beginPath();
    ctx.moveTo(0, r * 0.9);
    ctx.quadraticCurveTo(r * 0.85, r * 0.15, r * 0.62, -r * 0.4);
    ctx.lineTo(-r * 0.62, -r * 0.4);
    ctx.quadraticCurveTo(-r * 0.85, r * 0.15, 0, r * 0.9);
    ctx.fill();

    // Green crown leaves
    ctx.fillStyle = "#40c057";
    ctx.beginPath();
    ctx.moveTo(-r * 0.55, -r * 0.45);
    ctx.lineTo(-r * 0.2, -r * 0.82);
    ctx.lineTo(0, -r * 0.52);
    ctx.lineTo(r * 0.2, -r * 0.82);
    ctx.lineTo(r * 0.55, -r * 0.45);
    ctx.closePath();
    ctx.fill();

    // Tiny yellow seeds
    ctx.fillStyle = "#ffe066";
    [
        [-r * 0.24, -r * 0.08],
        [r * 0.24, -r * 0.08],
        [0, r * 0.2],
        [-r * 0.16, r * 0.45],
        [r * 0.16, r * 0.45]
    ].forEach(([sx, sy]) => {
        ctx.beginPath();
        ctx.arc(sx, sy, r * 0.08, 0, Math.PI * 2);
        ctx.fill();
    });
}

function drawFries(r) {
    // Golden fry sticks
    ctx.fillStyle = "#ffd43b";
    ctx.beginPath();
    ctx.roundRect(-r * 0.52, -r * 0.82, r * 0.24, r * 0.9, 2);
    ctx.roundRect(-r * 0.16, -r * 0.94, r * 0.24, r * 1.0, 2);
    ctx.roundRect(r * 0.2, -r * 0.78, r * 0.24, r * 0.88, 2);
    ctx.fill();

    // Red carton
    ctx.fillStyle = "#e03131";
    ctx.beginPath();
    ctx.moveTo(-r * 0.68, -r * 0.08);
    ctx.lineTo(r * 0.68, -r * 0.08);
    ctx.lineTo(r * 0.5, r * 0.86);
    ctx.lineTo(-r * 0.5, r * 0.86);
    ctx.closePath();
    ctx.fill();

    // Yellow stripe on carton
    ctx.fillStyle = "#ffe066";
    ctx.beginPath();
    ctx.arc(0, r * 0.36, r * 0.22, 0, Math.PI * 2);
    ctx.fill();
}

function drawIceCream(r) {
    // Waffle cone
    ctx.fillStyle = "#e0a96d";
    ctx.beginPath();
    ctx.moveTo(-r * 0.52, r * 0.04);
    ctx.lineTo(r * 0.52, r * 0.04);
    ctx.lineTo(0, r * 0.94);
    ctx.closePath();
    ctx.fill();

    // Pink ice cream scoop
    ctx.fillStyle = "#ff85c0";
    ctx.beginPath();
    ctx.arc(0, -r * 0.18, r * 0.62, 0, Math.PI * 2);
    ctx.fill();

    // Cherry on top
    ctx.fillStyle = "#ff2a55";
    ctx.beginPath();
    ctx.arc(0, -r * 0.76, r * 0.2, 0, Math.PI * 2);
    ctx.fill();
}

function drawCandy(r) {
    // Wrapper side twists
    ctx.fillStyle = "#72efdd";
    ctx.beginPath();
    ctx.moveTo(-r * 0.45, 0);
    ctx.lineTo(-r * 0.96, -r * 0.42);
    ctx.lineTo(-r * 0.96, r * 0.42);
    ctx.closePath();
    ctx.moveTo(r * 0.45, 0);
    ctx.lineTo(r * 0.96, -r * 0.42);
    ctx.lineTo(r * 0.96, r * 0.42);
    ctx.closePath();
    ctx.fill();

    // Candy center
    ctx.fillStyle = "#ff4d94";
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.54, 0, Math.PI * 2);
    ctx.fill();

    // White swirl stripe
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = Math.max(1.5, r * 0.15);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.28, -0.5, Math.PI - 0.5);
    ctx.stroke();
}

const FOOD_DRAWERS = {
    salad: drawSalad,
    broccoli: drawBroccoli,
    apple: drawApple,
    carrot: drawCarrot,
    banana: drawBanana,
    strawberry: drawStrawberry,
    donut: drawDonut,
    burger: drawBurger,
    pizza: drawPizza,
    fries: drawFries,
    icecream: drawIceCream,
    candy: drawCandy
};

function drawFoodItem(item, now, isHealthy) {
    if (!item) return;

    const { tileSize } = state;
    const cx = (item.x + 0.5) * tileSize;
    const cy = (item.y + 0.5) * tileSize;
    const pulse = 1 + Math.sin(now * 0.007 + (isHealthy ? 0 : 2)) * 0.08;
    const r = tileSize * 0.42 * pulse;

    ctx.save();
    ctx.translate(cx, cy);

    // Glow halo
    ctx.fillStyle = isHealthy ? "rgba(122, 229, 130, 0.18)" : "rgba(255, 77, 109, 0.18)";
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.15, 0, Math.PI * 2);
    ctx.fill();

    const drawFn = FOOD_DRAWERS[item.type];
    if (drawFn) {
        drawFn(r, tileSize);
    }

    ctx.restore();
}

// Compute pixel position of a snake segment (supports normal grid & dance mode)
function getSegmentCoords(index, now) {
    const { tileSize, snake, dir, isDancing } = state;
    const seg = snake[index];
    let px = (seg.x + 0.5) * tileSize;
    let py = (seg.y + 0.5) * tileSize;

    if (isDancing) {
        const beat = now * 0.012;
        const wiggle = Math.sin(beat - index * 0.75) * tileSize * 0.38;
        const bounce = Math.abs(Math.cos(beat * 0.5)) * tileSize * 0.28;
        px += -dir.y * wiggle;
        py += dir.x * wiggle - bounce;
    }

    return { x: px, y: py };
}

function drawSnakeHead(now) {
    const { tileSize, dir, isDancing } = state;
    const headPos = getSegmentCoords(0, now);
    const headWobble = isDancing ? Math.sin(now * 0.015) * 0.45 : 0;
    const angle = Math.atan2(dir.y, dir.x) + headWobble;
    const hr = tileSize * 0.48;

    ctx.save();
    ctx.translate(headPos.x, headPos.y);
    ctx.rotate(angle);

    // Flickering forked tongue
    if (Math.sin(now * 0.015) > -0.2) {
        const tLen = hr * (1.35 + Math.sin(now * 0.03) * 0.25);
        ctx.strokeStyle = "#ff2a55";
        ctx.lineWidth = Math.max(1.8, tileSize * 0.07);
        ctx.beginPath();
        ctx.moveTo(hr * 0.7, 0);
        ctx.lineTo(tLen, 0);
        ctx.lineTo(tLen + hr * 0.25, -hr * 0.22);
        ctx.moveTo(tLen, 0);
        ctx.lineTo(tLen + hr * 0.25, hr * 0.22);
        ctx.stroke();
    }

    // Head shape
    ctx.fillStyle = isDancing ? `hsl(${(now * 0.25) % 360}, 85%, 65%)` : "#74c69d";
    ctx.strokeStyle = "#1b4332";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, hr * 1.12, hr * 0.88, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Eyes or sunglasses (toggleable anytime, always party shades when dancing)
    const eyeX = hr * 0.2;
    const eyeY = hr * 0.48;
    const eyeR = hr * 0.28;

    if (isDancing || state.hasGlasses) {
        ctx.fillStyle = "#111111";
        ctx.strokeStyle = isDancing ? "#fee440" : "#ffffff";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(eyeX - eyeR * 0.6, -eyeY - eyeR * 0.9, eyeR * 1.5, eyeR * 1.7, 3);
        ctx.roundRect(eyeX - eyeR * 0.6, eyeY - eyeR * 0.8, eyeR * 1.5, eyeR * 1.7, 3);
        ctx.fill();
        ctx.stroke();

        // Bridge between the lenses
        ctx.beginPath();
        ctx.moveTo(eyeX + eyeR * 0.1, -eyeY + eyeR * 0.8);
        ctx.lineTo(eyeX + eyeR * 0.1, eyeY - eyeR * 0.8);
        ctx.stroke();

        // Glossy lens shine for cool cartoon look
        ctx.fillStyle = "rgba(180, 235, 255, 0.45)";
        ctx.fillRect(eyeX - eyeR * 0.25, -eyeY - eyeR * 0.55, eyeR * 0.4, eyeR * 0.9);
        ctx.fillRect(eyeX - eyeR * 0.25, eyeY - eyeR * 0.45, eyeR * 0.4, eyeR * 0.9);
    } else {
        [-eyeY, eyeY].forEach((ey) => {
            ctx.fillStyle = "#fff3b0";
            ctx.beginPath();
            ctx.arc(eyeX, ey, eyeR, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = "#081c15";
            ctx.beginPath();
            ctx.ellipse(eyeX + eyeR * 0.25, ey, eyeR * 0.48, eyeR * 0.26, 0, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.arc(eyeX + eyeR * 0.1, ey - eyeR * 0.25, eyeR * 0.18, 0, Math.PI * 2);
            ctx.fill();
        });
    }

    ctx.restore();
}

function drawSnake(now) {
    const { snake, tileSize, isDancing } = state;
    if (snake.length === 0) return;

    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Gentle glowing blink while invincible after solving a flash card
    const isShielded = now < state.invincibleUntil;
    if (isShielded) {
        ctx.save();
        ctx.globalAlpha = Math.sin(now * 0.025) > 0 ? 1 : 0.45;
    }

    // Disco spotlight while dancing after Game Over
    if (isDancing) {
        const hPos = getSegmentCoords(0, now);
        const hue = (now * 0.2) % 360;
        ctx.fillStyle = `hsla(${hue}, 90%, 60%, 0.22)`;
        ctx.beginPath();
        ctx.ellipse(hPos.x, hPos.y + tileSize * 0.6, tileSize * 1.6, tileSize * 0.7, 0, 0, Math.PI * 2);
        ctx.fill();
    }

    // Body segments
    for (let i = snake.length - 1; i >= 1; i--) {
        const curr = getSegmentCoords(i, now);
        const prev = getSegmentCoords(i - 1, now);
        const progress = i / snake.length;
        const thickness = tileSize * (0.82 - progress * 0.45);

        ctx.strokeStyle = "#1b4332";
        ctx.lineWidth = thickness + 3;
        ctx.beginPath();
        ctx.moveTo(curr.x, curr.y);
        ctx.lineTo(prev.x, prev.y);
        ctx.stroke();

        if (isDancing) {
            const hue = (now * 0.25 + i * 32) % 360;
            ctx.strokeStyle = `hsl(${hue}, 85%, 58%)`;
        } else {
            ctx.strokeStyle = i % 2 === 0 ? "#52b788" : "#40916c";
        }
        ctx.lineWidth = thickness;
        ctx.beginPath();
        ctx.moveTo(curr.x, curr.y);
        ctx.lineTo(prev.x, prev.y);
        ctx.stroke();
    }

    drawSnakeHead(now);

    if (isShielded) {
        ctx.restore();
    }
}

function drawParticles() {
    for (let i = state.particles.length - 1; i >= 0; i--) {
        const p = state.particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life -= p.decay;

        if (p.life <= 0) {
            state.particles.splice(i, 1);
            continue;
        }

        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.globalAlpha = 1;
}

function drawFloatingTexts() {
    const fontSize = Math.max(12, Math.round(state.tileSize * 0.56));
    const floatSpeed = state.tileSize * 0.032;
    ctx.font = `bold ${fontSize}px system-ui, sans-serif`;
    ctx.textAlign = "center";

    for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
        const ft = state.floatingTexts[i];
        ft.y -= floatSpeed;
        ft.life -= 0.025;

        if (ft.life <= 0) {
            state.floatingTexts.splice(i, 1);
            continue;
        }

        ctx.globalAlpha = ft.life;
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, ft.x, ft.y);
    }
    ctx.globalAlpha = 1;
}

function drawDanceNotes(now) {
    if (!state.isDancing || state.isSystemPaused || now - state.danceTimer <= CONFIG.DANCE_NOTE_INTERVAL) {
        return;
    }

    state.danceTimer = now;
    const head = state.snake[0];
    const notes = ["🎵", "🎶", "🕺", "✨"];
    const note = notes[Math.floor(Math.random() * notes.length)];
    spawnFloatingText(head.x + (Math.random() - 0.5) * 2, head.y - 0.5, note, "#fee440");
}

function drawWallTurnHint(now) {
    if (!state.isAwaitingWallTurn) return;
    const pulse = 0.65 + Math.sin(now * 0.01) * 0.35;
    const centerX = state.displaySize / 2;
    const centerY = state.displaySize / 2;
    const fontSize = Math.max(14, Math.round(state.tileSize * 0.72));

    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.font = `800 ${fontSize}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(22, 36, 21, 0.78)";
    ctx.beginPath();
    ctx.roundRect(centerX - fontSize * 8, centerY - fontSize * 1.1, fontSize * 16, fontSize * 2.2, 16);
    ctx.fill();
    ctx.fillStyle = "#fee440";
    ctx.fillText("Swipe or press a key to turn!", centerX, centerY + fontSize * 0.35);
    ctx.restore();
}

function draw(now) {
    ctx.clearRect(0, 0, state.displaySize, state.displaySize);
    drawBoard();
    drawObstacles();
    state.foods.forEach((food) => drawFoodItem(food, now, food.isHealthy));
    drawSnake(now);
    drawDanceNotes(now);
    drawParticles();
    drawFloatingTexts();
    drawWallTurnHint(now);
}
