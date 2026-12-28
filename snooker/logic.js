///Game Logic and rules///
//implements game rules, collision handling, ball pocketing//
// and adds special mechanins which is the extension//

function applyGameLogic() {
	detectCueBallCollision();
	limitCueBallVel();
	applyMagnet();
	checkPocketBalls();
}

function detectCueBallCollision() {
	if (!cueBall) {
		return null;
	}
	//let cueBallId = cueBall;
	let collisions = Matter.Query.collides(cueBall, balls.map(b => b.body));
	for (let collision of collisions) {
		let other = (collision.bodyA === cueBall) ? collision.bodyB : collision.bodyA;
		let hitBall = balls.find(b => b.body === other);
		if (hitBall) {
			console.log("cueball hit a ", hitBall.color, " ball");
			return hitBall.color;
		}
	}
	return null;
}

function limitCueBallVel() {
	if (cueBall && !cueBallPocketed) {
		//limit velocity
		const maxSpeed = 20;
		const v = cueBall.velocity;

		const speed = Math.sqrt(v.x * v.x + v.y * v.y);
		if (speed > maxSpeed) {
			const scale = maxSpeed / speed;
			Body.setVelocity(cueBall, {
				x: v.x * scale,
				y: v.y * scale
			});
		}
	}
}

function checkPocketBalls() {
	let r = pocketDiameter / 2;

	for (let i = balls.length - 1; i >= 0; i--) {
		let ball = balls[i];
		let pos = ball.body.position;

		for (let pocket of pocketPositions) {
			let d = dist(pos.x, pos.y, pocket.x, pocket.y);

			if (d < r) {
				if (ball.color == "red") {
					World.remove(world, ball.body);
					balls.splice(i, 1);
					lastPottedWasColored = false;
					lastPottedWasRed = true;
				} else if (ball.originalPosition) {
					//color ball handle
					if (lastPottedWasColored) {
						console.log("2 colored balls potted, thats a foul!");
						errorMessage = "Foul, Two colored balls potted in succession";
						errorTimer = 300;
					}
					lastPottedWasColored = true;
					lastPottedWasRed = false;

					Body.setPosition(ball.body, {
						x: ball.originalPosition.x,
						y: ball.originalPosition.y
					});
					Body.setVelocity(ball.body, {
						x: 0,
						y: 0
					});
				}
				break;

			}
		}
	}
	if (cueBall && !cueBallPocketed) {
		let cuePos = cueBall.position;
		for (let pocket of pocketPositions) {
			let d = dist(cuePos.x, cuePos.y, pocket.x, pocket.y);
			if (d < r + ballDiameter * 0.1) {
				World.remove(world, cueBall);
				cueBallPocketed = true;
				console.log("Cueball removed and pocketed");
				break;
			}
		}
	}
}

function setupMagneticButton() {
	magneticPocketButton = createButton("Magnetic Pockets Mode");
	magneticPocketButton.position(margin, height + 10);
	magneticPocketButton.mousePressed(enableMagneticPockets);
}

function enableMagneticPockets() {
	isMagneticPocketMode = !isMagneticPocketMode;
	console.log("Magnetic Pockets Mode: " + isMagneticPocketMode);

	if (isMagneticPocketMode) {
		for (let b of balls) {
			if (b.body) {
				b.targetPocket = random(pocketPositions)
			}
		}
	} else {
		for (let b of balls) {
			//let randomPocket = random(pocketPositions);
			b.targetPocket = random(pocketPositions);
		}

	}

}

function applyMagnet() {
	//const strength = 0.000003;
	if (!isMagneticPocketMode) return;
	for (let b of balls) {
		if (!b.targetPocket || !b.body)
			continue;

		const dx = b.targetPocket.x - b.body.position.x;
		const dy = b.targetPocket.y - b.body.position.y;
		const distSq = dx * dx + dy * dy;

		if (distSq > 1) {
			const force = {
				x: (dx / Math.sqrt(distSq)) * magneticStrength,
				y: (dy / Math.sqrt(distSq)) * magneticStrength,
			};
			Body.applyForce(b.body, b.body.position, force);
		}
	}
	//if (isMagneticPocketMode && cueBall && !cueBallPocketed) {
	//	const dx = magnetPoint.x - cueBall.position.x;
	//	const dy = magnetPoint.y - cueBall.position.y;
	//	const distSq = dx * dx + dy * dy;
	//	if (distSq > 1) {
	//		const force = {
	//			x: (dx / Math.sqrt(distSq)) * magneticStrength,
	//			y: (dy / Math.sqrt(distSq)) * magneticStrength,
	//		};
	//		Body.applyForce(cueBall, cueBall.position, force);
	//	}
	//}

}