// inputs
const minVelocity = document.getElementById('minVelocitySlider');
const maxVelocity = document.getElementById('maxVelocitySlider');
const acceleration = document.getElementById('accelerationSlider');
const minAngle = document.getElementById('minimumAngleSlider');
const maxAngle = document.getElementById('maximumAngleSlider');
const numBalls = document.getElementById("numberOfBallsSlider")
const xPos = document.getElementById("xPositionSlider");
const yPos = document.getElementById("yPositionSlider");
const ballSize = document.getElementById("ballSizeSlider");
const changeColors = document.getElementById("changeColorsCheckbox");
const bouncyFloor = document.getElementById("bouncyFloorCheckbox");
const unpressableButton = document.getElementById("unpressableButton");
const undoButton = document.getElementById("undo");
const gradientCheckbox = document.getElementById("gradientCheckbox");
const trailsSlider = document.getElementById("trailsSlider");
const exportButton = document.getElementById("exportButton");
const importButton = document.getElementById("importButton");
const joinRanked = document.getElementById("joinRanked");
const startRanked = document.getElementById("startRanked");
const hat = document.getElementById("hatCheckbox");
const tilt = document.getElementById("tiltGravityCheckbox");
const spiderMan = document.getElementById("spiderManCheckbox");

//outputs
const minVelocityValue = document.getElementById("minVelocityValue");
const maxVelocityValue = document.getElementById("maxVelocityValue");
const accelerationValue = document.getElementById("accelerationValue");
const minAngleValue = document.getElementById("minimumAngleValue");
const maxAngleValue = document.getElementById("maximumAngleValue");
const numBallsValue = document.getElementById("numberOfBallsValue")
const xPosValue = document.getElementById("xPositionValue");
const yPosValue = document.getElementById("yPositionValue");
const ballSizeValue = document.getElementById("ballSizeValue");
const trailsValue = document.getElementById("trailsValue");
const christmasCountdown = document.getElementById("countdown");
const bouncesTimer = document.getElementById("bouncesTimer");

// canvas
canvas = document.getElementById("kinematicsCanvas");
ctx = canvas.getContext("2d");

// event listeners
minVelocity.addEventListener("input",  () => updateVals())
maxVelocity.addEventListener("input",  () => updateVals())
acceleration.addEventListener("input",  () => updateVals())
minAngle.addEventListener("input",  () => updateVals())
maxAngle.addEventListener("input",  () => updateVals())
numBalls.addEventListener("input",  () => updateVals())
xPos.addEventListener("input",  () => updateVals())
yPos.addEventListener("input",  () => updateVals())
ballSize.addEventListener("input",  () => updateVals())
trailsSlider.addEventListener("input",  () => trailUpdate())
changeColors.addEventListener("input",  () => updateVals())
bouncyFloor.addEventListener("input",  () => changeBounce())
canvas.addEventListener("mousedown", e => createField(e))
canvas.addEventListener("mouseup",  () => removeField())
unpressableButton.addEventListener("click",  () => panic())
undoButton.addEventListener("click",  () => revertPanic())
gradientCheckbox.addEventListener("change",  () => gradientChange())
exportButton.addEventListener("click",  () => exportSettings())
importButton.addEventListener("change",  () => importSettings())
joinRanked.addEventListener("click",  () => joinRankedGame())
startRanked.addEventListener("click",  () => startRankedGame())
hat.addEventListener("click",  () => enableHat())
tilt.addEventListener("click",  () => enableTiltGravity())
spiderMan.addEventListener("click",  () => enableSpiderMan())
unpressableButton.addEventListener("mouseenter",  () => triggerCursorChange())
window.addEventListener("deviceorientation",  () => handleTilt());
window.addEventListener('load', function () {
    setTimeout(hideLoader, 5000);
});
document.addEventListener('mousemove', (e) => moveButton(e));
// Supabase
const SUPABASE_URL  = "https://aauqbvpufootzonlibqg.supabase.co"
const SUPABASE_PUBLISHABLE_KEY="sb_publishable_rZDinFqj7jbAzgTJr0oA-Q_WNuWG-ZZ"
const sb = supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

