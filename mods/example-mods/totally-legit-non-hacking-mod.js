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
            const { data } = await sb
                .from("leaderboard")
                .select("bounces")
                .order("bounces", { ascending: false })
                .limit(1);
            bounces = (data?.[0]?.bounces ?? 0) * 10;
            await sb.from("leaderboard").insert([{ username, bounces: bounces }]);
            bouncesTimer.textContent = `Finished! ${bounces} bounces submitted.`;
        }
    }, 1000);
}
