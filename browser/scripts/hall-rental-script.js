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
    
    // Initialize cancellation form functionality
    initializeCancellationForm();
    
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
        
        // Set up date restrictions
        setupDateRestrictions();
    }
}

function setupDateRestrictions() {
    const dateInput = document.getElementById('date');
    if (dateInput) {
        // Calculate minimum date (one week from today)
        const today = new Date();
        const oneWeekFromToday = new Date(today);
        oneWeekFromToday.setDate(today.getDate() + 7);
        
        // Format date as YYYY-MM-DD for input min attribute
        const minDate = oneWeekFromToday.toISOString().split('T')[0];
        
        // Set minimum date
        dateInput.min = minDate;
        
        // Add event listener to validate date selection
        dateInput.addEventListener('change', function() {
            const selectedDate = new Date(this.value);
            const minAllowedDate = new Date(oneWeekFromToday);
            
            if (selectedDate < minAllowedDate) {
                this.value = ''; // Clear invalid selection
                showStatusMessage('Please select a date at least one week in advance.', 'error');
                setTimeout(() => {
                    const existingMessage = document.querySelector('.status-message');
                    if (existingMessage && existingMessage.textContent.includes('one week in advance')) {
                        existingMessage.remove();
                    }
                }, 3000);
            }
        });
        
        // Update placeholder or add helper text
        const dateLabel = document.querySelector('label[for="date"]');
        if (dateLabel) {
            dateLabel.innerHTML = `Date: <small style="color: #666; font-weight: normal;">(minimum ${formatDateForDisplay(oneWeekFromToday)})</small>`;
        }
    }
}

function formatDateForDisplay(date) {
    return date.toLocaleDateString('en-US', { 
        weekday: 'short',
        month: 'short', 
        day: 'numeric',
        year: 'numeric'
    });
}

