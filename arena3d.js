
import * as THREE from "three";
import {
    initializeAudio,
    playBallRollingSound,
    playPinCollisionSound,
    playStrikeSound,
    playSpareSound,
    playGameCompletedSound
} from "./sound_effects.js";

// Aktifkan audio melalui interaksi pengguna pertama
document.addEventListener(
    "pointerdown",
    initializeAudio,
    { once: true }
);


import { OrbitControls } from
"https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/controls/OrbitControls.js";

// =====================================================
// OPEN LUXURY BOWLING ARENA
// THREE LANES - VERSION 3.0
// =====================================================

// 1. CONTAINER
const container = document.querySelector(".arena-preview");

if (!container) {
    throw new Error("Container .arena-preview tidak ditemukan!");
}

// Remove old canvas
container.querySelectorAll("canvas").forEach(canvas => {
    canvas.remove();
});

// =====================================================
// 2. SCENE
// =====================================================

const scene = new THREE.Scene();

scene.background = new THREE.Color(0x100d0a);
scene.fog = new THREE.Fog(0x100d0a, 28, 65);

// =====================================================
// 3. CAMERA
// =====================================================

const camera = new THREE.PerspectiveCamera(
    43,
    container.clientWidth / container.clientHeight,
    0.1,
    120
);

camera.position.set(0, 9, 17);
camera.lookAt(0, 0, -6);

// =====================================================
// 4. RENDERER
// =====================================================

const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false
});

renderer.setSize(
    container.clientWidth,
    container.clientHeight
);

renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 1.75)
);

renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

renderer.outputColorSpace = THREE.SRGBColorSpace;

renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;

renderer.domElement.style.position = "absolute";
renderer.domElement.style.inset = "0";
renderer.domElement.style.width = "100%";
renderer.domElement.style.height = "100%";
renderer.domElement.style.display = "block";
renderer.domElement.style.zIndex = "0";

container.style.position = "relative";
container.style.overflow = "hidden";

container.insertBefore(
    renderer.domElement,
    container.firstChild
);

// =====================================================
// 5. CAMERA CONTROLS
// =====================================================

const controls = new OrbitControls(
    camera,
    renderer.domElement
);

controls.enableDamping = true;
controls.dampingFactor = 0.05;

controls.enablePan = false;

controls.minDistance = 17;
controls.maxDistance = 32;

controls.minPolarAngle = 0.25;
controls.maxPolarAngle = 1.15;

controls.target.set(0, 0, -6);

controls.autoRotate = true;
controls.autoRotateSpeed = 0;

// =====================================================
// 6. LIGHTING
// =====================================================

scene.add(
    new THREE.AmbientLight(0xffd5a0, 1.0)
);

const mainLight = new THREE.DirectionalLight(
    0xffd19a,
    2.2
);

mainLight.position.set(-5, 15, 8);

mainLight.castShadow = true;

mainLight.shadow.mapSize.set(2048, 2048);

mainLight.shadow.camera.left = -20;
mainLight.shadow.camera.right = 20;
mainLight.shadow.camera.top = 20;
mainLight.shadow.camera.bottom = -25;

mainLight.shadow.bias = -0.0003;

scene.add(mainLight);

// Warm pin lighting
const pinLight = new THREE.PointLight(
    0xffbb70,
    180,
    35
);

pinLight.position.set(0, 8, -12);

scene.add(pinLight);

// Gold side lights
[-7, 7].forEach(x => {

    const light = new THREE.PointLight(
        0xffa64d,
        100,
        22
    );

    light.position.set(x, 5, -5);

    scene.add(light);

});

// =====================================================
// 7. MATERIALS
// =====================================================

const goldMaterial = new THREE.MeshStandardMaterial({
    color: 0xc29a55,
    metalness: 0.75,
    roughness: 0.25
});

const darkFloorMaterial = new THREE.MeshStandardMaterial({
    color: 0x17130f,
    roughness: 0.7
});

const gutterMaterial = new THREE.MeshStandardMaterial({
    color: 0x252321,
    metalness: 0.45,
    roughness: 0.32
});

const separatorMaterial = new THREE.MeshStandardMaterial({
    color: 0x76532d,
    metalness: 0.65,
    roughness: 0.3
});

// =====================================================
// 8. PROCEDURAL WOOD TEXTURE
// =====================================================

