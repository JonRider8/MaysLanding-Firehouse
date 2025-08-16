let hotspots, currentHotSpot, apparatusItems, currentApparatus, aboutSectionButtons, yearButtons;

// Initialize hotspots and currentHotSpot on DOMContentLoaded
document.addEventListener("DOMContentLoaded", function() {
    //console.log("Main DOMContentLoaded event fired");
    
    // Check for URL parameters to determine which section to show
    const urlParams = new URLSearchParams(window.location.search);
    const section = urlParams.get('section');
    
    //console.log("URL section parameter:", section);
    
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

    // Initialize page navigation properly
    initializePageNavigation();
    
    // Initialize button text on page load
    updateNavigationButtonText();
    
    // Initialize lightbox functionality
    initializeLightbox();

    // Initialize years drag scroll functionality
    initializeYearsDragScroll();
});

// Page navigation functionality - WORKING VERSION
function initializePageNavigation() {
    const prevButton = document.querySelector('.prev-page');
    const nextButton = document.querySelector('.next-page');
    
    /*
    console.log("Initializing page navigation:", {
        prevButton: !!prevButton,
        nextButton: !!nextButton
    });
    
    if (!prevButton || !nextButton) {
        console.log("Page navigation buttons not found");
        return;
    }
        */
    
    // Remove any existing event listeners by cloning and replacing
    const newPrevButton = prevButton.cloneNode(true);
    const newNextButton = nextButton.cloneNode(true);
    prevButton.parentNode.replaceChild(newPrevButton, prevButton);
    nextButton.parentNode.replaceChild(newNextButton, nextButton);
    
    // Add click event listeners
    newPrevButton.addEventListener('click', function() {
        //console.log("Previous button clicked");
        changeToAdjacentSection('prev');
    });
    
    newNextButton.addEventListener('click', function() {
        //console.log("Next button clicked");
        changeToAdjacentSection('next');
    });
}

// === SECTION CHANGE FUNCTIONS ===

function changeToAdjacentSection(direction) {
    const currentInfo = document.querySelector(".current-info");
    const apparatus = document.querySelector(".apparatus");
    const history = document.querySelector(".history");
    
    const sectionsArr = [currentInfo, apparatus, history];
    const sectionNames = ['company-info', 'apparatus', 'history'];
    
    // Find the currently visible section
    let currentSectionIndex = -1;
    for (let i = 0; i < sectionsArr.length; i++) {
        if (sectionsArr[i] && sectionsArr[i].style.display === "block") {
            currentSectionIndex = i;
            break;
        }
    }
    
    //console.log(`Current section index: ${currentSectionIndex}`);
    
    if (currentSectionIndex === -1) {
        //console.log("No current section found, defaulting to company-info");
        currentSectionIndex = 0;
    }
    
    // Calculate new section index with circular navigation
    let newSectionIndex;
    if (direction === 'prev') {
        newSectionIndex = currentSectionIndex > 0 ? currentSectionIndex - 1 : sectionNames.length - 1;
    } else {
        newSectionIndex = currentSectionIndex < sectionNames.length - 1 ? currentSectionIndex + 1 : 0;
    }
    
    //console.log(`Moving from section ${currentSectionIndex} to section ${newSectionIndex} (${sectionNames[newSectionIndex]})`);
    
    // Use existing showSectionFromDropdown function to change sections
    showSectionFromDropdown(sectionNames[newSectionIndex]);
}

// Function to show section based on dropdown selection
function showSectionFromDropdown(sectionName) {
    //console.log(`showSectionFromDropdown called with: ${sectionName}`);
    
    const currentInfo = document.querySelector(".current-info");
    const apparatus = document.querySelector(".apparatus");
    const history = document.querySelector(".history");
    
    /*
    console.log("Element selection results:", {
        currentInfo: !!currentInfo,
        apparatus: !!apparatus, 
        history: !!history
    });
    */
    
    // Hide all sections first
    if (currentInfo) {
        currentInfo.style.display = "none";
        //console.log("Hidden current-info");
    }
    if (apparatus) {
        apparatus.style.display = "none";
        //console.log("Hidden apparatus");
    }
    if (history) {
        history.style.display = "none";
        //console.log("Hidden history");
    }
    
    // Show the selected section
    switch (sectionName) {
        case "company-info":
            if (currentInfo) {
                currentInfo.style.display = "block";
                //console.log("Showing current-info");
            }
            break;
        case "apparatus":
            if (apparatus) {
                apparatus.style.display = "block";
                //console.log("Showing apparatus");
            }
            break;
        case "history":
            if (history) {
                history.style.display = "block";
                //console.log("Showing history");
            }
            break;
        default:
            // Default to company info
            if (currentInfo) {
                currentInfo.style.display = "block";
                //console.log("Showing default current-info");
            }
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
        
       //console.log(`Updated buttons - Prev: ${sectionNames[prevIndex]}, Next: ${sectionNames[nextIndex]}`);
    }
}

