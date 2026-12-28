// conversions.js//
// containss the color space conversions and thresholding //

// this function converts the original RGB to HSV
function convertToHSV(srcImg) {
	let out = createImage(srcImg.width, srcImg.height);
	srcImg.loadPixels();
	out.loadPixels();
	for (let i = 0; i< srcImg.pixels.length; i+=4) {
		let r = srcImg.pixels[i] / 255,
			g = srcImg.pixels[i+1] / 255,
			b = srcImg.pixels[i+2] / 255;
		let maxVal = Math.max(r,g,b),
			minVal = Math.min(r,g,b),
			delta = maxVal - minVal;
		let H = 0,
			S = 0,
			V = maxVal;
		if (maxVal !== 0) S = delta / maxVal;
		if (delta !== 0) {
			if (r === maxVal) H = (g-b) / delta;
			else if (g === maxVal) H = 2 + (b - r) / delta;
			else H = 4 + (r - g) / delta;
			H *= 60;
			if (H < 0) H+= 360;
		}
		out.pixels[i] = map(H,0,360,0,255);
		out.pixels[i + 1] = S * 255;
		out.pixels[i + 2] = V * 255;
		out.pixels[i + 3] = 255;
	}
	out.updatePixels();
	return out;
}

// this function converts the original RGB to LAB
function convertToLab(srcImg) {
	let img = srcImg.get();
	img.loadPixels();
	
	for (let i =0; i< img.pixels.length; i+=4) {
		
		// step 1: normalize rgb
		let r = img.pixels[i] / 255;
		let g = img.pixels[i+1] / 255;
		let b = img.pixels[i+2] / 255;
		
		//step 2: gamma correction sRGB to linear RGB
		if (r <= 0.04045) {
			r = r / 12.92;
		} else {
			r = pow((r + 0.055) / 1.055, 2.4);
		}
		
		if (g <= 0.04045) {
			g = g / 12.92;
		} else {
			g = pow((g + 0.055) / 1.055, 2.4);
		}
		
		if (b <= 0.04045) {
			b = b / 12.92;
		} else {
			b = pow((b + 0.055) / 1.055, 2.4);
		}
		
		//step 3: convert to XYZ (D65)
		let X = (r * 0.4124 + g * 0.3576 + b * 0.1805) / 0.95047;
		let Y = (r * 0.2126 + g * 0.7152 + b * 0.0722) / 1.00000;
		let Z = (r * 0.0193 + g * 0.1192 + b * 0.9505) / 1.08883;
		
		// step 4: lab helper function
		function f(t) {
			if (t > 0.008856) {
				return Math.cbrt(t);
			} else {
				return 7.787 * t + 16 / 166;
			}
		}
		
		let fx = f(X);
		let fy = f(Y);
		let fz = f(Z);
		
		// step 5: CIELab values
		let L = (116 * fy - 16);
		let A = 500 * (fx - fy);
		let B = 200 * (fy - fz);
		
		// step 6: map to 0 to 255 for display
		img.pixels[i] = map(L,0,100,0,255);
		img.pixels[i+1] = map(A,-128,127,0,255);
		img.pixels[i+2] = map(B,-128,127,0,255);
		img.pixels[i+3] = 255;
	}
	
	img.updatePixels();
	return img;
	
}

// threshold function using the HSV value channel
function thresholdFromHSV(srcImg, thresh) {
	let hsvImg = convertToHSV(srcImg);
	hsvImg.loadPixels();
	
	for (let i = 0; i< hsvImg.pixels.length; i += 4) {
		let v = hsvImg.pixels[i+2];
		let pass = v >= thresh;
		
		if (thresholdColored) {
			if (!pass) {
				// hide pixel
				hsvImg.pixels[i] = hsvImg.pixels[i+1];
				hsvImg.pixels[i + 2] = 0;
			}
		} else {
			let bw;
			if (pass) {
				bw = 255;
			} else {
				bw = 0;
			}
			hsvImg.pixels[i] = hsvImg.pixels[i + 1] =
			hsvImg.pixels[i + 2] = bw;
		}
	}
	
	hsvImg.updatePixels();
	return hsvImg;
}

// threshold function usinf lab lightness
function thresholdFromLab(srcImg, thresh) {
	let labImg = convertToLab(srcImg);
	labImg.loadPixels();
	
	for (let i = 0; i< labImg.pixels.length; i += 4) {
		let L = labImg.pixels[i];
		let pass = L >= thresh;
		
		if (thresholdColored) {
			if (!pass) {
				// hide pixel
				labImg.pixels[i] = labImg.pixels[i+1];
				labImg.pixels[i + 2] = 0;
			}
		} else {
			let bw;
			if (pass) {
				bw = 255;
			} else {
				bw = 0;
			}
			
			labImg.pixels[i] = labImg.pixels[i + 1] =
			labImg.pixels[i + 2] = bw;
		}
	}
	
	labImg.updatePixels();
	return labImg;
}