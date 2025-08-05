// Carousel functionality
let currentSlideIndex = 0;
let slides, indicators, totalSlides, carousel;

// Initialize carousel when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    slides = document.querySelectorAll('.carousel-slide');
    indicators = document.querySelectorAll('.indicator');
    carousel = document.querySelector('.carousel');
    totalSlides = slides.length;
    
    //console.log('Carousel initialized with', totalSlides, 'slides'); // Debug log
    showSlide(currentSlideIndex);
});

// Function to show a specific slide
function showSlide(index) {
    const currentPage = window.location.pathname.split('/').pop();
    if (currentPage !== 'main.html') {
        //console.log('Not on main.html, not starting auto-slide'); // Debug log
        return;
    }

    if (!slides || !indicators || !carousel) {
        console.log('Carousel elements not found'); // Debug log
        return;
    }
    
    //console.log('Showing slide', index); // Debug log
    
    // Remove active class from all indicators
    indicators.forEach(indicator => indicator.classList.remove('active'));
    
    // Add active class to current indicator
    if (indicators[index]) {
        indicators[index].classList.add('active');
    }
    
    // Move carousel to show the correct slide
    carousel.style.transform = `translateX(-${index * 100}%)`;
}

// Function to change slide (next/previous)
function changeSlide(direction, isManual = false) {
    if (!slides || totalSlides === 0) {
        console.log('Cannot change slide - carousel not initialized'); // Debug log
        return;
    }
    
    // If manually triggered, pause auto-slide
    if (isManual && isAutoSliding) {
        pauseAutoSlide();
    }
    
    currentSlideIndex += direction;

    //console.log('Current slide index before bounds check:', currentSlideIndex); // Debug log

    // Loop around if we go past the bounds
    if (currentSlideIndex >= totalSlides) {
        currentSlideIndex = 0;
    } else if (currentSlideIndex < 0) {
        currentSlideIndex = totalSlides - 1;
    }

    //console.log('Final slide index:', currentSlideIndex); // Debug log
    showSlide(currentSlideIndex);
}

// Function to go to a specific slide
function currentSlide(index) {
    if (!slides || totalSlides === 0) {
        console.log('Cannot go to slide - carousel not initialized'); // Debug log
        return;
    }
    
    currentSlideIndex = index - 1; // Convert from 1-based to 0-based index
    //console.log('Going to slide:', currentSlideIndex); // Debug log
    showSlide(currentSlideIndex);
}

// Auto-slider functionality with pause on manual interaction
let autoSlideInterval;
let isAutoSliding = false;

// Optional: Auto-advance carousel every 5 seconds
function startAutoSlide() {
    // Check if current page is main.html
    const currentPage = window.location.pathname.split('/').pop();
    if (currentPage !== 'main.html') {
        //console.log('Not on main.html, not starting auto-slide'); // Debug log
        return;
    }

    console.log('Starting auto-slide'); // Debug log
    if (autoSlideInterval) {
        clearInterval(autoSlideInterval);
    }
    
    autoSlideInterval = setInterval(() => {
        changeSlide(1);
    }, 5000);
    isAutoSliding = true;
}

// Function to pause auto-slide when user interacts manually
function pauseAutoSlide() {
    console.log('Pausing auto-slide'); // Debug log
    if (autoSlideInterval) {
        clearInterval(autoSlideInterval);
        isAutoSliding = false;
        
        // Resume auto-slide after 15 seconds
        setTimeout(() => {
            if (!isAutoSliding) {
                startAutoSlide();
            }
        }, 10000);
    }
}

startAutoSlide();
