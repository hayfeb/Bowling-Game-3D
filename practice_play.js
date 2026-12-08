
console.log("PRACTICE PLAY BERHASIL DIMUAT");

// =====================================
// PRACTICE PLAY DATA
// =====================================

let practiceThrows = 0;
let practicePinsDown = 0;

// =====================================
// UPDATE PRACTICE DISPLAY
// =====================================

function updatePracticeDisplay() {

    const throwsElement =
        document.getElementById("practiceThrows");

    const pinsElement =
        document.getElementById("practicePinsDown");

    if (throwsElement) {
        throwsElement.textContent = practiceThrows;
    }

    if (pinsElement) {
        pinsElement.textContent = practicePinsDown;
    }

}

// =====================================
// RECEIVE BOWLING RESULT
// =====================================

window.addEventListener("bowlingRollComplete", function(event) {

    const pinsHit = Number(event.detail?.pinsKnockedDown) || 0;

    practiceThrows++;

    practicePinsDown += pinsHit;

    updatePracticeDisplay();

    console.log("PRACTICE THROW:", practiceThrows);
    console.log("PINS DOWN:", pinsHit);

    // Tunggu pin selesai jatuh,
// lalu kembalikan semua pin ke posisi awal
setTimeout(() => {

    window.dispatchEvent(
        new CustomEvent("bowlingResetPins")
    );

    console.log("PRACTICE PINS RESET");

}, 1500);

});

// =====================================
// INITIALIZE
// =====================================

updatePracticeDisplay();
