import {
    playStrikeSound,
    playSpareSound,
    playGameCompletedSound
} from "./sound_effects.js";

/* =========================================
   QUICK PLAY - BOWLING SCORE SYSTEM
   10 FRAME
========================================= */

const TOTAL_FRAMES = 10;

let frames = [];

let currentFrameIndex = 0;
let currentRoll = 0;

let gameFinished = false;


// =========================================
// INITIALIZE FRAMES
// =========================================

function initializeFrames() {

    frames = [];

    for (let i = 0; i < TOTAL_FRAMES; i++) {

        frames.push({
            rolls: [],
            completed: false
        });

    }

    currentFrameIndex = 0;
    currentRoll = 0;
    gameFinished = false;
    window.bowlingGameFinished = false;

    const statusDisplay =
    document.getElementById("gameStatus");

if (statusDisplay) {
    statusDisplay.textContent = "GAME IN PROGRESS";
}

    renderScoreboard();

}


// =========================================
// RESET QUICK PLAY
// =========================================

function resetQuickPlay() {

    // Reset seluruh frame dan skor
    initializeFrames();

    // Reset posisi frame dan lemparan
    currentFrameIndex = 0;
    currentRoll = 0;

    // Aktifkan kembali permainan
    gameFinished = false;

    // Reset status tampilan
    const statusDisplay =
        document.getElementById("gameStatus");

    if (statusDisplay) {
        statusDisplay.textContent = "GAME IN PROGRESS";
    }

    // Reset pin pada arena 3D
    window.dispatchEvent(
        new CustomEvent("bowlingResetPins")
    );

    // Render ulang scoreboard
    renderScoreboard();

    console.log("QUICK PLAY BERHASIL DI-RESET!");

}


// Hubungkan tombol RESET GAME
document.getElementById("resetGame")?.addEventListener(
    "click",
    resetQuickPlay
);


// =========================================
// HANDLE ROLL RESULT
// =========================================

window.addEventListener(
    "bowlingRollComplete",
    function (event) {

        if (gameFinished) return;

        const pins = Math.max(
            0,
            Math.min(
                10,
                Number(event.detail?.pinsKnockedDown) || 0
            )
        );

        const frame = frames[currentFrameIndex];

        console.log(
            "FRAME:",
            currentFrameIndex + 1,
            "ROLL:",
            currentRoll + 1,
            "PINS:",
            pins
        );

        // FRAME 1 - 9
        if (currentFrameIndex < 9) {

            handleNormalFrame(frame, pins);

        }

        // FRAME 10
        else {

            handleTenthFrame(frame, pins);

        }

        renderScoreboard();

    }
);


// =========================================
// NORMAL FRAME 1 - 9
// =========================================

function handleNormalFrame(frame, pins) {

    if (currentRoll === 0) {

        frame.rolls.push(pins);

        // STRIKE
        if (pins === 10) {

            frame.completed = true;

            console.log("STRIKE!");
            playStrikeSound();

            finishFrame();

        } else {

            currentRoll = 1;

            console.log("MENUNGGU LEMPARAN KEDUA");

        }

    } else {

        const firstRoll = frame.rolls[0];

        const remainingPins = Math.max(
            0,
            10 - firstRoll
        );

        const secondRoll = Math.min(
            pins,
            remainingPins
        );

        frame.rolls.push(secondRoll);

        frame.completed = true;

        if (firstRoll + secondRoll === 10) {

            console.log("SPARE!");
            playSpareSound();

        }

        finishFrame();

    }

}


// =========================================
// FRAME 10
// =========================================

function handleTenthFrame(frame, pins) {

    const rolls = frame.rolls;

    // FIRST ROLL
    if (rolls.length === 0) {

        frame.rolls.push(pins);

        if (pins === 10) {

            // Strike: rack baru untuk bola kedua
            window.dispatchEvent(
                new CustomEvent("bowlingResetPins")
            );

        }

        return;

    }


    // SECOND ROLL
    if (rolls.length === 1) {

        const firstRoll = rolls[0];

        let secondRoll = pins;

        if (firstRoll !== 10) {

            secondRoll = Math.min(
                pins,
                10 - firstRoll
            );

        }

        frame.rolls.push(secondRoll);

        // Jika Strike pertama, bola kedua Strike,
        // atau Spare pada dua bola pertama,
        // pemain mendapatkan bola ketiga.
        const hasBonus =
            firstRoll === 10 ||
            firstRoll + secondRoll === 10;

        if (hasBonus) {

            // Jika bola kedua Strike, gunakan rack baru.
            // Jika Spare, gunakan rack baru.
            if (
                secondRoll === 10 ||
                firstRoll + secondRoll === 10
            ) {

                window.dispatchEvent(
                    new CustomEvent("bowlingResetPins")
                );

            }

            return;

        }

        // Tidak ada bonus
        frame.completed = true;

        finishGame();

        return;

    }


    // THIRD ROLL
    if (rolls.length === 2) {

        const firstRoll = rolls[0];
        const secondRoll = rolls[1];

        let thirdRoll = pins;

        // Jika bola pertama Strike dan bola kedua bukan Strike,
        // bola ketiga menggunakan pin yang tersisa dari rack kedua.
        if (
            firstRoll === 10 &&
            secondRoll !== 10
        ) {

            thirdRoll = Math.min(
                pins,
                10 - secondRoll
            );

        }

        // Jika Spare, atau dua Strike,
        // bola ketiga menggunakan rack baru.
        else {

            thirdRoll = Math.min(pins, 10);

        }

        frame.rolls.push(thirdRoll);

        frame.completed = true;

        finishGame();

    }

}


