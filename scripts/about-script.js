let hotspots, currentHotSpot, apparatusItems, currentApparatus;

// Initialize hotspots and currentHotSpot on DOMContentLoaded
document.addEventListener("DOMContentLoaded", function() {
    //console.log('Initializing hotspots'); // Debug log
    // Select all elements with the class 'hotspot'
    hotspots = document.querySelectorAll(".hotspot");
    hotspots.forEach(hotspot => {
        hotspot.addEventListener("click", function() {
            const id = this.id;
            changeCurrentHotSpot(id);
        });
    });
    //console.log(`Found ${hotspots.length} hotspots`); // Debug log
    // Set the first hotspot as the current one
    if (hotspots.length > 0) {
        currentHotSpot = document.querySelector(".current-hotspot");
        if (currentHotSpot) {
            //console.log(`Current hotspot initialized: ${currentHotSpot.id}`); // Debug log
        }
    }
    // Initialize apparatus items
    apparatusItems = document.querySelectorAll(".apparatus-item");
    apparatusItems.forEach(item => {
        item.addEventListener("click", function() {
            const id = this.id;
            changeApparatusItem(id);
        });
    });
    // Initialize the first apparatus item as the current one
    if (apparatusItems.length > 0) {
        currentApparatus = document.querySelector(".current-apparatus");
        if (currentApparatus) {
            //console.log(`Current apparatus initialized: ${currentApparatus.id}`); // Debug log
        }
    }
});


// Function to change the current hotspot
function changeCurrentHotSpot(newHotSpotId) {
    if (currentHotSpot) {
        //console.log(`Changing current hotspot from ${currentHotSpot.id} to ${newHotSpotId}`); // Debug log
        currentHotSpot.classList.remove("current-hotspot"); 
    }
    currentHotSpot = document.getElementById(newHotSpotId);
    if (currentHotSpot) {
        currentHotSpot.classList.add("current-hotspot");
    }
    //console.log(`Current hotspot changed to: ${newHotSpotId}`); // Debug log
    updateContentForHotspot(newHotSpotId);
}

// Function to update content based on the current hotspot
function updateContentForHotspot(hotspotId) {
    //console.log(`Updating content for hotspot: ${hotspotId}`); // Debug log
    const currentInfo = document.querySelector(".current-info");
    const apparatus = document.querySelector(".apparatus");
    const history = document.querySelector(".history");

    switch (hotspotId) {
        case "left-firetruck":
            currentInfo.style.display = "block";
            apparatus.style.display = "none";
            history.style.display = "none";
            break; 
        case "middle-firetruck":
            currentInfo.style.display = "none";
            apparatus.style.display = "block";
            history.style.display = "none";
            break;
        case "right-firetruck":
            currentInfo.style.display = "none";
            apparatus.style.display = "none";
            history.style.display = "block";
            break;
        default:
            console.log(`No content available for hotspot: ${hotspotId}`); // Debug log
            currentInfo.style.display = "none";
            apparatus.style.display = "none";
            history.style.display = "none";
            break;
    }
}

function changeApparatusItem(itemId) {
    if (currentApparatus) {
        currentApparatus.classList.remove("current-apparatus");
    }
    currentApparatus = document.getElementById(itemId);
    if (currentApparatus) {
        currentApparatus.classList.add("current-apparatus");
    }
    updateContentForApparatus(itemId);
}

// Function to update content based on the current apparatus item
function updateContentForApparatus(itemId) {
    //console.log(`Updating content for apparatus item: ${itemId}`); // Debug log
    const ladder = document.querySelector("#ladder-18-15");
    const engine = document.querySelector("#engine-18-12");
    const squad = document.querySelector("#squad-18-16");
    const tanker = document.querySelector("#tanker-18-19");
    const cascade = document.querySelector("#cascade-18-17");
    const car1 = document.querySelector("#car-18-10");
    const car2 = document.querySelector("#car-18-11");
    switch (itemId) {
        case ladder:
            ladder.style.display = "block";
            engine.style.display = "none";
            squad.style.display = "none";
            tanker.style.display = "none";
            cascade.style.display = "none";
            car1.style.display = "none";
            car2.style.display = "none";
            break;
        case "middle-apparatus":
            ladder.style.display = "none";
            engine.style.display = "block";
            squad.style.display = "none";
            tanker.style.display = "none";
            cascade.style.display = "none";
            car1.style.display = "none";
            car2.style.display = "none";
            break;
            break;
        case "right-apparatus":
            currentInfo.style.display = "none";
            apparatus.style.display = "none";
            history.style.display = "block";
            break;
        default:
            console.log(`No content available for apparatus item: ${itemId}`); // Debug log
            currentInfo.style.display = "none";
            apparatus.style.display = "none";
            history.style.display = "none";
            break;
    }
}
