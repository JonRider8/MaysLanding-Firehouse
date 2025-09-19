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
    
    //console.log(`Showing slide ${index} for carousel '${carouselId}'`);
    
    // Remove active class from all indicators
    carouselData.indicators.forEach(indicator => indicator.classList.remove('active'));
    
    // Add active class to current indicator
    if (carouselData.indicators[index]) {
        carouselData.indicators[index].classList.add('active');
    }
    
    // Move carousel to show the correct slide
    carouselData.carousel.style.transform = `translateX(-${index * 100}%)`;
    //console.log(`Carousel '${carouselId}' moved to slide ${index}`);
}

// Function to change slide (next/previous) for a specific carousel
function changeSlide(direction, isManual = false, carouselId = 'left') {
    //console.log(`changeSlide called: direction=${direction}, isManual=${isManual}, carouselId=${carouselId}`);
    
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
    //console.log(`currentSlide called: index=${index}, carouselId=${carouselId}`);
    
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

    //console.log('Starting auto-slide for all carousels');
    
    Object.keys(carousels).forEach(carouselId => {
        const carouselData = carousels[carouselId];
        
        if (carouselData.autoSlideInterval) {
            window.clearInterval(carouselData.autoSlideInterval);
        }
        
        carouselData.autoSlideInterval = window.setInterval(() => {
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
    
    //console.log(`Pausing auto-slide for carousel '${carouselId}'`);
    const carouselData = carousels[carouselId];
    
    if (carouselData && carouselData.autoSlideInterval) {
        window.clearInterval(carouselData.autoSlideInterval);
        carouselData.isAutoSliding = false;
        
        // Resume auto-slide after 10 seconds
        window.setTimeout(() => {
            if (!carouselData.isAutoSliding) {
                carouselData.autoSlideInterval = window.setInterval(() => {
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
    allSlides.forEach((slide) => {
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
        window.setTimeout(() => {
            if (modal.parentNode) {
                modal.parentNode.removeChild(modal);
            }
        }, 300);
    }
}

// ===== ARTICLE LOADING FUNCTIONALITY =====

// Function to load articles from the database
async function loadArticles(sectionId) {
    try {
        const response = await fetch(`/api/articles/${sectionId}`);
        const data = await response.json();
        
        if (!data.success) {
            console.error('Failed to load articles:', data.message);
            return [];
        }
        
        return data.articles;
    } catch (error) {
        console.error('Error loading articles:', error);
        return [];
    }
}

// Function to format article content and convert newlines to paragraphs
function formatArticleContent(content) {
    if (!content) return '';
    
    // If content already contains HTML tags, return as is
    if (content.includes('<') && content.includes('>')) {
        return content;
    }
    
    // Otherwise, convert line breaks to paragraphs
    return content.split('\n\n').map(paragraph => 
        paragraph.trim() ? `<p>${paragraph.trim()}</p>` : ''
    ).filter(p => p).join('');
}

// Function to create article element
function createArticleElement(article) {
    const articleDiv = document.createElement('div');
    
    // Add section divider before each article (including the first one)
    const divider = document.createElement('div');
    divider.className = 'section-divider';
    articleDiv.appendChild(divider);
    
    // Create article content
    const articleContent = document.createElement('div');
    articleContent.className = 'article';
    
    // Generate CSS-friendly class name from title
    const className = article.title.toLowerCase()
        .replace(/[^a-z0-9\s]/g, '')
        .replace(/\s+/g, '-')
        .substring(0, 30);
    
    const innerDiv = document.createElement('div');
    innerDiv.className = className;
    
    // Add title
    const title = document.createElement('h2');
    title.textContent = article.title;
    innerDiv.appendChild(title);
    
    // Add content (HTML formatted)
    const contentDiv = document.createElement('div');
    contentDiv.innerHTML = formatArticleContent(article.content);
    innerDiv.appendChild(contentDiv);
    
    // Add author and date if available
    if (article.author || article.created_at) {
        const metaDiv = document.createElement('div');
        metaDiv.className = 'article-meta';
        metaDiv.style.fontSize = '0.9em';
        metaDiv.style.color = '#666';
        metaDiv.style.marginTop = '15px';
        
        let metaText = '';
        if (article.author) {
            metaText += `By ${article.author}`;
        }
        if (article.created_at) {
            const date = new Date(article.created_at).toLocaleDateString();
            metaText += metaText ? ` • ${date}` : `Published ${date}`;
        }
        
        metaDiv.textContent = metaText;
        innerDiv.appendChild(metaDiv);
    }
    
    articleContent.appendChild(innerDiv);
    articleDiv.appendChild(articleContent);
    
    return articleDiv;
}

// Function to load and display articles
async function loadAndDisplayArticles() {
    const articlesContainer = document.getElementById('articles-container');
    if (!articlesContainer) {
        console.log('Articles container not found');
        return;
    }
    
    //console.log('Loading articles for section 3...');
    const articles = await loadArticles(3);
    
    if (articles.length === 0) {
        articlesContainer.innerHTML = '<p>No articles available at this time.</p>';
        return;
    }
    
    console.log(`Loaded ${articles.length} articles`);
    
    // Clear existing content
    articlesContainer.innerHTML = '';
    
    // Create and append article elements
    articles.forEach((article, index) => {
        const articleElement = createArticleElement(article, index);
        articlesContainer.appendChild(articleElement);
    });
}

// Initialize all functionality when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Check if we're on the main page
    const currentPath = window.location.pathname;
    const isMainPage = currentPath === '/' || currentPath === '/api/' || currentPath.includes('main') || currentPath === '';

    if (isMainPage) {
        const carouselContainers = document.querySelectorAll('.carousel-container[data-carousel]');

        carouselContainers.forEach(async container => {
            const carouselId = container.getAttribute('data-carousel');
            const carousel = container.querySelector('.carousel');
            const indicatorsContainer = container.querySelector('.carousel-indicators');

            let slides = [];
            let indicators = [];

            if (carouselId === 'middle') {
                // Fetch carousel data from API
                try {
                    const response = await fetch('/api/homepage-carousel');
                    const data = await response.json();
                    if (!data.success || !Array.isArray(data.items)) {
                        console.error('Failed to load homepage carousel:', data.message);
                        return;
                    }

                    // Clear previous content
                    carousel.innerHTML = '';
                    indicatorsContainer.innerHTML = '';

                    // Create slides and indicators
                    data.items.forEach((item, idx) => {
                        const slideDiv = document.createElement('div');
                        slideDiv.className = 'carousel-slide' + (idx === 0 ? ' active' : '');

                        const img = document.createElement('img');
                        img.src = item.image_url;
                        img.alt = item.alt_text;
                        img.style.cursor = 'pointer';
                        img.addEventListener('click', function() {
                            openCarouselLightbox(this, carousel.querySelectorAll('.carousel-slide'));
                        });

                        slideDiv.appendChild(img);

                        // Optionally add description below image
                        if (item.description) {
                            const desc = document.createElement('div');
                            desc.className = 'carousel-description';
                            desc.textContent = item.description;
                            slideDiv.appendChild(desc);
                        }

                        carousel.appendChild(slideDiv);
                        slides.push(slideDiv);

                        // Create indicator
                        const indicator = document.createElement('span');
                        indicator.className = 'indicator' + (idx === 0 ? ' active' : '');
                        indicator.onclick = function() {
                            currentSlide(idx + 1, carouselId);
                        };
                        indicatorsContainer.appendChild(indicator);
                        indicators.push(indicator);
                    });
                } catch (err) {
                    console.error('Error loading homepage carousel:', err);
                }
            } else {
                // For other carousels, fallback to static initialization
                slides = container.querySelectorAll('.carousel-slide');
                indicators = container.querySelectorAll('.indicator');
            }

            carousels[carouselId] = {
                currentSlideIndex: 0,
                slides: slides,
                indicators: indicators,
                carousel: carousel,
                totalSlides: slides.length,
                autoSlideInterval: null,
                isAutoSliding: false
            };

            showSlide(0, carouselId);
        });

        // Start auto-slide for all carousels
        window.setTimeout(() => {
            startAutoSlide();
        }, 1000);

        // Load and display articles
        loadAndDisplayArticles();
    } else {
        console.log('Not on main page, skipping carousel initialization');
    }
});
