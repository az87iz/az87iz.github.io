// Global Game variable declaration and game configs
//These define the table dimensions, ball size, game flags 
let tableLength = 1200;
let tableWidth = tableLength / 2;
let ballDiameter = tableWidth / 36;
let pocketDiameter = ballDiameter * 1.5;
let margin = 15; //tableLength / 60;


let errorMessage = "";
let errorTimer = 0;

let magneticPocketButton;
let isMagneticPocketMode = false;
let magnetPoint = {
	x: tableLength / 2 + margin,
	y: tableWidth / 2 + margin
};

let magneticStrength = 0.000003;
let currentMode = 0;
let lastPottedWasRed = false;
let lastPottedWasColored = false;
let placingCueBall = true;

let isDragging = false;
let dragStart = null;

// Matter.js Aliases
const Engine = Matter.Engine;
const World = Matter.World;
const Bodies = Matter.Bodies; // creating shapes
const Body = Matter.Body;
const Events = Matter.Events;
const Query = Matter.Query;// Module for querying the physics world (e.g., for collisions)
const Composite = Matter.Composite;// Module for managing collections of bodies

//Matter.js Instances
let engine;
let world;

//Game object references
// arrray of ball objects(each holds matter.js body,color,original position)
let balls = [];
let cueBall;
let cueBallRadius;
let cueBallPocketed = false;


let cushionBodies;
let cushionVertices = [];
let pocketPositions = [];