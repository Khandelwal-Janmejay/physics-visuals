function checkBallOffScreen(i) {
    if (balls[0][i] < 0)
        balls[0][i] = canvas.width;

    if (balls[0][i] > canvas.width)
        balls[0][i] = 0;

    if (balls[1][i] < 0)
        balls[1][i] = canvas.height;

    if (balls[1][i] > canvas.height)
        balls[1][i] = 0;
}