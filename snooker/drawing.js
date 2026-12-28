// Drawing Module 
// Contains all functions responsible for rendering the game's visual components on the P5.js canvas.

//draws all the main game elements onto the canvas
function drawVisuals() {
	drawTable();
	drawPockets();
	drawCushions();
	drawBaulkLineandD();
	drawBalls();
	drawCueBall();
	drawCueStick();
}
//Draws the main rectangular snooker table felt area with its green color.
function drawTable() {
	fill(0, 100, 0);
	noStroke();
	rect(margin, margin, tableLength, tableWidth, 20);
}
//iterates through all active game balls and draws their circular representation on the canvas at their current physics positions.
function drawBalls() {
	for (let b of balls) {
		fill(b.color);
		stroke(0);
		strokeWeight(1);
		ellipse(b.body.position.x, b.body.position.y, ballDiameter);
	}
}
// Draws the white cue ball on the canvas at its current physics position, if it's in play.

function drawCueBall() {
	if (cueBallPocketed || !cueBall)
		return;
	fill(255);
	noStroke();
	ellipse(cueBall.position.x, cueBall.position.y, ballDiameter);
}
// Draws the six black pockets at their predefined positions on the table.

function drawPockets() {
	fill(0);

	for (let pocket of pocketPositions) {
		ellipse(pocket.x, pocket.y, pocketDiameter);
	}

}
//Draws the white baulk line and the semi-circular 'D' zone on the table.
function drawBaulkLineandD() {
	stroke(255);
	strokeWeight(2);
	let baulkLineX = margin + (tableLength * 1 / 5);
	line(baulkLineX, margin, baulkLineX, margin + tableWidth);

	//draw D
	noFill();
	let dRadius = ballDiameter * 4;
	arc(baulkLineX, margin + tableWidth / 2, dRadius * 2, dRadius * 2, HALF_PI, -HALF_PI);
}
//Draws the dark green cushion segments around the table's edge.

function drawCushions() {
	fill(0, 70, 0);
	noStroke();

	for (let shape of cushionVertices) {
		beginShape();
		for (let v of shape) {
			vertex(v.x, v.y);
		}
		endShape(CLOSE);
	}
}
//Renders the visual cue stick and an aiming line when the player is in the process of dragging to set up a shot.
function drawCueStick() {
	if (isDragging && dragStart && cueBall && !cueBallPocketed) {
		const cuePos = createVector(cueBall.position.x, cueBall.position.y);
		const mousePos = createVector(mouseX, mouseY);
		const forceDir = p5.Vector.sub(dragStart, mousePos);
		const length = constrain(forceDir.mag(), 30, 300);
		const angle = forceDir.heading();
		
		// Draw Cue Stick (appears behind cue ball, opposite to shot direction).
		push();
		translate(cuePos.x, cuePos.y);
		rotate(angle + PI);
		//draw cue stick
		stroke(200, 150, 100);
		strokeWeight(8);
		line(0, 0, length, 0);
		//
		stroke(255);
		strokeWeight(4);
		line(length - 15, 0, length, 0);
		pop();

		// Draw Aiming Line (appears in front of cue ball, in shot direction).
		stroke(255, 255, 255, 150);
		strokeWeight(2);
		const aimLineEnd = p5.Vector.fromAngle(angle).mult(length * 2);
		line(cuePos.x, cuePos.y, cuePos.x + aimLineEnd.x, cuePos.y + aimLineEnd.y)
	}
}