// --- Physics & Engine Setup Module ---
//Initializes Matter.js and defines static table elements and manages physics-related event handling.

// initializes Matter.js physics engine and world
//sets up global collision event listeners
function initialPhysics() {

	engine = Engine.create();

	world = engine.world

	//disable vertical gravity (ball falling down)
	engine.world.gravity.y = 0;

	//add global collision listener to the Matter.js engine
	Events.on(engine, "collisionstart", handleCollStart);
}
//sets static game elements
function statElements() {
	cueBallRadius = ballDiameter / 2;
	//define pocket positions
	calculatePocketPositions();
	//define shape of the table cushion
	defineCushionShapes();
	cushionBodies = createCushionBodies();
}

//calculates and stores the pixel coordinates for all 6 pockets
function calculatePocketPositions() {
	let offset = pocketDiameter / 2;
	pocketPositions = [
		{
			x: margin + offset,
			y: margin + offset
		},
		{
			x: margin + tableLength / 2,
			y: margin + offset
		},
		{
			x: margin + tableLength - offset,
			y: margin + offset
		},
		{
			x: margin + offset,
			y: margin + tableWidth - offset
		},
		{
			x: margin + tableLength / 2,
			y: margin + tableWidth - offset
		},
		{
			x: margin + tableLength - offset,
			y: margin + tableWidth - offset
		}
	];
}

//defines values for each of the six cushions
function defineCushionShapes() {

	let cW = ballDiameter * 1.0;
	let cut = ballDiameter * 1.5;


	cushionVertices = [
		// top left

		[
			{
				x: margin + pocketDiameter,
				y: margin
		},
			{
				x: margin + tableLength / 2 - pocketDiameter / 2,
				y: margin
		},
			{
				x: margin + tableLength / 2 - pocketDiameter / 2 - cut,
				y: margin + cW
		},
			{
				x: margin + pocketDiameter + cut,
				y: margin + cW
		}
	],


	//top right
	[
			{
				x: margin + tableLength / 2 + pocketDiameter / 2,
				y: margin
			},
			{
				x: margin + tableLength - pocketDiameter,
				y: margin
			},
			{
				x: margin + tableLength - pocketDiameter - cut,
				y: margin + cW
			},
			{
				x: margin + tableLength / 2 + pocketDiameter / 2 + cut,
				y: margin + cW
			}
	],


	//bottom left
	 [
			{
				x: margin + pocketDiameter,
				y: margin + tableWidth
		},
			{
				x: margin + tableLength / 2 - pocketDiameter / 2,
				y: margin + tableWidth
		},
			{
				x: margin + tableLength / 2 - pocketDiameter / 2 - cut,
				y: margin + tableWidth - cW
		},
			{
				x: margin + pocketDiameter + cut,
				y: margin + tableWidth - cW
		}
		],



	//bottom right
	[
			{
				x: margin + tableLength / 2 + pocketDiameter / 2,
				y: margin + tableWidth
		},
			{
				x: margin + tableLength - pocketDiameter,
				y: margin + tableWidth
		},
			{
				x: margin + tableLength - pocketDiameter - cut,
				y: margin + tableWidth - cW
		},
			{
				x: margin + tableLength / 2 + pocketDiameter / 2 + cut,
				y: margin + tableWidth - cW
		}
	],


	//left cushion
	 [
			{
				x: margin,
				y: margin + pocketDiameter
		},
			{
				x: margin,
				y: margin + tableWidth - pocketDiameter
		},
			{
				x: margin + cW,
				y: margin + tableWidth - pocketDiameter - cut
		},
			{
				x: margin + cW,
				y: margin + pocketDiameter + cut
		}
	],


	//right cushion
	 [
			{
				x: margin + tableLength,
				y: margin + pocketDiameter
		},
			{
				x: margin + tableLength,
				y: margin + tableWidth - pocketDiameter
		},
			{
				x: margin + tableLength - cW,
				y: margin + tableWidth - pocketDiameter - cut
		},
			{
				x: margin + tableLength - cW,
				y: margin + pocketDiameter + cut
		}
	]
];

}
// creates static Matter.js bodies for the cushions and adds them to world
function createCushionBodies() {
	let bodies = [];

	for (let i = 0; i < cushionVertices.length; i++) {
		let shape = cushionVertices[i];
		let center = getCentroid(shape);
		let localVertices = [];
		for (let j = 0; j < shape.length; j++) {
			let v = shape[j];
			localVertices.push({
				x: v.x - center.x,
				y: v.y - center.y
			});
		}

		let body = Bodies.fromVertices(center.x, center.y, [localVertices], {
			isStatic: true,
			restitution: 0.95
		}, true);
		//Body.setPosition(body, {x:0, y:0});
		bodies.push(body);
	}
	World.add(world, bodies);
	return bodies;
}

//calculates the center of a polygon
function getCentroid(vertices) {
	let x = 0,
		y = 0;
	for (let i = 0; i < vertices.length; i++) {
		let v = vertices[i];
		x += v.x;
		y += v.y;
	}
	return {
		x: x / vertices.length,
		y: y / vertices.length
	};
}
//function to handle collision events detected by matter.js
function handleCollStart(event) {
	for (let i = 0; i < event.pairs.length; i++) {
		let pair = event.pairs[i];
		if ((pair.bodyA === cueBall && cushionBodies.includes(pair.bodyB)) || (pair.bodyB === cueBall && cushionBodies.includes(pair.bodyA))) {
			console.log("Cue ball has hit the cushion!");
		}
	}
}