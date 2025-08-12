let hotspots, currentHotSpot, apparatusItems, current    // Initialize drag functionality for years timeline
    initializeYearsDragScroll();
    
    // Set 1890s as the default active year
    initializeHistoryTimeline();
    
    // Initialize lightbox functionality
    initializeLightbox();
    
    // Handle URL parameter to show specific sectionus, aboutSectionButtons, yearButtons;

// Initialize hotspots and currentHotSpot on DOMContentLoaded
document.addEventListener("DOMContentLoaded", function() {
    // Check for URL parameters to determine which section to show
    const urlParams = new URLSearchParams(window.location.search);
    const section = urlParams.get('section');
    
    /*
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
    */
    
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
    
    // Initialize year timeline buttons
    yearButtons = document.querySelectorAll(".years li");
    yearButtons.forEach(button => {
        button.addEventListener("click", function() {
            const yearId = this.id;
            changeActiveYear(yearId);
        });
    });
    
    // Initialize drag functionality for years timeline
    initializeYearsDragScroll();
    
    // Set 1894 as the default active year
    initializeHistoryTimeline();
    
    // Handle URL parameter to show specific section
    if (section) {
        showSectionFromDropdown(section);
    } else {
        // Default to showing company info
        showSectionFromDropdown('company-info');
    }

    // Initialize about section buttons
    aboutSectionButtons = document.querySelectorAll(".page-select button");
    aboutSectionButtons.forEach(button => {
        button.addEventListener("click", function() {
            const buttonClass = this.className;
            console.log(`Changing section - Button Class: ${buttonClass}`);
            changeShownSection(buttonClass);
        });
    });
    
    // Initialize button text on page load
    updateNavigationButtonText();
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
    
    // Update button text after changing section
    updateNavigationButtonText();
}

// Function to update navigation button text based on current section
function updateNavigationButtonText() {
    const prevButton = document.querySelector(".prev-page");
    const nextButton = document.querySelector(".next-page");
    
    if (!prevButton || !nextButton) return;
    
    const currentInfo = document.querySelector(".current-info");
    const apparatus = document.querySelector(".apparatus");
    const history = document.querySelector(".history");
    
    const sectionNames = ['Company Info', 'Apparatus', 'History'];
    let currentSectionIndex = -1;
    
    // Determine current section
    if (currentInfo && currentInfo.style.display === "block") {
        currentSectionIndex = 0;
    } else if (apparatus && apparatus.style.display === "block") {
        currentSectionIndex = 1;
    } else if (history && history.style.display === "block") {
        currentSectionIndex = 2;
    }
    
    if (currentSectionIndex >= 0) {
        // Calculate prev and next section names with circular navigation
        const prevIndex = currentSectionIndex > 0 ? currentSectionIndex - 1 : sectionNames.length - 1;
        const nextIndex = currentSectionIndex < sectionNames.length - 1 ? currentSectionIndex + 1 : 0;
        
        // Update button text
        prevButton.textContent = `← ${sectionNames[prevIndex]}`;
        nextButton.textContent = `${sectionNames[nextIndex]} →`;
        
        console.log(`Updated buttons - Prev: ${sectionNames[prevIndex]}, Next: ${sectionNames[nextIndex]}`);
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

// === APPARATUS FUNCTIONS ===

// Function to change the current apparatus item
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
            infoArr.forEach(item => {
                item.style.display = 'none';
            });
            break;
    }

    // Hide all info items except the one corresponding to the selected itemId
    infoArr.forEach(item => {
        if (item && item.id !== itemId + '-info') {
            item.style.display = 'none';
        }
    });

};


// ===== LIGHTBOX FUNCTIONALITY =====

function initializeLightbox() {
    // Get all lightbox images
    const lightboxImages = document.querySelectorAll('.lightbox');
    
    lightboxImages.forEach(image => {
        image.addEventListener('click', function() {
            openLightbox(this);
        });
    });
    
    console.log("Lightbox functionality initialized");
}

function openLightbox(clickedImage) {
    // Find the parent container to get all related images
    const parentContainer = clickedImage.closest('.apparatus-info > div') || 
                          clickedImage.closest('.year-details') || 
                          clickedImage.parentElement;
    
    const allImages = parentContainer.querySelectorAll('.lightbox');
    
    // Create lightbox modal if it doesn't exist
    let modal = document.querySelector('.lightbox-modal');
    if (!modal) {
        modal = createLightboxModal();
        document.body.appendChild(modal);
    }
    
    // Clear previous content
    modal.innerHTML = `
        <span class="lightbox-close">&times;</span>
        <img class="lightbox-main-image" src="${clickedImage.src}" alt="${clickedImage.alt}">
        <div class="lightbox-thumbnails"></div>
    `;
    
    const mainImage = modal.querySelector('.lightbox-main-image');
    const thumbnailsContainer = modal.querySelector('.lightbox-thumbnails');
    const closeBtn = modal.querySelector('.lightbox-close');
    
    // Create thumbnails for all images
    allImages.forEach((img, index) => {
        const thumbnail = document.createElement('img');
        thumbnail.src = img.src;
        thumbnail.alt = img.alt;
        thumbnail.className = 'lightbox-thumbnail';
        
        // Mark the clicked image as active
        if (img === clickedImage) {
            thumbnail.classList.add('active');
        }
        
        // Add click event to thumbnail
        thumbnail.addEventListener('click', function() {
            // Update main image
            mainImage.src = this.src;
            mainImage.alt = this.alt;
            
            // Update active thumbnail
            modal.querySelectorAll('.lightbox-thumbnail').forEach(thumb => {
                thumb.classList.remove('active');
            });
            this.classList.add('active');
        });
        
        thumbnailsContainer.appendChild(thumbnail);
    });
    
    // Close button functionality
    closeBtn.addEventListener('click', closeLightbox);
    
    // Close when clicking outside the image
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            closeLightbox();
        }
    });
    
    // Close with Escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            closeLightbox();
        }
    });
    
    // Show the modal
    modal.classList.add('active');
    document.body.style.overflow = 'hidden'; // Prevent background scrolling
}