// divs
unpressableButtonDiv = document.getElementById("unpressableButtonDiv")
undoButtonDiv = document.getElementById("undoButtonDiv")
// Globals vars
let balls = [
    [], [], [], [], [] // 0 = x pos, 1 = y pos, 2 = x vel, 3 = y vel, 4 = color
]
let minVelo, maxVelo, accel, minAng, maxAng, ball, xPosition, yPosition, size, change, bounce
let lastTime = 0
let animationId;
let scaler = 10
let xClicked, yClicked
let isHolding = false;
let gravitationalConstant = 500000
let didTheUnthinkable = false
const msgs = ['applying F = ma…', 'summing forces…', 'integrating velocity…', '6.67×10⁻¹¹, ready'];
let mi = 0;
let msgTimer;
let gradient = false

let trail = []
let trailLength = 0

let christmasTheme = true

let bounces = 0
let rankedActive = false
let rankedTimer = null
let secondsLeft = 30

let hatEnabled = false

let gravityX = 0
let gravityY = 1
let tiltEnabled = false

let spider=false

let troll = false
let trollTimer = null;
const TROLL_DURATION = 10000;

function enableHat() {
    hatEnabled = hat.checked;
}

function tickMessages() {
    mi = (mi + 1) % msgs.length;
    document.getElementById('loaderMsg').textContent = msgs[mi];
}

function hideLoader() {
    clearInterval(msgTimer);
    document.getElementById('loader').classList.add('done');
}

function changeBounce(){
    bounce = bouncyFloor.checked
}
function updateVals() {
    minVelocityValue.textContent = minVelocity.value
    maxVelocityValue.textContent = maxVelocity.value
    accelerationValue.textContent = acceleration.value
    minAngleValue.textContent = minAngle.value
    maxAngleValue.textContent = maxAngle.value
    numBallsValue.textContent = numBalls.value
    xPosValue.textContent = xPos.value
    yPosValue.textContent = yPos.value
    ballSizeValue.textContent = ballSize.value

    minVelo = parseFloat(minVelocity.value)
    maxVelo = parseFloat(maxVelocity.value)
    accel = parseFloat(acceleration.value)
    minAng = parseFloat(minAngle.value)
    maxAng = parseFloat(maxAngle.value)
    ball = parseFloat(numBalls.value)
    xPosition = parseFloat(xPos.value)
    yPosition = parseFloat(yPos.value)
    size = parseFloat(ballSize.value)
    change = changeColors.checked
    initialize();
}

function initialize(){
    initializeArray();
    trailUpdate();
    cancelAnimationFrame(animationId);
    lastTime = null;
    requestAnimationFrame(animate);
}

function initializeArray(){
    balls = [
        [],[],[],[], []
    ]

    for (let i = 0; i < ball; i++){
        balls[0][i] = xPosition
        balls[1][i] = yPosition
        let velocity = Math.random() * (maxVelo - minVelo) +minVelo
        let angle = Math.random() * (maxAng - minAng) + minAng
        balls[2][i] = velocity * Math.cos(angle * (Math.PI/180))  * scaler
        balls[3][i] = -velocity * Math.sin(angle * (Math.PI/180))  * scaler
        if (change){
            balls[4][i] = '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0');
        }
        else if (christmasTheme) {
            const christmasColors = ["#c41e3a", "#165b33", "#f8b229", "#ea4630"];
            balls[4][i] = christmasColors[Math.floor(Math.random() * christmasColors.length)];
        }
        else {
            balls[4][i] = "#3b82f6";
        }
    }
}

function animate(currentTime){
    if (lastTime === null) lastTime = currentTime;
    let deltaTime = Math.min((currentTime - lastTime) / 1000, 0.05);
    lastTime = currentTime;
    calculateValues(deltaTime)
    drawBalls();
    animationId = requestAnimationFrame(animate);
}

