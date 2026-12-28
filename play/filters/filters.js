// filters.js //
// basic image filters and pixel manipulation //

//Grayscale with 20% brightness increase
function grayscaleBrightness(srcImg) {
	let img = srcImg.get();
	img.loadPixels();
	for (let i = 0; i< img.pixels.length; i += 4) {
		let gray = (img.pixels[i] + img.pixels[i + 1] + img.pixels[i + 2]) / 3;
		gray = Math.min(255, gray * 1.2);
		img.pixels[i] = img.pixels[i + 1] = img.pixels[i + 2] = gray;
	}
	img.updatePixels();
	return img;
}

//isolate a single channel (0=R, 1=G, 2=B)
function isolateChannel(srcImg, channelIndex) {
	let img = srcImg.get();
	img.loadPixels();
	for (let i = 0; i< img.pixels.length; i += 4) {
		let val = img.pixels[i + channelIndex];
		img.pixels[i] = img.pixels[i+1] = img.pixels[i+2] = 0;
		img.pixels[i+ channelIndex] = val;
	}
	img.updatePixels();
	
	return img;
}

// threshold on a single RGB channel
function thresholdChannelColor(srcImg, channelIndex, thresholdVal) {
	srcImg.loadPixels();
	let out = createImage(srcImg.width, srcImg.height);
	out.loadPixels();
	
	for (let i = 0; i < srcImg.pixels.length ; i += 4) {
		const r = srcImg.pixels[i];
		const g = srcImg.pixels[i + 1];
		const b = srcImg.pixels[i + 2];
		const v = [r,g,b][channelIndex];
		
		if (thresholdColored) {
			//colored mode. this shows pure rgb if above threshold
			if (channelIndex === 0 && v > thresholdVal) {
				out.pixels[i] = 255; // Red
			} else {
				out.pixels[i] = 0;
			}
			
			if (channelIndex === 1 && v > thresholdVal) {
				out.pixels[i + 1] = 255; // Green
			} else {
				out.pixels[i + 1] = 0;
			}
			
			if (channelIndex === 2 && v > thresholdVal) {
				out.pixels[i + 2] = 255; // Blue
			} else {
				out.pixels[i + 2] = 0;
			}
		} else {
			// black and white mode
			let bw;
			if (v > thresholdVal) {
				bw = 255;
			} else {
				bw = 0;
			}
			out.pixels[i] = bw;
			out.pixels[i + 1] = bw;
			out.pixels[i + 2] = bw;
		}
		
		out.pixels[i + 3] = 255;
	}
	
	out.updatePixels();
	return out;
}

// pixelation effect (grayscale + brightness + block averaging)
function pixelate(srcImg, blocksX = 32, blocksY = 24) {
	let gray = grayscaleBrightness(srcImg);
	let out = createImage(gray.width, gray.height);
	gray.loadPixels();
	out.loadPixels();
	
	let blockW = floor(gray.width / blocksX);
	let blockH = floor(gray.height / blocksY);
	
	for (let y = 0; y< gray.height; y += blockH) {
		for (let x = 0; x < gray.width; x += blockW) {
			let sum = 0, count = 0;
			
			// average intensity in block
			for (let by = 0; by < blockH; by++) {
				for (let bx = 0; bx < blockW; bx++) {
					let px = (x + bx + (y + by) * gray.width) * 4;
					if (px < gray.pixels.length) {
						sum += gray.pixels[px];
						count++;
					}
				}
			}
			
			let avg = sum / count;
			
			//fill the block
			for (let by = 0; by < blockH; by++) {
				for (let bx = 0; bx < blockW; bx++) {
					let px = (x + bx + (y + by) * gray.width) * 4;
					if (px < out.pixels.length) {
						out.pixels[px] = out.pixels[px+1] = out.pixels[px+2] = avg;
						out.pixels[px+3] = 255;
					}
				}
			}
		}
	
	}
	
	out.updatePixels();
	return out;
}