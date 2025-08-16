let currentSlideIndex = {};

// Initialize carousels and form on page load
document.addEventListener('DOMContentLoaded', function() {
    // Initialize both carousels
    initializeCarousel('hall-use');
    initializeCarousel('hall-empty');

    // Start auto-slide for hall use carousel (5 seconds)
    startAutoSlide('hall-use', 5000);
    // Start auto-slide for empty hall carousel (7 seconds)
    startAutoSlide('hall-empty', 7000);
    
    // Initialize form handling
    initializeForm();
    
    // Initialize mobile menu functionality
    initializeMobileMenu();
});

function initializeCarousel(carouselId) {
    //console.log(`Initializing carousel: ${carouselId}`);
    currentSlideIndex[carouselId] = 0;
    showSlide(0, carouselId);
}

function moveSlide(direction, carouselId) {
    const carousel = document.querySelector(`[data-carousel="${carouselId}"] .carousel`);
    const slides = carousel.querySelectorAll('.carousel-slide');
    const totalSlides = slides.length;
    
    //console.log(`Moving slide for ${carouselId}: direction=${direction}, current=${currentSlideIndex[carouselId]}`);
    
    // Update current slide index
    currentSlideIndex[carouselId] += direction;
    
    // Handle wrapping
    if (currentSlideIndex[carouselId] >= totalSlides) {
        currentSlideIndex[carouselId] = 0;
    } else if (currentSlideIndex[carouselId] < 0) {
        currentSlideIndex[carouselId] = totalSlides - 1;
    }
    
    //console.log(`New slide index for ${carouselId}: ${currentSlideIndex[carouselId]}`);
    showSlide(currentSlideIndex[carouselId], carouselId);
}

function currentSlide(slideIndex, carouselId) {
    currentSlideIndex[carouselId] = slideIndex - 1; // Convert from 1-based to 0-based
    showSlide(currentSlideIndex[carouselId], carouselId);
}

function showSlide(slideIndex, carouselId) {
    const carousel = document.querySelector(`[data-carousel="${carouselId}"] .carousel`);
    const slides = carousel.querySelectorAll('.carousel-slide');
    const indicators = document.querySelectorAll(`[data-carousel="${carouselId}"] .indicator`);
    
    //console.log(`Showing slide ${slideIndex} for ${carouselId}`);
    
    // Hide all slides and remove active class
    slides.forEach((slide, index) => {
        slide.classList.remove('active');
        if (indicators[index]) {
            indicators[index].classList.remove('active');
        }
    });
    
    // Show current slide and activate indicator
    if (slides[slideIndex]) {
        slides[slideIndex].classList.add('active');
        // Use positive transform to go forward (left to right)
        carousel.style.transform = `translateX(-${slideIndex * 100}%)`;
        //console.log(`Applied transform: translateX(-${slideIndex * 100}%)`);
    }
    
    if (indicators[slideIndex]) {
        indicators[slideIndex].classList.add('active');
    }
}

// Auto-advance carousel
function startAutoSlide(carouselId, interval = 5000) {
    //console.log(`Starting auto-slide for carousel: ${carouselId} every ${interval}ms`);
    setInterval(() => {
        moveSlide(1, carouselId); // This should go forward
    }, interval);
}

// Form handling
function initializeForm() {
    const form = document.querySelector('.rental-form form');
    if (form) {
        form.addEventListener('submit', handleFormSubmit);
    }
}

async function handleFormSubmit(event) {
    event.preventDefault(); // Prevent default form submission
    
    const formData = new FormData(event.target);
    const formObject = {};
    
    // Convert FormData to regular object
    for (let [key, value] of formData.entries()) {
        formObject[key] = value;
    }
    
    try {
        // Show loading message
        showStatusMessage('Sending your request...', 'loading');
        
        // Send form data to server endpoint
        const response = await fetch('/submit-rental-form', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(formObject)
        });
        
        if (response.ok) {
            showStatusMessage('Thank you! Your rental request has been sent successfully. We will contact you shortly.', 'success');
            event.target.reset(); // Clear the form
        } else {
            throw new Error('Failed to submit form');
        }
    } catch (error) {
        console.error('Error submitting form:', error);
        showStatusMessage('Sorry, there was an error sending your request. Please try calling us directly at 640-201-8733.', 'error');
    }
}

function showStatusMessage(message, type) {
    // Remove existing status message
    const existingMessage = document.querySelector('.status-message');
    if (existingMessage) {
        existingMessage.remove();
    }
    
    // Create new status message
    const statusDiv = document.createElement('div');
    statusDiv.className = `status-message ${type}`;
    statusDiv.textContent = message;
    
    // Insert after the form
    const form = document.querySelector('.rental-form');
    form.appendChild(statusDiv);
    
    // Auto-remove after 10 seconds for success/error messages
    if (type !== 'loading') {
        setTimeout(() => {
            if (statusDiv.parentNode) {
                statusDiv.remove();
            }
        }, 10000);
    }
}

// Mobile menu functionality for hall rental page
function initializeMobileMenu() {
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenuOverlay = document.getElementById('mobile-menu-overlay');
    
    // Toggle mobile menu
    if (mobileMenuBtn && mobileMenuOverlay) {
        mobileMenuBtn.addEventListener('click', function() {
            mobileMenuBtn.classList.toggle('active');
            mobileMenuOverlay.classList.toggle('active');
            
            // Prevent body scrolling when menu is open
            if (mobileMenuOverlay.classList.contains('active')) {
                document.body.style.overflow = 'hidden';
            } else {
                document.body.style.overflow = '';
            }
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
}