function createWoodTexture() {

    const canvas = document.createElement("canvas");

    canvas.width = 1024;
    canvas.height = 2048;

    const ctx = canvas.getContext("2d");

    const gradient = ctx.createLinearGradient(
        0, 0, 1024, 0
    );

    gradient.addColorStop(0, "#58351e");
    gradient.addColorStop(0.25, "#986039");
    gradient.addColorStop(0.5, "#bd8952");
    gradient.addColorStop(0.75, "#93603a");
    gradient.addColorStop(1, "#56321c");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 1024, 2048);

    // Wood grain
    for (let i = 0; i < 900; i++) {

        const y = Math.random() * 2048;

        ctx.beginPath();

        ctx.strokeStyle = Math.random() > 0.5
            ? "rgba(40,18,8,0.15)"
            : "rgba(255,220,170,0.13)";

        ctx.lineWidth = Math.random() * 2 + 0.5;

        ctx.moveTo(0, y);

        ctx.bezierCurveTo(
            300,
            y + Math.random() * 12,
            700,
            y - Math.random() * 12,
            1024,
            y + Math.random() * 8
        );

        ctx.stroke();
    }

    // Wood boards
    for (let i = 0; i <= 16; i++) {

        ctx.strokeStyle = "rgba(35,15,5,0.3)";
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.moveTo(i * 64, 0);
        ctx.lineTo(i * 64, 2048);
        ctx.stroke();

    }

    const texture = new THREE.CanvasTexture(canvas);

    texture.colorSpace = THREE.SRGBColorSpace;

    texture.anisotropy =
        renderer.capabilities.getMaxAnisotropy();

    return texture;
}

const woodTexture = createWoodTexture();

const woodMaterial = new THREE.MeshStandardMaterial({
    map: woodTexture,
    roughness: 0.25,
    metalness: 0.04
});

// =====================================================
// 9. MAIN FLOOR
// =====================================================

const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 45),
    darkFloorMaterial
);

floor.rotation.x = -Math.PI / 2;

floor.position.set(0, -0.15, -5);

floor.receiveShadow = true;

scene.add(floor);

// =====================================================
// 10. BOWLING LANE CONFIGURATION
// =====================================================

const laneWidth = 4.8;
const gutterWidth = 0.65;
const laneLength = 24;

const laneCenters = [-6.1, 0, 6.1];

const laneGroups = [];

// =====================================================
// 11. CREATE THREE BOWLING LANES
// =====================================================

function createLane(x, laneNumber) {

    const group = new THREE.Group();

    group.position.x = x;

    // Wooden lane
    const lane = new THREE.Mesh(
        new THREE.BoxGeometry(
            laneWidth,
            0.16,
            laneLength
        ),
        woodMaterial
    );

    lane.position.set(0, 0, -5);

    lane.castShadow = true;
    lane.receiveShadow = true;

    group.add(lane);

    // Lane edge
    [-1, 1].forEach(side => {

        const edge = new THREE.Mesh(
            new THREE.BoxGeometry(
                0.07,
                0.1,
                laneLength
            ),
            goldMaterial
        );

        edge.position.set(
            side * (laneWidth / 2),
            0.09,
            -5
        );

        group.add(edge);

    });

    // Left and right gutters
    [-1, 1].forEach(side => {

        const gutter = new THREE.Mesh(
            new THREE.BoxGeometry(
                gutterWidth,
                0.13,
                laneLength
            ),
            gutterMaterial
        );

        gutter.position.set(
            side * (laneWidth / 2 + gutterWidth / 2),
            -0.025,
            -5
        );

        group.add(gutter);

    });

    // Lane separators
    [-1, 1].forEach(side => {

        const separator = new THREE.Mesh(
            new THREE.BoxGeometry(
                0.09,
                0.13,
                laneLength
            ),
            separatorMaterial
        );

        separator.position.set(
            side * (laneWidth / 2 + gutterWidth),
            0.03,
            -5
        );

        group.add(separator);

    });

    // Bowling arrows
    for (let i = -3; i <= 3; i++) {

        const arrow = new THREE.Mesh(
            new THREE.ConeGeometry(0.07, 0.22, 3),
            new THREE.MeshStandardMaterial({
                color: 0x59452e
            })
        );

        arrow.rotation.x = -Math.PI / 2;

        arrow.position.set(
            i * 0.55,
            0.095,
            -1.0
        );

        group.add(arrow);

    }

    scene.add(group);

    laneGroups.push(group);

    return group;
}

