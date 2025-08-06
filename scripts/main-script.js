// Multi-carousel functionality
let carousels = {};

// Initialize all carousels when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    const carouselContainers = document.querySelectorAll('.carousel-container[data-carousel]');
    
    carouselContainers.forEach(container => {
        const carouselId = container.getAttribute('data-carousel');
        const slides = container.querySelectorAll('.carousel-slide');
        const indicators = container.querySelectorAll('.indicator');
        const carousel = container.querySelector('.carousel');
        
        carousels[carouselId] = {
            currentSlideIndex: 0,
            slides: slides,
            indicators: indicators,
            carousel: carousel,
            totalSlides: slides.length,
            autoSlideInterval: null,
            isAutoSliding: false
        };
        
        console.log(`Carousel '${carouselId}' initialized with ${slides.length} slides`);
        showSlide(0, carouselId);
    });
    
    // Start auto-slide for all carousels
    startAutoSlide();
});

// Function to show a specific slide for a specific carousel
function showSlide(index, carouselId) {
    const currentPage = window.location.pathname.split('/').pop();
    if (currentPage !== 'main.html') {
        return;
    }

    const carouselData = carousels[carouselId];
    if (!carouselData || !carouselData.slides || !carouselData.indicators || !carouselData.carousel) {
        console.log(`Carousel '${carouselId}' elements not found`);
        return;
    }
    
    // Remove active class from all indicators
    carouselData.indicators.forEach(indicator => indicator.classList.remove('active'));
    
    // Add active class to current indicator
    if (carouselData.indicators[index]) {
        carouselData.indicators[index].classList.add('active');
    }
    
    // Move carousel to show the correct slide
    carouselData.carousel.style.transform = `translateX(-${index * 100}%)`;
}

// Function to change slide (next/previous) for a specific carousel
function changeSlide(direction, isManual = false, carouselId = 'left') {
    const carouselData = carousels[carouselId];
    if (!carouselData || !carouselData.slides || carouselData.totalSlides === 0) {
        console.log(`Cannot change slide - carousel '${carouselId}' not initialized`);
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
    const carouselData = carousels[carouselId];
    if (!carouselData || !carouselData.slides || carouselData.totalSlides === 0) {
        console.log(`Cannot go to slide - carousel '${carouselId}' not initialized`);
        return;
    }
    
    carouselData.currentSlideIndex = index - 1; // Convert from 1-based to 0-based index
    showSlide(carouselData.currentSlideIndex, carouselId);
}

// Auto-slider functionality with pause on manual interaction
function startAutoSlide() {
    // Check if current page is main.html
    const currentPage = window.location.pathname.split('/').pop();
    if (currentPage !== 'main.html') {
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
