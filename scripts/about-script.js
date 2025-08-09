let hotspots, currentHotSpot, apparatusItems, currentApparatus;

// Initialize hotspots and currentHotSpot on DOMContentLoaded
document.addEventListener("DOMContentLoaded", function() {
    // Check for URL parameters to determine which section to show
    const urlParams = new URLSearchParams(window.location.search);
    const section = urlParams.get('section');
    
    // Initialize hotspots
    hotspots = document.querySelectorAll(".hotspot");
    hotspots.forEach(hotspot => {
        hotspot.addEventListener("click", function() {
            const id = this.id;
            changeCurrentHotSpot(id);
        });
    });
    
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
    
    // Handle URL parameter to show specific section
    if (section) {
        showSectionFromDropdown(section);
    } else {
        // Default to showing company info
        showSectionFromDropdown('company-info');
    }
});

// Function to show section based on dropdown selection
function showSectionFromDropdown(sectionName) {
    const currentInfo = document.querySelector(".current-info");
    const apparatus = document.querySelector(".apparatus");
    const history = document.querySelector(".history");
    
    // Hide all sections first
    if (currentInfo) currentInfo.style.display = "none";
    if (apparatus) apparatus.style.display = "none";
    if (history) history.style.display = "none";
    
    // Show the selected section
    switch (sectionName) {
        case "company-info":
            if (currentInfo) currentInfo.style.display = "block";
            break;
        case "apparatus":
            if (apparatus) apparatus.style.display = "block";
            break;
        case "history":
            if (history) history.style.display = "block";
            break;
        default:
            // Default to company info
            if (currentInfo) currentInfo.style.display = "block";
            break;
    }
}

/*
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
*/

function changeApparatusItem(itemId) {
    if (currentApparatus) {
        currentApparatus.classList.remove("current-apparatus");
    }
    currentApparatus = document.getElementById(itemId);
    if (currentApparatus) {
        currentApparatus.classList.add("current-apparatus");
    }
    console.log(`Current apparatus changed to: ${itemId}`); // Debug log
    updateContentForApparatus(itemId);
}

// Function to update content based on the current apparatus item
function updateContentForApparatus(itemId) {
    //console.log(`Updating content for apparatus item: ${itemId}`); // Debug log
    const ladder = document.querySelector("#ladder-18-15-info");
    const engine = document.querySelector("#engine-18-12-info");
    const squad = document.querySelector("#squad-18-16-info");
    const tanker = document.querySelector("#tanker-18-19-info");
    const cascade = document.querySelector("#cascade-18-17-info");
    const car1 = document.querySelector("#car-18-10-info");
    const car2 = document.querySelector("#car-18-11-info");
    const tbd = document.querySelector("#truck-tbd-info");

    const apparatusInfo = document.querySelector(".apparatus-info");
    apparatusInfo.style.display = "block";

    const infoArr = [ladder, engine, squad, tanker, cascade, car1, car2, tbd];

    switch (itemId) {
        case 'ladder-18-15':
            ladder.style.display = "block";
            break;
        case "engine-18-12":
            engine.style.display = "block";
            break;
        case "squad-18-16":
            squad.style.display = "block";
            break;
        case "tanker-18-19":
            tanker.style.display = "block";
            break;
        case "cascade-18-17":
            cascade.style.display = "block";
            break;
        case "car-18-10":
            car1.style.display = "block";
            break;
        case "car-18-11":
            car2.style.display = "block";
            break;
        case "truck-tbd":
            tbd.style.display = "block";
            break;
        default:
            console.log(`No content available for apparatus item: ${itemId}`); // Debug log
            ladder.style.display = "none";
            engine.style.display = "none";
            squad.style.display = "none";
            tanker.style.display = "none";
            cascade.style.display = "none";
            car1.style.display = "none";
            car2.style.display = "none";
            apparatusInfo.style.display = "none";
            break;
    }

    // Hide all info items except the one corresponding to the selected itemId
    infoArr.forEach(item => {
        if (item && item.id !== itemId + '-info') {
            item.style.display = 'none';
        }
    });

}
