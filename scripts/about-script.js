let hotspots;

document.addEventListener("DOMContentLoaded", function() {
    hotspots = document.querySelectorAll(".hotspot");
    hotspots.forEach(hotspot => {
        hotspot.addEventListener("click", function() {
            const id = this.id;
            // Handle hotspot click
        });
    });
});
