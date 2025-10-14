document.addEventListener('DOMContentLoaded', function() {
    const form = document.querySelector('.apply-form form');
    const submitButton = form.querySelector('button[type="submit"]');

    // Form validation function
    async function validateForm(event) {
        event.preventDefault(); // Prevent default form submission
        
        let isValid = true;
        const errors = [];

        // Get form elements
        const firstName = document.getElementById('firstName');
        const lastName = document.getElementById('lastName');
        const email = document.getElementById('email');
        const phone = document.getElementById('phone');
        const address = document.getElementById('address');
        const age = document.getElementById('age');
        const comments = document.getElementById('comments');

        // Clear previous error styling
        clearErrors();

        // Validate first name
        if (!firstName.value.trim()) {
            addError(firstName, 'First name is required');
            isValid = false;
        } else if (!isValidName(firstName.value.trim())) {
            addError(firstName, 'First name can only contain letters and dashes');
            isValid = false;
        }

        // Validate last name
        if (!lastName.value.trim()) {
            addError(lastName, 'Last name is required');
            isValid = false;
        } else if (!isValidName(lastName.value.trim())) {
            addError(lastName, 'Last name can only contain letters and dashes');
            isValid = false;
        }

        // Validate email
        if (!email.value.trim()) {
            addError(email, 'Email is required');
            isValid = false;
        } else if (!isValidEmail(email.value.trim())) {
            addError(email, 'Please enter a valid email address');
            isValid = false;
        }

        // Validate phone
        if (!phone.value.trim()) {
            addError(phone, 'Phone number is required');
            isValid = false;
        }

        // Validate address
        if (!address.value.trim()) {
            addError(address, 'Address is required');
            isValid = false;
        }

        // Validate age
        if (!age.value.trim()) {
            addError(age, 'Age is required');
            isValid = false;
        } else if (!isValidAge(age.value.trim())) {
            addError(age, 'Age must be a number between 18 and 99');
            isValid = false;
        }

        // Check if at least one certification checkbox is selected (optional validation)
        const checkboxes = document.querySelectorAll('.checkbox-group input[type="checkbox"]');
        const isAnyChecked = Array.from(checkboxes).some(checkbox => checkbox.checked);
        
        if (!isAnyChecked) {
            const checkboxGroup = document.querySelector('.checkbox-group');
            addError(checkboxGroup, 'Please select at least one certification option');
            isValid = false;
        }

        // Comments are optional, so no validation needed

        // If form is valid, submit it to the server
        if (isValid) {
            // Show loading state
            submitButton.disabled = true;
            submitButton.textContent = 'Submitting...';
            
            // Prepare form data
            const formData = {
                firstName: firstName.value.trim(),
                lastName: lastName.value.trim(),
                email: email.value.trim(),
                phone: phone.value.trim(),
                address: address.value.trim(),
                age: age.value.trim(),
                firefighter1: document.getElementById('firefighter1').checked,
                firefighter2: document.getElementById('firefighter2').checked,
                emtBasic: document.getElementById('emt-basic').checked,
                emtParamedic: document.getElementById('emt-paramedic').checked,
                scuba: document.getElementById('scuba').checked,
                none: document.getElementById('none').checked,
                comments: comments.value.trim()
            };
            
            // Submit to server
            try {
                const response = await fetch('/submit-join-application', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(formData)
                });
                
                const result = await response.json();
                
                if (result.success) {
                    showSuccessMessage(result.message || 'Application submitted successfully! We will contact you soon.');
                    form.reset(); // Clear the form
                } else {
                    showErrorMessage(result.message || 'Failed to submit application. Please try again.');
                }
            } catch (error) {
                console.error('Error submitting application:', error);
                showErrorMessage('Failed to submit application. Please check your connection and try again.');
            } finally {
                // Reset button state
                submitButton.disabled = false;
                submitButton.textContent = 'Submit Application';
            }
        } else {
            showErrorMessage('Please correct the errors above and try again.');
        }
    }

    // Helper function to validate names (letters, spaces, and dashes only)
    function isValidName(name) {
        const nameRegex = /^[a-zA-Z\s\-]+$/;
        return nameRegex.test(name);
    }

    // Helper function to validate email
    function isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    // Helper function to validate age
    function isValidAge(ageValue) {
        const age = parseInt(ageValue);
        return !isNaN(age) && age >= 18 && age <= 99;
    }

    // Function to add error styling and message
    function addError(element, message) {
        element.style.borderColor = '#e53e3e';
        element.style.boxShadow = '0 0 0 3px rgba(229, 62, 62, 0.1)';
        
        // Create error message element
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.textContent = message;
        errorDiv.style.color = '#e53e3e';
        errorDiv.style.fontSize = '0.875rem';
        errorDiv.style.marginTop = '0.25rem';
        errorDiv.style.fontWeight = '500';
        
        // Insert error message after the element
        element.parentNode.insertBefore(errorDiv, element.nextSibling);
    }

    // Function to clear all error styling and messages
    function clearErrors() {
        // Clear error styling from inputs
        const inputs = form.querySelectorAll('input, textarea');
        inputs.forEach(input => {
            input.style.borderColor = '';
            input.style.boxShadow = '';
        });

        // Remove error messages
        const errorMessages = form.querySelectorAll('.error-message');
        errorMessages.forEach(msg => msg.remove());

        // Clear status messages
        const statusMessages = form.querySelectorAll('.status-message');
        statusMessages.forEach(msg => msg.remove());
    }

    // Function to show success message
    function showSuccessMessage(message) {
        const messageDiv = document.createElement('div');
        messageDiv.className = 'status-message success';
        messageDiv.textContent = message;
        messageDiv.style.cssText = `
            background-color: #d4edda;
            color: #155724;
            border: 1px solid #c3e6cb;
            border-radius: 6px;
            padding: 1rem;
            margin-top: 1rem;
            text-align: center;
            font-weight: 500;
        `;
        
        submitButton.parentNode.insertBefore(messageDiv, submitButton.nextSibling);
        
        // Scroll to message
        messageDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    // Function to show error message
    function showErrorMessage(message) {
        const messageDiv = document.createElement('div');
        messageDiv.className = 'status-message error';
        messageDiv.textContent = message;
        messageDiv.style.cssText = `
            background-color: #f8d7da;
            color: #721c24;
            border: 1px solid #f5c6cb;
            border-radius: 6px;
            padding: 1rem;
            margin-top: 1rem;
            text-align: center;
            font-weight: 500;
        `;
        
        submitButton.parentNode.insertBefore(messageDiv, submitButton.nextSibling);
        
        // Scroll to message
        messageDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    // Real-time validation for names (remove numbers and special characters as user types)
    function sanitizeName(event) {
        const input = event.target;
        const cursorPosition = input.selectionStart;
        const originalValue = input.value;
        
        // Remove numbers and special characters (except spaces and dashes)
        input.value = input.value.replace(/[^a-zA-Z\s\-]/g, '');
        
        // Restore cursor position if value changed
        if (originalValue !== input.value) {
            input.setSelectionRange(cursorPosition - 1, cursorPosition - 1);
        }
    }

    // Real-time validation for age (only allow numbers)
    function sanitizeAge(event) {
        const input = event.target;
        // Remove non-numeric characters
        input.value = input.value.replace(/[^0-9]/g, '');
        
        // Limit to reasonable age range
        if (input.value && parseInt(input.value) > 99) {
            input.value = '99';
        }
    }

    // Add event listeners
    form.addEventListener('submit', validateForm);
    
    // Add real-time sanitization
    document.getElementById('firstName').addEventListener('input', sanitizeName);
    document.getElementById('lastName').addEventListener('input', sanitizeName);
    document.getElementById('age').addEventListener('input', sanitizeAge);

    // Clear error styling when user starts typing
    const allInputs = form.querySelectorAll('input, textarea');
    allInputs.forEach(input => {
        input.addEventListener('focus', function() {
            this.style.borderColor = '';
            this.style.boxShadow = '';
            
            // Remove associated error message
            const nextElement = this.nextElementSibling;
            if (nextElement && nextElement.classList.contains('error-message')) {
                nextElement.remove();
            }
        });
    });

    // Load chief info for join page
    fetchChiefForJoin();
});

// Fetch chief info and update join page chief section
async function fetchChiefForJoin() {
    try {
        const resp = await fetch('/api/chief-info');
        if (!resp.ok) return;
        const data = await resp.json();
        if (!data.success || !data.chief) return;
        const chief = data.chief;

        // Update image
        const img = document.querySelector('.chief-message-content img.chief-image');
        if (img && chief.image_url) {
            img.src = chief.image_url;
            img.alt = chief.alt_text || img.alt;
        }

        // Update blockquote and cite
        const bq = document.querySelector('.chief-message-content blockquote');
        if (bq) {
            // update quote text (remove existing text nodes except cite)
            // clear children
            while (bq.firstChild) bq.removeChild(bq.firstChild);
            // insert quote as text in a paragraph-like node
            const quoteNode = document.createElement('span');
            quoteNode.textContent = chief.quote || '';
            bq.appendChild(quoteNode);
            // recreate cite
            const newCite = document.createElement('cite');
            const displayName = chief.name ? `${chief.name}` : 'Chief';
            newCite.textContent = `— ${displayName}, Chief`;
            bq.appendChild(newCite);
        }
    } catch (err) {
        console.error('Error fetching chief info for join page:', err);
    }
}
