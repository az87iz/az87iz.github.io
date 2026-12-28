function BudgetValues() {

	// Name for the visualisation to appear in the menu bar.
	this.name = 'Economic Growth- Fishing 2015-2019';

	// Each visualisation must have a unique ID with no special
	// characters.
	this.id = 'fishing-annual-values';

	// Names for each axis.
	this.xAxisLabel = 'Years';
	this.yAxisLabel = '%';


	this.budgetValues = [];

	// Property to represent whether data has been loaded.
	this.loaded = false;

	// Preload the data. This function is called automatically by the
	// gallery when a visualisation is added.
	this.preload = function () {
		var self = this;
		this.data = loadTable(
			'./data/Eco-Growth/fishingdata.csv', 'csv', 'header',
			// Callback function to set the value

			// this.loaded to true.
			function (table) {
				self.loaded = true;
			});

	};

	this.setup = function () {
		// Font defaults.
		textSize(11);
		numberOfRows = this.data.getRowCount();
		numberOfColumns = this.data.getColumnCount();

		// Create restart button
		this.restartButton = createButton('Refresh');
		this.restartButton.position(1000, 20);
		this.restartButton.mousePressed(this.restartAnimation.bind(this));

		this.restartAnimation();
	};

	this.restartAnimation = function () {
		this.frameCount = 0;
	};

	this.destroy = function () {
		if (this.restartButton) {
			this.restartButton.remove();
		}
	};

	this.draw = function () {
		if (!this.loaded) {
			console.log('Data not yet loaded');
			return;
		}

		// ... existing code for drawing axes and labels ...

		//determine highest value
		var maxValue = Math.max(Math.abs(min(this.budgetValues)), Math.abs(max(this.budgetValues)));

		// Calculate the zero line position
		var zeroLineY = map(0, -maxValue, maxValue, 400, 100);

		// Animation variables
		var animationDuration = 200; // Number of frames for animation
		if (!this.frameCount) this.frameCount = 0;
		this.frameCount++;

		for (var i = 0; i < numberOfRows; i++) {
			//place years
			fill(0);
			text(this.data.getString(i, 0), i * 50 + 60, 420);

			//pull numbers
			this.budgetValues[i] = parseFloat(this.data.getString(i, 1));

			//calculate bar height and position
			var targetBarHeight = map(Math.abs(this.budgetValues[i]), 0, maxValue, 0, 150);
			var currentBarHeight = min(targetBarHeight, (targetBarHeight * this.frameCount) / animationDuration);
			var barY = this.budgetValues[i] >= 0 ? zeroLineY - currentBarHeight : zeroLineY;

			//draw graph
			fill("orange");
			rect(i * 50 + 60, barY, 25, currentBarHeight);
		}

		// Draw zero line
		stroke(0);
		line(50, zeroLineY, 620, zeroLineY);

		// Draw y-axis labels
		noStroke();
		fill(0);
		for (var k = -maxValue; k <= maxValue; k += maxValue / 4) {
			var y = map(k, -maxValue, maxValue, 400, 100);
			text(k.toFixed(1), 20, y);
			// Draw tick marks
			line(45, y, 55, y);
		}

		// Check for hover and draw tooltip
		for (var i = 0; i < numberOfRows; i++) {
			var barY = this.budgetValues[i] >= 0 ? zeroLineY - map(Math.abs(this.budgetValues[i]), 0, maxValue, 0, 150) : zeroLineY;
			var barHeight = map(Math.abs(this.budgetValues[i]), 0, maxValue, 0, 150);

			if (mouseX > i * 50 + 60 && mouseX < i * 50 + 85 && mouseY > min(barY, zeroLineY) && mouseY < max(barY + barHeight, zeroLineY)) {
				// Draw tooltip
				fill(0);
				rect(mouseX, mouseY - 30, 70, 20);
				fill(255);
				textAlign(CENTER, CENTER);
				text(this.budgetValues[i].toFixed(2) + "%", mouseX + 35, mouseY - 20);
				textAlign(LEFT, BASELINE); // Reset text alignment
			}
		}
	}
}