function createLightboxModal() {
    const modal = document.createElement('div');
    modal.className = 'lightbox-modal';
    return modal;
}

function closeLightbox() {
    const modal = document.querySelector('.lightbox-modal');
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = ''; // Restore scrolling
        
        // Clean up event listeners
        document.removeEventListener('keydown', arguments.callee);
    }
}

// === SECTION CHANGE FUNCTIONS ===

function changeShownSection(buttonId) {
    const currentInfo = document.querySelector(".current-info");
    const apparatus = document.querySelector(".apparatus");
    const history = document.querySelector(".history");

    const sectionsArr = [currentInfo, apparatus, history];
    const sectionNames = ['company-info', 'apparatus', 'history'];
    
    // Find the currently visible section
    const currentSectionIndex = sectionsArr.findIndex(section => 
        section && section.style.display === "block"
    );    
    
    console.log(`Current section index: ${currentSectionIndex}`); // Debug log

    let newSectionIndex = currentSectionIndex;

    // Determine new section based on button clicked
    if (buttonId === 'prev-page') {
        newSectionIndex = currentSectionIndex > 0 ? currentSectionIndex - 1 : sectionsArr.length - 1;
        console.log(`Previous page - moving to section: ${sectionNames[newSectionIndex]}`);
    } else if (buttonId === 'next-page') {
        newSectionIndex = currentSectionIndex < sectionsArr.length - 1 ? currentSectionIndex + 1 : 0;
        console.log(`Next page - moving to section: ${sectionNames[newSectionIndex]}`);
    } else {
        console.log(`Unknown button: ${buttonId}`);
        return;
    }    

    // Use the existing showSectionFromDropdown function for consistency
    showSectionFromDropdown(sectionNames[newSectionIndex]);
}    

// ===== HISTORY TIMELINE FUNCTIONS =====

