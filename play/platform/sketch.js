/*

- Copy your game project code into this file
- for the p5.Sound library look here https://p5js.org/reference/#/libraries/p5.sound
- for finding cool sounds perhaps look here
https://freesound.org/


*/
/*

The Game Project
6
Game interaction

*/

let gameChar_x;
let gameChar_y;
let floorPos_y;

let isLeft;
let isRight;
let isPlummeting;
let isFalling;


//p3b

let collectables;
let canyons;
let clouds;
let mountains;
let d;
let trees_x;
let treePos_y; //
let cameraPosX;
let gameChar_world_x;
let scrollPos;

let game_score;
let flagpole;
let lives;

let platforms;
let enemies;

let jumpSound;
let coinSound;
let flagpoleSound;
let themeSound;


function preload() {
    soundFormats('mp3', 'wav');

    //load your sounds here
    jumpSound = loadSound('assets/jump.wav');
    jumpSound.setVolume(0.1);
    coinSound = loadSound('assets/coin.wav');
    coinSound.setVolume(0.1);
    flagpoleSound = loadSound('assets/flagpole.mp3');
    flagpoleSound.setVolume(0.1);
    dieSound = loadSound('assets/die.mp3');
    dieSound.setVolume(0.1);
    gameoverSound = loadSound('assets/gameover.mp3');
    gameoverSound.setVolume(0.1);
    themeSound = loadSound('assets/theme.mp3');
    themeSound.setVolume(0.05);


}


function setup() {
    lives = 3;
    createCanvas(1050, 577);
    floorPos_y = (height * 3) / 4;
    startGame();
    themeSound.loop();
}

function startGame() {
    gameChar_x = width / 2;
    gameChar_y = floorPos_y;

    isLeft = false;
    isRight = false;
    isPlummeting = false;
    isFalling = false;

    //canyon variable initialization
    canyons = [
        {
            x_pos: 250,
            width: 80
        },
        {
            x_pos: 990,
            width: 80
       }

    ];

    //trees array decl.
    trees_x = [400, 650, 900, 1080, 1330, 1500];
    treePos_y = height / 2;

    cameraPosX = 0;
    scrollPos = 0;

    //collectables array decl.
    collectables = [
        {
            x_pos: 150,
            y_pos: 410,
            size: 50,
            isFound: false
        },
        {
            x_pos: 400,
            y_pos: 410,
            size: 50,
            isFound: false
        },
        {
            x_pos: 600,
            y_pos: 410,
            size: 50,
            isFound: false
        },
    ];

    //clouds array decl.
    clouds = [
        {
            x_pos: 60,
            y_pos: 130,
            size: 70
        },
        {
            x_pos: 310,
            y_pos: 70,
            size: 90
        },
        {
            x_pos: 650,
            y_pos: 100,
            size: 60
        },
  ];
    //mountains array decl.
    mountains = [
        {
            x_pos: 132,
            y_pos: 433,
            height: 0
        },
        {
            x_pos: 332,
            y_pos: 433,
            height: 0
        },
        {
            x_pos: 532,
            y_pos: 433,
            height: 0
        },
        {
            x_pos: 832,
            y_pos: 433,
            height: 0
        },
  ];

    game_score = 0;
    flagpole = {
        isReached: false,
        x_pos: 1500
    };

    //platforms
    platforms = [];
    platforms.push(createPlatforms(100, floorPos_y - 100, 20));
    platforms.push(createPlatforms(500, floorPos_y - 100, 20));
    platforms.push(createPlatforms(700, floorPos_y - 100, 20));


    //enemies
    enemies = [];
    for (var i = 0; i < 1; i++) {
        enemies.push(new Enemy(100, floorPos_y - 10, 20));
    }
}