// Mobile menu functionality for about page
document.addEventListener('DOMContentLoaded', function() {
    //console.log("About page mobile menu initialization starting");
    
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenuOverlay = document.getElementById('mobile-menu-overlay');
    
    /*console.log("Mobile menu elements found:", {
        mobileMenuBtn: !!mobileMenuBtn,
        mobileMenuOverlay: !!mobileMenuOverlay
    });
    */

    // Toggle mobile menu
    if (mobileMenuBtn && mobileMenuOverlay) {
        mobileMenuBtn.addEventListener('click', function() {
            //console.log("Mobile menu button clicked");
            mobileMenuBtn.classList.toggle('active');
            mobileMenuOverlay.classList.toggle('active');
            
            // Prevent body scrolling when menu is open
            if (mobileMenuOverlay.classList.contains('active')) {
                document.body.style.overflow = 'hidden';
                //console.log("Mobile menu opened");
            } else {
                document.body.style.overflow = '';
                //console.log("Mobile menu closed");
            }
        });
        
        // Handle dropdown navigation clicks
        const dropdownLinks = document.querySelectorAll('.dropdown-content a');
        //console.log(`Found ${dropdownLinks.length} dropdown links`);
        
        dropdownLinks.forEach(link => {
            link.addEventListener('click', function(e) {
                e.preventDefault(); // Prevent page navigation
                
                const url = new URL(this.href);
                const section = url.searchParams.get('section');
                
                //console.log(`Dropdown link clicked for section: ${section}`);
                
                if (section) {
                    showSectionFromDropdown(section);
                    // Update URL without page reload
                    window.history.pushState({}, '', this.href);
                }
            });
        });
        
        // Close menu when clicking on overlay
        mobileMenuOverlay.addEventListener('click', function(e) {
            if (e.target === mobileMenuOverlay) {
                mobileMenuBtn.classList.remove('active');
                mobileMenuOverlay.classList.remove('active');
                document.body.style.overflow = '';
            }
        });
        
        // Close menu when clicking on menu links
        const menuLinks = mobileMenuOverlay.querySelectorAll('a');
        menuLinks.forEach(link => {
            link.addEventListener('click', function() {
                mobileMenuBtn.classList.remove('active');
                mobileMenuOverlay.classList.remove('active');
                document.body.style.overflow = '';
            });
        });
    }
    
    // Handle window resize
    window.addEventListener('resize', function() {
        if (window.innerWidth > 768) {
            // Reset mobile menu state on larger screens
            if (mobileMenuBtn && mobileMenuOverlay) {
                mobileMenuBtn.classList.remove('active');
                mobileMenuOverlay.classList.remove('active');
                document.body.style.overflow = '';
            }
        }
    });
});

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

// About page specific functionality
// Handle section navigation from URL parameters
function handleSectionNavigation() {
    const urlParams = new URLSearchParams(window.location.search);
    const section = urlParams.get('section');
    
    if (section) {
        const sectionElement = document.getElementById(section);
        if (sectionElement) {
            sectionElement.scrollIntoView({ behavior: 'smooth' });
        }
    }
}

// Initialize section navigation
handleSectionNavigation();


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
    //console.log(`Current apparatus changed to: ${itemId}`); // Debug log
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
    
    //console.log(`Processing itemId: ${itemId}`);

    // First, hide all info items
    infoArr.forEach(item => {
        if (item) {
            item.style.display = 'none';
        }
    });

    // Then show only the selected item
    switch (itemId) {
        case 'ladder-18-15':
            //console.log("Showing ladder");
            if (ladder) {
                ladder.style.display = "block";
            } else {
                console.log("Ladder element not found!");
            }
            break;
        case "engine-18-12":
            //console.log("Showing engine");
            if (engine) {
                engine.style.display = "block";
            } else {
                console.log("Engine element not found!");
            }
            break;
        case "squad-18-16":
            //console.log("Showing squad");
            if (squad) {
                squad.style.display = "block";
            } else {
                console.log("Squad element not found!");
            }
            break;
        case "tanker-18-19":
            //console.log("Showing tanker");
            if (tanker) {
                tanker.style.display = "block";
            } else {
                console.log("Tanker element not found!");
            }
            break;
        case "cascade-18-17":
            //console.log("Showing cascade");
            if (cascade) {
                cascade.style.display = "block";
            } else {
                console.log("Cascade element not found!");
            }
            break;
        case "car-18-10":
            //console.log("Showing car1");
            if (car1) {
                car1.style.display = "block";
            } else {
                console.log("Car1 element not found!");
            }
            break;
        case "car-18-11":
            //console.log("Showing car2");
            if (car2) {
                car2.style.display = "block";
            } else {
                console.log("Car2 element not found!");
            }
            break;
        case "truck-tbd":
            //console.log("Showing tbd");
            if (tbd) {
                tbd.style.display = "block";
            } else {
                console.log("TBD element not found!");
            }
            break;
        default:
            //console.log(`No content available for apparatus item: ${itemId}`);
            break;
    }

    //console.log(`Finished processing ${itemId}`);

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
                          clickedImage.closest('.history') ||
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

// History timeline functionality - removed duplicate event listeners
// Event listeners are already set up in the DOMContentLoaded handler above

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
    
    // Ensure the element has scrollable content
    const hasOverflow = yearsUl.scrollWidth > yearsUl.clientWidth;
    console.log(`Years UL - ScrollWidth: ${yearsUl.scrollWidth}, ClientWidth: ${yearsUl.clientWidth}, HasOverflow: ${hasOverflow}`);
    
    // Mouse events
    yearsUl.addEventListener('mousedown', (e) => {
        // Only enable drag if there's overflow
        if (!hasOverflow) return;
        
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
        const walk = (x - startX) * 1.5; // Slightly reduced scroll speed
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
        const walk = (x - startX) * 1.5;
        yearsUl.scrollLeft = scrollLeft - walk;
    });    
    
    // Prevent text selection during drag
    yearsUl.addEventListener('selectstart', (e) => {
        e.preventDefault();
    });    
    
    console.log("Years drag scroll functionality initialized");
}    

