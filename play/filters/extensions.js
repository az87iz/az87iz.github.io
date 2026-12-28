// extensions.js //

// main draw function for the extensions mode
function drawExtensions() {
	extensionItems = [];
	let webcam = createImage(CELL_W, CELL_H);
	webcam.copy(cam, 0, 0, cam.width, cam.height, 0, 0, CELL_W, CELL_H);

	// Add all the filters
	extensionItems.push({
		img: cartoonify(webcam),
		label: "Cartoonify",
		row: 0,
		col: 0
	});
	extensionItems.push({
		img: asciiFilter(webcam),
		label: "ASCII Art",
		row: 0,
		col: 1
	});
	extensionItems.push({
		img: sepiaFilter(webcam),
		label: "Sepia",
		row: 1,
		col: 0
	});
	extensionItems.push({
		img: invertFilter(webcam),
		label: "Invert",
		row: 1,
		col: 1
	});
	extensionItems.push({
		img: edgeDetect(webcam),
		label: "Edge Detection",
		row: 2,
		col: 0
	});

	// thermal camera
	let thermal = thermalFilter(webcam);
	extensionItems.push({
		img: thermal.img,
		label: "Thermal Camera",
		row: 2,
		col: 1
	});
	updateHeatGraph(thermal.avgHeat);

	// renders the grid of extensions
	for (let i = 0; i < extensionItems.length; i++) {
		const item = extensionItems[i];
		const gx = PADDING + item.col * (CELL_W + PADDING);
		const gy = PADDING + item.row * (CELL_H + 40);

		image(item.img, gx, gy, CELL_W, CELL_H);
		noStroke();
		fill(255);
		textSize(12);
		textAlign(CENTER, TOP);
		text(item.label, gx + CELL_W / 2, gy + CELL_H + 5);
	}

	// draw the heat graph at the bottom
	drawHeatGraph(PADDING, height - 200, 600, 150);
}

// filter implementations //
// creates a cartoon effect
function cartoonify(srcImg) {
	let img = srcImg.get();
	img.loadPixels();
	for (let i = 0; i < img.pixels.length; i += 4) {
		img.pixels[i] = Math.floor(img.pixels[i] / 64) * 64;
		img.pixels[i + 1] = Math.floor(img.pixels[i + 1] / 64) * 64;
		img.pixels[i + 2] = Math.floor(img.pixels[i + 2] / 64) * 64;
	}
	img.updatePixels();

	let edges = createImage(img.width, img.height);
	edges.loadPixels();
	for (let y = 1; y < img.height - 1; y++) {
		for (let x = 1; x < img.width - 1; x++) {
			let i = 4 * (y * img.width + x);
			let c = (img.pixels[i] + img.pixels[i + 1] + img.pixels[i + 2]) / 3;
			let cR = (img.pixels[i + 4] + img.pixels[i + 5] + img.pixels[i + 6]) / 3;
			let cD = (img.pixels[i + img.width * 4] + img.pixels[i + img.width * 4 + 1] + img.pixels[i + img.width * 4 + 2]) / 3;
			let diff = Math.abs(c - cR) + Math.abs(c - cD);
			let val;
			if (diff > 40) {
				val = 0;
			} else {
				val = 255;
			}
			
			edges.pixels[i] = val;
			edges.pixels[i+  1]= val;
			edges.pixels[i + 2] = val;
			edges.pixels[i + 3] = 255;
		}
	}
	edges.updatePixels();

	img.loadPixels();
	edges.loadPixels();
	for (let i = 0; i < img.pixels.length; i += 4) {
		if (edges.pixels[i] === 0) {
			img.pixels[i] = img.pixels[i + 1] = img.pixels[1 + 2] = 0;
		}
	}
	img.updatePixels();
	return img;
}

// create ASCII symbols that replace face/background features
function asciiFilter(srcImg) {
	let img = srcImg.get();
	img.loadPixels();
	textSize(6);
	textAlign(CENTER, CENTER);
	let out = createGraphics(img.width, img.height);
	out.background(0);
	out.fill(255);
	let chars = "@%#*+=-:. ";
	for (let y = 0; y < img.height; y += 6) {
		for (let x = 0; x < img.width; x += 6) {
			let i = (y * img.width + x) * 4;
			let bright = (img.pixels[i] + img.pixels[i + 1] + img.pixels[i + 2]) / 3;
			let index = floor(map(bright, 0, 255, chars.length - 1, 0));
			out.text(chars[index], x, y);
		}
	}
	return out;

}
// creates a sepia filter effect
function sepiaFilter(srcImg) {
	let img = srcImg.get();
	img.loadPixels();
	for (let i = 0; i < img.pixels.length; i += 4) {
		let r = img.pixels[i];
		let g = img.pixels[i + 1];
		let b = img.pixels[i + 2];
		img.pixels[i] = min(255, r * 0.393 + g * 0.769 + b * 0.189);
		img.pixels[i + 1] = min(255, r * 0.349 + g * 0.686 + b * 0.168);
		img.pixels[i + 2] = min(255, r * 0.272 + g * 0.534 + b * 0.131);
	}
	img.updatePixels();
	return img;
}

