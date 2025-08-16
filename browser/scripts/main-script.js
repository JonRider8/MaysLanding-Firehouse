// Multi-carousel functionality
let carousels = {};

// Function to show a specific slide for a specific carousel
function showSlide(index, carouselId) {
    // Check if we're on the main page - more flexible check
    const currentPath = window.location.pathname;
    const isMainPage = currentPath === '/' || currentPath === '/api/' || currentPath.includes('main') || currentPath === '';
    
    if (!isMainPage) {
        return;
    }

    const carouselData = carousels[carouselId];
    if (!carouselData || !carouselData.slides || !carouselData.indicators || !carouselData.carousel) {
        console.log(`Carousel '${carouselId}' elements not found:`, {
            carouselData: !!carouselData,
            slides: carouselData ? carouselData.slides.length : 0,
            indicators: carouselData ? carouselData.indicators.length : 0,
            carousel: carouselData ? !!carouselData.carousel : false
        });
        return;
    }
    
    console.log(`Showing slide ${index} for carousel '${carouselId}'`);
    
    // Remove active class from all indicators
    carouselData.indicators.forEach(indicator => indicator.classList.remove('active'));
    
    // Add active class to current indicator
    if (carouselData.indicators[index]) {
        carouselData.indicators[index].classList.add('active');
    }
    
    // Move carousel to show the correct slide
    carouselData.carousel.style.transform = `translateX(-${index * 100}%)`;
    console.log(`Carousel '${carouselId}' moved to slide ${index}`);
}

// Function to change slide (next/previous) for a specific carousel
function changeSlide(direction, isManual = false, carouselId = 'left') {
    console.log(`changeSlide called: direction=${direction}, isManual=${isManual}, carouselId=${carouselId}`);
    
    const carouselData = carousels[carouselId];
    if (!carouselData || !carouselData.slides || carouselData.totalSlides === 0) {
        console.log(`Cannot change slide - carousel '${carouselId}' not initialized or has no slides`);
        console.log('Available carousels:', Object.keys(carousels));
        return;
    }
    
    // If manually triggered, pause auto-slide for this carousel
    if (isManual && carouselData.isAutoSliding) {
        pauseAutoSlide(carouselId);
    }
    
    carouselData.currentSlideIndex += direction;

    // Loop around if we go past the bounds
    if (carouselData.currentSlideIndex >= carouselData.totalSlides) {
        carouselData.currentSlideIndex = 0;
    } else if (carouselData.currentSlideIndex < 0) {
        carouselData.currentSlideIndex = carouselData.totalSlides - 1;
    }

    showSlide(carouselData.currentSlideIndex, carouselId);
}

// Function to go to a specific slide for a specific carousel
function currentSlide(index, carouselId = 'left') {
    console.log(`currentSlide called: index=${index}, carouselId=${carouselId}`);
    
    const carouselData = carousels[carouselId];
    if (!carouselData || !carouselData.slides || carouselData.totalSlides === 0) {
        console.log(`Cannot go to slide - carousel '${carouselId}' not initialized or has no slides`);
        console.log('Available carousels:', Object.keys(carousels));
        return;
    }
    
    carouselData.currentSlideIndex = index - 1; // Convert from 1-based to 0-based index
    showSlide(carouselData.currentSlideIndex, carouselId);
}

// Auto-slider functionality with pause on manual interaction
function startAutoSlide() {
    // Check if we're on the main page - more flexible check
    const currentPath = window.location.pathname;
    const isMainPage = currentPath === '/' || currentPath === '/api/' || currentPath.includes('main') || currentPath === '';
    
    if (!isMainPage) {
        return;
    }

    console.log('Starting auto-slide for all carousels');
    
    Object.keys(carousels).forEach(carouselId => {
        const carouselData = carousels[carouselId];
        
        if (carouselData.autoSlideInterval) {
            clearInterval(carouselData.autoSlideInterval);
        }
        
        carouselData.autoSlideInterval = setInterval(() => {
            changeSlide(1, false, carouselId);
        }, 5000);
        carouselData.isAutoSliding = true;
    });
}

// Function to pause auto-slide for a specific carousel when user interacts manually
function pauseAutoSlide(carouselId) {
    // Only pause auto-slide for the left carousel
    if (carouselId !== 'left') {
        return;
    }
    
    console.log(`Pausing auto-slide for carousel '${carouselId}'`);
    const carouselData = carousels[carouselId];
    
    if (carouselData && carouselData.autoSlideInterval) {
        clearInterval(carouselData.autoSlideInterval);
        carouselData.isAutoSliding = false;
        
        // Resume auto-slide after 10 seconds
        setTimeout(() => {
            if (!carouselData.isAutoSliding) {
                carouselData.autoSlideInterval = setInterval(() => {
                    changeSlide(1, false, carouselId);
                }, 5000);
                carouselData.isAutoSliding = true;
                console.log(`Resuming auto-slide for carousel '${carouselId}'`);
            }
        }, 10000);
    }
}

// ===== CAROUSEL LIGHTBOX FUNCTIONALITY =====