function calculateValues(deltaTime){
    for (let i = 0 ; i < ball; i++){
        if (isHolding) {
            let dx = xClicked - balls[0][i];
            let dy = yClicked - balls[1][i];
            let distance = dx * dx + dy * dy;
            let accelerationMagnitude = (gravitationalConstant * 10) / (distance + 2000);
            let accelerationX = accelerationMagnitude * (dx / Math.sqrt(distance));
            let accelerationY = accelerationMagnitude * (dy / Math.sqrt(distance));
            balls[2][i] += accelerationX * deltaTime * scaler;
            balls[3][i] += accelerationY * deltaTime * scaler;
        }
        if (!didTheUnthinkable){
            if (tiltEnabled) {
                balls[3][i] = (balls[3][i] - gravityY * accel * deltaTime * scaler)
                balls[2][i] = (balls[2][i] - gravityX * accel * deltaTime * scaler)
            }
            else {
                balls[3][i] = (balls[3][i] - accel * deltaTime * scaler)
            }
        }
        balls[0][i] = balls[0][i] + balls[2][i] * deltaTime
        balls[1][i] = balls[1][i] + balls[3][i] * deltaTime
        checkBallOffScreen(i)
        trail[i].pop();
        trail[i].unshift([balls[0][i], balls[1][i]]);
    }
}

function drawBalls(){
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < ball; i++){
        if (didTheUnthinkable){
            ctx.fillStyle = 'red';
        }
        else if (gradient) {
            let color = hexToRgb(balls[4][i]);
            let r = color[0];
            let g = color[1]
            let b = color[2]
            if (Math.random() < 0.5) {
                if (Math.random() < 0.5) {
                    r += 35
                }
                else {
                    r -= 35
                }
            }
            if (Math.random() < 0.5) {
                if (Math.random() < 0.5) {
                    g += 35
                }
                else {
                    g -= 35
                }
            }
            if (Math.random() < 0.5) {
                if (Math.random() < 0.5) {
                    b += 35
                }
                else {
                    b -= 35
                }
            }
            r = Math.max(0, Math.min(255, r));
            g = Math.max(0, Math.min(255, g));
            b = Math.max(0, Math.min(255, b));
            balls[4][i] = hexToRGB(r, g, b)
            ctx.fillStyle = balls[4][i];
        }
        else {
            ctx.fillStyle = balls[4][i];
        }
        if (spider) {
            drawSpiderMan(i);
        }
        else if (christmasTheme){
            ctx.save();
            ctx.translate(balls[0][i], balls[1][i]);
            ctx.strokeStyle = ctx.fillStyle;
            ctx.lineWidth = Math.max(1, size * 0.4);
            for (let arm = 0; arm < 3; arm++) {
                ctx.beginPath();
                ctx.moveTo(-size * 1.5, 0);
                ctx.lineTo(size * 1.5, 0);
                ctx.stroke();
                ctx.rotate(Math.PI / 3);
            }
            ctx.restore();
        }
        else {
            ctx.beginPath();
            ctx.arc(balls[0][i], balls[1][i], size, 0, Math.PI * 2);
            ctx.fill();
        }
        if (hatEnabled) {
            drawHat(i);
        }

        for (let j = trailLength-1; j >= 0; j--) {
            let alpha = 1 -(j / trailLength);
            let trailSize = size * alpha
            ctx.globalAlpha = alpha
            ctx.beginPath();
            if (christmasTheme) {
                ctx.save();
                ctx.translate(trail[i][j][0], trail[i][j][1]);
                ctx.strokeStyle = ctx.fillStyle;
                ctx.lineWidth = Math.max(1, trailSize * 0.4);
                for (let arm = 0; arm < 3; arm++) {
                    ctx.beginPath();
                    ctx.moveTo(-trailSize * 1.5, 0);
                    ctx.lineTo(trailSize * 1.5, 0);
                    ctx.stroke();
                    ctx.rotate(Math.PI / 3);
                }
                ctx.restore();
            }
            else{
                ctx.arc(trail[i][j][0], trail[i][j][1], trailSize, 0, Math.PI * 2);
            }
            ctx.fill();
        }
        if (didTheUnthinkable) {
            for (let s = 0; s < 4; s++) {
                if (Math.random() < 0.5) continue;
                const y = Math.random() * canvas.height;
                const h = 8 + Math.random() * 40;
                const dx = (Math.random() - 0.5) * 60;
                ctx.drawImage(canvas, 0, y, canvas.width, h, dx, y, canvas.width, h);
            }
        }
        ctx.globalAlpha = 1.0
    }
}

