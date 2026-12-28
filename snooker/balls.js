//  Ball Management & Setup Module 
// Handles creation, removal, and initial placement of all balls for different game modes (standard, random reds, random all).

//Creates a new circular Matter.js body for a ball, adds it to the physics world, and returns a custom ball object with its body, color, and original position.
function createBall(color, x, y, originalPos = null) {
	let r = ballDiameter / 2;
	let body = Bodies.circle(x, y, r, {
		restitution: 0.9,
		friction: 0.01
	});
	World.add(world, body);
	return {
		body: body,
		color,
		originalPosition: originalPos ? {
			x: originalPos.x,
			y: originalPos.y
		} : null
	};
}
//Removes all current game balls from both the Matter.js physics world and the JavaScript 'balls' array, effectively clearing the table.
function clearBalls() {
	for (let b of balls) {
		World.remove(world, b.body);
	}
	balls = []
}

// Sets up the balls in the standard snooker starting positions: a triangle of red balls and colored balls on their designated spots.
function setupModeBalls() {
	clearBalls();
	let r = ballDiameter / 2;

	//red triangle
	let startX = margin + tableLength * 0.75;
	let startY = margin + tableWidth / 2;

	let rowCount = 5;
	let spacing = ballDiameter * 1;

	//red balls in traingle
	for (let row = 0; row < rowCount; row++) {
		for (let i = 0; i <= row; i++) {
			let x = startX + row * spacing;
			let y = startY - row * spacing / 2 + i * spacing;

			balls.push(createBall("red", x, y));
		}
	}
	const baulkX = margin + tableLength * 1 / 5;
	const spacingX = ballDiameter * 2.5;
	const standardPositions = {
		"yellow": {
			x: baulkX - spacingX + 40,
			y: margin + tableWidth / 2 + 65
		},
		"green": {
			x: baulkX - spacingX + 40,
			y: margin + tableWidth / 2 - 65
		},
		"brown": {
			x: baulkX,
			y: margin + tableWidth / 2
		},
		"pink": {
			x: startX - spacing * 1.5,
			y: startY
		},
		"black": {
			x: margin + tableLength - ballDiameter * 2,
			y: startY
		},
		"blue": {
			x: margin + tableLength / 2,
			y: margin + tableWidth / 2
		}
	};

	for (let color in standardPositions) {
		balls.push(createBall(color, standardPositions[color].x, standardPositions[color].y, standardPositions[color]));
	}

}
// Sets up red balls at random positions and colored balls on their standard spots. This combines random red placement with fixed colored ball positions.
function setupRandomRedBalls() {
	setupOnlyRandomRedBalls();

	const baulkX = margin + tableLength * 1 / 5;
	const startX = margin + tableLength * 0.75;
	const startY = margin + tableWidth / 2;
	const spacing = ballDiameter + 1;
	const spacingX = ballDiameter * 2.5;
	const standardPositions = {
		"yellow": {
			x: baulkX - spacingX + 40,
			y: margin + tableWidth / 2 + 65
		},
		"green": {
			x: baulkX - spacingX + 40,
			y: margin + tableWidth / 2 - 65
		},
		"brown": {
			x: baulkX,
			y: margin + tableWidth / 2
		},
		"pink": {
			x: startX - spacing * 1.5,
			y: startY
		},
		"black": {
			x: margin + tableLength - ballDiameter * 2,
			y: startY
		},
		"blue": {
			x: margin + tableLength / 2,
			y: margin + tableWidth / 2
		}

	};
	for (let color in standardPositions) {
		balls.push(createBall(color, standardPositions[color].x, standardPositions[color].y, standardPositions[color]));
	}
}
// Sets up only the 15 red balls at random positions across the table. Colored balls are not included in this mode.
function setupOnlyRandomRedBalls() {
	clearBalls();
	let r = ballDiameter / 2;

	for (let i = 0; i < 15; i++) {
		let x = random(margin + r, margin + tableLength - r);
		let y = random(margin + r, margin + tableWidth - r);

		balls.push(createBall("red", x, y));
	}
}

// Sets up both red and colored balls at random positions across the table. Colored balls retain their 'originalPosition' for re-spotting if potted.
function setupRandomRedandColoredBalls() {
	clearBalls();
	let r = ballDiameter / 2;

	for (let i = 0; i < 15; i++) {
		let x = random(margin + r, margin + tableLength - r);
		let y = random(margin + r, margin + tableWidth - r);
		balls.push(createBall("red", x, y));

	}

	let startX = margin + tableLength * 0.75;
	let startY = margin + tableWidth / 2;
	let spacing = ballDiameter + 1;
	let baulkX = margin + tableLength * 1 / 5;
	let spacingX = ballDiameter * 2.5;

	const standardPositions = {
		"yellow": {
			x: baulkX - spacingX + 40,
			y: margin + tableWidth / 2 + 65
		},
		"green": {
			x: baulkX - spacingX + 40,
			y: margin + tableWidth / 2 - 65
		},
		"brown": {
			x: baulkX,
			y: margin + tableWidth / 2
		},
		"pink": {
			x: startX - spacing * 1.5,
			y: startY
		},
		"black": {
			x: margin + tableLength - ballDiameter * 2,
			y: startY
		},
		"blue": {
			x: margin + tableLength / 2,
			y: margin + tableWidth / 2
		}

	};

	// Place colored balls randomly, but associate them with their standard re-spot positions.
	let colors = ["yellow", "green", "brown", "pink", "black", "blue"];
	for (let color of colors) {
		let x = random(margin + r, margin + tableLength - r);
		let y = random(margin + r, margin + tableWidth - r);
		balls.push(createBall(color, x, y, standardPositions[color]));

	}
}