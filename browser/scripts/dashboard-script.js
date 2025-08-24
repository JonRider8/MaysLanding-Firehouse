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

// Dashboard card functions - reservation management implementation
function viewReservations() {
    // Hide dashboard cards and show reservation management
    const dashboardCards = document.querySelector('.dashboard-cards');
    const dashboardContent = document.querySelector('.dashboard-content');
    
    // Hide the cards
    dashboardCards.style.display = 'none';
    
    // Create reservation management container
    const reservationContainer = document.createElement('div');
    reservationContainer.className = 'reservation-management';
    reservationContainer.id = 'reservation-management';
    
    reservationContainer.innerHTML = `
        <div class="reservation-header">
            <h2>Hall Reservation Management</h2>
            <button class="back-btn" onclick="backToDashboard()">← Back to Dashboard</button>
        </div>
        
        <div class="reservation-boxes">
            <!-- Confirmed Reservations Box -->
            <div class="reservation-box confirmed-box">
                <h3>Confirmed Reservations</h3>
                <div class="reservation-list" id="confirmed-reservations">
                    <div class="loading">Loading confirmed reservations...</div>
                </div>
            </div>
            
            <!-- Confirm Reservations Box -->
            <div class="reservation-box confirm-box">
                <h3>Confirm Reservations</h3>
                <div class="confirm-section">
                    <label for="confirmation-code">Confirmation Code:</label>
                    <div class="input-group">
                        <input type="text" id="confirmation-code" placeholder="Enter confirmation code">
                        <button onclick="pasteFromClipboard()" class="paste-btn">📋 Paste</button>
                    </div>
                    <button onclick="confirmReservation()" class="confirm-btn">Confirm Reservation</button>
                </div>
                <div class="pending-list" id="pending-reservations">
                    <h4>Pending Confirmations:</h4>
                    <div class="loading">Loading pending reservations...</div>
                </div>
            </div>
            
            <!-- Recent Reservations Box -->
            <div class="reservation-box recent-box">
                <h3>Past Confirmed Reservations (Last 3 Months)</h3>
                <div class="reservation-list" id="recent-reservations">
                    <div class="loading">Loading recent reservations...</div>
                </div>
            </div>
        </div>
    `;
    
    // Add the reservation container to dashboard content
    dashboardContent.appendChild(reservationContainer);
    
    // Load reservation data
    loadConfirmedReservations();
    loadPendingReservations();
    loadRecentReservations();
}

function backToDashboard() {
    // Remove reservation management container
    const reservationContainer = document.getElementById('reservation-management');
    if (reservationContainer) {
        reservationContainer.remove();
    }
    
    // Show dashboard cards again
    const dashboardCards = document.querySelector('.dashboard-cards');
    dashboardCards.style.display = 'grid';
}

async function pasteFromClipboard() {
    try {
        const text = await navigator.clipboard.readText();
        document.getElementById('confirmation-code').value = text.trim();
    } catch (err) {
        console.error('Failed to read clipboard contents: ', err);
        alert('Unable to paste from clipboard. Please paste manually.');
    }
}

async function confirmReservation() {
    const confirmationCode = document.getElementById('confirmation-code').value.trim();
    
    if (!confirmationCode) {
        alert('Please enter a confirmation code');
        return;
    }
    
    try {
        const response = await fetch('/admin-confirm-reservation', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            credentials: 'include',
            body: JSON.stringify({ confirmationCode })
        });
        
        const data = await response.json();
        
        if (data.success) {
            alert('Reservation confirmed successfully!');
            document.getElementById('confirmation-code').value = '';
            // Reload the reservation lists
            loadConfirmedReservations();
            loadPendingReservations();
        } else {
            alert('Error confirming reservation: ' + data.message);
        }
    } catch (error) {
        console.error('Error confirming reservation:', error);
        alert('Error confirming reservation. Please try again.');
    }
}

async function loadConfirmedReservations() {
    try {
        const response = await fetch('/admin-reservations?status=confirmed', {
            credentials: 'include'
        });
        const data = await response.json();
        
        const container = document.getElementById('confirmed-reservations');
        if (data.success && data.reservations.length > 0) {
            container.innerHTML = data.reservations.map(reservation => `
                <div class="reservation-item confirmed">
                    <div class="reservation-info">
                        <strong>${reservation.first_name} ${reservation.last_name}</strong>
                        <span class="date">${formatDate(reservation.reservation_date)}</span>
                        <span class="time">${formatTime(reservation.begin_time)} - ${formatTime(reservation.end_time)}</span>
                    </div>
                </div>
            `).join('');
        } else {
            container.innerHTML = '<div class="no-data">No confirmed reservations</div>';
        }
    } catch (error) {
        console.error('Error loading confirmed reservations:', error);
        document.getElementById('confirmed-reservations').innerHTML = '<div class="error">Error loading confirmed reservations</div>';
    }
}

async function loadPendingReservations() {
    try {
        const response = await fetch('/admin-reservations?status=pending', {
            credentials: 'include'
        });
        const data = await response.json();
        
        const container = document.getElementById('pending-reservations');
        if (data.success && data.reservations.length > 0) {
            const listHtml = '<h4>Pending Confirmations:</h4>' + data.reservations.map(reservation => `
                <div class="reservation-item pending">
                    <div class="reservation-info">
                        <strong>${reservation.first_name} ${reservation.last_name}</strong>
                        <span class="date">${formatDate(reservation.reservation_date)}</span>
                        <span class="time">${formatTime(reservation.begin_time)} - ${formatTime(reservation.end_time)}</span>
                    </div>
                </div>
            `).join('');
            container.innerHTML = listHtml;
        } else {
            container.innerHTML = '<h4>Pending Confirmations:</h4><div class="no-data">No pending reservations</div>';
        }
    } catch (error) {
        console.error('Error loading pending reservations:', error);
        document.getElementById('pending-reservations').innerHTML = '<h4>Pending Confirmations:</h4><div class="error">Error loading pending reservations</div>';
    }
}

async function loadRecentReservations() {
    try {
        const response = await fetch('/admin-reservations?period=recent', {
            credentials: 'include'
        });
        const data = await response.json();
        
        const container = document.getElementById('recent-reservations');
        if (data.success && data.reservations.length > 0) {
            container.innerHTML = data.reservations.map(reservation => `
                <div class="reservation-item recent">
                    <div class="reservation-info">
                        <strong>${reservation.first_name} ${reservation.last_name}</strong>
                        <span class="date">${formatDate(reservation.reservation_date)}</span>
                        <span class="time">${formatTime(reservation.begin_time)} - ${formatTime(reservation.end_time)}</span>
                        <span class="status confirmed">Confirmed</span>
                    </div>
                </div>
            `).join('');
        } else {
            container.innerHTML = '<div class="no-data">No recent confirmed reservations</div>';
        }
    } catch (error) {
        console.error('Error loading recent reservations:', error);
        document.getElementById('recent-reservations').innerHTML = '<div class="error">Error loading recent reservations</div>';
    }
}

// Helper functions for formatting
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
        weekday: 'short', 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
    });
}

function formatTime(timeString) {
    if (!timeString) return '';
    const time = new Date(`1970-01-01T${timeString}`);
    return time.toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit', 
        hour12: true 
    });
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