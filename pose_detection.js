
import {
    PoseLandmarker,
    FilesetResolver
} from "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14";

let poseLandmarker = null;
let webcamStream = null;
let detectionActive = false;

let videoElement = null;
let canvasElement = null;
let canvasContext = null;

// =====================================
// BOWLING THROW DETECTION
// =====================================

let previousHandZ = null;
let previousHandX = null;
let handThrowDetected = false;
let poseWarmupFrames = 0;
let handSwingArmed = false;
let throwDetectionLocked = false;

// =====================================
// INITIALIZE MEDIAPIPE
// =====================================

async function initializePoseDetection() {

    try {

        const vision = await FilesetResolver.forVisionTasks(
            "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm"
        );

        poseLandmarker = await PoseLandmarker.createFromOptions(
            vision,
            {
                baseOptions: {
                    modelAssetPath:
                        "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task"
                },

                runningMode: "VIDEO",
                numPoses: 1
            }
        );

        console.log("MediaPipe Pose successfully initialized");

        return true;

    } catch (error) {

        console.error("Pose initialization failed:", error);

        return false;

    }

}

// =====================================
// START WEBCAM
// =====================================

async function startWebcam(video, canvas) {

    try {

        // Reset deteksi ayunan setiap kamera dinyalakan
        previousHandZ = null;
        previousHandX = null;
        handThrowDetected = false;
        poseWarmupFrames = 0;
        handSwingArmed = false;

        videoElement = video;
        canvasElement = canvas;

        canvasContext = canvasElement.getContext("2d");

        if (!navigator.mediaDevices ||
            !navigator.mediaDevices.getUserMedia) {

            throw new Error("Browser does not support webcam access");

        }

        webcamStream = await navigator.mediaDevices.getUserMedia({

            video: {
                width: 640,
                height: 480,
                facingMode: "user"
            },

            audio: false

        });

        videoElement.srcObject = webcamStream;

        await videoElement.play();

        canvasElement.width = videoElement.videoWidth;
        canvasElement.height = videoElement.videoHeight;

        const initialized = await initializePoseDetection();

        if (!initialized) {

            stopWebcam();

            return false;

        }

        detectionActive = true;

        detectPose();

        console.log("Webcam successfully connected");

        return true;

    } catch (error) {

        console.error("Webcam error:", error);

        stopWebcam();

        return false;

    }

}


// =====================================
// DRAW BODY LANDMARKS
// =====================================


function detectPose() {

    if (!detectionActive) return;

    if (videoElement.readyState >= 2 && poseLandmarker) {

        const results = poseLandmarker.detectForVideo(
            videoElement,
            performance.now()
        );

        canvasContext.clearRect(
            0,
            0,
            canvasElement.width,
            canvasElement.height
        );

        // Tampilkan gambar webcam sebagai latar
        canvasContext.save();
        canvasContext.translate(canvasElement.width, 0);
        canvasContext.scale(-1, 1);

        canvasContext.drawImage(
            videoElement,
            0,
            0,
            canvasElement.width,
            canvasElement.height
        );

        canvasContext.restore();

        if (results.landmarks && results.landmarks.length > 0) {

            const landmarks = results.landmarks[0];
            const rightWrist = landmarks[16];

            // Periksa apakah tangan kanan terlihat
            const wristVisible =
                rightWrist &&
                rightWrist.visibility >= 0.65 &&
                (
                    rightWrist.presence === undefined ||
                    rightWrist.presence >= 0.65
                );

            if (wristVisible) {

                const rightHandX = rightWrist.x;
                const rightHandY = rightWrist.y;
                const rightHandZ = rightWrist.z;

                // DETEKSI AYUNAN
                poseWarmupFrames++;

                if (
                    poseWarmupFrames > 45 &&
                    previousHandZ !== null
                ) {

                    const handZChange =
                        rightHandZ - previousHandZ;

                    // Tangan bergerak ke belakang
                    if (
                        handZChange > 0.12 &&
                        !handSwingArmed &&
                        !handThrowDetected
                    ) {

                        handSwingArmed = true;

                        console.log(
                            "AYUNAN SIAP - TANGAN KE BELAKANG"
                        );
                    }

                    // Tangan bergerak ke depan
                    if (
                        handSwingArmed &&
                        handZChange < -0.15 &&
                        !handThrowDetected &&
                        !throwDetectionLocked
                    ) {

                        handThrowDetected = true;
                        handSwingArmed = false;
                        throwDetectionLocked = true;

                        console.log("BOWLING THROW DETECTED!");

                        window.dispatchEvent(
                            new CustomEvent("bowlingThrowDetected", {
                                detail: {
                                    aimX: previousHandX ?? rightHandX
                                }
                            })
                        );
                    }

                }

                previousHandZ = rightHandZ;
                previousHandX = rightHandX;

                console.log(
                    "RIGHT HAND POSITION:",
                    "X:", rightHandX.toFixed(3),
                    "Y:", rightHandY.toFixed(3),
                    "Z:", rightHandZ.toFixed(3)
                );

            } else {

                // Tangan tidak terlihat, batalkan deteksi
                previousHandZ = null;
                previousHandX = null;
                handSwingArmed = false;
                handThrowDetected = false;
            }

            drawPose(landmarks);

            window.dispatchEvent(
                new CustomEvent("bowlingPoseDetected", {
                    detail: landmarks
                })
            );
        }
    }

    requestAnimationFrame(detectPose);
}