function checkBallOffScreen(i) {
    if (balls[0][i] < 0 || balls[0][i] > canvas.width || balls[1][i] < 0 || balls[1][i] > canvas.height){
        if (rankedActive){
            bounces++;
            updateBounceCount();
        }
        if (didTheUnthinkable) {
            if (balls[0][i] < 0) {
                balls[0][i] = 0;
                balls[3][i] = 0;
            }
            if (balls[0][i] > canvas.width) {
                balls[0][i] = canvas.width;
                balls[3][i] = 0;
            }
            if (balls[1][i] < 0) {
                balls[1][i] = 0;
                balls[2][i] = 0;
            }
            if (balls[1][i] > canvas.height) {
                balls[1][i] = canvas.height;
                balls[2][i] = 0;
            }
            return null
        }
        else if (!bounce){
            spawnNewBall(i)
        }
        else {
            if (balls[1][i] > canvas.height){
                balls[1][i] = canvas.height
                balls[3][i] = -balls[3][i] * 0.99
            }
            if (balls[0][i] < 0){
                balls[0][i] = 0
                balls[2][i] = -balls[2][i] * 0.99
            }
            if (balls[0][i] > canvas.width){
                balls[0][i] = canvas.width
                balls[2][i] = -balls[2][i] * 0.99
            }
            if (balls[1][i] < 0){
                balls[1][i] = 0
                balls[3][i] = -balls[3][i] * 0.99
            }
        }
    }
}

function spawnNewBall(i) {
    balls[0][i] = xPosition
    balls[1][i] = yPosition
    let velocity = Math.random() * (maxVelo - minVelo) +minVelo
    let angle = Math.random() * (maxAng - minAng) + minAng
    balls[2][i] = velocity * Math.cos(angle * (Math.PI/180))  * scaler
    balls[3][i] = -velocity * Math.sin(angle * (Math.PI/180))  * scaler
}

function createField(event) {
    const rect = canvas.getBoundingClientRect();
    xClicked = event.clientX - rect.left;
    yClicked = event.clientY - rect.top;
    isHolding = true;
}
function removeField() {
    xClicked = null;
    yClicked = null;
    isHolding = false;
}

function panic() {
    alert("I told you not to press it!");
    didTheUnthinkable = true
    bouncyFloor.checked = true;
    bounce = true
    document.body.classList.add("cursed");
    for (let i = 0; i < ball; i++) {
        balls[2][i] *= -1
        balls[3][i] *= -1
        balls[4][i] = "red";
    }
    unpressableButtonDiv.hidden = true
    undoButtonDiv.hidden = false
    undoButtonMoves()
}

function revertPanic() {
    didTheUnthinkable = false
    for (let i = 0; i < ball; i++) {
        balls[4][i] = change ? '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0') : "#3b82f6";
    }
    undoButtonDiv.hidden = true
    unpressableButtonDiv.hidden = false
    document.body.classList.remove("cursed");
}

function gradientChange() {
    gradient = gradientCheckbox.checked
}

function hexToRgb(hex) {
    let cleanHex = hex.replace(/^#/, '');

    if (cleanHex.length === 3) {
      cleanHex = cleanHex.split('').map(char => char + char).join('');
    }

    if (cleanHex.length !== 6) {
      return null;
    }

    const r = parseInt(cleanHex.slice(0, 2), 16);
    const g = parseInt(cleanHex.slice(2, 4), 16);
    const b = parseInt(cleanHex.slice(4, 6), 16);

    return [r, g, b];
}

function hexToRGB(r, g, b) {
    const toHex = (value) => {
        const hex = value.toString(16);
        return hex.length === 1 ? '0' + hex : hex;
    };

    return '#' + toHex(r) + toHex(g) + toHex(b);
}

function trailUpdate() {
    trailLength = parseInt(trailsSlider.value);
    trailsValue.textContent = trailLength;
    for (let i = 0; i < ball; i++) {
        trail[i] = [];
        for (let j = 0; j < trailLength; j++) {
            trail[i][j] = [];
        }
    }
}

function updateCountdown() {
    const now = new Date();
    let christmasYear = now.getFullYear();

    if (now.getMonth() === 11 && now.getDate() >= 25) {
        christmasYear += 1;
    }

    const christmas = new Date(christmasYear, 11, 25, 0, 0, 0); // Month 11 = December
    const diff = christmas - now;

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);
    christmasCountdown.textContent = `${days}d ${hours}h ${minutes}m ${seconds}s until Christmas`;
    if (diff === 0){
        christmasTheme = true
    }
}