async function handleFormSubmit(event) {
    event.preventDefault(); // Prevent default form submission
    
    // Validate all required fields before submitting
    if (!validateForm()) {
        return; // Stop submission if validation fails
    }
    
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

function validateForm() {
    const requiredFields = [
        { id: 'firstName', label: 'First Name' },
        { id: 'lastName', label: 'Last Name' },
        { id: 'phone', label: 'Phone Number' },
        { id: 'email', label: 'Email' },
        { id: 'date', label: 'Date' },
        { id: 'startTime', label: 'Start Time' },
        { id: 'endTime', label: 'End Time' },
        { name: 'TableChairs', label: 'Tables and Chairs selection' },
        { name: 'Kitchen', label: 'Kitchen usage selection' }
    ];
    
    let isValid = true;
    let firstInvalidField = null;
    
    // Clear any existing error styling
    clearValidationErrors();
    
    for (const field of requiredFields) {
        let element;
        let isEmpty = false;
        
        if (field.id) {
            // Handle regular input fields
            element = document.getElementById(field.id);
            isEmpty = !element || !element.value.trim();
        } else if (field.name) {
            // Handle radio button groups
            const radioButtons = document.querySelectorAll(`input[name="${field.name}"]`);
            const isChecked = Array.from(radioButtons).some(radio => radio.checked);
            isEmpty = !isChecked;
            element = radioButtons[0]; // Get first radio button for focus
        }
        
        if (isEmpty) {
            isValid = false;
            if (!firstInvalidField) {
                firstInvalidField = element;
            }
            
            // Add visual indication of error
            if (field.id) {
                element.style.borderColor = '#e74c3c';
                element.style.boxShadow = '0 0 0 3px rgba(231, 76, 60, 0.1)';
            } else if (field.name) {
                // For radio groups, highlight the container
                const radioGroup = document.querySelector(`input[name="${field.name}"]`).closest('.radio-group');
                if (radioGroup) {
                    radioGroup.style.borderLeft = '4px solid #e74c3c';
                    radioGroup.style.paddingLeft = '8px';
                }
            }
        }
    }
    
    // Validate time duration (minimum 4 hours apart)
    const startTimeElement = document.getElementById('startTime');
    const endTimeElement = document.getElementById('endTime');
    
    if (startTimeElement && endTimeElement && startTimeElement.value && endTimeElement.value) {
        const startTime = new Date(`2000-01-01 ${startTimeElement.value}`);
        const endTime = new Date(`2000-01-01 ${endTimeElement.value}`);
        
        // Calculate the difference in hours
        const timeDifferenceMs = endTime - startTime;
        const timeDifferenceHours = timeDifferenceMs / (1000 * 60 * 60);
        
        if (timeDifferenceHours < 4) {
            isValid = false;
            if (!firstInvalidField) {
                firstInvalidField = endTimeElement;
            }
            
            // Highlight both time fields
            startTimeElement.style.borderColor = '#e74c3c';
            startTimeElement.style.boxShadow = '0 0 0 3px rgba(231, 76, 60, 0.1)';
            endTimeElement.style.borderColor = '#e74c3c';
            endTimeElement.style.boxShadow = '0 0 0 3px rgba(231, 76, 60, 0.1)';
            
            showStatusMessage('End time must be at least 4 hours after start time.', 'error');
            return false;
        }
    }
    
    if (!isValid) {
        showStatusMessage('Please fill out all required fields before submitting.', 'error');
        
        // Focus on the first invalid field
        if (firstInvalidField) {
            firstInvalidField.focus();
        }
    }
    
    return isValid;
}

function clearValidationErrors() {
    // Clear input field errors
    const inputs = document.querySelectorAll('input[type="text"], input[type="email"], input[type="date"], input[type="time"]');
    inputs.forEach(input => {
        input.style.borderColor = '';
        input.style.boxShadow = '';
    });
    
    // Clear radio group errors
    const radioGroups = document.querySelectorAll('.radio-group');
    radioGroups.forEach(group => {
        group.style.borderLeft = '';
        group.style.paddingLeft = '';
    });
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

// Cancellation form functionality
function initializeCancellationForm() {
    const cancellationButton = document.querySelector('.cancellation-button button');
    const cancellationForm = document.querySelector('.cancellation-form');
    
    if (cancellationButton && cancellationForm) {
        cancellationButton.addEventListener('click', function() {
            // Toggle the form visibility
            if (cancellationForm.style.display === 'none' || cancellationForm.style.display === '') {
                cancellationForm.style.display = 'block';
                cancellationButton.textContent = 'Hide Cancellation Form';
                
                // Smooth scroll to the form
                cancellationForm.scrollIntoView({ 
                    behavior: 'smooth',
                    block: 'start'
                });
            } else {
                cancellationForm.style.display = 'none';
                cancellationButton.textContent = 'Open Cancellation Form';
            }
        });
    }
    
    // Add event listeners for reservation lookup
    setupReservationLookup();
    
    // Add cancellation form submission handler
    setupCancellationFormSubmission();
}

function setupReservationLookup() {
    // Get the cancellation form input fields
    const firstNameInput = document.querySelector('.cancellation-form input[name="firstName"]');
    const lastNameInput = document.querySelector('.cancellation-form input[name="lastName"]');
    const emailInput = document.querySelector('.cancellation-form input[name="cancelEmail"]');
    
    if (firstNameInput && lastNameInput && emailInput) {
        // Add event listeners to trigger lookup when all three fields are filled
        const checkAndLookup = debounce(async () => {
            const firstName = firstNameInput.value.trim();
            const lastName = lastNameInput.value.trim();
            const email = emailInput.value.trim();
            
            if (firstName && lastName && email) {
                await lookupReservations(firstName, lastName, email);
            } else {
                // Clear reservations display if fields are empty
                clearReservationsDisplay();
            }
        }, 500); // 500ms delay to avoid too many requests
        
        firstNameInput.addEventListener('input', checkAndLookup);
        lastNameInput.addEventListener('input', checkAndLookup);
        emailInput.addEventListener('input', checkAndLookup);
    }
}

async function lookupReservations(firstName, lastName, email) {
    try {
        // Show loading state
        showReservationsLoading();
        
        const response = await fetch('/lookup-reservations', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ firstName, lastName, email })
        });
        
        const data = await response.json();
        
        if (data.success) {
            if (data.reservations.length > 0) {
                displayReservations(data.reservations);
            } else {
                showNoReservationsMessage();
            }
        } else {
            showReservationError('Error looking up reservations. Please try again.');
        }
    } catch (error) {
        console.error('Error looking up reservations:', error);
        showReservationError('Error connecting to server. Please try again.');
    }
}

