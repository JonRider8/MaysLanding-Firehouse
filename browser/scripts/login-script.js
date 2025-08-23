
        // Basic form handling for admin login
        document.addEventListener('DOMContentLoaded', function() {
            const form = document.getElementById('admin-login-form');
            
            if (form) {
                form.addEventListener('submit', handleLoginSubmit);
            }
            
            // Mobile menu functionality is now handled by navbar-script.js
        });

        async function handleLoginSubmit(event) {
            event.preventDefault();
            
            const username = document.getElementById('username').value.trim();
            const password = document.getElementById('password').value.trim();
            
            if (!username || !password) {
                showLoginMessage('Please enter both username and password.', 'error');
                return;
            }
            
            try {
                showLoginMessage('Authenticating...', 'loading');
                
                // TODO: Replace with actual authentication endpoint
                const response = await fetch('/admin-login', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ username, password })
                });
                
                if (response.ok) {
                    const data = await response.json();
                    if (data.success) {
                        showLoginMessage('Login successful! Redirecting...', 'success');
                        // Redirect to admin dashboard
                        setTimeout(() => {
                            window.location.href = '/admin/dashboard';
                        }, 1500);
                    } else {
                        showLoginMessage('Invalid username or password.', 'error');
                    }
                } else {
                    showLoginMessage('Authentication failed. Please try again.', 'error');
                }
            } catch (error) {
                console.error('Login error:', error);
                showLoginMessage('Connection error. Please try again later.', 'error');
            }
        }

        function showLoginMessage(message, type) {
            // Remove existing message
            const existingMessage = document.querySelector('.login-message');
            if (existingMessage) {
                existingMessage.remove();
            }
            
            // Create new message
            const messageDiv = document.createElement('div');
            messageDiv.className = `login-message ${type}`;
            messageDiv.textContent = message;
            
            // Insert after form
            const form = document.querySelector('.login-form');
            form.appendChild(messageDiv);
            
            // Auto-remove after 5 seconds for non-loading messages
            if (type !== 'loading') {
                setTimeout(() => {
                    if (messageDiv.parentNode) {
                        messageDiv.remove();
                    }
                }, 5000);
            }
        }