function exportSettings() {
    const settings = {
        minVelocity: minVelocity.value,
        maxVelocity: maxVelocity.value,
        acceleration: acceleration.value,
        minimumAngle: minAngle.value,
        maximumAngle: maxAngle.value,
        numberOfBalls: numBalls.value,
        ballSize: ballSize.value,
        xPosition: xPos.value,
        yPosition: yPos.value,
        trails: trailsSlider.value,
        changeColors: changeColors.checked,
        bouncyFloor: bouncyFloor.checked,
        gradient: gradientCheckbox.checked,
        hat: hat.checked,
        tiltGravity: tilt.checked
    };

    const dataStr = JSON.stringify(settings);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);

    const exportFileDefaultName = 'kinematics_settings.json';

    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
}

function importSettings(event) {
    const file = event.target.files[0];
    if (!file) return; // Prevents an error if the user cancels the file picker

    const reader = new FileReader();
    reader.onload = function(e) {
        const settings = JSON.parse(e.target.result);
        minVelocity.value = settings.minVelocity;
        maxVelocity.value = settings.maxVelocity;
        acceleration.value = settings.acceleration;
        minAngle.value = settings.minimumAngle;
        maxAngle.value = settings.maximumAngle;
        numBalls.value = settings.numberOfBalls;
        ballSize.value = settings.ballSize;
        xPos.value = settings.xPosition;
        yPos.value = settings.yPosition;
        trailsSlider.value = settings.trails;
        changeColors.checked = settings.changeColors;
        bouncyFloor.checked = settings.bouncyFloor;
        gradientCheckbox.checked = settings.gradient;
        hat.checked = settings.hat;
        tilt.checked = settings.tiltGravity;
        // Apply the imported settings to the canvas and labels
        updateVals();
        enableHat();
        enableTiltGravity();
        changeBounce();
        gradientChange();
        trailUpdate();
    };
    reader.readAsText(file);
}

function joinRankedGame() {
    let username = prompt("Enter your username:");
    if (!username || !username.trim()) return;
    localStorage.setItem("rankedUsername", username.trim().slice(0, 20));
    checkRankedUsername();
}

function checkRankedUsername() {
    let username = localStorage.getItem("rankedUsername");
    if (username){
        joinRanked.hidden = true;
        startRanked.hidden = false;
    }
    else {
        joinRanked.hidden = false;
        startRanked.hidden = true;
        bouncesTimer.hidden = true
    }
}

function startRankedGame() {
    let username = localStorage.getItem("rankedUsername");
    bounces = 0
    bouncyFloor.checked = true
    bouncyFloor.disabled = true
    bounce = true
    document.querySelectorAll("#controls input").forEach(el => el.disabled = true);
    document.querySelectorAll("#controls button").forEach(el => el.disabled = true);
    updateVals();

    bouncesTimer.hidden = false
    secondsLeft = 30
    rankedActive = true
    clearInterval(rankedTimer);rankedTimer = setInterval(async () => {
        secondsLeft--;
        bouncesTimer.textContent = `Time left: ${secondsLeft}s | Bounces: ${bounces}`;

        if (secondsLeft <= 0) {
            clearInterval(rankedTimer);
            rankedActive = false;
            bouncyFloor.disabled = false;
            document.querySelectorAll("#controls input").forEach(el => el.disabled = false);
            document.querySelectorAll("#controls button").forEach(el => el.disabled = false);
            await sb.from("leaderboard").insert([{ username, bounces: bounces }]);
            bouncesTimer.textContent = `Finished! ${bounces} bounces submitted.`;
        }
    }, 1000);
}

function updateBounceCount(){
    bouncesTimer.textContent = `Time left: ${secondsLeft}s | Bounces: ${bounces}`;
}

