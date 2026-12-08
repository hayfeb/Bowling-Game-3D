
console.log("SOUND EFFECTS BERHASIL DIMUAT");

// =====================================
// BOWLING SOUND SYSTEM
// =====================================

let audioContext = null;

// Aktifkan audio setelah interaksi pengguna
function initializeAudio() {

    if (!audioContext) {
        audioContext = new (
            window.AudioContext ||
            window.webkitAudioContext
        )();
    }

    if (audioContext.state === "suspended") {
        audioContext.resume();
    }
}

// =====================================
// PLAY BASIC TONE
// =====================================

function playTone(frequency, duration, type = "sine", volume = 0.2) {

    if (!audioContext) return;

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.type = type;
    oscillator.frequency.value = frequency;

    gain.gain.setValueAtTime(
        volume,
        audioContext.currentTime
    );

    gain.gain.exponentialRampToValueAtTime(
        0.001,
        audioContext.currentTime + duration
    );

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.start();
    oscillator.stop(audioContext.currentTime + duration);
}

// =====================================
// SOUND: BALL ROLLING
// =====================================

let rollingOscillator = null;
let rollingGain = null;

function playBallRollingSound() {

    if (!audioContext) return;

    // Cegah suara berganda
    if (rollingOscillator) return;

    rollingOscillator = audioContext.createOscillator();
    rollingGain = audioContext.createGain();

    rollingOscillator.type = "triangle";
    rollingOscillator.frequency.value = 75;

    rollingGain.gain.setValueAtTime(
        0.001,
        audioContext.currentTime
    );

    rollingGain.gain.linearRampToValueAtTime(
        0.08,
        audioContext.currentTime + 0.2
    );

    rollingOscillator.connect(rollingGain);
    rollingGain.connect(audioContext.destination);

    rollingOscillator.start();
}

// Hentikan suara bola
function stopBallRollingSound() {

    if (!rollingOscillator) return;

    rollingGain.gain.cancelScheduledValues(audioContext.currentTime);

    rollingGain.gain.setTargetAtTime(
        0.001,
        audioContext.currentTime,
        0.05
    );

    rollingOscillator.stop(audioContext.currentTime + 0.3);

    rollingOscillator = null;
    rollingGain = null;
}

// =====================================
// SOUND: PIN COLLISION
// =====================================

function playPinCollisionSound() {

    playTone(850, 0.12, "square", 0.12);

    setTimeout(() => {
        playTone(1200, 0.15, "triangle", 0.1);
    }, 60);

}

// =====================================
// SOUND: STRIKE
// =====================================

function playStrikeSound() {

    playTone(523, 0.3, "triangle", 0.2);

    setTimeout(() => {
        playTone(659, 0.3, "triangle", 0.2);
    }, 150);

    setTimeout(() => {
        playTone(784, 0.5, "triangle", 0.2);
    }, 300);

}

// =====================================
// SOUND: SPARE
// =====================================

function playSpareSound() {

    playTone(440, 0.25, "sine", 0.15);

    setTimeout(() => {
        playTone(660, 0.4, "sine", 0.15);
    }, 180);

}

// =====================================
// SOUND: GAME COMPLETED
// =====================================

function playGameCompletedSound() {

    playTone(523, 0.3, "sine", 0.15);

    setTimeout(() => {
        playTone(659, 0.3, "sine", 0.15);
    }, 200);

    setTimeout(() => {
        playTone(784, 0.6, "sine", 0.15);
    }, 400);

}

// =====================================
// EXPORT SOUND FUNCTIONS
// =====================================

export {
    initializeAudio,
    playBallRollingSound,
    stopBallRollingSound,
    playPinCollisionSound,
    playStrikeSound,
    playSpareSound,
    playGameCompletedSound
};