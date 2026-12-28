function Waffle(x, y, width, height, boxes_across, boxes_down, table, columnHeading, possibleValues) { //whole diagram

    var x = x;
    var y = y;
    var height = height;
    var width = width;
    var boxes_down = boxes_down;
    var boxes_across = boxes_across;

    var column = table.getColumn(columnHeading); //all values under specified column heading (day): ate out, take away, etc...
    var possibleValues = possibleValues; //exhausted range of values, as column only has specific subset values

    var colours = ["red", "green", "blue", "purple", "yellow", "orange"];

    var categories = [];
    var boxes = [];

    function categoryLocation(categoryName) {
        for (var i = 0; i < categories.length; i++) {
            if (categoryName == categories[i].name) {
                return i;
            }
        }

        return -1; //-1 indicates unsuccessful
    }

    function addCategories() {
        for (var i = 0; i < possibleValues.length; i++) {

            categories.push({
                "name": possibleValues[i],
                "count": 0, //number of people responded with particular answer
                "colour": colours[i % colours.length],

            }) //object
        }

        for (var i = 0; i < column.length; i++) {

            var catLocation = categoryLocation(column[i]);
            //EXTENSION: if ==-1, display error message category not found in array
            if (catLocation != -1) {
                categories[catLocation].count++;
            }
        }

        //iterate over the categories and add proportions
        for (var i = 0; i < categories.length; i++) {
            categories[i].boxes = round((categories[i].count / column.length) * (boxes_down * boxes_across)); // % * x * y

        }
    }

    function addBoxes() {
        var currentCategory = 0;
        var currentCategoryBox = 0; //for each category

        var boxWidth = width / boxes_across;
        var boxHeight = height / boxes_down;

        for (var i = 0; i < boxes_down; i++) { //row by row
            boxes.push([]);
            for (var j = 0; j < boxes_across; j++) { //column by column
                if (currentCategoryBox == categories[currentCategory].boxes) { //if reached full number of  boxes for category, move on to next category
                    currentCategoryBox = 0;
                    currentCategory++;
                }
                boxes[i].push(new Box(x + (j * boxWidth), y + (i * boxHeight), boxWidth, boxHeight, categories[currentCategory]));
                currentCategoryBox++;
            }
        }
    }

    //add categories
    addCategories();

    //add boxes
    addBoxes();

    this.draw = function () {
        //draw waffle diagram
        for (var i = 0; i < boxes.length; i++) { //outer array

            for (var j = 0; j < boxes[i].length; j++) { //inner array
                if (boxes[i][j].category != undefined) {
                    boxes[i][j].draw();
                }

            }
        }
    }

    this.checkMouse = function (mouseX, mouseY) { //check all boxes to see if mouse is over
        for (var i = 0; i < boxes.length; i++) {
            for (var j = 0; j < boxes[i].length; j++) {
                if(boxes[i][j].category != undefined){
                var mouseOver = boxes[i][j].mouseOver(mouseX, mouseY);
                if (mouseOver != false) {
                    push();
                    fill(0);
                    textSize(20);
                    var tWidth = textWidth(mouseOver);
                    textAlign(LEFT, TOP);
                    rect(mouseX, mouseY, tWidth + 20, 40);
                    fill(255);
                    text(mouseOver, mouseX + 10, mouseY + 10);
                    pop();
                    break; //if found mouse over box, break stop looking (reduced CPU load)
                }
            }
            }
        }
    }

}