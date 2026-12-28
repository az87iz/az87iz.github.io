// Input Handling Module 
// Manages user interactions via keyboard and mouse to control game actions like ball setup, cue ball placement, and shooting.
function keyPressed() {
	if (key === "1" || key === "2" || key === "3") {
		clearBalls();

		if (cueBallPocketed || !cueBall) {
			let baulkLineX = margin + (tableLength * 1 / 5);
			let cueBallX = baulkLineX + ballDiameter * 2.5 - 90;
			let cueBallY = margin + tableWidth / 2;

			cueBall = createBall("white", cueBallX, cueBallY).body;
			World.add(world, cueBall);
			Body.setVelocity(cueBall, {
				x: 0,
				y: 0
			});
			console.log("keyPressed: Cue ball placed, velocity set to:", cueBall.velocity);
			cueBallPocketed = false;
		}
		placingCueBall = false;

		if (key === "1") {
			currentMode = 1;
			setupModeBalls();
			//redraw();
		} else if (key === "2") {
			currentMode = 2;
			//balls = [];
			setupRandomRedBalls();
			//redraw();
		} else if (key == "3") {
			currentMode = 3;
			//balls = [];
			setupRandomRedandColoredBalls();
			//redraw();
		}

	}

}

function mousePressed() {

	let r = ballDiameter / 2;


	let baulkLineX = margin + (tableLength * 1 / 5);
	let dRadius = ballDiameter * 4;
	let dx = mouseX - baulkLineX;
	let dy = mouseY - (margin + tableWidth / 2);
	let distance = sqrt(dx * dx + dy * dy);

	if (placingCueBall) {
		if (distance <= dRadius) {
			cueBall = createBall("white", mouseX, mouseY).body
			World.add(world, cueBall);
			Body.setVelocity(cueBall, {
				x: 0,
				y: 0
			});
			//console.log("mousePressses (placement): cue ball placed")
			cueBallPocketed = false;
			placingCueBall = false;
		} else {
			errorMessage = "Please click inside the D zone to insert cueball"
			errorTimer = 120;
		}
		return;
	}

	if (cueBallPocketed) {
		if (distance <= dRadius) {
			cueBall = createBall("white", mouseX, mouseY).body;
			World.add(world, cueBall);
			Body.setVelocity(cueBall, {
				x: 0,
				y: 0
			});
			cueBallPocketed = false;
		} else {
			errorMessage = "potted cueball should be placed inside D zone";
			errorTimer = 180;
		}
		return;
	}
	let d = dist(mouseX, mouseY, cueBall.position.x, cueBall.position.y);
	if (d < ballDiameter / 2) {
		isDragging = true;
		dragStart = createVector(mouseX, mouseY);
	}

}

function mouseReleased() {
	if (isDragging) {
		let dragEnd = createVector(mouseX, mouseY);
		let forceDir = p5.Vector.sub(dragStart, dragEnd); 
		let length = constrain(forceDir.mag(), 30, 300);
		
		let forceMagnitude = 0.0001 * (length / 100);
		let maxAppliedForce = 0.00002;
		forceMagnitude = constrain(forceMagnitude, 0, maxAppliedForce);

		Body.applyForce(cueBall, cueBall.position, {
			x: forceDir.x * forceMagnitude,
			y: forceDir.y * forceMagnitude
		});
		isDragging = false;
		dragStart = null;

	}
}