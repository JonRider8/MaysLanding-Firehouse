const stripe = Stripe('pk_test_51S5vTURyw7xFhn7Cbbe0m2cLA2GarxLIOYajOJYNkeYZPQrwNE6Wo1tNuk7nWbxe8EKgiEY0SK0lq5CUa54Sdb9H00UVJ7RSRc'); // Replace with your Stripe publishable key

// Improve touch performance by setting up passive event listeners where possible
(function() {
    const addPassiveEventListeners = () => {
        const checkoutDiv = document.getElementById('checkout');
        if (checkoutDiv) {
            // Add passive touch event listeners to improve performance
            checkoutDiv.style.touchAction = 'pan-y';
            checkoutDiv.style.webkitOverflowScrolling = 'touch';
        }
    };
    
    // Run after DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', addPassiveEventListeners);
    } else {
        addPassiveEventListeners();
    }
})();

// Global variable to track the current checkout instance
let currentCheckout = null;

// Simplified initialization - just load the donation form
console.log('Donation script loaded');
initialize();

// Create a Checkout Session
async function initialize() {
    try {
        const fetchClientSecret = async () => {
            const response = await fetch('/create-checkout-session', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ amount: 0 }) // Default $0
            });
            
            if (!response.ok) {
                throw new Error('Failed to create checkout session');
            }
            
            const data = await response.json();
            return data.clientSecret;
        };

        // Destroy existing checkout if it exists
        if (currentCheckout) {
            currentCheckout.destroy();
            currentCheckout = null;
        }

        currentCheckout = await stripe.initEmbeddedCheckout({
            fetchClientSecret
        });

        // Clear the checkout div before mounting (Stripe requires empty element)
        const checkoutDiv = document.getElementById('checkout');
        checkoutDiv.innerHTML = '';
        
        // Set touch-action before mounting Stripe
        checkoutDiv.style.touchAction = 'pan-y';
        checkoutDiv.style.webkitOverflowScrolling = 'touch';
        
        // Mount Checkout
        currentCheckout.mount('#checkout');
        
        // Apply additional touch optimizations after mounting
        setTimeout(() => {
            const stripeFrames = checkoutDiv.querySelectorAll('iframe');
            stripeFrames.forEach(frame => {
                if (frame.style) {
                    frame.style.touchAction = 'pan-y';
                    frame.style.webkitOverflowScrolling = 'touch';
                }
            });
        }, 100);
        
    } catch (error) {
        console.error('Error initializing checkout:', error);
        showErrorMessage('Unable to load payment form. Please try again later.');
    }
}

// Check the session status after payment
async function checkSessionStatus(sessionId) {
    try {
        console.log('Checking session status for:', sessionId);
        const response = await fetch(`/session-status?session_id=${sessionId}`);
        const session = await response.json();
        
        console.log('Session status response:', session);

        if (session.status === 'complete') {
            // Clean up URL only if it has session_id (for hosted checkout compatibility)
            const urlParams = new URLSearchParams(window.location.search);
            if (urlParams.get('session_id')) {
                const url = new URL(window.location);
                url.searchParams.delete('session_id');
                window.history.replaceState({}, document.title, url.pathname);
            }
            
            // Show success message
            showSuccessMessage(session.customer_email, session.full_legal_name, session.billing_address);
        } else if (session.status === 'open') {
            // Payment form is still open, redirect back to checkout
            console.log('Session still open, reinitializing checkout');
            initialize();
        } else {
            console.log('Payment not completed, status:', session.status);
            showErrorMessage('Payment was not completed. Please try again.');
        }
    } catch (error) {
        console.error('Error checking session status:', error);
        showErrorMessage('Unable to verify payment status.');
    }
}

// Function to create a new checkout session with custom amount
async function createCustomDonation(amount) {
    try {
        // Get checkout div and show loading state
        const checkoutDiv = document.getElementById('checkout');
        checkoutDiv.innerHTML = '<p>Loading payment form...</p>';
        
        // Destroy existing checkout if it exists
        if (currentCheckout) {
            currentCheckout.destroy();
            currentCheckout = null;
        }
        
        const response = await fetch("/create-checkout-session", {
            method: "POST",
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ amount: amount })
        });
        
        if (!response.ok) {
            throw new Error('Failed to create checkout session');
        }
        
        const data = await response.json();
        
        currentCheckout = await stripe.initEmbeddedCheckout({
            clientSecret: data.clientSecret
        });

        // Clear the div completely before mounting (Stripe requires empty element)
        checkoutDiv.innerHTML = '';
        
        // Set touch-action before mounting Stripe
        checkoutDiv.style.touchAction = 'pan-y';
        checkoutDiv.style.webkitOverflowScrolling = 'touch';
        
        currentCheckout.mount('#checkout');
        
        // Apply additional touch optimizations after mounting
        setTimeout(() => {
            const stripeFrames = checkoutDiv.querySelectorAll('iframe');
            stripeFrames.forEach(frame => {
                if (frame.style) {
                    frame.style.touchAction = 'pan-y';
                    frame.style.webkitOverflowScrolling = 'touch';
                }
            });
        }, 100);
        
        // Re-enable buttons after successful mount
        //resetButtonStates();
        
    } catch (error) {
        console.error('Error creating custom donation:', error);
        showErrorMessage('Unable to process donation. Please try again.');
        // Re-enable buttons on error
        //resetButtonStates();
    }
}

