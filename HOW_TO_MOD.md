# Mods Tutorial
## What can you mod?
Basically anything you want. There is virtually no limit.
Feel free to change any part of the game, and if you have a cool mod, you can create a pull request to merge it on the main repo.

## How to Mod
Step 1: Download the repo as a ZIP file, and extract it to a folder on your computer.
Step 2: Open the mods folder, and create a mod.js if it doesn't already exist
Step 3 : Write the mod

## Modding guide
only code written in the ./mods/mod.js file will be run, so name your file that
Basically, you start by copying a function from kinematics.js
then you add the code you want to run

## Example 
If I want to make the balls square, I would copy the drawBalls() function from kinematics.js, and paste it into mod.js
Then I would change the ctx.arc() line to ctx.fillRect(), and add a size variable to control the size of the squares

```javascript
//Original Function
function drawHat(i) {
    ctx.font = `${size * 2}px serif`;
    ctx.textAlign = "center";
    ctx.fillText("🎩", balls[0][i], balls[1][i] - size * 0.6);
}
```

```javascript
//Modified Function
function drawHat(i) {
    ctx.fillStyle = "black";
    ctx.fillText("🧢", balls[0][i], balls[1][i] - size * 0.6);
}
```
