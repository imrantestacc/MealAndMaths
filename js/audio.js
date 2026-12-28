// =========================================================
// SOUND EFFECTS (WEB AUDIO API)
// =========================================================

const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function resumeAudioIfNeeded() {
    if (!canPlayAudio()) return;
    if (audioCtx.state === "suspended") {
        audioCtx.resume().catch(() => {});
    }
}

function suspendAudioIfNeeded() {
    if (audioCtx.state === "running") {
        audioCtx.suspend().catch(() => {});
    }
}

function canPlayAudio() {
    return state.isAudioEnabled && !state.isSystemPaused;
}

function playTone(freq, type, duration) {
    if (!canPlayAudio()) return;
    resumeAudioIfNeeded();

    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(now + duration);
}

function playFartSound() {
    if (!canPlayAudio()) return;
    resumeAudioIfNeeded();

    const now = audioCtx.currentTime;
    const duration = 0.45;

    const osc = audioCtx.createOscillator();
    const lfo = audioCtx.createOscillator();
    const lfoGain = audioCtx.createGain();
    const mainGain = audioCtx.createGain();

    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(115, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + duration);

    lfo.type = "sine";
    lfo.frequency.setValueAtTime(28, now);
    lfoGain.gain.setValueAtTime(22, now);

    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    mainGain.gain.setValueAtTime(0.22, now);
    mainGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(mainGain);
    mainGain.connect(audioCtx.destination);

    osc.start(now);
    lfo.start(now);
    osc.stop(now + duration);
    lfo.stop(now + duration);
}
