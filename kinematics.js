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
// canvas
canvas = document.getElementById("kinematicsCanvas");
ctx = canvas.getContext("2d");

// event listeners
minVelocity.addEventListener("input", updateVals)
maxVelocity.addEventListener("input", updateVals)
acceleration.addEventListener("input", updateVals)
minAngle.addEventListener("input", updateVals)
maxAngle.addEventListener("input", updateVals)
numBalls.addEventListener("input", updateVals)
xPos.addEventListener("input", updateVals)
yPos.addEventListener("input", updateVals)
ballSize.addEventListener("input", updateVals)
changeColors.addEventListener("input", updateVals)
bouncyFloor.addEventListener("input", changeBounce)
canvas.addEventListener("mousedown", createField)
canvas.addEventListener("mouseup", removeField)
unpressableButton.addEventListener("click", panic)
window.addEventListener('load', function () {
    setTimeout(hideLoader, 5000);
});
undoButton.addEventListener("click", revertPanic)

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
            balls[3][i] = balls[3][i] - accel * deltaTime * scaler
        }
        balls[0][i] = balls[0][i] + balls[2][i] * deltaTime
        balls[1][i] = balls[1][i] + balls[3][i] * deltaTime
        checkBallOffScreen(i)
    }
}

function drawBalls(){
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < ball; i++){
        if (didTheUnthinkable){
            ctx.fillStyle = 'red';
        }
        else {
            ctx.fillStyle = balls[4][i];
        }
        ctx.beginPath();
        ctx.arc(balls[0][i], balls[1][i], size, 0, Math.PI * 2);
        ctx.fill();
    }
}

function checkBallOffScreen(i) {
    if (balls[0][i] < 0 || balls[0][i] > canvas.width || balls[1][i] < 0 || balls[1][i] > canvas.height){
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
            return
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
function removeField(event) {
    xClicked = null;
    yClicked = null;
    isHolding = false;
}

function panic() {
    alert("I told you not to press it!");
    didTheUnthinkable = true
    bouncyFloor.checked = true;
    bounce = true
    for (let i = 0; i < ball; i++) {
        balls[2][i] *= -1
        balls[3][i] *= -1
        balls[4][i] = "red";
    }
    unpressableButtonDiv.hidden = true
    undoButtonDiv.hidden = false
}

function revertPanic() {
    didTheUnthinkable = false
    for (let i = 0; i < ball; i++) {
        balls[4][i] = change ? '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0') : "#3b82f6";
    }
    undoButtonDiv.hidden = true
    unpressableButtonDiv.hidden = false
}

undoButtonDiv.hidden = true
msgTimer = setInterval(tickMessages, 400);
updateVals();