function draw() {
    ///////////DRAWING CODE//////////
    cameraPosX = gameChar_x - width / 2;
    background(100, 155, 255); //fill the sky blue

    noStroke();
    fill(0, 155, 0);
    rect(0, floorPos_y, width, height - floorPos_y); //draw some green ground

    // player life tokens 
    for (var i = 0; i < lives; i++) {
        stroke(0);
        strokeWeight(4);
        fill('yellow');
        ellipse(900 + i * 30, 20, 20, 20);
        noStroke();

    }

    push();
    translate(-cameraPosX, 0);

    // Draw mountains
    drawMountains();

    //trees
    drawTrees();


    //clouds
    drawClouds();

    //canyon --p3b
    for (var j = 0; j < canyons.length; j++) {
        drawCanyon(canyons[j]);
        checkCanyon(canyons[j]);
    }

    for (var i = 0; i < collectables.length; i++) {
        if (!collectables[i].isFound) {
            drawCollectable(collectables[i]);
            checkCollectable(collectables[i]);
        }
    }

    //draw platforms
    for (var i = 0; i < platforms.length; i++) {
        platforms[i].draw();
    }

    //the game character
    drawGameChar();

    checkFlagpole();
    renderFlagpole();
    //11. enemies
    for (let i = 0; i < enemies.length; i++) {
        enemies[i].draw();

        let isContact = enemies[i].checkContact(gameChar_world_x, gameChar_y);

        if (isContact) {
            if (lives > 0) {
                --lives;
                startGame();
                break;
            }

        }
    }
    pop();
    checkPlayerDie();
    fill(255);
    noStroke();
    text("score:" + game_score, 20, 20);
    // Game over and level complete
    if (lives < 1) {
        console.log("Game over. Press space to continue.");
        fill(0);
        noStroke();
        textSize(20);
        text("Game over. Press space to continue.", 20, 40);
        gameoverSound.play();
        return;

    }

    if (flagpole.isReached) {
        console.log("Level complete. Press space to continue.");
        fill(0);
        noStroke();
        textSize(20);
        text("Level complete. Press space three times to continue.", 20, 60);
        if (key == ' ')
            startGame();
        return;

    }

    ///////////INTERACTION CODE//////////
    //Put conditional statements to move the game character below here
    if (isLeft && !isPlummeting) gameChar_x -= 4; //character speed when moving left
    if (isRight && !isPlummeting) gameChar_x += 4; //character speed when moving right




    //gravity
    //8. gravity and platforms
    if (gameChar_y < floorPos_y) {
        var isContact = false;
        for (var i = 0; i < platforms.length; i++) {
            if (platforms[i].checkContact(gameChar_world_x, gameChar_y) == true) {
                isContact = true;
                break;
            }
        }
        if (isContact == false)
            gameChar_y += 2;
        isFalling = true;
    } else {
        isFalling = false;
    }



    //
    gameChar_world_x = gameChar_x - scrollPos;

}

function keyPressed() {
    // if statements to control the animation of the character when
    // keys are pressed.

    if ((keyCode == 37 || key == "a") && !isPlummeting) {
        isLeft = true;
    } else if ((keyCode == 39 || key == "d") && !isPlummeting) {
        isRight = true;
    }

    //jumping up
    if ((key == "w" || key == " ") && (!isFalling || onPlatform()) && !isPlummeting) {
        gameChar_y -= 120;
        jumpSound.play();
    }
}

function keyReleased() {
    // if statements to control the animation of the character when
    // keys are released.


    if (keyCode == 37 || key == "a") {
        isLeft = false;
    } else if (keyCode == 39 || key == "d") {
        isRight = false;
    }
}

