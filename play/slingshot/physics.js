////////////////////////////////////////////////////////////////
function setupGround(){
  ground = Bodies.rectangle(500, 600, 1000, 40, {
    isStatic: true, angle: 0
  });
  World.add(engine.world, [ground]);
}

////////////////////////////////////////////////////////////////
function drawGround(){
  push();
  fill(128);
  drawVertices(ground.vertices);
  pop();
}
////////////////////////////////////////////////////////////////
function setupPropeller(){
    propeller = Bodies.rectangle(150, 480, 200, 20, { isStatic: true });
    World.add(engine.world, [propeller]);
    angle = 0;
    angleSpeed = -0.15;
  // your code here
}
////////////////////////////////////////////////////////////////
//updates and draws the propeller
function drawPropeller(){
    push();
    Body.setAngle(propeller, angle); // Set angle
    Body.setAngularVelocity(propeller, angleSpeed);
    
    fill(255, 0 , 0);
    drawVertices(propeller.vertices);
    
    angle += angleSpeed;
    pop();
}
////////////////////////////////////////////////////////////////
function setupBird(){
    var bird = Bodies.circle(mouseX, mouseY, 20, {friction: 0, restitution: 0.95 });
    Matter.Body.setMass(bird, bird.mass *10);
    World.add(engine.world, [bird]);
    birds.push(bird);
}
////////////////////////////////////////////////////////////////
function drawBirds(){
    push();
    fill(255, 255, 255);
    for (var i = 0; i < birds.length; i++) {
        drawVertices(birds[i].vertices);
    }
    pop();
}
////////////////////////////////////////////////////////////////
//creates a tower of boxes
function setupTower(){
    var cols = 6;
    var rows = 5;
    var boxWidth = 40;

    var boxHeight = 80;
    var startX = 700;
    var startY = 500;

    for (var i = 0; i < cols; i++) {
        for (var j = 0; j < rows; j++) {
            var box = Bodies.rectangle(startX + i * boxWidth, startY - j * boxHeight, boxWidth, boxHeight);
            boxes.push(box);
        }
    }
    World.add(engine.world, boxes);
}
////////////////////////////////////////////////////////////////
//draws tower of boxes
function drawTower(){
    push();
    fill(100, 100, 255);
    for (var i = 0; i < boxes.length; i++) {
      drawVertices(boxes[i].vertices);
    }
    pop();
}
////////////////////////////////////////////////////////////////
function setupSlingshot(){
    slingshotBird = Bodies.circle(300, 300, 20, { restitution: 0.95 });
    Matter.Body.setMass(slingshotBird, slingshotBird.mass * 10);

    slingshotConstraint = Constraint.create({
        pointA: { x: 300, y: 300 },
        bodyB: slingshotBird,
        stiffness: 0.01,
        damping: 0.0001
    });

    World.add(engine.world, [slingshotBird, slingshotConstraint]);
}
////////////////////////////////////////////////////////////////
//draws slingshot bird and its constraint
function drawSlingshot(){
    push();
    fill(200, 0, 200);
    drawVertices(slingshotBird.vertices);

    //constraint
    if(slingshotConstraint && showConstraint) {
        stroke(255, 255, 255);
        strokeWeight(2);
        line(slingshotConstraint.pointA.x, slingshotConstraint.pointA.y,
        slingshotBird.position.x, slingshotBird.position.y);
    }
    pop();
}
/////////////////////////////////////////////////////////////////
function setupMouseInteraction(){
  var mouse = Mouse.create(canvas.elt);
  var mouseParams = {
    mouse: mouse,
    constraint: { stiffness: 0.05 }
  }
  mouseConstraint = MouseConstraint.create(engine, mouseParams);
  mouseConstraint.mouse.pixelRatio = pixelDensity();
  World.add(engine.world, mouseConstraint);
}