function drawPose(landmarks) {

    const connections = [
        [11, 12],
        [11, 13], [13, 15],
        [12, 14], [14, 16],
        [11, 23], [12, 24],
        [23, 24],
        [23, 25], [25, 27],
        [24, 26], [26, 28],
        [27, 29], [28, 30],
        [29, 31], [30, 32],
        [15, 17], [15, 19], [15, 21],
        [16, 18], [16, 20], [16, 22]
    ];

    canvasContext.save();

    canvasContext.translate(canvasElement.width, 0);
    canvasContext.scale(-1, 1);

    canvasContext.lineWidth = 3;
    canvasContext.strokeStyle = "#00ff99";

    for (const [start, end] of connections) {

        const pointA = landmarks[start];
        const pointB = landmarks[end];

        if (!pointA || !pointB) continue;

        canvasContext.beginPath();

        canvasContext.moveTo(
            pointA.x * canvasElement.width,
            pointA.y * canvasElement.height
        );

        canvasContext.lineTo(
            pointB.x * canvasElement.width,
            pointB.y * canvasElement.height
        );

        canvasContext.stroke();
    }

    canvasContext.fillStyle = "#ff3030";

    for (const point of landmarks) {

        canvasContext.beginPath();

        canvasContext.arc(
            point.x * canvasElement.width,
            point.y * canvasElement.height,
            4,
            0,
            Math.PI * 2
        );

        canvasContext.fill();
    }

    canvasContext.restore();
}

// AKTIFKAN KEMBALI DETEKSI SETELAH BOLA SELESAI
window.addEventListener("bowlingRollComplete", function () {

    handThrowDetected = false;
    handSwingArmed = false;
    throwDetectionLocked = false;

    previousHandZ = null;
    previousHandX = null;

    console.log("DETEKSI AYUNAN SIAP UNTUK LEMPARAN BERIKUTNYA!");

});

// =====================================
// STOP WEBCAM
// =====================================

function stopWebcam() {

    detectionActive = false;

    if (webcamStream) {

        webcamStream.getTracks().forEach(track => track.stop());

        webcamStream = null;

    }

    if (videoElement) {

        videoElement.srcObject = null;

    }

    if (canvasContext && canvasElement) {

        canvasContext.clearRect(
            0,
            0,
            canvasElement.width,
            canvasElement.height
        );

    }

    console.log("Webcam stopped");

}

// =====================================
// PUBLIC FUNCTIONS
// =====================================

export {
    startWebcam,
    stopWebcam
};