function drawGameChar() {
    if (isLeft && isFalling) {
        // add your jumping-left code
        fill(0, 0, 255);
        rect(gameChar_x - 5, gameChar_y - 37, 10, 35);
        fill(200, 150, 150);
        ellipse(gameChar_x, gameChar_y - 47, 35);
        fill(255, 0, 0);
        rect(gameChar_x - 3, gameChar_y - 5, 5, 5);
        fill(255, 0, 0);
        rect(gameChar_x - 2, gameChar_y - 40, 5, 17);
        fill(255, 0, 0);
        ellipse(gameChar_x, gameChar_y - 55, 28, 16);
        fill(255);
        ellipse(gameChar_x - 10, gameChar_y - 45, 5, 5);
    } else if (isRight && isFalling) {
        // add your jumping-right code
        fill(0, 0, 255);
        rect(gameChar_x - 5, gameChar_y - 37, 10, 35);
        fill(200, 150, 150);
        ellipse(gameChar_x, gameChar_y - 47, 35);
        fill(255, 0, 0);
        rect(gameChar_x - 3, gameChar_y - 5, 5, 5);
        fill(255, 0, 0);
        rect(gameChar_x - 2, gameChar_y - 40, 5, 17);
        fill(255, 0, 0);
        ellipse(gameChar_x, gameChar_y - 55, 28, 16);
        fill(255);
        ellipse(gameChar_x + 10, gameChar_y - 45, 5, 5);
    } else if (isLeft) {
        // add your walking left code
        fill(0, 0, 255);
        rect(gameChar_x - 5, gameChar_y - 37, 10, 35);
        fill(200, 150, 150);
        ellipse(gameChar_x, gameChar_y - 47, 35);
        fill(255, 0, 0);
        rect(gameChar_x - 3, gameChar_y - 2, 5, 5);
        fill(255, 0, 0);
        rect(gameChar_x - 12, gameChar_y - 24, 17, 5);
        ellipse(gameChar_x, gameChar_y - 55, 28, 16);
        fill(255);
        ellipse(gameChar_x - 10, gameChar_y - 45, 5, 5);
    } else if (isRight) {
        // add your walking right code
        fill(0, 0, 255);
        rect(gameChar_x - 5, gameChar_y - 37, 10, 35);
        fill(200, 150, 150);
        ellipse(gameChar_x, gameChar_y - 47, 35);
        fill(255, 0, 0);
        rect(gameChar_x - 3, gameChar_y - 2, 5, 5);
        fill(255, 0, 0);
        rect(gameChar_x - 5, gameChar_y - 24, 17, 5);
        fill(255, 0, 0);
        ellipse(gameChar_x, gameChar_y - 55, 28, 16);
        fill(255);
        ellipse(gameChar_x + 10, gameChar_y - 45, 5, 5);
    } else if (isFalling || isPlummeting) {
        // add your jumping facing forwards code
        fill(200, 150, 150);
        ellipse(gameChar_x, gameChar_y - 50, 35);
        fill(0, 0, 255);
        rect(gameChar_x - 10, gameChar_y - 35, 20, 30);
        fill(255, 0, 0);
        rect(gameChar_x - 12, gameChar_y - 9, 7, 7);
        rect(gameChar_x + 4, gameChar_y - 9, 7, 7);
        rect(gameChar_x + 7, gameChar_y - 40, 5, 15);
        rect(gameChar_x - 12, gameChar_y - 40, 5, 15);
        fill(255, 0, 0);
        ellipse(gameChar_x, gameChar_y - 60, 25, 15);

        fill(255);
        ellipse(gameChar_x + 9, gameChar_y - 47, 5, 5);
        ellipse(gameChar_x - 9, gameChar_y - 47, 5, 5);
    } else {
        // add your standing front facing code

        fill(200, 150, 150);
        ellipse(gameChar_x, gameChar_y - 50, 35);
        fill(0, 0, 255);
        rect(gameChar_x - 10, gameChar_y - 35, 20, 30);
        fill(255, 0, 0);
        rect(gameChar_x - 12, gameChar_y - 5, 7, 7);
        rect(gameChar_x + 4, gameChar_y - 5, 7, 7);
        rect(gameChar_x + 7, gameChar_y - 30, 5, 15);
        rect(gameChar_x - 12, gameChar_y - 30, 5, 15);
        fill(255);
        ellipse(gameChar_x + 9, gameChar_y - 47, 5, 5);
        ellipse(gameChar_x - 9, gameChar_y - 47, 5, 5);
        fill(255, 0, 0);
        ellipse(gameChar_x, gameChar_y - 60, 25, 15);
    }
}


function drawClouds() {
    for (var i = 0; i < clouds.length; i += 1) {
        fill(255);
        ellipse(clouds[i].x_pos + 160, clouds[i].y_pos + 40, clouds[i].size + 50);
        ellipse(clouds[i].x_pos + 120, clouds[i].y_pos + 40, clouds[i].size + 20);
        ellipse(clouds[i].x_pos + 200, clouds[i].y_pos + 40, clouds[i].size + 20);
    }
}