function drawHat(i) {
    ctx.font = `${size * 2}px serif`;
    ctx.textAlign = "center";
    ctx.fillText("🎩", balls[0][i], balls[1][i] - size * 0.6);
}

function enableTiltGravity() {
    if (!tilt.checked) {
        tiltEnabled = false;
        return;
    }

    if (typeof DeviceOrientationEvent.requestPermission === "function") {
        DeviceOrientationEvent.requestPermission().then(res => {
            if (res === "granted") {
                tiltEnabled = true;
            } else {
                tilt.checked = false;
                tiltEnabled = false;
            }
        });
    } else {
        tiltEnabled = true;
    }
}
function handleTilt(e) {
    gravityX = (e.gamma || 0) / 45;
    gravityY = (e.beta || 0) / 45;
}
function onLoad() {
    checkRankedUsername();
    undoButtonDiv.hidden = true
    msgTimer = setInterval(tickMessages, 400);
    updateCountdown();
    updateVals();
    trailUpdate();
    setInterval(updateCountdown, 1000);
}

 function enableSpiderMan() {
    spider = spiderMan.checked;
}

function drawSpiderMan(i) {
    const x = balls[0][i];
    const y = balls[1][i];
    const r = size;

    ctx.save();
    ctx.translate(x, y);

    // 1. Red mask
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = "#e23636";
    ctx.fill();
    ctx.lineWidth = Math.max(0.8, r * 0.1);
    ctx.strokeStyle = "#111111";
    ctx.stroke();

    // 2. Webbing clipped inside the mask
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.clip();

    if (r >= 6) {
        ctx.strokeStyle = "rgba(17, 17, 17, 0.85)";
        ctx.lineWidth = Math.max(0.6, r * 0.06);

        const spokes = 8;
        for (let s = 0; s < spokes; s++) {
            const angle = (s * Math.PI * 2) / spokes;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(Math.cos(angle) * r * 1.2, Math.sin(angle) * r * 1.2);
            ctx.stroke();
        }

        for (const scale of [0.35, 0.68, 1.0]) {
            ctx.beginPath();
            ctx.arc(0, 0, r * scale, 0, Math.PI * 2);
            ctx.stroke();
        }
    }
    ctx.restore();

    // 3. Both eyes white (mirrored almond/tear-drop shape)
    drawEye(-1, r);
    drawEye(1, r);

    ctx.restore();
}

function drawEye(side, r) {
    ctx.save();
    ctx.scale(side, 1);

    ctx.beginPath();
    ctx.moveTo(r * 0.12, r * 0.06);
    ctx.quadraticCurveTo(r * 0.48, -r * 0.36, r * 0.84, -r * 0.16);
    ctx.quadraticCurveTo(r * 0.68, r * 0.24, r * 0.12, r * 0.06);
    ctx.closePath();

    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.lineWidth = Math.max(1, r * 0.12);
    ctx.strokeStyle = "#111111";
    ctx.stroke();

    ctx.restore();
}
function emojiCursor(emoji, size = 25) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d");
  ctx.font = `${Math.floor(size * 0.85)}px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(emoji, size / 2, size / 2 + 1);
  return c.toDataURL("image/png");
}

function triggerCursorChange() {
  unpressableButton.style.cursor = `url("${emojiCursor("🤖")}") 16 16, auto`;
}

function undoButtonMoves() {
    const rect = undoButton.getBoundingClientRect();
    troll = true;
    undoButton.style.position = "fixed";
    undoButton.style.left = ((window.innerWidth - rect.width) / 2) + "px";
    undoButton.style.top = ((window.innerHeight - rect.height) / 2) + "px";
    clearTimeout(trollTimer);
    trollTimer = setTimeout(() => {
        stopTroll();
    }, TROLL_DURATION);
}

function stopTroll() {
    clearTimeout(trollTimer);
    troll = false;
    undoButton.style.position = "";
    undoButton.style.left = "";
    undoButton.style.top = "";
}
function moveButton(e) {
    if (!troll){
        return null
    }
    else {
        let x = e.clientX;
        let y = e.clientY;
        let newX = x + 20
        let newY = y - 5
        undoButton.style.left = newX + "px";
        undoButton.style.top = newY + "px";
    }
}
window.addEventListener("load", () => onLoad());