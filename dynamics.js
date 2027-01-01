//input
staticFrictionSlider = document.getElementById("staticFrictionSlider");
kineticFrictionSlider = document.getElementById("kineticFrictionSlider");
heightSlider = document.getElementById("heightSlider");
massSlider = document.getElementById("massSlider");
gravitySlider = document.getElementById("gravitySlider");
squareButton = document.getElementById("squareButton");
circleButton = document.getElementById("circleButton");
triangleButton = document.getElementById("triangleButton");

//outputs
staticFrictionValue = document.getElementById("staticFrictionValue");
kineticFrictionValue = document.getElementById("kineticFrictionValue");
heightValue = document.getElementById("heightValue");
massValue = document.getElementById("massValue");
gravityValue = document.getElementById("gravityValue");

//canvas
canvas = document.getElementById("dynamicsCanvas");
ctx = canvas.getContext("2d");

//event listeners
staticFrictionSlider.addEventListener("input", updateValues);
kineticFrictionSlider.addEventListener("input", updateValues);
heightSlider.addEventListener("input", updateValues);
massSlider.addEventListener("input", updateValues);
gravitySlider.addEventListener("input", updateValues);
squareButton.addEventListener("click", () => setObject("square"));
circleButton.addEventListener("click", () => setObject("circle"));
triangleButton.addEventListener("click", () => setObject("triangle"));

// globals vars
let staticFriction = 0.5;
let kineticFriction = 0.3;
let height = 250;
let mass = 50;
let gravity = 9.81 * 50;
let object = "square";
let objectX = 0;
let objectY = height;
let prevTime = null
let velocity = 0;
let animationId = null;
let s = 0;

function updateValues() {
    staticFrictionValue.textContent = staticFrictionSlider.value;
    kineticFrictionValue.textContent = kineticFrictionSlider.value;
    heightValue.textContent = heightSlider.value;
    massValue.textContent = massSlider.value;
    gravityValue.textContent = gravitySlider.value;
    staticFriction = parseFloat(staticFrictionSlider.value);
    kineticFriction = parseFloat(kineticFrictionSlider.value);
    height = parseFloat(heightSlider.value);
    mass = parseFloat(massSlider.value);
    gravity = parseFloat(gravitySlider.value) * 50;
}
function setObject(shape) {
    object = shape;
}
function drawRamp() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.beginPath();
    ctx.moveTo(0, height);
    ctx.lineTo(600, canvas.height);
    ctx.lineWidth = 5;
    ctx.strokeStyle = "black";
    ctx.stroke();
}

function createObject(shape, x, y) {
    ctx.fillStyle = "blue";
    let angle = Math.atan2(canvas.height - y, 600 - x);
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);

    ctx.beginPath();
    if (shape === "square") {
        ctx.beginPath();
        ctx.moveTo(x, y);                                              // on the ramp
        ctx.lineTo(x + cos * 50, y + sin * 50);                        // along the ramp
        ctx.lineTo(x + cos * 50 + sin * 50, y + sin * 50 - cos * 50);  // up-offset from p1
        ctx.lineTo(x + sin * 50, y - cos * 50);                        // up-offset from p0
        ctx.closePath();
        ctx.fillStyle = "blue";
    } else if (shape === "circle") {
        ctx.arc(x + cos * 25 + sin * 25, y + sin * 25 - cos * 25, 25, 0, Math.PI * 2);
    }
    else {
        ctx.moveTo(x, y);                                              // on the ramp
        ctx.lineTo(x + cos * 50, y + sin * 50);                        // along the ramp
        ctx.lineTo(x + cos * 25 + sin * 50, y + sin * 25 - cos * 50);  // up-offset from p1
        ctx.closePath();
    }
    ctx.fill()
}

function animateObject() {
    calculateNextPosition();
    drawRamp();
    const angle = Math.atan2(canvas.height - height, 600);
    const x = s * Math.cos(angle);
    const y = height + s * Math.sin(angle);

    createObject(object, objectX, objectY);
    animationId = requestAnimationFrame(animateObject);
}

function calculateNextPosition() {
    dt = prevTime ? (performance.now() - prevTime) / 1000 : 0;
    prevTime = performance.now();
    dt = Math.min(dt, 0.05);
    let angle = Math.atan2(canvas.height - height, 600);
    let force = mass * gravity * Math.sin(angle);
    let maxStaticFriction = staticFriction * mass * gravity * Math.cos(angle);
    let kineticFrictionForce = kineticFriction * mass * gravity * Math.cos(angle);
    let acceleration = 0;
    // f = ma, v = a * dt x = 1/2at^2
    if (force > maxStaticFriction) {
        acceleration = (force - kineticFrictionForce) / mass;
    }
    else {
        acceleration = 0;
    }

    velocity += acceleration * dt;                      // v += a·dt
    objectX += velocity * Math.cos(angle) * dt;         // x += vx·dt
    objectY += velocity * Math.sin(angle) * dt;         // y += vy·dt

    if (objectY > canvas.height || objectX > canvas.width || objectY < 0 || objectX < 0) {
        objectY = height;
        objectX = 0;
        velocity = 0;
    }
}

updateValues();
animationId = requestAnimationFrame(animateObject);