function UKEatingHabits() {
    // Name for the visualisation to appear in the menu bar.
  this.name = 'UK Eating Habits';

  // Each visualisation must have a unique ID with no special
  // characters.
  this.id = 'uk-eating-habits';

   
  // Preload the data. This function is called automatically by the
  // gallery when a visualisation is added.
    
 var waffles = [];
	
 var waffle;

  this.loaded = false;
  this.preload = function() {
    var self = this;
    this.data = loadTable(
      './data/food/eatingData.csv', 'csv', 'header',
      // Callback function to set the value
      // this.loaded to true.
      function(table) {
        self.loaded = true;
      });

  };

  this.setup = function() {
     var days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday",
		"Sunday"
	];

	var values = ['Take-away', 'Cooked from fresh', 'Ready meal', 'Ate out',
		'Skipped meal', 'Left overs'
	]
      
    
    for(var i=0;i<days.length;i++){
        if(i<4){ //top waffles
           waffles.push(new Waffle(20+i*220,20,200,200,10,10,this.data,days[i],values));    
        } else { //bottom waffles
            waffles.push(new Waffle(120+ (i-4)*220,240,200,200,10,10,this.data,days[i],values));
            //i-4 to go back to start of screen
        }
     
    }
  };

  this.destroy = function() {
  };

  this.draw = function() {
    if (!this.loaded) {
      console.log('Data not yet loaded');
      return;
    }
    for(var i=0;i<waffles.length;i++){
     waffles[i].draw();
    }
    
    for(var i=0;i<waffles.length;i++){
            waffles[i].checkMouse(mouseX,mouseY);       
    }
}
}