/*
// Helper function to reset button states
function resetButtonStates() {
    // Re-enable preset amount buttons
    const disableBtns = document.querySelectorAll('.amount-btn');
    disableBtns.forEach(btn => btn.disabled = false);
    
    // Re-enable custom amount input and button
    const customAmountInput = document.getElementById('customAmount');
    const updateBtn = document.querySelector('.custom-amount-input .btn');
    
    if (customAmountInput) {
        customAmountInput.disabled = false;
    }
    
    if (updateBtn) {
        updateBtn.disabled = false;
        updateBtn.textContent = 'Update Amount';
    }
}*/

function showSuccessMessage(email, fullLegalName, billingAddress) {
    console.log('Showing success message:', { email, fullLegalName, billingAddress });
    
    // Hide the checkout form and donation amounts
    const checkoutDiv = document.getElementById('checkout');
    const donationAmounts = document.querySelector('.donation-amounts');
    const customAmountSection = document.querySelector('.custom-amount-section');
    
    if (checkoutDiv) {
        checkoutDiv.style.display = 'none';
    }
    if (donationAmounts) {
        donationAmounts.style.display = 'none';
    }
    if (customAmountSection) {
        customAmountSection.style.display = 'none';
    }
    
    // Format address if available
    let addressHtml = '';
    if (billingAddress) {
        const addressParts = [
            billingAddress.line1,
            billingAddress.line2,
            billingAddress.city,
            billingAddress.state,
            billingAddress.postal_code,
            billingAddress.country
        ].filter(part => part); // Remove null/empty parts
        
        if (addressParts.length > 0) {
            addressHtml = `<p><strong>Billing Address:</strong> ${addressParts.join(', ')}</p>`;
        }
    }

    /*
    // Create success message
    const successDiv = document.createElement('div');
    successDiv.className = 'donation-success';
    successDiv.innerHTML = `
        <div class="success-content">
            <h2>🎉 Thank You for Your Donation!</h2>
            <p>Your generous donation has been successfully processed.</p>
            ${fullLegalName ? `<p><strong>Donor Name:</strong> ${fullLegalName}</p>` : ''}
            ${email ? `<p><strong>Receipt Email:</strong> ${email}</p>` : ''}
            ${addressHtml}
            <p>Your support helps us continue serving and protecting our community!</p>
            <button onclick="location.reload()" class="btn btn-primary">Make Another Donation</button>
        </div>
    `;
    
    // Insert success message after the checkout div or at the end of the main content
    const insertTarget = checkoutDiv || document.querySelector('main') || document.body;
    if (checkoutDiv) {
        checkoutDiv.parentNode.insertBefore(successDiv, checkoutDiv.nextSibling);
    } else {
        insertTarget.appendChild(successDiv);
    }

    console.log('Success message displayed');
    */
}

function showErrorMessage(message) {
    const checkoutDiv = document.getElementById('checkout');
    checkoutDiv.innerHTML = `
        <div class="error-message">
            <h3>${message}</h3>
            <button onclick="location.reload()" class="btn btn-secondary">Try Again</button>
        </div>
    `;
}

// Export function for use by amount buttons if needed
window.createCustomDonation = createCustomDonation;

// Handle custom amount input
function handleCustomAmount() {
    const customAmountInput = document.getElementById('customAmount');
    const amount = parseFloat(customAmountInput.value);
    
    // Validate the amount
    if (isNaN(amount) || amount <= 0) {
        alert('Please enter a valid donation amount.');
        return;
    }
    
    if (amount < 1) {
        alert('Minimum donation amount is $1.00');
        return;
    }
    
    if (amount > 999999) {
        alert('Maximum donation amount is $999,999.00');
        return;
    }
    
    // Round to 2 decimal places
    const roundedAmount = Math.round(amount * 100) / 100;
    
    // Update the input field to show the rounded amount
    customAmountInput.value = roundedAmount.toFixed(2);
    
    // Disable all preset amount buttons and custom input while processing
    const disableBtns = document.querySelectorAll('.amount-btn');
    disableBtns.forEach(btn => btn.disabled = true);
    
    const updateBtn = document.querySelector('.custom-amount-input .btn');
    updateBtn.disabled = true;
    updateBtn.textContent = 'Updating...';
    customAmountInput.disabled = true;
    
    // Create donation with custom amount
    createCustomDonation(roundedAmount);
}

// Export function for use by the HTML onclick handler
window.handleCustomAmount = handleCustomAmount;