function displayReservations(reservations) {
    const reservationDiv = document.querySelector('.reservation-on-file');
    
    // Clear existing content
    reservationDiv.innerHTML = `
        <h3>Reservations On File:</h3>
        <p><strong>Please select the reservation(s) you wish to cancel:</strong></p>
    `;
    
    // Create checkbox container
    const checkboxContainer = document.createElement('div');
    checkboxContainer.className = 'reservation-checkboxes';
    
    reservations.forEach((reservation, index) => {
        const reservationDate = new Date(reservation.reservation_date).toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
        
        const startTime = reservation.begin_time ? reservation.begin_time.substring(0, 5) : 'N/A';
        const endTime = reservation.end_time ? reservation.end_time.substring(0, 5) : 'N/A';
        
        const checkboxDiv = document.createElement('div');
        checkboxDiv.className = 'reservation-option';
        
        checkboxDiv.innerHTML = `
            <input type="checkbox" 
                   id="reservation_${index}" 
                   name="selectedReservations" 
                   value="${reservation.confirmation_code}">
            <label for="reservation_${index}">
                <strong>${reservationDate}</strong><br>
                <small>Time: ${startTime} - ${endTime}</small>
            </label>
        `;
        
        checkboxContainer.appendChild(checkboxDiv);
    });
    
    reservationDiv.appendChild(checkboxContainer);
}

function showNoReservationsMessage() {
    const reservationDiv = document.querySelector('.reservation-on-file');
    reservationDiv.innerHTML = `
        <h3>Reservations On File:</h3>
        <div class="no-reservations-warning">
            <p><strong>⚠️ No reservations found</strong></p>
            <p>There are no upcoming reservations matching the information you provided. Please verify your name and email address, or contact us directly at 640-201-8733.</p>
        </div>
    `;
}

function showReservationsLoading() {
    const reservationDiv = document.querySelector('.reservation-on-file');
    reservationDiv.innerHTML = `
        <h3>Reservations On File:</h3>
        <div class="reservations-loading">
            <p>Looking up your reservations...</p>
        </div>
    `;
}

function showReservationError(message) {
    const reservationDiv = document.querySelector('.reservation-on-file');
    reservationDiv.innerHTML = `
        <h3>Reservations On File:</h3>
        <div class="reservation-error">
            <p><strong>Error:</strong> ${message}</p>
        </div>
    `;
}

function clearReservationsDisplay() {
    const reservationDiv = document.querySelector('.reservation-on-file');
    reservationDiv.innerHTML = `
        <h3>Reservations On File:</h3>
        <p><strong>Please enter your information above to see your reservations.</strong></p>
    `;
}

// Utility function to debounce API calls
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function setupCancellationFormSubmission() {
    const cancellationForm = document.querySelector('.cancellation-form form');
    
    if (cancellationForm) {
        cancellationForm.addEventListener('submit', handleCancellationSubmit);
    }
}

async function handleCancellationSubmit(event) {
    event.preventDefault(); // Prevent default form submission
    
    // Validate cancellation form
    if (!validateCancellationForm()) {
        return; // Stop submission if validation fails
    }
    
    const formData = new FormData(event.target);
    const formObject = {};
    
    // Convert FormData to regular object
    for (let [key, value] of formData.entries()) {
        if (key === 'selectedReservations') {
            // Handle multiple checkbox values
            if (!formObject[key]) {
                formObject[key] = [];
            }
            formObject[key].push(value);
        } else {
            formObject[key] = value;
        }
    }
    
    // Ensure selectedReservations is an array
    if (!formObject.selectedReservations) {
        formObject.selectedReservations = [];
    } else if (typeof formObject.selectedReservations === 'string') {
        formObject.selectedReservations = [formObject.selectedReservations];
    }
    
    try {
        // Show loading message
        showCancellationStatusMessage('Submitting your cancellation request...', 'loading');
        
        // Send cancellation data to server endpoint
        const response = await fetch('/submit-cancellation-form', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(formObject)
        });
        
        const data = await response.json();
        
        if (response.ok && data.success) {
            showCancellationStatusMessage('Your cancellation request has been submitted successfully. You will receive a confirmation email shortly.', 'success');
            event.target.reset(); // Clear the form
            clearReservationsDisplay(); // Clear the reservations display
        } else {
            throw new Error(data.message || 'Failed to submit cancellation request');
        }
    } catch (error) {
        console.error('Error submitting cancellation request:', error);
        showCancellationStatusMessage('Sorry, there was an error submitting your cancellation request. Please call us directly at 640-201-8733.', 'error');
    }
}