// Build lanes
laneCenters.forEach((x, index) => {

    createLane(x, index + 1);

});

// =====================================================
// 12. PIN MATERIALS
// =====================================================

const pinBodyMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xf7f4ed,
    roughness: 0.18,
    metalness: 0.02,
    clearcoat: 0.8
});

const pinRedMaterial = new THREE.MeshStandardMaterial({
    color: 0xc52228,
    roughness: 0.28
});

// =====================================================
// 13. PIN GEOMETRY
// =====================================================

const pinPoints = [

    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.14, 0.04),
    new THREE.Vector2(0.19, 0.16),
    new THREE.Vector2(0.18, 0.35),
    new THREE.Vector2(0.14, 0.55),
    new THREE.Vector2(0.10, 0.73),
    new THREE.Vector2(0.11, 0.90),
    new THREE.Vector2(0.16, 1.05),
    new THREE.Vector2(0.19, 1.19),
    new THREE.Vector2(0.15, 1.32),
    new THREE.Vector2(0.08, 1.4),
    new THREE.Vector2(0, 1.4)

];

const pinGeometry = new THREE.LatheGeometry(
    pinPoints,
    40
);

// =====================================================
// 14. CREATE ONE PIN
// =====================================================


function createPin() {

    const pin = new THREE.Group();

    // Titik tumpu pin berada di bagian bawah
    const pivot = new THREE.Group();
    pin.add(pivot);

    const body = new THREE.Mesh(
        pinGeometry,
        pinBodyMaterial
    );

    body.position.y = 0.14;
    body.castShadow = true;
    body.receiveShadow = true;

    pivot.add(body);

    // Red stripes
    [1.02, 1.13].forEach(y => {

        const stripe = new THREE.Mesh(
            new THREE.TorusGeometry(
                0.145,
                0.033,
                10,
                32
            ),
            pinRedMaterial
        );

        stripe.rotation.x = Math.PI / 2;
        stripe.position.y = y;

        pivot.add(stripe);

    });

    // Simpan pivot untuk animasi
    pin.userData.pivot = pivot;

    // PIN COLLISION DATA
    pin.userData.isHit = false;
    pin.userData.fallSpeed = 0;
    pin.userData.targetRotation = 0;
    pin.userData.chainChecked = false;
    pin.userData.fallDirectionX = 0;
    pin.userData.fallDirectionZ = 0;
    pin.userData.rollSpeed = 0;
    pin.userData.rollDirection = 1;

    return pin;
}


// =====================================================
// 15. CREATE 10 PINS PER LANE
// =====================================================

const pinGroups = [];

function createPinsForLane(laneX) {

    const group = new THREE.Group();

    const spacing = 0.55;

    for (let row = 0; row < 4; row++) {

        for (let column = 0; column <= row; column++) {

            const pin = createPin();

            pin.position.set(
                (column - row / 2) * spacing,
                0.1,
                -15 + row * spacing
            );

            pin.userData.startPosition = pin.position.clone();

            group.add(pin);

        }

    }

    group.position.x = laneX;

    scene.add(group);

    pinGroups.push(group);

    return group;
}

// Create 30 pins
laneCenters.forEach(x => {

    createPinsForLane(x);

});

// =====================================================
// 16. RED BOWLING BALL
// =====================================================

const ballMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xe51e2b,
    metalness: 0.12,
    roughness: 0.12,
    clearcoat: 1,
    clearcoatRoughness: 0.06
});

const ball = new THREE.Mesh(
    new THREE.SphereGeometry(
        0.58,
        64,
        64
    ),
    ballMaterial
);

ball.position.set(0, 0.64, 5);

// =====================================
// HAND CONTROL
// =====================================

let targetBallX = 0;

const BALL_MOVE_LIMIT = 2.5;

// =====================================
// BOWLING THROW CONTROL
// =====================================

let ballIsRolling = false;
let ballSpeedZ = 0;
let ballResetTimer = 0;

let pinsHitThisRoll = 0;

const BALL_THROW_SPEED = 0.35;
const BALL_STOP_POSITION = -17;

ball.castShadow = true;

scene.add(ball);

// =====================================================
// 17. BALL FINGER HOLES
// =====================================================

const holeMaterial = new THREE.MeshStandardMaterial({
    color: 0x210608,
    roughness: 1
});

