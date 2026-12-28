// face.js file
// Face detection and effects inside the face (bounding box)

// this function apply face effects based on key pressed
function applyFaceEffect(faceImg, effectType) {
	if (effectType === 1) {
		return grayscaleBrightness(faceImg); // grayscale filter
	}
	if (effectType === 2) {
		let out = faceImg.get();
		out.filter(BLUR, 3);
		return out; // blur effect
	}
	if (effectType === 3) return convertToLab(faceImg); // lab effect
	if (effectType === 4) return pixelate(faceImg, 5, 5); // pixelate effect
	
	return faceImg; // default ( no effect)
}

// applys the effect inside a detected face region (ROI)
function applyEffectInBox(fullImg, roi, effectType) {
	if (!roi) return fullImg;
	let roiImg = fullImg.get(roi.x,roi.y,roi.w,roi.h);
	roiImg = applyFaceEffect(roiImg, effectType);
	fullImg.copy(roiImg,0,0,roi.w,roi.h,roi.x,roi.y,roi.w,roi.h);
	return fullImg;
}

// keyboard shortcuts for switching face effects
function keyPressed() {
	if (key === '0') currentFaceEffect = 0; // toggles normal webcam image
	if (key === '1') currentFaceEffect = 1; // toggles grayscale + 20% brightness
	if (key === '2') currentFaceEffect = 2; // toggles blur effect
	if (key === '3') currentFaceEffect = 3; // toggles color conversion
	if (key === '4') currentFaceEffect = 4; // toggles pixelated filter
}