function validateCancellationForm() {
    const firstName = document.querySelector('.cancellation-form input[name="firstName"]').value.trim();
    const lastName = document.querySelector('.cancellation-form input[name="lastName"]').value.trim();
    const email = document.querySelector('.cancellation-form input[name="cancelEmail"]').value.trim();
    const reason = document.querySelector('.cancellation-form textarea[name="cancelReason"]').value.trim();
    const selectedReservations = document.querySelectorAll('.cancellation-form input[name="selectedReservations"]:checked');
    
    // Clear any existing error styling
    clearCancellationValidationErrors();
    
    let isValid = true;
    let firstInvalidField = null;
    
    // Validate required fields
    if (!firstName) {
        isValid = false;
        const field = document.querySelector('.cancellation-form input[name="firstName"]');
        field.style.borderColor = '#e74c3c';
        field.style.boxShadow = '0 0 0 3px rgba(231, 76, 60, 0.1)';
        if (!firstInvalidField) firstInvalidField = field;
    }
    
    if (!lastName) {
        isValid = false;
        const field = document.querySelector('.cancellation-form input[name="lastName"]');
        field.style.borderColor = '#e74c3c';
        field.style.boxShadow = '0 0 0 3px rgba(231, 76, 60, 0.1)';
        if (!firstInvalidField) firstInvalidField = field;
    }
    
    if (!email) {
        isValid = false;
        const field = document.querySelector('.cancellation-form input[name="cancelEmail"]');
        field.style.borderColor = '#e74c3c';
        field.style.boxShadow = '0 0 0 3px rgba(231, 76, 60, 0.1)';
        if (!firstInvalidField) firstInvalidField = field;
    }
    
    if (!reason) {
        isValid = false;
        const field = document.querySelector('.cancellation-form textarea[name="cancelReason"]');
        field.style.borderColor = '#e74c3c';
        field.style.boxShadow = '0 0 0 3px rgba(231, 76, 60, 0.1)';
        if (!firstInvalidField) firstInvalidField = field;
    }
    
    if (selectedReservations.length === 0) {
        isValid = false;
        showCancellationStatusMessage('Please select at least one reservation to cancel.', 'error');
        
        // Highlight the reservation section
        const reservationDiv = document.querySelector('.reservation-on-file');
        if (reservationDiv) {
            reservationDiv.style.borderColor = '#e74c3c';
            reservationDiv.style.borderWidth = '2px';
        }
        
        if (!firstInvalidField) firstInvalidField = document.querySelector('.cancellation-form input[name="firstName"]');
    }
    
    if (!isValid) {
        if (selectedReservations.length > 0) {
            showCancellationStatusMessage('Please fill out all required fields.', 'error');
        }
        
        // Focus on the first invalid field
        if (firstInvalidField) {
            firstInvalidField.focus();
        }
    }
    
    return isValid;
}

function clearCancellationValidationErrors() {
    // Clear input field errors
    const inputs = document.querySelectorAll('.cancellation-form input[type="text"], .cancellation-form input[type="email"], .cancellation-form textarea');
    inputs.forEach(input => {
        input.style.borderColor = '';
        input.style.boxShadow = '';
    });
    
    // Clear reservation section error
    const reservationDiv = document.querySelector('.reservation-on-file');
    if (reservationDiv) {
        reservationDiv.style.borderColor = '';
        reservationDiv.style.borderWidth = '';
    }
}

function showCancellationStatusMessage(message, type) {
    // Remove existing status message
    const existingMessage = document.querySelector('.cancellation-status-message');
    if (existingMessage) {
        existingMessage.remove();
    }
    
    // Create new status message
    const statusDiv = document.createElement('div');
    statusDiv.className = `cancellation-status-message status-message ${type}`;
    statusDiv.textContent = message;
    
    // Insert after the cancellation form
    const form = document.querySelector('.cancellation-form');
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