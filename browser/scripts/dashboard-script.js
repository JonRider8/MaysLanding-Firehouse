// Dashboard functionality
document.addEventListener('DOMContentLoaded', function() {
    // Check if user is logged in (you might want to implement session management)
    checkAuthentication();
    
    // Set up logout functionality
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }
});

function checkAuthentication() {
    // TODO: Implement proper session/token validation
    // For now, just display basic welcome message
    const welcomeElement = document.getElementById('welcome-user');
    if (welcomeElement) {
        // You could get user info from localStorage or session
        welcomeElement.textContent = 'Welcome, Administrator';
    }
}

function handleLogout() {
    // Call the server logout endpoint
    fetch('/admin-logout', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        credentials: 'include' // Include session cookies
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            // Clear any stored authentication data
            localStorage.removeItem('adminUser');
            sessionStorage.removeItem('adminUser');
            
            // Redirect to login page
            window.location.href = '/admin/login';
        } else {
            console.error('Logout failed:', data.message);
            alert('Logout failed. Please try again.');
        }
    })
    .catch(error => {
        console.error('Error during logout:', error);
        alert('An error occurred during logout.');
    });
}

// Dashboard card functions - placeholder implementations
function viewReservations() {
    alert('Hall Reservations feature coming soon!');
    // TODO: Implement reservations management
}

function manageHome() {
    alert('Home Management feature coming soon!');
    // TODO: Implement home management
}

function manageEducation() {
    alert('Education Management feature coming soon!');
    // TODO: Implement education management
}

function manageApparel() {
    alert('Apparel Management feature coming soon!');
    // TODO: Implement apparel management
}