function drawMountains() {
    fill("grey");
    for (var i = 0; i < mountains.length; i++) {
        triangle(mountains[i].x_pos, mountains[i].y_pos, mountains[i].x_pos + 100, mountains[i].height + 150, mountains[i].x_pos + 200, mountains[i].y_pos);
    }


}

function drawTrees() {
    for (var i = 0; i < trees_x.length; i += 1) {
        //3. a tree
        fill(120, 10, 40);
        rect(trees_x[i], treePos_y, 60, 150);

        //branches
        fill(0, 155, 0);
        triangle(
            trees_x[i] - 50,
            treePos_y + 50,
            trees_x[i] + 30,
            treePos_y - 50,
            trees_x[i] + 110,
            treePos_y + 50
        );
        triangle(
            trees_x[i] - 50,
            treePos_y,
            trees_x[i] + 30,
            treePos_y - 100,
            trees_x[i] + 110,
            treePos_y
        );
    }
}

function drawCollectable(t_collectable) {


    if (t_collectable.isFound == false) {
        fill("yellow");
        ellipse(t_collectable.x_pos, t_collectable.y_pos, t_collectable.size);
    }
}

function drawCanyon(t_canyon) {
    fill(150, 0, 0);
    rect(t_canyon.x_pos, 432, t_canyon.width, 144);
}

function checkCollectable(t_collectable) {
    var d = dist(gameChar_x, gameChar_y, t_collectable.x_pos, t_collectable.y_pos);
    if (d < 40.0) {
        t_collectable.isFound = true;
        fill("yellow");
        textSize(25);
        text("coin collected!", t_collectable.x_pos, t_collectable.y_pos - 30);
        game_score += 1;
        coinSound.play();

    }
}

function checkCanyon(t_canyon) {
    if (
        gameChar_x >= t_canyon.x_pos &&
        gameChar_x <= t_canyon.x_pos + t_canyon.width &&
        !isFalling
    ) {
        isPlummeting = true;
        gameChar_y += 1;
        dieSound.play();



    }
}

function renderFlagpole() {
    push();
    strokeWeight(5);
    stroke(180);
    line(flagpole.x_pos, floorPos_y, flagpole.x_pos, floorPos_y - 250);
    fill(255, 0, 255);
    noStroke();

    if (flagpole.isReached) {
        rect(flagpole.x_pos, floorPos_y - 250, 50, 50);
        flagpoleSound.play();
    } else {
        rect(flagpole.x_pos, floorPos_y - 50, 50, 50);
    }
    pop();
}

function checkFlagpole() {
    var d = abs(gameChar_world_x - flagpole.x_pos);

    if (d < 15 && gameChar_y == floorPos_y) {
        flagpole.isReached = true;
    }
}

function checkPlayerDie() {
    if (gameChar_y > height) {
        --lives;
        if (lives > 0)
            startGame();
    }
}

function createPlatforms(x, y, length) {
    var p = {
        x: x,
        y: y,
        length: length,
        draw: function () {
            fill(255,218,185);
            rect(this.x, this.y, this.length, 100);
        },
        checkContact: function (gc_x, gc_y) {
            if (gc_x > this.x && gc_x < this.x + this.length) {
                var d = this.y - gc_y;
                if (d >= 0 && d < 5)
                    return true;
            }
            return false;
        }

    };

    return p;
}

function Enemy(x, y, range) {
    this.x = x;
    this.y = y;
    this.range = range;
    this.currentX = x;
    this.inc = 1;
    this.update = function () {
        this.currentX += this.inc;
        if (this.currentX >= this.x + this.range) {
            this.inc = -1;
        } else if (this.currentX < this.x) {
            this.inc = 1;
        }
    };
    this.draw = function () {
        this.update();
        fill(255, 0, 0);
        ellipse(this.currentX, this.y, 20);
    };
    this.checkContact = function (gc_x, gc_y) {
        let d = dist(gc_x, gc_y, this.currentX, this.y);

        if (d < 20)
            return true;
        return false;
    };
}

function onPlatform() {
    for (var i = 0; i < platforms.length; i++) {
        if (platforms[i].checkContact(gameChar_world_x, gameChar_y))
            return true;
    }
    return false;
}