// Function to initialize the history timeline with 1890s as default
function initializeHistoryTimeline() {
    // Hide all year details first
    const allYearDetails = document.querySelectorAll(".year-details");
    allYearDetails.forEach(detail => {
        detail.style.display = "none";
        detail.classList.remove("active");
    });    
    
    // Remove active class from all year buttons
    const allYearButtons = document.querySelectorAll(".years li");
    allYearButtons.forEach(button => {
        button.classList.remove("active");
    });    
    
    // Show 1890s by default
    const year1890sButton = document.querySelector("#year-1890s");
    const year1890sDetails = document.querySelector('.year-details[id="year-1890s"]');
    
    if (year1890sButton) {
        year1890sButton.classList.add("active");
    }    
    
    if (year1890sDetails) {
        year1890sDetails.style.display = "block";
        year1890sDetails.classList.add("active");
    }    
    
    console.log("History timeline initialized with 1890s as default");
}    

// Function to change the active year in the timeline
function changeActiveYear(yearId) {
    // Remove active class from all year buttons
    const allYearButtons = document.querySelectorAll(".years li");
    allYearButtons.forEach(button => {
        button.classList.remove("active");
    });    
    
    // Hide all year details
    const allYearDetails = document.querySelectorAll(".year-details");
    allYearDetails.forEach(detail => {
        detail.style.display = "none";
        detail.classList.remove("active");
    });    
    
    // Add active class to clicked year button
    const clickedButton = document.querySelector(`#${yearId}`);
    if (clickedButton) {
        clickedButton.classList.add("active");
    }    
    
    // Show corresponding year details (find by matching ID)
    const yearDetails = document.querySelector(`.year-details[id="${yearId}"]`);
    if (yearDetails) {
        yearDetails.style.display = "block";
        yearDetails.classList.add("active");
        console.log(`Showing details for: ${yearId}`);
    } else {
        console.log(`No details found for: ${yearId}`);
    }    
    
    console.log(`Active year changed to: ${yearId}`);
}    

// ===== YEARS TIMELINE DRAG SCROLL FUNCTIONALITY =====

function initializeYearsDragScroll() {
    const yearsUl = document.querySelector('.years ul');
    if (!yearsUl) return;
    
    let isDragging = false;
    let startX;
    let scrollLeft;
    
    // Mouse events
    yearsUl.addEventListener('mousedown', (e) => {
        isDragging = true;
        startX = e.pageX - yearsUl.offsetLeft;
        scrollLeft = yearsUl.scrollLeft;
        yearsUl.style.cursor = 'grabbing';
        e.preventDefault();
    });    
    
    yearsUl.addEventListener('mouseleave', () => {
        isDragging = false;
        yearsUl.style.cursor = 'grab';
    });    
    
    yearsUl.addEventListener('mouseup', () => {
        isDragging = false;
        yearsUl.style.cursor = 'grab';
    });    
    
    yearsUl.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        e.preventDefault();
        const x = e.pageX - yearsUl.offsetLeft;
        const walk = (x - startX) * 2; // Increase scroll speed
        yearsUl.scrollLeft = scrollLeft - walk;
    });    
    
    // Touch events for mobile
    yearsUl.addEventListener('touchstart', (e) => {
        isDragging = true;
        startX = e.touches[0].pageX - yearsUl.offsetLeft;
        scrollLeft = yearsUl.scrollLeft;
    });    
    
    yearsUl.addEventListener('touchend', () => {
        isDragging = false;
    });    
    
    yearsUl.addEventListener('touchmove', (e) => {
        if (!isDragging) return;
        e.preventDefault();
        const x = e.touches[0].pageX - yearsUl.offsetLeft;
        const walk = (x - startX) * 2;
        yearsUl.scrollLeft = scrollLeft - walk;
    });    
    
    // Prevent text selection during drag
    yearsUl.addEventListener('selectstart', (e) => {
        e.preventDefault();
    });    
    
    console.log("Years drag scroll functionality initialized");
}    