// =========================================
// FINISH FRAME
// =========================================

function finishFrame() {

    if (currentFrameIndex >= 9) return;

    currentFrameIndex++;

    currentRoll = 0;

    // Siapkan pin untuk frame berikutnya
    window.dispatchEvent(
        new CustomEvent("bowlingResetPins")
    );

    console.log(
        "FRAME SELESAI:",
        currentFrameIndex
    );

}


// =========================================
// FINISH GAME
// =========================================


function finishGame() {

    gameFinished = true;
    window.bowlingGameFinished = true;

    const statusDisplay =
        document.getElementById("gameStatus");

    if (statusDisplay) {
        statusDisplay.textContent = "GAME COMPLETED";
    }

    console.log("QUICK PLAY SELESAI!");
    // Mainkan suara permainan selesai
    playGameCompletedSound();

    renderScoreboard();

}


// =========================================
// CALCULATE BOWLING SCORE
// =========================================


function calculateScores() {

    const scores = [];

    let total = 0;
    let allRolls = [];

    // Gabungkan semua hasil lemparan
    frames.forEach(frame => {
        allRolls.push(...frame.rolls);
    });

    let rollIndex = 0;

    // FRAME 1 - 9
    for (let i = 0; i < 9; i++) {

        if (rollIndex >= allRolls.length) break;

        const first = allRolls[rollIndex];

        // STRIKE
        if (first === 10) {

            if (rollIndex + 2 >= allRolls.length) break;

            total += 10
                + allRolls[rollIndex + 1]
                + allRolls[rollIndex + 2];

            rollIndex++;

        }

        // SPARE ATAU OPEN FRAME
        else {

            if (rollIndex + 1 >= allRolls.length) break;

            const second = allRolls[rollIndex + 1];

            // SPARE
            if (first + second === 10) {

                if (rollIndex + 2 >= allRolls.length) break;

                total += 10 + allRolls[rollIndex + 2];

            }

            // OPEN FRAME
            else {

                total += first + second;

            }

            rollIndex += 2;

        }

        scores.push(total);

    }

    // FRAME 10
    const tenth = frames[9];

    if (tenth.completed) {

        const tenthScore = tenth.rolls.reduce(
            (sum, value) => sum + value,
            0
        );

        total += tenthScore;

        scores.push(total);

    }

    return {
        scores,
        total
    };

}


// =========================================
// GET NEXT ROLLS FOR STRIKE / SPARE
// =========================================

function getNextRolls(frameIndex, count) {

    const result = [];

    for (
        let i = frameIndex + 1;
        i < frames.length && result.length < count;
        i++
    ) {

        for (const roll of frames[i].rolls) {

            if (result.length >= count) break;

            result.push(roll);

        }

    }

    return result;

}


// =========================================
// DISPLAY SCOREBOARD
// =========================================

function renderScoreboard() {

    const scoreContainer =
        document.getElementById("frameScoreList");

    const frameDisplay =
        document.getElementById("currentFrame");

    const totalDisplay =
        document.getElementById("totalScore");

    const result = calculateScores();

    if (frameDisplay) {

        frameDisplay.textContent = gameFinished
            ? "COMPLETED"
            : String(currentFrameIndex + 1).padStart(2, "0")
                + " / 10";

    }

    if (totalDisplay) {

        totalDisplay.textContent = result.total;

    }

    if (!scoreContainer) return;

    scoreContainer.innerHTML = "";

    frames.forEach((frame, index) => {

        const row = document.createElement("div");

        row.style.display = "flex";
        row.style.justifyContent = "space-between";
        row.style.padding = "9px 0";
        row.style.borderBottom =
            "1px solid rgba(194,154,85,0.15)";
        row.style.fontSize = "12px";

        const label = document.createElement("span");

        label.textContent =
            "FRAME " + String(index + 1).padStart(2, "0");

        const rolls = document.createElement("strong");

        rolls.textContent = frame.rolls
            .map((value, rollIndex) => {

                if (
                    value === 10 &&
                    rollIndex === 0 &&
                    index < 9
                ) {
                    return "X";
                }

                if (
                    index < 9 &&
                    rollIndex === 1 &&
                    frame.rolls[0] + value === 10
                ) {
                    return "/";
                }

                return value === 0 ? "-" : value;

            })
            .join(" | ");

        const score = document.createElement("span");

        score.style.color = "#d8b66f";

        score.textContent =
            result.scores[index] !== undefined
                ? result.scores[index]
                : "-";

        row.appendChild(label);
        row.appendChild(rolls);
        row.appendChild(score);

        scoreContainer.appendChild(row);

    });

}


// =========================================
// START GAME
// =========================================

initializeFrames();

console.log("QUICK PLAY SCORE SYSTEM READY");
