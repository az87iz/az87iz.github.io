//constructor function to draw a
function Needles() {
    //name of the visualisation
    this.name = "Dials";

    // Each visualisation must have a unique ID with no special
    // characters.
    this.id = 'dials-temperature-bahrain';

    //how large is the arc of the needle plot.
    var minAngle = PI + PI / 10;
    var maxAngle = TWO_PI - PI / 10;
    //var theta=null;

    this.plotsAcross = 2;
    this.plotsDown = 2;
    
    var test;

    //frquencies used by the energyfunction to retrieve a value
    //for each plot.
    this.frequencyBins = ["tempmax", "humidity", "uvindex","conditions"];

    // Property to represent whether data has been loaded.
    this.loaded = false;
    
    this.preload = function () {
        var self = this;
        this.data = loadTable(
            './data/dials/bh-weather-data.csv', 'csv', 'header',
            // Callback function to set the value
            // this.loaded to true.
            function (table) {
                self.loaded = true;
            });
    };

    this.setup = function () {
        if (!this.loaded) {
            console.log('Data not yet loaded');
            return;
        }
        
    var dates = this.data.getColumn("datetime");
   
    //create a select DOM element
    this.select = createSelect();
    
    //set select position
    this.select.position(760,40);
        
    for(let i=0;i<dates.length;i++) {
        this.select.option(dates[i]);
    }
        
    };
    
this.destroy = function() {
    this.select.remove();
};
    
    //resize the plots sizes when the screen is resized.
    this.onResize = function () {
        this.pad = width / 20;
        this.plotWidth = (width - this.pad) / this.plotsAcross;
        this.plotHeight = (height - this.pad) / this.plotsDown;
        this.dialRadius = (this.plotWidth - this.pad) / 2 - 5;
    };
    
    //call onResize to set initial values when the object is created
    this.onResize();

    // draw the plots to the screen
    this.draw = function () {
        
        var selectedDate = this.select.value();
        
        var currentBin = 0;
                
        push();
        fill('brown');
        //nested for loop to place plots in 2*2 grid.
        for (var i = 0; i < this.plotsDown; i++) {
            for (var j = 0; j < this.plotsAcross; j++) {
                // Calculate the size and position of the plots
                var x = j * this.plotWidth + this.pad;
                var y = i * this.plotHeight + this.pad;
                var w = this.plotWidth - this.pad * 2;
                var h = this.plotHeight - this.pad * 2;


                // Draw a rectangle at that location and size
                ellipse(x+200, y+90, w-20, h+99);

                // Add ticks to the graph
                this.ticks(x + w / 2, y + h, this.frequencyBins[currentBin]);
                currentBin = currentBin % (this.frequencyBins.length-1);
                
                //console.log("currentBin", currentBin);

                // Get energy for the current frequency
                var energy = this.data.getColumn(this.frequencyBins[currentBin]);
               

                // Add the needle
                
                let minEnergy = min(energy);
                let maxEnergy = max(energy);
                
               
                test = this.data.findRow(selectedDate,'datetime');
               
                this.needle(test.getString(this.frequencyBins[currentBin]), x + w / 2, y + h, minEnergy, maxEnergy);
                
                stroke(0);
                 textSize(22);
                text(test.getString('tempmax') + " degrees", 220, 110);
                text(test.getString('humidity') + " percent", 700, 110);
                text(test.getString('uvindex') + " mW/m2", 220, 410);
                text(test.getString('conditions'), 700, 410);
             
                
                
                currentBin++;
            }
        }

        pop();
    };

    /*
     *draws a needle to an individual plot
     *@param energy: The energy for the current frequency
     *@param centreX: central x coordinate of the plot rectangle
     *@param bottomY: The bottom y coordinate of the plot rectangle
     */
    this.needle = function (energy, centreX, bottomY, minE, maxE) {
        var theta=0;
        push();
        stroke('yellow');
        //translate so 0 is at the bottom of the needle
        translate(centreX, bottomY);
        //map the energy to the angle for the plot
        //console.log("energy", energy);
        theta = map(energy, minE, maxE, minAngle, maxAngle);
        //calculate x and y coorindates from angle for the length of needle
        //console.log("theta", theta);
        var x = this.dialRadius * cos(theta);
        var y = this.dialRadius * sin(theta);
        //draw the needle
        //console.log(x,y);
        //line(0, 0, 200, 200);
        y += 40;
        line(0, 0, random(x-5, x+5), y);
        pop();
    };

    /*
     *draw the graph ticks on an indivisual plot
     *@param centreX: central x coordinate of the plot rectangle
     *@param bottomY: The bottom y coordinate of the plot rectangle
     *@param freqLabel: Label denoting the frequency of the plot
     */
    this.ticks = function (centreX, bottomY, freqLabel) {
        // 8 ticks from pi to 2pi
        var nextTickAngle = minAngle;
        push();
        stroke('#333333');
        fill('#333333');
        translate(centreX, bottomY);
        //draw the semi circle for the botttom of the needle
        arc(0, 0, 20, 20, PI, 2 * PI);
        textAlign(CENTER);
        textSize(12);
        text(freqLabel, 0, -(this.plotHeight / 2));

        for (var i = 0; i < 9; i++) {
            //for each tick work out the start and end coordinates of
            //based on its angle from the needle's origin.
            var x = this.dialRadius * cos(nextTickAngle);
            var x1 = (this.dialRadius - 5) * cos(nextTickAngle);

            var y = (this.dialRadius) * sin(nextTickAngle);
            var y1 = (this.dialRadius - 5) * sin(nextTickAngle);

            line(x, y, x1, y1);
            nextTickAngle += PI / 10;
        }
        pop();
    };

}