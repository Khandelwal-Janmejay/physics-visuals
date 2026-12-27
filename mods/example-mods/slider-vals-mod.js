function onLoad() {
    updateSliderVals();
    checkRankedUsername();
    undoButtonDiv.hidden = true
    msgTimer = setInterval(tickMessages, 400);
    updateCountdown();
    updateVals();
    trailUpdate();
    setInterval(updateCountdown, 1000);
}

function updateSliderVals() {
    // you can change the min and max or other sliders too
    minVelocity.min = -10
    minVelocity.max = 300
    maxVelocity.min = -10
    maxVelocity.max = 300
    minVelocity.value = 0
    maxVelocity.value = 100
}