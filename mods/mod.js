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
        ctx.beginPath();
        if (christmasTheme){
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
            ctx.fillRect(balls[0][i] - size / 2, balls[1][i] - size / 2, size, size);
        }
        if (hatEnabled) {
            drawHat(i);
        }
        ctx.fill();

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
                ctx.fillRect(trail[i][j][0] - trailSize / 2, trail[i][j][1] - trailSize / 2, trailSize, trailSize);
            }
            ctx.fill();
        }
        ctx.globalAlpha = 1.0
    }
}