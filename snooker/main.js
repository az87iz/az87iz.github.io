/*
 ****Snooker App Commentary ****

This snook application was developed with p5.js to handle rendering and Matter.js for simulating the physics of the game.  

The main design philosophy focuses on a modular split system, through dividing the functionalities into separate JavaScript files. This structure boosts code clarity alongside maintainability, reusability, and modularity as per the DRY principle: “Don’t Repeat Yourself.” Modules of interest are ‘globals’ for shared variables, ‘physics’ for engine and static body initialization and ‘ball_management.js’ for ball configurations or drawing for all rendering. Other modules such as ‘game_logic.js’ take care of rules and core mechanics while ‘input_handling.js’ takes care of user interactions, messages handles UI feedback. The orchestration logic is present in 'main.js' which holds all module function calls required during setup and throughout the continuous game loop.  

Cueing works by dragging then releasing with a mouse click. A click on the cue ball leads to a drag state where `dragStart` stores initial position. During this state, imagined as well as actual stick extends from cue ball paired with an aiming line denoting shot direction Aiming cue shows motion indicating shot expected trajectory In the instant wheto grasp will be reverted Stick inertia (distance) Cumulative fictional forces residing internally inject macroscopic entity ball

This application introduces new features with "Magnetic Pockets Mode." Unlike the traditional
snooker, enabling this mode (with a dedicated button) gently magnetizes all red and colored balls to
random pockets on the table. This provides a fantastical and distinctive gameplay experience. From a
technical standpoint, it requires looping through each active game ball (again, excluding the cue ball),
setting a random targetPocket for each, and then gradually applying a small `Body.applyForce() with
a distance based force vector towards that target.”
 */
function setup() {
	createCanvas(tableLength + 2 * margin, tableWidth + 2 * margin);

	initialPhysics();
	statElements();
	setupMagneticButton();

}

function draw() {
	background(80, 42, 42);

	drawVisuals();
	Engine.update(engine);
	applyGameLogic();
	displayMessages();
}