const holePositions = [

    [-0.18, 0.17, 0.52],
    [0.18, 0.17, 0.52],
    [0, -0.13, 0.55]

];

holePositions.forEach(pos => {

    const hole = new THREE.Mesh(
        new THREE.SphereGeometry(
            0.075,
            24,
            24
        ),
        holeMaterial
    );

    hole.position.set(
        pos[0],
        pos[1],
        pos[2]
    );

    ball.add(hole);

});

// =====================================================
// 18. OVERHEAD DECORATIVE LIGHTS
// NO ENCLOSED CEILING
// =====================================================

for (let i = 0; i < 5; i++) {

    const z = 5 - i * 4;

    const bar = new THREE.Mesh(
        new THREE.BoxGeometry(
            3,
            0.09,
            0.18
        ),
        new THREE.MeshBasicMaterial({
            color: 0xffd18a
        })
    );

    bar.position.set(
        0,
        7.2,
        z
    );

    scene.add(bar);

    // Suspended support
    const support = new THREE.Mesh(
        new THREE.BoxGeometry(
            0.05,
            1.0,
            0.05
        ),
        goldMaterial
    );

    support.position.set(
        0,
        7.7,
        z
    );

    scene.add(support);

}

// =====================================================
// 19. DECORATIVE GOLD FLOOR LIGHTS
// =====================================================

[-1, 1].forEach(side => {

    for (let i = 0; i < 5; i++) {

        const light = new THREE.Mesh(
            new THREE.BoxGeometry(
                0.12,
                0.025,
                0.5
            ),
            new THREE.MeshBasicMaterial({
                color: 0xd5a354
            })
        );

        light.position.set(
            side * 10,
            -0.05,
            3 - i * 4
        );

        scene.add(light);

    }

});

// =====================================================
// 20. ARENA FLOOR LIGHTING
// =====================================================

const centerGlow = new THREE.PointLight(
    0xffc27c,
    75,
    18
);

centerGlow.position.set(
    0,
    4,
    2
);

scene.add(centerGlow);

// =====================================
// RECEIVE RIGHT HAND POSITION
// =====================================

window.addEventListener("bowlingPoseDetected", function (event) {

    const landmarks = event.detail;

    if (!landmarks || !landmarks[16]) return;

    const rightWrist = landmarks[16];

    // Abaikan jika tangan berada di luar kamera
    if (
        rightWrist.x < 0 ||
        rightWrist.x > 1 ||
        rightWrist.visibility < 0.4
    ) {
        return;
    }

    // Ubah posisi tangan menjadi posisi bola
    targetBallX = (0.5 - rightWrist.x) * 5;

    // Batasi pergerakan bola
    targetBallX = Math.max(
        -BALL_MOVE_LIMIT,
        Math.min(BALL_MOVE_LIMIT, targetBallX)
    );

});

// =====================================
// RECEIVE BOWLING THROW COMMAND
// =====================================

window.addEventListener("bowlingThrowDetected", function (event) {

    // Cegah lemparan jika permainan selesai
    if (window.bowlingGameFinished) return;

    // Cegah lemparan ketika bola masih bergerak
    if (ballIsRolling) return;

    // Kunci posisi bola sesuai arah tangan terakhir
    const aimX = event.detail?.aimX;

    if (aimX !== undefined && aimX !== null) {

        targetBallX = (0.5 - aimX) * 5;

        targetBallX = Math.max(
            -BALL_MOVE_LIMIT,
            Math.min(BALL_MOVE_LIMIT, targetBallX)
        );

        ball.position.x = targetBallX;
    }

    pinsHitThisRoll = 0;

    ballIsRolling = true;

    ballSpeedZ = -BALL_THROW_SPEED;

    // Mainkan suara bola
    playBallRollingSound();

    console.log("POSISI BOLA TERKUNCI:", ball.position.x);

    console.log("BOLA MULAI DILEMPAR!");

});


// =====================================
// PIN COLLISION DETECTION
// =====================================



