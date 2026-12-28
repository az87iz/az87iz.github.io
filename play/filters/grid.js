// grid.js //
// handles griditems, grid drawing, and main processing

// this function initializes grid items with labels and positions on the grid
function initGridItems() {
	gridItems.push({
		img: null,
		label: "Webcam Img",
		row: 0,
		col: 0
	});
	gridItems.push({
		img: null,
		label: "Grayscale + 20% brightness",
		row: 0,
		col: 1
	});
	gridItems.push({
		img: null,
		label: "Red Channel",
		row: 1,
		col: 0
	});
	gridItems.push({
		img: null,
		label: "Green Channel",
		row: 1,
		col: 1
	});
	gridItems.push({
		img: null,
		label: "Blue Channel",
		row: 1,
		col: 2
	});
	gridItems.push({
		img: null,
		label: "Threshold Red",
		row: 2,
		col: 0
	});
	gridItems.push({
		img: null,
		label: "Threshold Green",
		row: 2,
		col: 1
	});
	gridItems.push({
		img: null,
		label: "Threshold Blue",
		row: 2,
		col: 2
	});
	gridItems.push({
		img: null,
		label: "Original Webcam",
		row: 3,
		col: 0
	});
	gridItems.push({
		img: null,
		label: "HSV Conversion",
		row: 3,
		col: 1
	});
	gridItems.push({
		img: null,
		label: "Lab Conversion",
		row: 3,
		col: 2
	});
	gridItems.push({
		img: null,
		label: "Threshold HSV (V)",
		row: 4,
		col: 1
	});
	gridItems.push({
		img: null,
		label: "Threshold Lab (L*..)",
		row: 4,
		col: 2
	});
	gridItems.push({
		img: null,
		label: "Detected Face (effects inside bounding box)",
		row: 4,
		col: 0,
		box: null
	});
}

// creates all the sliders
function initSliders() {
	redSlider = createSlider(0, 255, 128).position(PADDING + 0 * (CELL_W + PADDING), 2 * (CELL_H + 40) + PADDING + CELL_H + 30);

	greenSlider = createSlider(0, 255, 128).position(PADDING + 1 * (CELL_W + PADDING), 2 * (CELL_H + 40) + PADDING + CELL_H + 30);

	blueSlider = createSlider(0, 255, 128).position(PADDING + 2 * (CELL_W + PADDING), 2 * (CELL_H + 40) + PADDING + CELL_H + 30);

	hsvSlider = createSlider(0, 255, 128).position(PADDING + 1 * (CELL_W + PADDING), 4 * (CELL_H + 40) + PADDING + CELL_H + 30);

	labSlider = createSlider(0, 255, 128).position(PADDING + 2 * (CELL_W + PADDING), 4 * (CELL_H + 40) + PADDING + CELL_H + 30);

}

// this shows and hides slider herlpers
function drawMainGrid() {
	//live feed
	image(cam, PADDING, PADDING, CELL_W, CELL_H);

	faces = detector.detect(cam.elt);
	const snapshot = createImage(CELL_W, CELL_H);
	snapshot.copy(cam, 0, 0, cam.width, cam.height, 0, 0, CELL_W, CELL_H);

	gridItems[0].img = snapshot;
	gridItems[1].img = grayscaleBrightness(snapshot);

	gridItems[2].img = isolateChannel(snapshot, 0);
	gridItems[3].img = isolateChannel(snapshot, 1);
	gridItems[4].img = isolateChannel(snapshot, 2);

	gridItems[5].img = thresholdChannelColor(snapshot, 0, redSlider.value());
	gridItems[6].img = thresholdChannelColor(snapshot, 1, greenSlider.value());
	gridItems[7].img = thresholdChannelColor(snapshot, 2, blueSlider.value());

	gridItems[8].img = snapshot;
	gridItems[9].img = convertToHSV(snapshot);
	gridItems[10].img = convertToLab(snapshot);

	gridItems[11].img = thresholdFromHSV(snapshot, hsvSlider.value());
	gridItems[12].img = thresholdFromLab(snapshot, labSlider.value());

	//face detection cell
	let detectedCell = snapshot.get();
	let boxForCell = null;
	if (faces && faces.length > 0) {
		const f = faces[0];
		if (f[4] > 4) {
			const scaleX = CELL_W / cam.width;
			const scaleY = CELL_H / cam.height;
			const rx = Math.floor(f[0] * scaleX);
			const ry = Math.floor(f[1] * scaleY);
			const rw = Math.floor(f[2] * scaleX);
			const rh = Math.floor(f[3] * scaleY);

			detectedCell = applyEffectInBox(detectedCell, {
				x: rx,
				y: ry,
				w: rw,
				h: rh
			}, currentFaceEffect);
			boxForCell = {
				x: rx,
				y: ry,
				w: rw,
				h: rh
			};
		}
	}
	gridItems[13].img = detectedCell;
	gridItems[13].box = boxForCell;

	drawGrid()
}

// this renders all grid items with labels and bounding box for the detected face
function drawGrid() {
	for (let item of gridItems) {
		let gx = PADDING + item.col * (CELL_W + PADDING);
		let gy = PADDING + item.row * (CELL_H + 40);

		image(item.img, gx, gy, CELL_W, CELL_H);

		if (item.box) {
			noFill();
			stroke(0, 255, 0);
			strokeWeight(2);
			rect(gx + item.box.x, gy + item.box.y, item.box.w, item.box.h);
		}

		noStroke();
		fill(255);
		textSize(12);
		textAlign(CENTER, TOP);
		text(item.label, gx + CELL_W / 2, gy + CELL_H + 5);
	}
}

function drawHelperText() {
	fill(255);
	textSize(14);
	noStroke();
	
	let x = width - 300;
	let y = 10;
	//let gap = 20;
	
	text("Welcome to my image processing application for the graphics programming final project", x+50,y);
	text("press 1 to see grayscale + brightness filter",x+50,y+30);
	text("press 2 to see the blur effect",x+50,y+60);
	text("press 3 to see the color conversion effect",x+50,y+90);
	text("press 4 to see the pixelated effect",x+50,y+120);
	text("use the sliders to control the intensity of the thresholds",x,y+160);
	
	text("press the toggle extensions button to access the extensions grid",x+50,y+200);
	text("press the toggle threshold color to see the threshold in colors",x+50,y+230);
}