function openCarouselLightbox(clickedImage, allSlides) {
    // Create lightbox modal if it doesn't exist
    let modal = document.querySelector('.lightbox-modal');
    if (!modal) {
        modal = createCarouselLightboxModal();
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
    
    // Create thumbnails for all carousel images
    allSlides.forEach((slide, index) => {
        const img = slide.querySelector('img');
        if (img) {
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
        }
    });
    
    // Close button functionality
    closeBtn.addEventListener('click', closeCarouselLightbox);
    
    // Close when clicking outside the image
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            closeCarouselLightbox();
        }
    });
    
    // Close with Escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            closeCarouselLightbox();
        }
    });
    
    // Show the modal
    modal.classList.add('active');
    document.body.style.overflow = 'hidden'; // Prevent background scrolling
}

function createCarouselLightboxModal() {
    const modal = document.createElement('div');
    modal.className = 'lightbox-modal';
    return modal;
}

function closeCarouselLightbox() {
    const modal = document.querySelector('.lightbox-modal');
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = ''; // Restore scrolling
        
        // Remove modal after animation
        setTimeout(() => {
            if (modal.parentNode) {
                modal.parentNode.removeChild(modal);
            }
        }, 300);
    }
}

// Initialize all functionality when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM Content Loaded - initializing all functionality');
    console.log('Current page path:', window.location.pathname);
    
    // Check if we're on the main page
    const currentPath = window.location.pathname;
    const isMainPage = currentPath === '/' || currentPath === '/api/' || currentPath.includes('main') || currentPath === '';
    console.log('Is main page:', isMainPage);
    
    // Initialize mobile menu
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenuOverlay = document.getElementById('mobile-menu-overlay');
    
    console.log('Mobile menu button:', mobileMenuBtn);
    console.log('Mobile menu overlay:', mobileMenuOverlay);
    
    // Toggle mobile menu
    if (mobileMenuBtn && mobileMenuOverlay) {
        console.log('Mobile menu elements found, adding event listener');
        
        mobileMenuBtn.addEventListener('click', function(e) {
            console.log('Mobile menu button clicked');
            e.preventDefault();
            
            mobileMenuBtn.classList.toggle('active');
            mobileMenuOverlay.classList.toggle('active');
            
            // Prevent body scrolling when menu is open
            if (mobileMenuOverlay.classList.contains('active')) {
                document.body.style.overflow = 'hidden';
                console.log('Mobile menu opened');
            } else {
                document.body.style.overflow = '';
                console.log('Mobile menu closed');
            }
        });
        
        // Close menu when clicking on overlay
        mobileMenuOverlay.addEventListener('click', function(e) {
            if (e.target === mobileMenuOverlay) {
                mobileMenuBtn.classList.remove('active');
                mobileMenuOverlay.classList.remove('active');
                document.body.style.overflow = '';
                console.log('Mobile menu closed via overlay click');
            }
        });
        
        // Close menu when clicking on menu links
        const menuLinks = mobileMenuOverlay.querySelectorAll('a');
        menuLinks.forEach(link => {
            link.addEventListener('click', function() {
                mobileMenuBtn.classList.remove('active');
                mobileMenuOverlay.classList.remove('active');
                document.body.style.overflow = '';
                console.log('Mobile menu closed via link click');
            });
        });
    } else {
        console.log('Mobile menu elements not found!');
        if (!mobileMenuBtn) console.log('mobile-menu-btn not found');
        if (!mobileMenuOverlay) console.log('mobile-menu-overlay not found');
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
    
    // Initialize carousels only on main page
    if (isMainPage) {
        console.log('Initializing carousels...');
        const carouselContainers = document.querySelectorAll('.carousel-container[data-carousel]');
        console.log('Found carousel containers:', carouselContainers.length);
        
        carouselContainers.forEach(container => {
            const carouselId = container.getAttribute('data-carousel');
            const slides = container.querySelectorAll('.carousel-slide');
            const indicators = container.querySelectorAll('.indicator');
            const carousel = container.querySelector('.carousel');
            
            console.log(`Initializing carousel '${carouselId}':`, {
                slides: slides.length,
                indicators: indicators.length,
                carousel: !!carousel
            });
            
            carousels[carouselId] = {
                currentSlideIndex: 0,
                slides: slides,
                indicators: indicators,
                carousel: carousel,
                totalSlides: slides.length,
                autoSlideInterval: null,
                isAutoSliding: false
            };
            
            // Add click events to middle carousel images for lightbox
            if (carouselId === 'middle') {
                slides.forEach(slide => {
                    const img = slide.querySelector('img');
                    if (img) {
                        img.style.cursor = 'pointer';
                        img.addEventListener('click', function() {
                            openCarouselLightbox(this, slides);
                        });
                    }
                });
            }
            
            console.log(`Carousel '${carouselId}' initialized with ${slides.length} slides`);
            showSlide(0, carouselId);
        });
        
        // Start auto-slide for all carousels
        setTimeout(() => {
            console.log('Starting auto-slide after delay...');
            startAutoSlide();
        }, 1000);
    } else {
        console.log('Not on main page, skipping carousel initialization');
    }
});