function checkPinCollisions() {

    if (!ballIsRolling) return;

    // Periksa pin pada jalur tengah (lane 2)
    const activeLane = pinGroups[1];

    if (!activeLane) return;

    activeLane.children.forEach(pin => {

        if (pin.userData.isHit) return;

        const pinX =
            activeLane.position.x + pin.position.x;

        const pinZ =
            activeLane.position.z + pin.position.z;

        const distanceX =
            Math.abs(ball.position.x - pinX);

        const distanceZ =
            Math.abs(ball.position.z - pinZ);

        // Area deteksi tabrakan
        if (
            distanceX < 0.75 &&
            distanceZ < 0.85
        ) {

            pin.userData.isHit = true;

            pinsHitThisRoll++;

            // Mainkan suara saat pin terkena bola
            playPinCollisionSound();

            pin.userData.fallSpeed = 0.08;

            pin.userData.targetRotation =
                ball.position.x >= pinX ? 1 : -1;

            // Arah dorongan dari bola
            pin.userData.fallDirectionX =
                pinX - ball.position.x;

            pin.userData.fallDirectionZ = -1;

            // Kecepatan dan arah berguling
            pin.userData.rollSpeed = 0.035;

            pin.userData.rollDirection =
                pin.userData.fallDirectionX >= 0 ? 1 : -1;

            console.log(
                "PIN TERKENA BOLA! TOTAL:",
                pinsHitThisRoll
            );

        }

    });

}

// =====================================
// CHAIN REACTION BETWEEN PINS
// =====================================

function checkPinChainCollisions() {

    const activeLane = pinGroups[1];

    if (!activeLane) return;

    const pins = activeLane.children;

    pins.forEach(hitPin => {

        if (!hitPin.userData.isHit) return;
        if (hitPin.userData.chainChecked) return;

        hitPin.userData.chainChecked = true;

        pins.forEach(otherPin => {

            if (otherPin === hitPin) return;
            if (otherPin.userData.isHit) return;

            const dx = hitPin.position.x - otherPin.position.x;
            const dz = hitPin.position.z - otherPin.position.z;

            const distance = Math.sqrt(
                dx * dx + dz * dz
            );

            if (distance < 0.48) {

                otherPin.userData.isHit = true;

                pinsHitThisRoll++;

                otherPin.userData.fallSpeed = 0.06;

                otherPin.userData.targetRotation =
                    dx >= 0 ? 1 : -1;

                otherPin.userData.fallDirectionX = dx;
                otherPin.userData.fallDirectionZ = dz;

                otherPin.userData.rollSpeed = 0.025;

                otherPin.userData.rollDirection =
                    dx >= 0 ? 1 : -1;

                console.log(
                    "PIN TERJATUH KARENA TABRAKAN BERANTAI! TOTAL:",
                    pinsHitThisRoll
                );

            }

        });

    });

}

// =====================================
// ANIMATE FALLING PINS
// =====================================


function animateFallingPins() {

    const laneSurfaceY = 0.08;

    pinGroups.forEach(laneGroup => {

        laneGroup.children.forEach(pin => {

            if (!pin.userData.isHit) return;

            const pivot = pin.userData.pivot;

            if (!pivot) return;

            if (Math.abs(pivot.rotation.z) < 1.25) {

                const directionX =
                    pin.userData.fallDirectionX;

                const directionZ =
                    pin.userData.fallDirectionZ;

                pivot.rotation.z +=
                    pin.userData.targetRotation *
                    pin.userData.fallSpeed;

                pivot.rotation.x +=
                    directionZ *
                    pin.userData.fallSpeed *
                    0.5;

                pivot.rotation.y +=
                    directionX *
                    pin.userData.fallSpeed *
                    0.25;

                pin.position.x +=
                    directionX *
                    pin.userData.rollSpeed;

                pin.position.z +=
                    directionZ *
                    pin.userData.rollSpeed;

                pivot.rotation.y +=
                    pin.userData.rollDirection *
                    pin.userData.rollSpeed;

                pin.userData.fallSpeed *= 1.025;
                pin.userData.rollSpeed *= 0.98;

            }

            // Periksa bagian terbawah pin
            pin.updateMatrixWorld(true);

            const pinBounds = new THREE.Box3();

            pinBounds.setFromObject(pivot);

            // Angkat pin jika menembus permukaan jalur
            if (pinBounds.min.y < laneSurfaceY) {

                pin.position.y +=
                    laneSurfaceY - pinBounds.min.y;

            }

        });

    });

}


// =====================================
// RESET ALL PINS
// =====================================


