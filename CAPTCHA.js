checkBox = document.getElementById("stepOne");
reject = document.getElementById("rejectionMsg");
submitBtn = document.getElementById("submitPuzzle");

checkBox.addEventListener("click", showCatch)
submitBtn.addEventListener("click", showRejection)
let rejectionTexts = [
    "Not the right vibe",
    "You are not a human",
    "Are you sure?",
    "The vibes feel off",
    "I can smell a bot from here",
    "You seem like the person to say please to chatGPT",
]

let counter = 0;
function onLoad(){
    // hide everything with class middleSection and hide levelOne
    let middleSections = document.getElementsByClassName("midSection");
    for (let i = 0; i < middleSections.length; i++) {
        middleSections[i].hidden = true;
    }
    let levelOne = document.getElementsByClassName("levelOne")
    for (let i = 0; i < levelOne.length; i++) {
        levelOne[i].hidden = true;
    }
    let lastSection = document.getElementsByClassName("lastSection")
    for (let i = 0; i < lastSection.length; i++) {
        lastSection[i].hidden = true;
    }
}

function showCatch() {
    let middleSections = document.getElementsByClassName("levelOne");
    for (let i = 0; i < middleSections.length; i++) {
        middleSections[i].hidden = false;
    }
    reject.hidden = true;
}

function showRejection() {
    let randomIndex = Math.floor(Math.random() * rejectionTexts.length);
    reject.textContent = rejectionTexts[randomIndex];
    reject.hidden = false;
    counter++;
    checkCounter();
}

function checkCounter() {
    if (counter >= 9) {
        let middleSections = document.getElementsByClassName("midSection");
        for (let i = 0; i < middleSections.length; i++) {
            middleSections[i].hidden = false;
        }
    }
}
onLoad()