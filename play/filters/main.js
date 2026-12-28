// main.js file //
// handles the setup(), draw(), global variables //

// COMMENTARY IS WRITTEN BELOW ///////////////////////////////////////
/*This project investigated color space transformations, thresholding techniques, and computer vision using live webcam analysis. A significant discovery was the varying behavior of thresholding across different color channels and color spaces. Thresholding directly on RGB channels resulted in significant variations in the output based on the selected channel. For instance, the red channel frequently emphasized skin and warm hues, whereas the blue channel distinguished shadows and cooler areas. While effective in certain situations, RGB thresholding was affected by changes in lighting and yielded noisy outcomes.

In contrast, thresholding within HSV and Lab color spaces yielded more significant segmentation. In HSV, the Value (V) channel offered reliable brightness-based distinction independent of color, whereas the Lightness (L*) channel of CIE L*a*b* yielded perceptually uniform outcomes, reflecting human brightness perception more accurately. The comparison revealed that different color spaces frequently provide greater robustness for image analysis tasks compared to standard RGB.

Throughout the development process, various technical issues arose. Modifying pixel arrays in p5.js necessitated precise indexing, since even minor errors led to warped images. The implementation of Lab conversion was especially difficult because of the gamma correction and XYZ transformation processes. Troubleshooting this procedure required evaluating each step with established values to verify correctness. Another challenge involved incorporating the object detection library for face detection, as it was necessary to precisely manage the coordinate scaling between the raw capture and the visual grid. 

In conclusion, the advancement of the project was consistent. Every necessary task was carried out, encompassing the filter grid, threshold sliders, and face detection with optional effects within the bounding box. With additional time, I would enhance the efficiency of certain filters and investigate adaptive thresholding methods to boost robustness in varying lighting conditions.

For the extension tasks, I applied various creative effects: cartoonify, ASCII art, sepia, invert, edge detection, and a thermal camera. Although the artistic filters showed diversity, the thermal camera was the most distinctive. This effect translated intensity values into a simulated heat spectrum, generating a visually captivating "thermal vision" effect. To elaborate on this concept, I created a heat graph that monitors the average intensity throughout time. This introduced a dynamic analytical aspect, changing the extension from merely a visual filter into a tool that can track and display temporal variations in heat-like values.*/

// COMMENTARY ENDS HERE............//


// **i have reused some of the code for face detection that was used in the course and altered it to fit into my project ** //

// this code is from stack overflow, it removes the warning that pops up in the console. the warning appears because getimagedata is being called alot and this code below resolves the issue.//

HTMLCanvasElement.prototype.getContext = (function(orig) {
  return function(type, attribs) {
    attribs = attribs || {};
    attribs.willReadFrequently = true;
    return orig.call(this, type, attribs);
  };
})(HTMLCanvasElement.prototype.getContext);

// Configurations
const CELL_W = 160;
const CELL_H = 120;
const PADDING = 20;

// Global variables

let cam;
let gridItems = [];

//threshold sliders
let redSlider, greenSlider, blueSlider;
let hsvSlider, labSlider;

//face detection
let detector;
let faces = [];

//face effect selector
let currentFaceEffect = 0;

//extensions mode toggle
let extensionsMode = false;
let toggleButton;

//store extension images
let extensionItems = [];

//thermal extension
let heatValues = [];
let maxSamples = 200;

//threshold toggle
let thresholdColored = false;
let thresholdButton;

// setup funtion
function setup() {
	createCanvas(1000, 1200);
	pixelDensity(1);
	background(30);

	// setups the webcam
	cam = createCapture(VIDEO, () => console.log('Camera ready'));
	cam.size(160, 120);
	cam.hide();

	//grid setup
	initGridItems();

	//creates threshold sliders
	initSliders();

	// extensions toggle button
	toggleButton = createButton("Toggle Extensions");
	toggleButton.position(PADDING, height - 40);
	toggleButton.mousePressed(() => {
		extensionsMode = !extensionsMode
	});

	// threshold mode toggle button
	thresholdButton = createButton("Toggle Threshold Color");
	thresholdButton.position(PADDING + 160, height - 40);
	thresholdButton.mousePressed(() => {
		thresholdColored = !thresholdColored;
	});

	// initializes face detector (from objectdetect.js)
	detector = new objectdetect.detector(160, 120, 1.2,
		objectdetect.frontalface);
}

// draw function
function draw() {
	background(30);

	if (extensionsMode) {
		//hide the sliders in the extensions mode
		redSlider.hide();
		greenSlider.hide()
		blueSlider.hide();

		hsvSlider.hide();
		labSlider.hide();

		drawExtensions();
	} else {
		//show the sliders in grid mode only
		redSlider.show();
		greenSlider.show()
		blueSlider.show();

		hsvSlider.show();
		labSlider.show();

		drawMainGrid();
	}
	drawHelperText();
}