console.log("CAMERA CONTROLLER BERHASIL DIMUAT");
import {
    startWebcam,
    stopWebcam
} from "./pose_detection.js";

// =====================================
// CAMERA STATUS
// =====================================

function updateCameraStatus(message) {

    const status = document.getElementById("cameraStatus");

    if (status) {
        status.textContent = message;
    }

}

// =====================================
// CAMERA BUTTON CONTROLS
// =====================================

document.addEventListener("click", async function (event) {

    const startButton = event.target.closest("#startCamera");
    const stopButton = event.target.closest("#stopCamera");

    // START CAMERA
    if (startButton) {

        const video = document.getElementById("bowlingVideo");
        const canvas = document.getElementById("poseCanvas");

        if (!video || !canvas) {
            updateCameraStatus("CAMERA ELEMENT NOT FOUND");
            return;
        }

        updateCameraStatus("CONNECTING CAMERA...");

        startButton.disabled = true;

        try {

            const success = await startWebcam(video, canvas);

            if (success) {
                updateCameraStatus("CAMERA CONNECTED");
            } else {
                updateCameraStatus("CAMERA CONNECTION FAILED");
            }

        } catch (error) {

            console.error(error);
            updateCameraStatus("CAMERA CONNECTION FAILED");

        }

        startButton.disabled = false;

    }

    // STOP CAMERA
    if (stopButton) {

        stopWebcam();

        updateCameraStatus("CAMERA STOPPED");

    }

});