// inverts the colors 
function invertFilter(srcImg) {
	let img = srcImg.get();
	img.filter(INVERT);
	return img;
}

function edgeDetect(srcImg) {
	let img = grayscaleBrightness(srcImg);
	let out = createImage(img.width, img.height);
	img.loadPixels();
	out.loadPixels();
	for (let y = 1; y < img.height - 1; y++) {
		for (let x = 1; x < img.width - 1; x++) {
			let i = 4 * (y * img.width + x);
			let c = img.pixels[i];
			let cR = img.pixels[i + 4];
			let cD = img.pixels[i + img.width * 4];
			let diff = Math.abs(c - cR) + Math.abs(c - cD);
			
			let val;
			if (diff > 40) {
				val = 255;
			} else {
				val = 0;
			}
			
			out.pixels[i] = val;
			out.pixels[i+1] = val;
			out.pixels[i+2] = val;
			out.pixels[i+3] = 255;

		}
	}
	out.updatePixels();
	return out;
}

// thermal filter 
function thermalFilter(srcImg) {
	let img = srcImg.get();
	img.loadPixels();
	let total = 0,
		count = 0;
	for (let i = 0; i < img.pixels.length; i += 4) {
		let avg = (img.pixels[i] + img.pixels[i + 1] + img.pixels[i + 2]) / 3;
		total += avg;
		count++;
		let t = map(avg, 0, 255, 0, 1);
		let r = constrain(255 * t, 0, 255);
		let g = constrain(255 * sin(PI * t), 0, 255);
		let b = constrain(255 * (1 - t), 0, 255);
		img.pixels[i] = r;
		img.pixels[i + 1] = g;
		img.pixels[i + 2] = b;
	}
	img.updatePixels();
	let avgHeat = total / count;
	return {
		img,
		avgHeat
	};
}


function updateHeatGraph(avgHeat) {
	let smoothHeat = avgHeat;
	if (heatValues.length > 0) {
		let last = heatValues[heatValues.length - 1];
		smoothHeat = (last * 0.7) + (avgHeat * 0.3);
	}
	heatValues.push(smoothHeat);
	if (heatValues.length > maxSamples) {
		heatValues.shift();
	}
}

// this creates a heat graph that reflects the output of the thermal filter
function drawHeatGraph(x, y, w, h) {
	fill(20);
	noStroke();
	rect(x, y, w, h);
	if (heatValues.length < 2) return;
	let minVal = Math.min(...heatValues);
	let maxVal = Math.max(...heatValues);
	let range = maxVal - minVal || 1;
	noStroke();
	beginShape();
	for (let i = 0; i < heatValues.length; i++) {
		let px = map(i, 0, maxSamples - 1, x, x + w);
		let py = map(heatValues[i], minVal, maxVal, y + h, y);
		let c = lerpColor(color(0, 0, 255), color(255, 0, 0), (heatValues[i] - minVal) / range);
		fill(c);
		vertex(px, py);
	}
	vertex(x + w, y + h);
	vertex(x, y + h);
	endShape(CLOSE);
	noFill();
	beginShape();
	for (let i = 0; i < heatValues.length; i++) {
		let px = map(i, 0, maxSamples - 1, x, x + w);
		let py = map(heatValues[i], minVal, maxVal, y + h, y);
		let c = lerpColor(color(0, 255, 0), color(255, 0, 0), (heatValues[i] - minVal) / range);
		stroke(c);
		vertex(px, py);
	}
	endShape();
	noStroke();
	fill(255);
	textSize(12);
	textAlign(LEFT, TOP);
	text("Heat Level Graph", x + 5, y + 5);
	let latest = heatValues[heatValues.length - 1].toFixed(1);
	textAlign(RIGHT, TOP);
	text("Current: " + latest, x + w - 5, y + 5);
}