function resetPins() {

    pinGroups.forEach(laneGroup => {

        laneGroup.children.forEach(pin => {

            // Kembalikan posisi awal pin
            if (pin.userData.startPosition) {
                pin.position.copy(pin.userData.startPosition);
            } else {
                pin.position.set(
                    pin.position.x,
                    0.1,
                    pin.position.z
                );
            }

            // Kembalikan rotasi badan pin
            if (pin.userData.pivot) {
                pin.userData.pivot.rotation.set(0, 0, 0);
            }

            // Pastikan rotasi kelompok pin juga normal
            pin.rotation.set(0, 0, 0);

            // Reset status tabrakan
            pin.userData.isHit = false;
            pin.userData.fallSpeed = 0;
            pin.userData.targetRotation = 0;
            pin.userData.chainChecked = false;

            // Reset arah dorongan
            pin.userData.fallDirectionX = 0;
            pin.userData.fallDirectionZ = 0;

            // Reset gerakan berguling
            pin.userData.rollSpeed = 0;
            pin.userData.rollDirection = 1;

        });

    });

    console.log("SEMUA PIN BERDIRI KEMBALI!");

}

// Reset pin atas perintah sistem skor
window.addEventListener("bowlingResetPins", function () {

    resetPins();

});

// =====================================================
// 21. ANIMATION
// =====================================================


function animate() {

    requestAnimationFrame(animate);

    controls.update();
    animateFallingPins();
    checkPinChainCollisions();

    // Kontrol kiri dan kanan
    if (
    !ballIsRolling &&
    !window.bowlingGameFinished
    ) {

    ball.position.x +=
        (targetBallX - ball.position.x) * 0.12;

    }

    // Gerakkan bola ke depan
    if (ballIsRolling) {

        checkPinCollisions();
        ball.position.z += ballSpeedZ;

        // Putaran bola
        ball.rotation.x += 0.12;

        // Berhenti di area pin
        if (ball.position.z <= BALL_STOP_POSITION) {

            ball.position.z = BALL_STOP_POSITION;

            ballIsRolling = false;

            ballSpeedZ = 0;

            ballResetTimer = 90;

            console.log("BOLA MENCAPAI AREA PIN!");

        }

    }

    // Kembalikan bola ke posisi awal
    if (ballResetTimer > 0) {

        ballResetTimer--;

        if (ballResetTimer === 0) {

        ball.position.set(0, 0.64, 5);

        ball.rotation.set(0, 0, 0);

        targetBallX = 0;

        // Kirim hasil lemparan ke sistem skor
        window.dispatchEvent(
        new CustomEvent("bowlingRollComplete", {
            detail: {
                pinsKnockedDown: pinsHitThisRoll
            }
        })
    );

    console.log(
        "JUMLAH PIN JATUH:",
        pinsHitThisRoll
    );

    console.log("BOLA SIAP DILEMPAR KEMBALI!");

}

    }

    renderer.render(scene, camera);

}

// =====================================================
// 22. RESPONSIVE RESIZE
// =====================================================

function resizeArena() {

    const width = container.clientWidth;
    const height = container.clientHeight;

    if (!width || !height) return;

    camera.aspect = width / height;

    camera.updateProjectionMatrix();

    renderer.setSize(width, height);

    renderer.setPixelRatio(
        Math.min(window.devicePixelRatio, 1.75)
    );

}

window.addEventListener(
    "resize",
    resizeArena
);

const resizeObserver = new ResizeObserver(
    resizeArena
);

resizeObserver.observe(container);

// =====================================================
// 23. CONSOLE INFORMATION
// =====================================================

console.log("-----------------------------------");
console.log("OPEN LUXURY BOWLING ARENA");
console.log("Three lanes successfully loaded");
console.log("Lane count:", laneGroups.length);
console.log("Pins per lane: 10");
console.log("Total pins:", pinGroups.length * 10);
console.log("Active lane: 02");
console.log("Ball color: RED");
console.log("-----------------------------------");


console.log("=== PEMERIKSAAN ARENA ===");

const arena = document.querySelector(".arena-preview");

console.log("Arena ditemukan:", !!arena);

console.log(
    "Jumlah canvas:",
    arena ? arena.querySelectorAll("canvas").length : 0
);

console.log(
    "Ukuran arena:",
    arena ? arena.getBoundingClientRect() : "Tidak ditemukan"
);

console.log(
    "Ukuran canvas:",
    arena?.querySelector("canvas")?.getBoundingClientRect()
);

// =====================================
// START 3D BOWLING ARENA
// =====================================

resizeArena();

animate();

console.log("3D BOWLING ARENA STARTED");