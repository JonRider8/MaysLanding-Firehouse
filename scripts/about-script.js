let hotspots, currentHotSpot;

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