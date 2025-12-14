let /*hotspots, currentHotSpot,*/ apparatusItems, currentApparatus, /*aboutSectionButtons,*/ yearButtons;

// Initialize hotspots and currentHotSpot on DOMContentLoaded
// Polyfill for URLSearchParams if not available
if (typeof window.URLSearchParams === 'undefined') {
    window.URLSearchParams = function(search) {
        if (!(this instanceof window.URLSearchParams)) {
            return new window.URLSearchParams(search);
        }
        const params = {};
        search = typeof search === 'string' ? search : '';
        search.replace(/^\?/, '').split('&').forEach(function(pair) {
            if (pair) {
                var parts = pair.split('=');
                params[decodeURIComponent(parts[0])] = decodeURIComponent(parts[1] || '');
            }
        });
        this.get = function(key) { return params[key]; };
    };
}

document.addEventListener('DOMContentLoaded', function() {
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
    apparatusItems = document.querySelectorAll('.apparatus-item');
    apparatusItems.forEach(item => {
        item.addEventListener('click', function() {
            const id = this.id;
            changeApparatusItem(id);
        });
    });
    
    // Initialize the first apparatus item as the current one
    if (apparatusItems.length > 0) {
        currentApparatus = document.querySelector('.current-apparatus');
        if (currentApparatus) {
            //console.log(`Current apparatus initialized: ${currentApparatus.id}`); // Debug log
        }
    }
    
    // Initialize year timeline buttons
    yearButtons = document.querySelectorAll('.years li');
    yearButtons.forEach(button => {
        button.addEventListener('click', function() {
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

    // Load chief info for about page
    fetchChiefForAbout();

    // Load apparatus data and update background images
    loadApparatusData();
});

// Fetch all apparatus data and update the about page apparatus items with database images
async function loadApparatusData() {
    try {
        const response = await fetch('/api/apparatus/names');
        if (!response.ok) {
            console.error('Failed to fetch apparatus names:', response.status);
            return;
        }
        const json = await response.json();
        if (!json.success || !Array.isArray(json.names)) {
            console.error('Invalid apparatus names response');
            return;
        }

        // For each apparatus name, fetch its details and update the UI
        for (const name of json.names) {
            try {
                const detailsResp = await fetch(`/api/apparatus/details?name=${encodeURIComponent(name)}`);
                if (!detailsResp.ok) continue;
                
                const detailsJson = await detailsResp.json();
                if (!detailsJson.success || !detailsJson.apparatus) continue;
                
                const apparatus = detailsJson.apparatus;
                
                // Find the corresponding apparatus item element by matching the name
                // Convert apparatus name to ID format (e.g., "Ladder 18-15" -> "ladder-18-15")
                const elementId = name.toLowerCase().replace(/\s+/g, '-');
                const apparatusElement = document.getElementById(elementId);
                
                if (apparatusElement && apparatus.main_image) {
                    // Set the background image
                    apparatusElement.style.backgroundImage = `url('${apparatus.main_image}')`;
                    apparatusElement.style.backgroundSize = 'cover';
                    apparatusElement.style.backgroundPosition = 'center';
                    apparatusElement.style.backgroundRepeat = 'no-repeat';
                    
                    console.log(`Updated ${elementId} with image: ${apparatus.main_image}`);
                }

                // Update the apparatus info description if it exists
                if (apparatus.description) {
                    const infoElement = document.getElementById(`${elementId}-info`);
                    if (infoElement) {
                        // Find or create the description paragraph
                        let descParagraph = infoElement.querySelector('.apparatus-description');
                        if (!descParagraph) {
                            // Create new paragraph and insert after the title
                            descParagraph = document.createElement('div');
                            descParagraph.className = 'apparatus-description';
                            const title = infoElement.querySelector('.apparatus-title');
                            if (title && title.nextSibling) {
                                infoElement.insertBefore(descParagraph, title.nextSibling);
                            } else if (title) {
                                title.parentNode.insertBefore(descParagraph, title.nextSibling);
                            } else {
                                infoElement.insertBefore(descParagraph, infoElement.firstChild);
                            }
                        }
                        // Set the HTML description from database
                        descParagraph.innerHTML = apparatus.description;
                        console.log(`Updated ${elementId}-info with description`);
                    }
                }

                // Update gallery images for this apparatus
                if (apparatus.id) {
                    try {
                        const galleryResp = await fetch(`/api/apparatus/gallery/${apparatus.id}`);
                        if (galleryResp.ok) {
                            const galleryJson = await galleryResp.json();
                            console.log(`Gallery response for ${name} (id: ${apparatus.id}):`, galleryJson);
                            if (galleryJson.success && Array.isArray(galleryJson.gallery) && galleryJson.gallery.length > 0) {
                                const infoElement = document.getElementById(`${elementId}-info`);
                                console.log(`Looking for element with id: ${elementId}-info`, 'Found:', !!infoElement);
                                if (infoElement) {
                                    // Remove existing Gallery h4 if it exists (to avoid duplicates)
                                    const existingGalleryHeadings = infoElement.querySelectorAll('h4');
                                    existingGalleryHeadings.forEach(h4 => {
                                        if (h4.textContent.trim() === 'Gallery') {
                                            h4.remove();
                                        }
                                    });
                                    
                                    // Remove existing lightbox images that are direct children
                                    const existingDirectImages = Array.from(infoElement.children).filter(child => 
                                        child.tagName === 'IMG' && child.classList.contains('lightbox')
                                    );
                                    existingDirectImages.forEach(img => img.remove());
                                    
                                    // Find or create the gallery container
                                    let galleryContainer = infoElement.querySelector('.apparatus-gallery');
                                    if (!galleryContainer) {
                                        // Create gallery section
                                        galleryContainer = document.createElement('div');
                                        galleryContainer.className = 'apparatus-gallery';
                                        
                                        const galleryTitle = document.createElement('h4');
                                        galleryTitle.textContent = 'Gallery';
                                        galleryContainer.appendChild(galleryTitle);
                                        
                                        infoElement.appendChild(galleryContainer);
                                    } else {
                                        // Clear existing gallery images (keep the title)
                                        const existingImages = galleryContainer.querySelectorAll('img.lightbox');
                                        existingImages.forEach(img => img.remove());
                                    }
                                    
                                    // Add gallery images from database
                                    galleryJson.gallery.forEach(item => {
                                        const img = document.createElement('img');
                                        img.className = 'lightbox';
                                        img.src = item.image_url;
                                        img.alt = item.alt_text || name;
                                        galleryContainer.appendChild(img);
                                    });
                                    
                                    console.log(`Updated ${elementId}-info with ${galleryJson.gallery.length} gallery images`);
                                    
                                    // Re-initialize lightbox for new images
                                    initializeLightbox();
                                }
                            } else {
                                console.log(`No gallery images found for ${name} (id: ${apparatus.id})`);
                            }
                        }
                    } catch (galleryErr) {
                        console.error(`Error loading gallery for ${name}:`, galleryErr);
                    }
                }
            } catch (err) {
                console.error(`Error loading apparatus details for ${name}:`, err);
            }
        }
    } catch (err) {
        console.error('Error loading apparatus data:', err);
    }
}

// Fetch chief info for public about page and update DOM
async function fetchChiefForAbout() {
    try {
        const resp = await fetch('/api/chief-info');
        if (!resp.ok) return;
        const data = await resp.json();
        if (!data.success || !data.chief) return;
        const chief = data.chief;

        // Update image
        const img = document.querySelector('.chief-section .chief-image');
        if (img && chief.image_url) {
            img.src = chief.image_url;
            img.alt = chief.alt_text || img.alt;
        }

        // Update name
        const nameEl = document.querySelector('.chief-section #chief-name');
        if (nameEl) {
            nameEl.textContent = chief.name ? `Chief: ${chief.name}` : nameEl.textContent;
        }

        // Update bio (assume first <p> inside .chief-content is the bio)
        const bioP = document.querySelector('.chief-section .chief-content p');
        if (bioP) {
            bioP.textContent = chief.bio || bioP.textContent;
        }
    } catch (err) {
        console.error('Error fetching chief info for about page:', err);
    }
}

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
    const currentInfo = document.querySelector('.current-info');
    const apparatus = document.querySelector('.apparatus');
    const history = document.querySelector('.history');

    const sectionsArr = [currentInfo, apparatus, history];
    const sectionNames = ['company-info', 'apparatus', 'history'];
    
    // Find the currently visible section
    let currentSectionIndex = -1;
    for (let i = 0; i < sectionsArr.length; i++) {
        if (sectionsArr[i] && sectionsArr[i].style.display === 'block') {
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

    const currentInfo = document.querySelector('.current-info');
    const apparatus = document.querySelector('.apparatus');
    const history = document.querySelector('.history');

    /*
    console.log("Element selection results:", {
        currentInfo: !!currentInfo,
        apparatus: !!apparatus, 
        history: !!history
    });
    */
    
    // Hide all sections first
    if (currentInfo) {
        currentInfo.style.display = 'none';
        //console.log("Hidden current-info");
    }
    if (apparatus) {
        apparatus.style.display = 'none';
        //console.log("Hidden apparatus");
    }
    if (history) {
        history.style.display = 'none';
        //console.log("Hidden history");
    }
    
    // Show the selected section
    switch (sectionName) {
        case 'company-info':
            if (currentInfo) {
                currentInfo.style.display = 'block';
                //console.log("Showing current-info");
            }
            break;
        case 'apparatus':
            if (apparatus) {
                apparatus.style.display = 'block';
                //console.log("Showing apparatus");
            }
            break;
        case 'history':
            if (history) {
                history.style.display = 'block';
                //console.log("Showing history");
            }
            break;
        default:
            // Default to company info
            if (currentInfo) {
                currentInfo.style.display = 'block';
                //console.log("Showing default current-info");
            }
            break;
    }
    
    // Update button text after changing section
    updateNavigationButtonText();
}

// Function to update navigation button text based on current section
function updateNavigationButtonText() {
    const prevButton = document.querySelector('.prev-page');
    const nextButton = document.querySelector('.next-page');

    if (!prevButton || !nextButton) return;

    const currentInfo = document.querySelector('.current-info');
    const apparatus = document.querySelector('.apparatus');
    const history = document.querySelector('.history');
    
    const sectionNames = ['Company Info', 'Apparatus', 'History'];
    let currentSectionIndex = -1;
    
    // Determine current section
    if (currentInfo && currentInfo.style.display === 'block') {
        currentSectionIndex = 0;
    } else if (apparatus && apparatus.style.display === 'block') {
        currentSectionIndex = 1;
    } else if (history && history.style.display === 'block') {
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
        currentApparatus.classList.remove('current-apparatus');
    }
    currentApparatus = document.getElementById(itemId);
    if (currentApparatus) {
        currentApparatus.classList.add('current-apparatus');
    }
    //console.log(`Current apparatus changed to: ${itemId}`); // Debug log
    updateContentForApparatus(itemId);
}

// Function to update content based on the current apparatus item
function updateContentForApparatus(itemId) {
    //console.log(`Updating content for apparatus item: ${itemId}`); // Debug log
    const ladder = document.querySelector('#ladder-18-15-info');
    const engine = document.querySelector('#engine-18-12-info');
    const squad = document.querySelector('#squad-18-16-info');
    const tanker = document.querySelector('#tanker-18-19-info');
    const cascade = document.querySelector('#cascade-18-17-info');
    const car1 = document.querySelector('#car-18-10-info');
    const car2 = document.querySelector('#car-18-11-info');
    const tbd = document.querySelector('#truck-tbd-info');

    const apparatusInfo = document.querySelector('.apparatus-info');
    apparatusInfo.style.display = 'block';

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
                ladder.style.display = 'block';
            } else {
                console.log('Ladder element not found!');
            }
            break;
        case 'engine-18-12':
            //console.log("Showing engine");
            if (engine) {
                engine.style.display = 'block';
            } else {
                console.log('Engine element not found!');
            }
            break;
        case 'squad-18-16':
            //console.log("Showing squad");
            if (squad) {
                squad.style.display = 'block';
            } else {
                console.log('Squad element not found!');
            }
            break;
        case 'tanker-18-19':
            //console.log("Showing tanker");
            if (tanker) {
                tanker.style.display = 'block';
            } else {
                console.log('Tanker element not found!');
            }
            break;
        case 'cascade-18-17':
            //console.log("Showing cascade");
            if (cascade) {
                cascade.style.display = 'block';
            } else {
                console.log('Cascade element not found!');
            }
            break;
        case 'car-18-10':
            //console.log("Showing car1");
            if (car1) {
                car1.style.display = 'block';
            } else {
                console.log('Car1 element not found!');
            }
            break;
        case 'car-18-11':
            //console.log("Showing car2");
            if (car2) {
                car2.style.display = 'block';
            } else {
                console.log('Car2 element not found!');
            }
            break;
        case 'truck-tbd':
            //console.log("Showing tbd");
            if (tbd) {
                tbd.style.display = 'block';
            } else {
                console.log('TBD element not found!');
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

    //console.log('Lightbox functionality initialized');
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
    allImages.forEach((img) => {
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
    const allYearDetails = document.querySelectorAll('.year-details');
    allYearDetails.forEach(detail => {
        detail.style.display = 'none';
        detail.classList.remove('active');
    });    
    
    // Remove active class from all year buttons
    const allYearButtons = document.querySelectorAll('.years li');
    allYearButtons.forEach(button => {
        button.classList.remove('active');
    });

    // Show 1890s by default
    const year1890sButton = document.querySelector('#year-1890s');
    const year1890sDetails = document.querySelector('.year-details[id="year-1890s"]');
    
    if (year1890sButton) {
        year1890sButton.classList.add('active');
    }
    
    if (year1890sDetails) {
        year1890sDetails.style.display = 'block';
        year1890sDetails.classList.add('active');
    }

    //console.log('History timeline initialized with 1890s as default');
}

// History timeline functionality - removed duplicate event listeners
// Event listeners are already set up in the DOMContentLoaded handler above

// Function to change the active year in the timeline
function changeActiveYear(yearId) {
    // Remove active class from all year buttons
    const allYearButtons = document.querySelectorAll('.years li');
    allYearButtons.forEach(button => {
        button.classList.remove('active');
    });    
    
    // Hide all year details
    const allYearDetails = document.querySelectorAll('.year-details');
    allYearDetails.forEach(detail => {
        detail.style.display = 'none';
        detail.classList.remove('active');
    });

    // Add active class to clicked year button
    const clickedButton = document.querySelector(`#${yearId}`);
    if (clickedButton) {
        clickedButton.classList.add('active');
    }    
    
    // Show corresponding year details (find by matching ID)
    const yearDetails = document.querySelector(`.year-details[id="${yearId}"]`);
    if (yearDetails) {
        yearDetails.style.display = 'block';
        yearDetails.classList.add('active');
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
    
    //console.log('Years drag scroll functionality initialized');
}    

