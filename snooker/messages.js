// Messages Display Function
// it manages error messages, game state prompt, and instructions for the player
function displayMessages() {
	if (errorMessage && errorTimer > 0) {
		fill(255, 0, 0);
		noStroke();
		textSize(24);
		textAlign(CENTER);
		text(errorMessage, width / 2, 40);
		errorTimer--;
		if (errorTimer <= 0) {
			errorMessage = "";
		}
	}
	if (cueBallPocketed) {
		fill(255);
		noStroke();
		textSize(16);
		textAlign(CENTER);
		text("Cue Ball pocketed!", width / 2, 30);
	}

	if (placingCueBall && !cueBallPocketed) {
		fill(255);
		noStroke();
		textSize(18);
		textAlign(CENTER);
		text("click inside D zone to play cue ball", width / 2, height / 2 + 100);
	}

}