// ================= Dashboard Functionality ================= //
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
            if (typeof window !== 'undefined' && window.localStorage) {
                window.localStorage.removeItem('adminUser');
            }
            if (typeof window !== 'undefined' && window.sessionStorage) {
                window.sessionStorage.removeItem('adminUser');
            }
            
            // Redirect to login page
            window.location.href = '/admin/login';
        } else {
            console.error('Logout failed:', data.message);
            console.error('Logout failed. Please try again.');
        }
    })
    .catch(error => {
        console.error('Error during logout:', error);
        if (typeof window !== 'undefined' && typeof window.alert === 'function') {
            window.alert('An error occurred during logout.');
        } else {
            console.error('An error occurred during logout.');
        }
    });
}

function backToDashboard() {
    // Remove reservation management container
    const reservationContainer = document.getElementById('reservation-management');
    if (reservationContainer) {
        reservationContainer.remove();
    }

    // Remove home management container
    const homeContainer = document.getElementById('home-management');
    if (homeContainer) {
        homeContainer.remove();
    }

    // Remove education management container
    const educationContainer = document.getElementById('education-management');
    if (educationContainer) {
        educationContainer.remove();
    }

    // Remove image management container
    const imageContainer = document.getElementById('image-management');
    if (imageContainer) {
        imageContainer.remove();
    }

    // Close any open modals (home, education, images)
    closeEditModal();
    closeEducationEditModal && closeEducationEditModal();
    // If you have an image modal close function, call it here
    if (typeof closeImageEditModal === 'function') {
        closeImageEditModal();
    }

    // Remove chief management container
    const chiefContainer = document.getElementById('chief-management');
    if (chiefContainer) {
        chiefContainer.remove();
    }

    const apparatusContainer = document.getElementById('apparatus-management');
    if (apparatusContainer) {
        apparatusContainer.remove();
    }

    // Show dashboard cards again
    const dashboardCards = document.querySelector('.dashboard-cards');
    dashboardCards.style.display = 'grid';
}



// ================= Hall Reservation Management ================= //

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
            <button class="back-btn" onclick="backToDashboard()">← Back to Dashboard</button>
            <h2>Hall Reservation Management</h2>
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

async function pasteFromClipboard() {
    try {
        if (typeof window !== 'undefined' && typeof window.navigator !== 'undefined' && window.navigator.clipboard && typeof window.navigator.clipboard.readText === 'function') {
            const text = await window.navigator.clipboard.readText();
            document.getElementById('confirmation-code').value = text.trim();
        } else {
            if (typeof window !== 'undefined' && typeof window.alert === 'function') {
                window.alert('Clipboard API is not available in this environment. Please paste manually.');
            } else {
                console.error('Clipboard API is not available in this environment. Please paste manually.');
            }
        }
    } catch (err) {
        console.error('Failed to read clipboard contents: ', err);
        window.alert('Unable to paste from clipboard. Please paste manually.');
    }
}

async function confirmReservation() {
    const confirmationCode = document.getElementById('confirmation-code').value.trim();
    
    if (!confirmationCode) {
        window.alert('Please enter a confirmation code');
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
            window.alert('Reservation confirmed successfully!');
            document.getElementById('confirmation-code').value = '';
            // Reload the reservation lists
            loadConfirmedReservations();
            loadPendingReservations();
        } else {
            window.alert('Error confirming reservation: ' + data.message);
        }
    } catch (error) {
        console.error('Error confirming reservation:', error);
        window.alert('Error confirming reservation. Please try again.');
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



// ================= Home Article Management ================= //

function manageHome() {
    // Hide dashboard cards and show home management
    const dashboardCards = document.querySelector('.dashboard-cards');
    const dashboardContent = document.querySelector('.dashboard-content');
    
    // Hide the cards
    dashboardCards.style.display = 'none';
    
    // Create home management container
    const homeContainer = document.createElement('div');
    homeContainer.className = 'home-management';
    homeContainer.id = 'home-management';
    
    homeContainer.innerHTML = `
        <div class="home-header">
            <button class="back-btn" onclick="backToDashboard()">← Back to Dashboard</button>
            <h2>Home Page Article Management</h2>
        </div>
        
        <div class="home-actions">
            <button class="create-btn" onclick="createNewArticle()">+ Create New Article</button>
        </div>
        
        <div class="articles-grid" id="articles-grid">
            <div class="loading">Loading articles...</div>
        </div>
    `;
    
    // Add the home container to dashboard content
    dashboardContent.appendChild(homeContainer);
    
    // Load home articles
    loadHomeArticles();
}

async function loadHomeArticles() {
    try {
        const response = await fetch('/api/articles/3', {
            credentials: 'include'
        });
        const data = await response.json();
        
        const container = document.getElementById('articles-grid');
        if (data.success && data.articles.length > 0) {
            container.innerHTML = data.articles.map(article => createArticleCard(article)).join('');
        } else {
            container.innerHTML = '<div class="no-data">No articles found. Create your first article!</div>';
        }
    } catch (error) {
        console.error('Error loading home articles:', error);
        document.getElementById('articles-grid').innerHTML = '<div class="error">Error loading articles</div>';
    }
}

function createArticleCard(article) {
    // Truncate content to about 8rem worth of text (roughly 500 characters)
    const truncatedContent = truncateContent(article.content, 500);
    const date = new Date(article.published_at).toLocaleDateString();

    return `
        <div class="article-card" data-article-id="${article.article_id}">
            <div class="article-preview">
                <h3>${article.title}</h3>
                <div class="article-content-preview">${truncatedContent}</div>
                <div class="article-meta">
                    <span>By ${article.author || 'Unknown'}</span>
                    <span>${date}</span>
                </div>
            </div>
            <div class="article-actions">
                <button class="view-btn" onclick="toggleArticleView(${article.article_id})">View Full</button>
                <button class="edit-btn" onclick="editArticle(${article.article_id})">Edit/Delete</button>
            </div>
            <div class="article-full-content" style="display: none;">
                ${article.content}
            </div>
        </div>
    `;
}

function truncateContent(content, maxLength) {
    // Strip HTML tags to get plain text for length calculation
    const textContent = content.replace(/<[^>]*>/g, '');
    
    // If the text content is shorter than maxLength, return original content
    if (textContent.length <= maxLength) {
        return content;
    }
    
    // Find a good breaking point (end of sentence or word)
    let truncated = textContent.substring(0, maxLength);
    const lastPeriod = truncated.lastIndexOf('.');
    const lastSpace = truncated.lastIndexOf(' ');
    
    if (lastPeriod > maxLength * 0.8) {
        truncated = textContent.substring(0, lastPeriod + 1);
    } else if (lastSpace > maxLength * 0.8) {
        truncated = textContent.substring(0, lastSpace);
    }
    
    // Simple approach: strip HTML and add basic formatting back
    // This prevents malformed HTML that causes overlapping text
    const sentences = truncated.split(/(?<=[.!?])\s+/).filter(s => s.trim());
    const formattedContent = sentences.map(sentence => `<p>${sentence.trim()}</p>`).join('');
    
    return formattedContent + '<p class="fade-out">...</p>';
}

function toggleArticleView(articleId) {
    const card = document.querySelector(`[data-article-id="${articleId}"]`);
    const preview = card.querySelector('.article-preview');
    const fullContent = card.querySelector('.article-full-content');
    const viewBtn = card.querySelector('.view-btn');
    
    if (fullContent.style.display === 'none') {
        // Show full content
        preview.style.display = 'none';
        fullContent.style.display = 'block';
        viewBtn.textContent = 'Close Full View';
        card.classList.add('expanded');
    } else {
        // Show preview
        preview.style.display = 'block';
        fullContent.style.display = 'none';
        viewBtn.textContent = 'View Full';
        card.classList.remove('expanded');
    }
}

function editArticle(articleId) {
    // Show edit/delete options without expanding the article
    showEditDeleteModal(articleId);
}

function showEditDeleteModal(articleId) {
    const modal = document.createElement('div');
    modal.className = 'edit-modal';
    modal.innerHTML = `
        <div class="modal-content">
            <h3>Article Actions</h3>
            <p>What would you like to do with this article?</p>
            <div class="modal-actions">
                <button class="edit-action-btn" onclick="openEditForm(${articleId})">Edit Article</button>
                <button class="delete-action-btn" onclick="deleteArticle(${articleId})">Delete Article</button>
                <button class="cancel-btn" onclick="closeEditModal()">Cancel</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Close modal when clicking outside
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            closeEditModal();
        }
    });
}

function closeEditModal() {
    const modal = document.querySelector('.edit-modal');
    if (modal) {
        modal.remove();
    }
}

function openEditForm(articleId) {
    closeEditModal();
    
    // Fetch the article data first
    fetch(`/api/article/${articleId}`, {
        credentials: 'include'
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            showEditArticleForm(data.article);
        } else {
            window.alert('Error loading article: ' + data.message);
        }
    })
    .catch(error => {
        console.error('Error loading article:', error);
        if (typeof window !== 'undefined' && typeof window.alert === 'function') {
            window.alert('Error loading article. Please try again.');
        } else {
            console.error('Error loading article. Please try again.');
        }
    });
}

function showEditArticleForm(article) {
    // Hide the articles grid
    const articlesGrid = document.getElementById('articles-grid');
    articlesGrid.style.display = 'none';
    
    // Hide the create button
    const homeActions = document.querySelector('.home-actions');
    homeActions.style.display = 'none';
    
    // Create the article editor container
    const homeContainer = document.getElementById('home-management');
    const editorContainer = document.createElement('div');
    editorContainer.className = 'article-editor-container';
    editorContainer.id = 'edit-article-editor-container';
    
    editorContainer.innerHTML = `
        <div class="editor-header">
            <h3>Edit Article</h3>
            <button class="cancel-editor-btn" onclick="cancelEditArticle()">Cancel</button>
        </div>
        
        <div class="article-form">
            <div class="form-group">
                <label for="edit-article-title">Article Title:</label>
                <input type="text" id="edit-article-title" placeholder="Enter article title" required>
            </div>
            
            <div class="form-group">
                <label for="edit-article-author">Author:</label>
                <input type="text" id="edit-article-author" placeholder="Enter author name" required>
            </div>
            
            <div class="form-group">
                <label for="edit-editor">Article Content:</label>
                <div id="edit-editor"></div>
            </div>
            
            <div class="editor-actions">
                <button class="save-article-btn" onclick="updateArticle(${article.article_id})">Update Article</button>
                <button class="cancel-editor-btn" onclick="cancelEditArticle()">Cancel</button>
            </div>
        </div>
    `;
    
    homeContainer.appendChild(editorContainer);
    
    // Initialize Quill editor with custom toolbar
    const quill = new Quill('#edit-editor', {
        theme: 'snow',
        modules: {
            toolbar: [
                ['bold'],
                [{ 'header': [3, false] }],
                [{ 'list': 'bullet' }],
                ['link'],
                ['clean'] 
            ]
        },
        placeholder: 'Write your article content here...'
    });
    
    // Populate the form with article data
    document.getElementById('edit-article-title').value = article.title;
    document.getElementById('edit-article-author').value = article.author;
    
    // Convert HTML to Quill Delta and set content
    // This removes HTML elements and preserves only the text and formatting
    quill.clipboard.dangerouslyPasteHTML(article.content);
    
    // Store quill instance globally for saving
    window.editArticleQuill = quill;
    window.editingArticleId = article.article_id;
}

function cancelEditArticle() {
    // Remove the editor container
    const editorContainer = document.getElementById('edit-article-editor-container');
    if (editorContainer) {
        editorContainer.remove();
    }
    
    // Show the articles grid again
    const articlesGrid = document.getElementById('articles-grid');
    articlesGrid.style.display = 'grid';
    
    // Show the create button again
    const homeActions = document.querySelector('.home-actions');
    homeActions.style.display = 'block';
    
    // Clean up the global quill instance
    window.editArticleQuill = null;
    window.editingArticleId = null;
}

function updateArticle(articleId) {
    const title = document.getElementById('edit-article-title').value.trim();
    const author = document.getElementById('edit-article-author').value.trim();
    const rawContent = window.editArticleQuill.root.innerHTML;
    
    // Clean up Quill-specific markup
    const content = cleanQuillContent(rawContent);
    
    if (!title) {
        if (typeof window !== 'undefined' && typeof window.alert === 'function') {
            window.alert('Please enter a title for the article');
        } else {
            console.error('Please enter a title for the article');
        }
        return;
    }
    
    if (!author) {
        if (typeof window !== 'undefined' && typeof window.alert === 'function') {
            window.alert('Please enter an author for the article');
        } else {
            console.error('Please enter an author for the article');
        }
        return;
    }
    
    if (!content || content === '<p><br></p>') {
        if (typeof window !== 'undefined' && typeof window.alert === 'function') {
            window.alert('Please enter content for the article');
        } else {
            console.error('Please enter content for the article');
        }
        return;
    }
    
    // Send PUT request to server to update article
    fetch(`/api/articles/${articleId}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
            title: title,
            content: content,
            author: author
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            if (typeof window !== 'undefined' && typeof window.alert === 'function') {
                window.alert('Article updated successfully!');
            } else {
                console.log('Article updated successfully!');
            }
            // Cancel the edit mode and reload articles
            cancelEditArticle();
            loadHomeArticles();
        } else {
            if (typeof window !== 'undefined' && typeof window.alert === 'function') {
                window.alert('Error updating article: ' + data.message);
            } else {
                console.error('Error updating article: ' + data.message);
            }
        }
    })
    .catch(error => {
        console.error('Error updating article:', error);
        if (typeof window !== 'undefined' && typeof window.alert === 'function') {
            window.alert('Error updating article. Please try again.');
        } else {
            console.error('Error updating article. Please try again.');
        }
    });
}

function deleteArticle(articleId) {
    closeEditModal();
    if (typeof window !== 'undefined' && typeof window.confirm === 'function' ? window.confirm('Are you sure you want to delete this article? This action cannot be undone.') : true) {
        // Send DELETE request to server
        fetch(`/api/articles/${articleId}`, {
            method: 'DELETE',
            credentials: 'include'
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                if (typeof window !== 'undefined' && typeof window.alert === 'function') {
                    window.alert('Article deleted successfully!');
                } else {
                    console.log('Article deleted successfully!');
                }
                // Remove the article card from the UI
                const articleCard = document.querySelector(`[data-article-id="${articleId}"]`);
                if (articleCard) {
                    articleCard.remove();
                }
                // Check if there are any articles left
                const articlesGrid = document.getElementById('articles-grid');
                if (articlesGrid.children.length === 0) {
                    articlesGrid.innerHTML = '<div class="no-data">No articles found. Create your first article!</div>';
                }
            } else {
                if (typeof window !== 'undefined' && typeof window.alert === 'function') {
                    window.alert('Error deleting article: ' + data.message);
                } else {
                    console.error('Error deleting article: ' + data.message);
                }
            }
        })
        .catch(error => {
            console.error('Error deleting article:', error);
            if (typeof window !== 'undefined' && typeof window.alert === 'function') {
                window.alert('Error deleting article. Please try again.');
            } else {
                console.error('Error deleting article. Please try again.');
            }
        });
    }
}

function createNewArticle() {
    // Hide the articles grid
    const articlesGrid = document.getElementById('articles-grid');
    articlesGrid.style.display = 'none';
    
    // Hide the create button
    const homeActions = document.querySelector('.home-actions');
    homeActions.style.display = 'none';
    
    // Create the article editor container
    const homeContainer = document.getElementById('home-management');
    const editorContainer = document.createElement('div');
    editorContainer.className = 'article-editor-container';
    editorContainer.id = 'article-editor-container';
    
    editorContainer.innerHTML = `
        <div class="editor-header">
            <h3>Create New Article</h3>
            <button class="cancel-editor-btn" onclick="cancelCreateArticle()">Cancel</button>
        </div>
        
        <div class="article-form">
            <div class="form-group">
                <label for="article-title">Article Title:</label>
                <input type="text" id="article-title" placeholder="Enter article title" required>
            </div>
            
            <div class="form-group">
                <label for="article-author">Author:</label>
                <input type="text" id="article-author" placeholder="Enter author name" required>
            </div>
            
            <div class="form-group">
                <label for="editor">Article Content:</label>
                <div id="editor"></div>
            </div>
            
            <div class="editor-actions">
                <button class="save-article-btn" onclick="saveArticle()">Save Article</button>
                <button class="cancel-editor-btn" onclick="cancelCreateArticle()">Cancel</button>
            </div>
        </div>
    `;
    
    homeContainer.appendChild(editorContainer);
    
    // Initialize Quill editor with custom toolbar
    const quill = new Quill('#editor', {
        theme: 'snow',
        modules: {
            toolbar: [
                ['bold'],
                [{ 'header': [3, false] }],
                [{ 'list': 'bullet' }],
                ['link'],
                ['clean'] 
            ]
        },
        placeholder: 'Write your article content here...'
    });
    
    // Store quill instance globally for saving
    window.articleQuill = quill;
}

function cancelCreateArticle() {
    // Remove the editor container
    const editorContainer = document.getElementById('article-editor-container');
    if (editorContainer) {
        editorContainer.remove();
    }
    
    // Show the articles grid again
    const articlesGrid = document.getElementById('articles-grid');
    articlesGrid.style.display = 'grid';
    
    // Show the create button again
    const homeActions = document.querySelector('.home-actions');
    homeActions.style.display = 'block';
    
    // Clean up the global quill instance
    window.articleQuill = null;
}

function cleanQuillContent(htmlContent) {
    // Create a temporary div to manipulate the HTML
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = htmlContent;
    
    // Remove all <span class="ql-ui"> elements
    const qlUiElements = tempDiv.querySelectorAll('span.ql-ui');
    qlUiElements.forEach(element => element.remove());
    
    // Remove data-list attributes from all elements
    const elementsWithDataList = tempDiv.querySelectorAll('[data-list]');
    elementsWithDataList.forEach(element => {
        element.removeAttribute('data-list');
    });
    
    // Remove any other Quill-specific attributes
    const allElements = tempDiv.querySelectorAll('*');
    allElements.forEach(element => {
        // Remove common Quill attributes
        element.removeAttribute('data-list');
        element.removeAttribute('class'); // Remove classes like ql-* if any
        
        // Keep only essential attributes for semantic elements
        const tagName = element.tagName.toLowerCase();
        if (tagName === 'a') {
            // Keep href for links
            const href = element.getAttribute('href');
            element.removeAttribute('class');
            if (href) element.setAttribute('href', href);
        }
    });
    
    return tempDiv.innerHTML;
}

function saveArticle() {
    // TODO: Implement save functionality
    const title = document.getElementById('article-title').value.trim();
    const author = document.getElementById('article-author').value.trim();
    const rawContent = window.articleQuill.root.innerHTML;
    
    // Clean up Quill-specific markup
    const content = cleanQuillContent(rawContent);
    
    if (!title) {
        if (typeof window !== 'undefined' && typeof window.alert === 'function') {
            window.alert('Please enter a title for the article');
        } else {
            console.error('Please enter a title for the article');
        }
        return;
    }
    
    if (!author) {
        if (typeof window !== 'undefined' && typeof window.alert === 'function') {
            window.alert('Please enter an author for the article');
        } else {
            console.error('Please enter an author for the article');
        }
        return;
    }
    
    if (!content || content === '<p><br></p>') {
        if (typeof window !== 'undefined' && typeof window.alert === 'function') {
            window.alert('Please enter content for the article');
        } else {
            console.error('Please enter content for the article');
        }
        return;
    }
    
    // Send POST request to server to save article
    fetch('/api/articles', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
            section_id: 3, // Home page articles
            title: title,
            content: content,
            author: author
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            if (typeof window !== 'undefined' && typeof window.alert === 'function') {
                window.alert('Article saved successfully!');
            } else {
                console.log('Article saved successfully!');
            }
            // Return to the articles list
            cancelCreateArticle();
            // Reload the articles to show the new one
            loadHomeArticles();
        } else {
            if (typeof window !== 'undefined' && typeof window.alert === 'function') {
                window.alert('Error saving article: ' + data.message);
            } else {
                console.error('Error saving article: ' + data.message);
            }
        }
    })
    .catch(error => {
        console.error('Error saving article:', error);
        if (typeof window !== 'undefined' && typeof window.alert === 'function') {
            window.alert('Error saving article. Please try again.');
        } else {
            console.error('Error saving article. Please try again.');
        }
    });
}



// ================= Education Article Management ================= //

function manageEducation() {
    // Hide dashboard cards and show education management
    const dashboardCards = document.querySelector('.dashboard-cards');
    const dashboardContent = document.querySelector('.dashboard-content');
    
    // Hide the cards
    dashboardCards.style.display = 'none';
    
    // Create education management container
    const educationContainer = document.createElement('div');
    educationContainer.className = 'education-management';
    educationContainer.id = 'education-management';
    
    educationContainer.innerHTML = `
        <div class="education-header">
            <button class="back-btn" onclick="backToDashboard()">← Back to Dashboard</button>
            <h2>Education Page Article Management</h2>
        </div>
        
        <div class="education-sections">
            <!-- Adult Education Section -->
            <div class="education-section adult-section">
                <div class="section-header">
                    <h3>Adult Fire Safety Information</h3>
                    <button class="create-btn" onclick="createNewEducationArticle(2)">+ Create Adult Article</button>
                </div>
                <div class="articles-grid" id="adult-articles-grid">
                    <div class="loading">Loading adult education articles...</div>
                </div>
            </div>
            
            <!-- Youth Education Section -->
            <div class="education-section youth-section">
                <div class="section-header">
                    <h3>Youth Fire Safety Information</h3>
                    <button class="create-btn" onclick="createNewEducationArticle(1)">+ Create Youth Article</button>
                </div>
                <div class="articles-grid" id="youth-articles-grid">
                    <div class="loading">Loading youth education articles...</div>
                </div>
            </div>
        </div>
    `;
    
    // Add the education container to dashboard content
    dashboardContent.appendChild(educationContainer);
    
    // Load education articles for both sections
    loadEducationArticles(2, 'adult-articles-grid'); // Adult articles
    loadEducationArticles(1, 'youth-articles-grid'); // Youth articles
}

async function loadEducationArticles(sectionId, containerId) {
    try {
        const response = await fetch(`/api/articles/${sectionId}`, {
            credentials: 'include'
        });
        const data = await response.json();
        
        const container = document.getElementById(containerId);
        if (data.success && data.articles.length > 0) {
            container.innerHTML = data.articles.map(article => createEducationArticleCard(article)).join('');
        } else {
            const sectionName = sectionId === 2 ? 'adult' : 'youth';
            container.innerHTML = `<div class="no-data">No ${sectionName} education articles found. Create your first article!</div>`;
        }
    } catch (error) {
        console.error('Error loading education articles:', error);
        document.getElementById(containerId).innerHTML = '<div class="error">Error loading articles</div>';
    }
}

function createEducationArticleCard(article) {
    // Truncate content to about 8rem worth of text (roughly 500 characters)
    const truncatedContent = truncateContent(article.content, 500);
    const date = new Date(article.published_at).toLocaleDateString();

    return `
        <div class="article-card" data-article-id="${article.article_id}">
            <div class="article-preview">
                <h3>${article.title}</h3>
                <div class="article-content-preview">${truncatedContent}</div>
                <div class="article-meta">
                    <span>By ${article.author || 'Unknown'}</span>
                    <span>${date}</span>
                </div>
            </div>
            <div class="article-actions">
                <button class="view-btn" onclick="toggleEducationArticleView(${article.article_id})">View Full</button>
                <button class="edit-btn" onclick="editEducationArticle(${article.article_id})">Edit/Delete</button>
            </div>
            <div class="article-full-content" style="display: none;">
                ${article.content}
            </div>
        </div>
    `;
}

function toggleEducationArticleView(articleId) {
    const card = document.querySelector(`[data-article-id="${articleId}"]`);
    const preview = card.querySelector('.article-preview');
    const fullContent = card.querySelector('.article-full-content');
    const viewBtn = card.querySelector('.view-btn');
    
    if (fullContent.style.display === 'none') {
        // Show full content
        preview.style.display = 'none';
        fullContent.style.display = 'block';
        viewBtn.textContent = 'Close Full View';
        card.classList.add('expanded');
    } else {
        // Show preview
        preview.style.display = 'block';
        fullContent.style.display = 'none';
        viewBtn.textContent = 'View Full';
        card.classList.remove('expanded');
    }
}

function editEducationArticle(articleId) {
    // Show edit/delete options without expanding the article
    showEducationEditDeleteModal(articleId);
}

function showEducationEditDeleteModal(articleId) {
    const modal = document.createElement('div');
    modal.className = 'edit-modal';
    modal.innerHTML = `
        <div class="modal-content">
            <h3>Article Actions</h3>
            <p>What would you like to do with this article?</p>
            <div class="modal-actions">
                <button class="edit-action-btn" onclick="openEducationEditForm(${articleId})">Edit Article</button>
                <button class="delete-action-btn" onclick="deleteEducationArticle(${articleId})">Delete Article</button>
                <button class="cancel-btn" onclick="closeEducationEditModal()">Cancel</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Close modal when clicking outside
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            closeEducationEditModal();
        }
    });
}

function closeEducationEditModal() {
    const modal = document.querySelector('.edit-modal');
    if (modal) {
        modal.remove();
    }
}

function openEducationEditForm(articleId) {
    closeEducationEditModal();
    
    // Fetch the article data first
    fetch(`/api/article/${articleId}`, {
        credentials: 'include'
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            showEducationEditArticleForm(data.article);
        } else {
            if (typeof window !== 'undefined' && typeof window.alert === 'function') {
                window.alert('Error loading article: ' + data.message);
            } else {
                console.error('Error loading article: ' + data.message);
            }
        }
    })
    .catch(error => {
        console.error('Error loading article:', error);
        if (typeof window !== 'undefined' && typeof window.alert === 'function') {
            window.alert('Error loading article. Please try again.');
        } else {
            console.error('Error loading article. Please try again.');
        }
    });
}

function showEducationEditArticleForm(article) {
    // Hide the education sections
    const educationSections = document.querySelector('.education-sections');
    educationSections.style.display = 'none';
    
    // Create the article editor container
    const educationContainer = document.getElementById('education-management');
    const editorContainer = document.createElement('div');
    editorContainer.className = 'article-editor-container';
    editorContainer.id = 'edit-education-article-editor-container';
    
    const sectionName = article.section_id === 2 ? 'Adult' : 'Youth';
    
    editorContainer.innerHTML = `
        <div class="editor-header">
            <h3>Edit ${sectionName} Education Article</h3>
            <button class="cancel-editor-btn" onclick="cancelEditEducationArticle()">Cancel</button>
        </div>
        
        <div class="article-form">
            <div class="form-group">
                <label for="edit-education-article-title">Article Title:</label>
                <input type="text" id="edit-education-article-title" placeholder="Enter article title" required>
            </div>
            
            <div class="form-group">
                <label for="edit-education-article-author">Author:</label>
                <input type="text" id="edit-education-article-author" placeholder="Enter author name" required>
            </div>
            
            <div class="form-group">
                <label for="edit-education-editor">Article Content:</label>
                <div id="edit-education-editor"></div>
            </div>
            
            <div class="editor-actions">
                <button class="save-article-btn" onclick="updateEducationArticle(${article.article_id})">Update Article</button>
                <button class="cancel-editor-btn" onclick="cancelEditEducationArticle()">Cancel</button>
            </div>
        </div>
    `;
    
    educationContainer.appendChild(editorContainer);
    
    // Initialize Quill editor with custom toolbar
    const quill = new Quill('#edit-education-editor', {
        theme: 'snow',
        modules: {
            toolbar: [
                ['bold'],
                [{ 'header': [3, false] }],
                [{ 'list': 'bullet' }],
                ['link'],
                ['clean'] 
            ]
        },
        placeholder: 'Write your article content here...'
    });
    
    // Populate the form with article data
    document.getElementById('edit-education-article-title').value = article.title;
    document.getElementById('edit-education-article-author').value = article.author;
    
    // Convert HTML to Quill Delta and set content
    quill.clipboard.dangerouslyPasteHTML(article.content);
    
    // Store quill instance globally for saving
    window.editEducationArticleQuill = quill;
    window.editingEducationArticleId = article.article_id;
    window.editingEducationSectionId = article.section_id;
}

function cancelEditEducationArticle() {
    // Remove the editor container
    const editorContainer = document.getElementById('edit-education-article-editor-container');
    if (editorContainer) {
        editorContainer.remove();
    }
    
    // Show the education sections again
    const educationSections = document.querySelector('.education-sections');
    educationSections.style.display = 'block';
    
    // Clean up the global quill instance
    window.editEducationArticleQuill = null;
    window.editingEducationArticleId = null;
    window.editingEducationSectionId = null;
}

function updateEducationArticle(articleId) {
    const title = document.getElementById('edit-education-article-title').value.trim();
    const author = document.getElementById('edit-education-article-author').value.trim();
    const rawContent = window.editEducationArticleQuill.root.innerHTML;
    
    // Clean up Quill-specific markup
    const content = cleanQuillContent(rawContent);
    
    if (!title) {
        if (typeof window !== 'undefined' && typeof window.alert === 'function') {
            window.alert('Please enter a title for the article');
        } else {
            console.error('Please enter a title for the article');
        }
        return;
    }
    
    if (!author) {
        if (typeof window !== 'undefined' && typeof window.alert === 'function') {
            window.alert('Please enter an author for the article');
        } else {
            console.error('Please enter an author for the article');
        }
        return;
    }
    
    if (!content || content === '<p><br></p>') {
        if (typeof window !== 'undefined' && typeof window.alert === 'function') {
            window.alert('Please enter content for the article');
        } else {
            console.error('Please enter content for the article');
        }
        return;
    }
    
    // Send PUT request to server to update article
    fetch(`/api/articles/${articleId}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
            title: title,
            content: content,
            author: author
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            if (typeof window !== 'undefined' && typeof window.alert === 'function') {
                window.alert('Article updated successfully!');
            } else {
                console.log('Article updated successfully!');
            }
            // Cancel the edit mode and reload articles
            cancelEditEducationArticle();
            // Reload articles for both sections
            loadEducationArticles(2, 'adult-articles-grid');
            loadEducationArticles(1, 'youth-articles-grid');
        } else {
            if (typeof window !== 'undefined' && typeof window.alert === 'function') {
                window.alert('Error updating article: ' + data.message);
            } else {
                console.error('Error updating article: ' + data.message);
            }
        }
    })
    .catch(error => {
        console.error('Error updating article:', error);
        if (typeof window !== 'undefined' && typeof window.alert === 'function') {
            window.alert('Error updating article. Please try again.');
        } else {
            console.error('Error updating article. Please try again.');
        }
    });
}

function deleteEducationArticle(articleId) {
    closeEducationEditModal();
    if (typeof window !== 'undefined' && typeof window.confirm === 'function' ? window.confirm('Are you sure you want to delete this article? This action cannot be undone.') : true) {
        // Send DELETE request to server
        fetch(`/api/articles/${articleId}`, {
            method: 'DELETE',
            credentials: 'include'
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                if (typeof window !== 'undefined' && typeof window.alert === 'function') {
                    window.alert('Article deleted successfully!');
                } else {
                    console.log('Article deleted successfully!');
                }
                // Remove the article card from the UI
                const articleCard = document.querySelector(`[data-article-id="${articleId}"]`);
                if (articleCard) {
                    articleCard.remove();
                }
                // Reload articles for both sections to update counts
                loadEducationArticles(2, 'adult-articles-grid');
                loadEducationArticles(1, 'youth-articles-grid');
            } else {
                if (typeof window !== 'undefined' && typeof window.alert === 'function') {
                    window.alert('Error deleting article: ' + data.message);
                } else {
                    console.error('Error deleting article: ' + data.message);
                }
            }
        })
        .catch(error => {
            console.error('Error deleting article:', error);
            if (typeof window !== 'undefined' && typeof window.alert === 'function') {
                window.alert('Error deleting article. Please try again.');
            } else {
                console.error('Error deleting article. Please try again.');
            }
        });
    }
}

function createNewEducationArticle(sectionId) {
    // Hide the education sections
    const educationSections = document.querySelector('.education-sections');
    educationSections.style.display = 'none';
    
    // Create the article editor container
    const educationContainer = document.getElementById('education-management');
    const editorContainer = document.createElement('div');
    editorContainer.className = 'article-editor-container';
    editorContainer.id = 'education-article-editor-container';
    
    const sectionName = sectionId === 2 ? 'Adult' : 'Youth';
    
    editorContainer.innerHTML = `
        <div class="editor-header">
            <h3>Create New ${sectionName} Education Article</h3>
            <button class="cancel-editor-btn" onclick="cancelCreateEducationArticle()">Cancel</button>
        </div>
        
        <div class="article-form">
            <div class="form-group">
                <label for="education-article-title">Article Title:</label>
                <input type="text" id="education-article-title" placeholder="Enter article title" required>
            </div>
            
            <div class="form-group">
                <label for="education-article-author">Author:</label>
                <input type="text" id="education-article-author" placeholder="Enter author name" required>
            </div>
            
            <div class="form-group">
                <label for="education-editor">Article Content:</label>
                <div id="education-editor"></div>
            </div>
            
            <div class="editor-actions">
                <button class="save-article-btn" onclick="saveEducationArticle(${sectionId})">Save Article</button>
                <button class="cancel-editor-btn" onclick="cancelCreateEducationArticle()">Cancel</button>
            </div>
        </div>
    `;
    
    educationContainer.appendChild(editorContainer);
    
    // Initialize Quill editor with custom toolbar
    const quill = new Quill('#education-editor', {
        theme: 'snow',
        modules: {
            toolbar: [
                ['bold'],
                [{ 'header': [3, false] }],
                [{ 'list': 'bullet' }],
                ['link'],
                ['clean'] 
            ]
        },
        placeholder: 'Write your article content here...'
    });
    
    // Store quill instance globally for saving
    window.educationArticleQuill = quill;
    window.currentEducationSectionId = sectionId;
}

function cancelCreateEducationArticle() {
    // Remove the editor container
    const editorContainer = document.getElementById('education-article-editor-container');
    if (editorContainer) {
        editorContainer.remove();
    }
    
    // Show the education sections again
    const educationSections = document.querySelector('.education-sections');
    educationSections.style.display = 'block';
    
    // Clean up the global quill instance
    window.educationArticleQuill = null;
    window.currentEducationSectionId = null;
}

function saveEducationArticle(sectionId) {
    const title = document.getElementById('education-article-title').value.trim();
    const author = document.getElementById('education-article-author').value.trim();
    const rawContent = window.educationArticleQuill.root.innerHTML;
    
    // Clean up Quill-specific markup
    const content = cleanQuillContent(rawContent);
    
    if (!title) {
        if (typeof window !== 'undefined' && typeof window.alert === 'function') {
            window.alert('Please enter a title for the article');
        } else {
            console.error('Please enter a title for the article');
        }
        return;
    }
    
    if (!author) {
        if (typeof window !== 'undefined' && typeof window.alert === 'function') {
            window.alert('Please enter an author for the article');
        } else {
            console.error('Please enter an author for the article');
        }
        return;
    }
    
    if (!content || content === '<p><br></p>') {
        if (typeof window !== 'undefined' && typeof window.alert === 'function') {
            window.alert('Please enter content for the article');
        } else {
            console.error('Please enter content for the article');
        }
        return;
    }
    
    // Send POST request to server to save article
    fetch('/api/articles', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
            section_id: sectionId,
            title: title,
            content: content,
            author: author
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            if (typeof window !== 'undefined' && typeof window.alert === 'function') {
                window.alert('Article saved successfully!');
            } else {
                console.log('Article saved successfully!');
            }
            // Return to the articles list
            cancelCreateEducationArticle();
            // Reload the articles to show the new one
            loadEducationArticles(2, 'adult-articles-grid');
            loadEducationArticles(1, 'youth-articles-grid');
        } else {
            if (typeof window !== 'undefined' && typeof window.alert === 'function') {
                window.alert('Error saving article: ' + data.message);
            } else {
                console.error('Error saving article: ' + data.message);
            }
        }
    })
    .catch(error => {
        console.error('Error saving article:', error);
        if (typeof window !== 'undefined' && typeof window.alert === 'function') {
            window.alert('Error saving article. Please try again.');
        } else {
            console.error('Error saving article. Please try again.');
        }
    });
}



// ================= Image Management ================= //
function manageImages() {
    // Hide dashboard cards and show image management
    const dashboardCards = document.querySelector('.dashboard-cards');
    const dashboardContent = document.querySelector('.dashboard-content');

    dashboardCards.style.display = 'none';

    // Create image management container
    const imageContainer = document.createElement('div');
    imageContainer.className = 'image-management';
    imageContainer.id = 'image-management';

    imageContainer.innerHTML = `
        <div class="image-header">
            <button class="back-btn" onclick="backToDashboard()">← Back to Dashboard</button>
            <h2>Homepage Carousel Image Management</h2>
        </div>
        <div class="image-actions" style="display: flex; justify-content: center; width: 100%;">
            <form id="upload-image-form" enctype="multipart/form-data" style="display: flex; flex-direction: column; align-items: center; gap: 18px; margin: 32px 0 24px 0; background: #f5f5f5; padding: 32px 24px; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.07); max-width: 520px; width: 100%;">
                <label for="image-upload" style="font-size: 1.25rem; font-weight: 600; margin-bottom: 8px;">Upload New Image:</label>
                <input type="file" id="image-upload" name="image" accept="image/*" required style="font-size: 1.1rem; padding: 12px; border-radius: 8px; border: 1px solid #ccc; width: 100%; max-width: 400px; background: #fff;">
                <input type="text" id="image-alt" name="alt_text" placeholder="Alt text" required style="font-size: 1.1rem; padding: 12px; border-radius: 8px; border: 1px solid #ccc; width: 100%; max-width: 400px; background: #fff;">
                <input type="text" id="image-desc" name="description" placeholder="Description" style="font-size: 1.1rem; padding: 12px; border-radius: 8px; border: 1px solid #ccc; width: 100%; max-width: 400px; background: #fff;">
                <button type="submit" class="upload-btn" style="background: #d32f2f; color: #fff; font-size: 1.15rem; font-weight: 600; padding: 14px 32px; border: none; border-radius: 8px; cursor: pointer; box-shadow: 0 2px 8px rgba(211,47,47,0.10); transition: background 0.2s; margin-top: 10px;">Upload Image</button>
            </form>
        </div>
        <div class="images-grid" id="images-grid">
            <div class="loading">Loading images...</div>
        </div>
    `;

    dashboardContent.appendChild(imageContainer);

    // Load images
    loadCarouselImages();

    // Handle image upload
    document.getElementById('upload-image-form').addEventListener('submit', async function(e) {
        e.preventDefault();
        const form = e.target;
        const formData = new FormData(form);
        try {
            const response = await fetch('/api/homepage-carousel', {
                method: 'POST',
                body: formData
            });
            const data = await response.json();
            if (data.success) {
                if (typeof window !== 'undefined' && typeof window.alert === 'function') {
                    window.alert('Image uploaded successfully!');
                } else {
                    console.log('Image uploaded successfully!');
                }
                form.reset();
                loadCarouselImages();
            } else {
                window.alert('Error uploading image: ' + data.message);
            }
        } catch (err) {
            window.alert('Error uploading image. Please try again.');
        }
    });
}

async function loadCarouselImages() {
    try {
        const response = await fetch('/api/homepage-carousel', { credentials: 'include' });
        const data = await response.json();
        const container = document.getElementById('images-grid');
        if (data.success && data.items.length > 0) {
            container.innerHTML = `
                <div class="image-grid-row" style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 24px; justify-items: center; align-items: stretch;">
                    ${data.items.map(img => createImageCard(img)).join('')}
                </div>
            `;
        } else {
            container.innerHTML = '<div class="no-data">No images found. Upload your first image!</div>';
        }
    } catch (error) {
        console.error('Error loading images:', error);
        document.getElementById('images-grid').innerHTML = '<div class="error">Error loading images</div>';
    }
}

function createImageCard(img) {
    return `
        <div class="image-card" data-image-id="${img.id}" style="display: flex; flex-direction: column; align-items: center; justify-content: flex-start; background: #fafafa; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.07); margin: 12px; padding: 18px;">
            <div class="image-preview" style="width: 100%; display: flex; justify-content: center; align-items: center;">
                <img src="${img.image_url}" alt="${img.alt_text}" style="max-width: 320px; max-height: 220px; object-fit: contain; border-radius: 6px; box-shadow: 0 1px 4px rgba(0,0,0,0.10);">
            </div>
            <div class="image-meta" style="width: 100%; display: flex; flex-direction: column; align-items: center; margin-top: 10px;">
                <input type="text" class="edit-alt" value="${img.alt_text}" placeholder="Alt text" style="width: 90%; margin-bottom: 6px; text-align: center;">
                <input type="text" class="edit-desc" value="${img.description || ''}" placeholder="Description" style="width: 90%; text-align: center;">
            </div>
            <div class="image-actions" style="width: 100%; display: flex; justify-content: center; gap: 16px; margin-top: 16px;">
                <button class="save-btn" onclick="saveImageMeta(${img.id}, this)" style="background: #d32f2f; color: #fff; font-size: 1.08rem; font-weight: 600; padding: 12px 28px; border: none; border-radius: 8px; cursor: pointer; box-shadow: 0 2px 8px rgba(25,118,210,0.10); transition: background 0.2s;">Save</button>
                <button class="delete-btn" onclick="deleteCarouselImage(${img.id})" style="background: #F49F0A; color: #fff; font-size: 1.08rem; font-weight: 600; padding: 12px 28px; border: none; border-radius: 8px; cursor: pointer; box-shadow: 0 2px 8px rgba(211,47,47,0.10); transition: background 0.2s;">Delete</button>
            </div>
        </div>
    `;
}

function saveImageMeta(imageId, btn) {
    const card = btn.closest('.image-card');
    const alt = card.querySelector('.edit-alt').value.trim();
    const desc = card.querySelector('.edit-desc').value.trim();
    fetch(`/api/homepage-carousel/${imageId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ alt_text: alt, description: desc })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            window.alert('Image metadata updated!');
            loadCarouselImages();
        } else {
            window.alert('Error updating image: ' + data.message);
        }
    })
    .catch(error => {
        window.alert('Error updating image. Please try again.');
    });
}

function deleteCarouselImage(imageId) {
    if (typeof window !== 'undefined' && typeof window.confirm === 'function'
        ? window.confirm('Are you sure you want to delete this image? This action cannot be undone.')
        : true) {
        fetch(`/api/homepage-carousel/${imageId}`, {
            method: 'DELETE',
            credentials: 'include'
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                window.alert('Image deleted successfully!');
                loadCarouselImages();
            } else {
                window.alert('Error deleting image: ' + data.message);
            }
        })
        .catch(error => {
            window.alert('Error deleting image. Please try again.');
        });
    }
}



// ================= Chief Info Management ================= //
function manageChiefInfo() {
    // Hide dashboard cards and show chief info management
    const dashboardCards = document.querySelector('.dashboard-cards');
    const dashboardContent = document.querySelector('.dashboard-content');
    dashboardCards.style.display = 'none';

    // Create chief info management container
    const chiefContainer = document.createElement('div');
    chiefContainer.className = 'chief-management';
    chiefContainer.id = 'chief-management';

    // Add content to chiefContainer (image file input + alt, name, bio, quote)
    chiefContainer.innerHTML = `
        <h2>Manage Chief Information</h2>
        <button class="back-btn" onclick="backToDashboard()">← Back to Dashboard</button>
        <style>
            /* Scoped styles for injected chief form */
            .chief-management .chief-form {
                max-width: 720px;
                margin: 0 auto;
                display: flex;
                flex-direction: column;
                gap: 12px;
                padding: 12px 8px;
            }
            .chief-management .chief-form label { display: block; font-weight:600; margin-bottom:6px; }
            .chief-management .chief-form input[type="text"],
            .chief-management .chief-form input[type="file"],
            .chief-management .chief-form textarea { width: 100%; box-sizing: border-box; padding:8px; border:1px solid #ccc; border-radius:6px; }
            .chief-management .image-row { display:flex; flex-direction:column; align-items:center; gap:8px; }
            .chief-management .image-row img { max-width:320px; border-radius:6px; box-shadow:0 2px 6px rgba(0,0,0,0.08); }
            .chief-management .actions-row { display:flex; gap:12px; align-items:center; }
            .chief-management textarea.bio { min-height:160px; }
            .chief-management textarea.quote { min-height:96px; }
        </style>

        <form id="chief-info-form" class="chief-form" enctype="multipart/form-data">
            <div class="image-row">
                <label for="chief-image">Image (required)</label>
                <input type="file" id="chief-image" name="image" accept="image/*" required />
            </div>

            <div>
                <label for="chief-alt">Image Alt Text (required)</label>
                <input type="text" id="chief-alt" name="alt_text" required />
            </div>

            <div>
                <label for="chief-name">Name (required)</label>
                <input type="text" id="chief-name" name="name" required />
            </div>

            <div>
                <label for="chief-bio">Bio (required)</label>
                <textarea id="chief-bio" name="bio" class="bio" rows="6" required></textarea>
            </div>

            <div>
                <label for="chief-quote">Quote (required)</label>
                <textarea id="chief-quote" name="quote" class="quote" rows="4" required></textarea>
            </div>

            <div class="actions-row">
                <button type="submit">Save Chief Info</button>
                <button type="button" id="chief-refresh-btn">Refresh</button>
            </div>
        </form>
    `;

    dashboardContent.appendChild(chiefContainer);

    // Wire form submit and refresh behavior
    const chiefForm = document.getElementById('chief-info-form');
    if (chiefForm) {
        chiefForm.addEventListener('submit', saveChiefInfo);
    }
    const refreshBtn = document.getElementById('chief-refresh-btn');
    if (refreshBtn) refreshBtn.addEventListener('click', fetchChiefInfo);

    // Load existing chief info into the form
    fetchChiefInfo();
}

// Fetch existing chief info from server and populate the form
async function fetchChiefInfo() {
    try {
        const response = await fetch('/api/chief-info', { credentials: 'include' });
        if (!response.ok) {
            console.error('Failed to fetch chief info:', response.status);
            return;
        }
        const data = await response.json();
        if (!data.success) return;
        const chief = data.chief || {};
        // Populate fields
        const alt = document.getElementById('chief-alt');
        const name = document.getElementById('chief-name');
        const bio = document.getElementById('chief-bio');
        const quote = document.getElementById('chief-quote');
        const imagePreviewId = 'chief-image-preview';

        if (alt) alt.value = chief.alt_text || '';
        if (name) name.value = chief.name || '';
        if (bio) bio.value = chief.bio || '';
        if (quote) quote.value = chief.quote || '';

        // Render image preview (if available) next to file input
        const imageInput = document.getElementById('chief-image');
        if (imageInput) {
            // remove old preview if exists
            const existing = document.getElementById(imagePreviewId);
            if (existing) existing.remove();

            if (chief.image_url) {
                const img = document.createElement('img');
                img.id = imagePreviewId;
                img.src = chief.image_url;
                img.alt = chief.alt_text || 'Chief image';
                img.style.maxWidth = '220px';
                img.style.display = 'block';
                img.style.marginTop = '8px';
                imageInput.parentNode.insertBefore(img, imageInput.nextSibling);
                // if there is already an image stored, file input should be optional for edits
                imageInput.required = false;
            } else {
                // no stored image; require user to choose one
                imageInput.required = true;
            }
        }
    } catch (err) {
        console.error('Error fetching chief info:', err);
    }
}

// Handle form submit: upload image (if chosen) and update chief info
async function saveChiefInfo(event) {
    event.preventDefault();
    const form = document.getElementById('chief-info-form');
    if (!form) return;

    const imageInput = document.getElementById('chief-image');
    const alt = document.getElementById('chief-alt').value.trim();
    const name = document.getElementById('chief-name').value.trim();
    const bio = document.getElementById('chief-bio').value.trim();
    const quote = document.getElementById('chief-quote').value.trim();

    if (!alt || !name || !bio || !quote) {
        window.alert('All fields are required');
        return;
    }

    try {
        // Prefer FormData in browser for file upload; fall back to JSON if not available
        const hasFormData = (typeof window !== 'undefined' && typeof window.FormData !== 'undefined');
        let response;
        if (hasFormData) {
            const fd = new window.FormData();
            if (imageInput && imageInput.files && imageInput.files.length > 0) {
                fd.append('image', imageInput.files[0]);
            }
            fd.append('alt_text', alt);
            fd.append('name', name);
            fd.append('bio', bio);
            fd.append('quote', quote);

            response = await fetch('/api/chief-info', {
                method: 'PUT',
                body: fd,
                credentials: 'include'
            });
        } else {
            // Non-browser environment fallback
            response = await fetch('/api/chief-info', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ alt_text: alt, name, bio, quote })
            });
        }

        const data = await response.json();
        if (data.success) {
            window.alert('Chief information updated successfully');
            fetchChiefInfo();
        } else {
            window.alert('Error updating chief info: ' + (data.message || 'Unknown'));
        }
    } catch (err) {
        console.error('Error saving chief info:', err);
        window.alert('Error saving chief info. See console for details.');
    }
}

// Expose new functions to window for other scripts
if (typeof window !== 'undefined') {
    window.fetchChiefInfo = fetchChiefInfo;
    window.saveChiefInfo = saveChiefInfo;
}



// ================= Apparatus Functions ================= //
function manageApparatus() {
    // Hide dashboard cards and show apparatus management
    const dashboardCards = document.querySelector('.dashboard-cards');
    const dashboardContent = document.querySelector('.dashboard-content');
    dashboardCards.style.display = 'none';
    dashboardContent.style.display = 'block';

    // Remove any existing apparatus management container
    const existing = document.getElementById('apparatus-management');
    if (existing) existing.remove();

    // Create apparatus management container
    const container = document.createElement('div');
    container.id = 'apparatus-management';
    container.className = 'apparatus-management';
    container.innerHTML = `
        <div class="apparatus-header" style="display:flex;flex-direction:column;align-items:center;justify-content:center;margin-bottom:18px;gap:12px;">
            <!-- keep the back button markup and class exactly as-is for styling consistency -->
            <div style="display:flex;align-items:center;gap:12px;">
                <button class="back-btn" onclick="backToDashboard()">← Back to Dashboard</button>
                <h2 style="margin:0;text-align:center;">Manage Apparatus</h2>
            </div>

            <div style="display:flex;align-items:center;gap:8px;justify-content:center;flex-wrap:wrap;">
                <label for="apparatus-select" style="font-weight:600;">Select Apparatus You Wish To Manage:</label>
                <select id="apparatus-select" style="min-width:280px;max-width:520px;padding:8px;border-radius:6px;border:1px solid #ccc;"></select>
                <button id="apparatus-submit-btn" class="btn" style="padding:8px 12px;border-radius:6px;">Submit</button>
            </div>
        </div>
    `;

    dashboardContent.appendChild(container);

    // Wire submit button behavior - fetch details and render editor
    const submitBtn = document.getElementById('apparatus-submit-btn');
    if (submitBtn) submitBtn.addEventListener('click', async function () {
        const select = document.getElementById('apparatus-select');
        if (!select) return;
        const selectedApparatus = select.value;
        if (!selectedApparatus) return;
        // Fetch details and render the editor UI
        const details = await fetchApparatusDetails(selectedApparatus);
        console.log('Fetched apparatus details:', details);
        if (!details) {
            window.alert('Failed to load apparatus details');
            return;
        }
        renderApparatusEditor(details);
    });

    const select = document.getElementById('apparatus-select');
    if (select) select.addEventListener('change', function () {
        const val = this.value;
        const details = document.getElementById('apparatus-details');
        if (details) {
            details.innerHTML = `<div style="padding:12px;background:#fafafa;border-radius:8px;border:1px solid #eee;"><strong>${val || '—'}</strong><p style="margin:8px 0 0;color:#444">Details and editing UI for this apparatus can be added here.</p></div>`;
        }
    });

    // Load list
    fetchApparatusNames();
}

// Fetch apparatus names from server and populate the select dropdown
async function fetchApparatusNames() {
    try {
        const resp = await fetch('/api/apparatus/names');
        if (!resp.ok) {
            console.error('Failed to fetch apparatus names:', resp.status);
            return;
        }
        const json = await resp.json();
        if (!json.success) {
            console.error('API returned failure while fetching apparatus names');
            return;
        }
        const names = Array.isArray(json.names) ? json.names : [];
        const select = document.getElementById('apparatus-select');
        if (!select) return;
        // Clear existing options
        select.innerHTML = '';
        // Add placeholder
        const placeholder = document.createElement('option');
        placeholder.value = '';
        placeholder.textContent = '-- Select an apparatus --';
        select.appendChild(placeholder);
        // Append options
        names.forEach(n => {
            const opt = document.createElement('option');
            opt.value = n;
            opt.textContent = n;
            select.appendChild(opt);
        });
    } catch (err) {
        console.error('Error fetching apparatus names:', err);
    }
}

async function fetchApparatusDetails(name) {
    try {
        const resp = await fetch(`/api/apparatus/details?name=${encodeURIComponent(name)}`);
        if (!resp.ok) {
            console.error('Failed to fetch apparatus details:', resp.status);
            return null;
        }
        const json = await resp.json();
        // DEBUG: log the raw JSON so we can inspect shape returned by server
        console.debug('[debug] fetchApparatusDetails - response json:', json);
        if (!json.success) {
            console.error('API returned failure while fetching apparatus details');
            return null;
        }
        // The server returns the apparatus under `apparatus` (not `details`).
        // Normalize to the `details` shape the client expects and fetch gallery.
        if ('apparatus' in json && json.apparatus) {
            const a = json.apparatus;
            const details = {
                id: a.id,
                name: a.name,
                main_image: a.main_image || '',
                main_image_alt: a.alt_text || '',
                description: a.description || '',
                gallery: []
            };
            // attempt to load gallery items; if it fails, leave gallery as []
            try {
                const gallery = await fetchApparatusGallery(a.id);
                if (Array.isArray(gallery)) details.gallery = gallery;
            } catch (eg) {
                console.warn('Unable to fetch apparatus gallery for id', a.id, eg);
            }
            return details;
        }

        console.warn('fetchApparatusDetails: response.success is true but json.details/json.apparatus is missing or null');
        return null;
    } catch (err) {
        console.error('Error fetching apparatus details:', err);
        return null;
    }
}

async function fetchApparatusGallery(id) {
    try {
        const resp = await fetch(`/api/apparatus/gallery/${encodeURIComponent(id)}`);
        if (!resp.ok) {
            console.error('Failed to fetch apparatus gallery:', resp.status);
            return;
        }
        const json = await resp.json();
        if (!json.success) {
            console.error('API returned failure while fetching apparatus gallery');
            return;
        }
        return json.gallery;
    } catch (err) {
        console.error('Error fetching apparatus gallery:', err);
    }
}

// Expose for other scripts/tests
if (typeof window !== 'undefined') {
    window.fetchApparatusNames = fetchApparatusNames;
    window.fetchApparatusGallery = fetchApparatusGallery;
    window.fetchApparatusDetails = fetchApparatusDetails;
    window.renderApparatusEditor = renderApparatusEditor;
    window.saveApparatusChanges = saveApparatusChanges;
}

// Render apparatus editor UI into the apparatus-management container
function renderApparatusEditor(details) {
    const container = document.getElementById('apparatus-management');
    if (!container) return;

    // Clear previous editor area (keep header)
    const existingEditor = document.getElementById('apparatus-editor');
    if (existingEditor) existingEditor.remove();

    const editor = document.createElement('div');
    editor.id = 'apparatus-editor';
    editor.style.maxWidth = '920px';
    editor.style.margin = '12px auto';
    editor.innerHTML = `
        <h2 style="text-align:center; margin-bottom:12px;">${escapeHtml(details.name || 'Apparatus')}</h2>

        <div id="apparatus-main" style="display:flex;flex-direction:column;align-items:center;gap:8px;margin-bottom:16px;padding:12px;border:1px solid #efefef;border-radius:8px;background:#fff;">
            <div style="display:flex;flex-direction:column;align-items:center;gap:8px;">
                <img id="apparatus-main-image" src="${details.main_image || ''}" alt="${escapeHtml(details.main_image_alt || '')}" style="max-width:420px;max-height:320px;object-fit:contain;border-radius:6px;box-shadow:0 2px 8px rgba(0,0,0,0.06);">
                <div style="display:flex;gap:8px;align-items:center;">
                    <input type="file" id="apparatus-main-file" accept="image/*">
                </div>
                <input type="text" id="apparatus-main-alt" value="${escapeHtml(details.main_image_alt || '')}" placeholder="Main image alt text" style="width:100%;max-width:520px;padding:8px;border-radius:6px;border:1px solid #ccc;">
            </div>
        </div>

        <div id="apparatus-description" style="margin-bottom:16px;">
            <label style="font-weight:600;display:block;margin-bottom:6px;">Description</label>
            <div id="apparatus-description-editor" style="background:#fff;border:1px solid #e6e6e6;border-radius:6px;padding:8px;min-height:160px;"></div>
        </div>

        <div id="apparatus-gallery" style="margin-bottom:20px;">
            <label style="font-weight:600;display:block;margin-bottom:8px;">Gallery</label>
            <div id="apparatus-gallery-items" style="display:flex;flex-wrap:wrap;gap:12px;justify-content:flex-start;"></div>
        </div>

        <div style="display:flex;justify-content:center;margin-top:18px;">
            <button id="apparatus-save-btn" style="background:#d32f2f;color:#fff;border:none;padding:12px 28px;border-radius:8px;font-size:1rem;cursor:pointer;">Save Changes</button>
        </div>
    `;

    container.appendChild(editor);

    // Initialize Quill for description
    if (typeof window !== 'undefined' && typeof window.Quill !== 'undefined') {
        const q = new window.Quill('#apparatus-description-editor', {
            theme: 'snow',
            modules: { toolbar: [['bold','italic'], [{ 'header': [2,3,false] }], [{ 'list': 'bullet' }], ['link'], ['clean']] }
        });
        // populate
        q.clipboard.dangerouslyPasteHTML(details.description || '');
        window.currentApparatusQuill = q;
    } else {
        // fallback: insert HTML into a contenteditable div
        const desc = document.getElementById('apparatus-description-editor');
        if (desc) desc.innerHTML = details.description || '';
    }

    // Populate gallery
    const galleryContainer = document.getElementById('apparatus-gallery-items');
    const gallery = Array.isArray(details.gallery) ? details.gallery : [];
    if (gallery.length === 0) {
        galleryContainer.innerHTML = '<div style="color:#666">No gallery images.</div>';
    } else {
        galleryContainer.innerHTML = '';
        gallery.forEach(item => {
            const card = document.createElement('div');
            card.className = 'gallery-card';
            card.style.width = '250px';
            card.style.display = 'flex';
            card.style.flexDirection = 'column';
            card.style.alignItems = 'center';
            card.style.padding = '8px';
            card.style.border = '1px solid #eee';
            card.style.borderRadius = '8px';
            card.innerHTML = `
                <img src="${item.image_url || ''}" alt="${escapeHtml(item.alt_text || '')}" style="max-width:200px;max-height:140px;object-fit:cover;border-radius:6px;">
                <input type="file" class="gallery-file-input" data-gallery-id="${item.id}" accept="image/*" style="margin-top:8px;">
                <input type="text" class="gallery-alt-input" data-gallery-id="${item.id}" value="${escapeHtml(item.alt_text || '')}" placeholder="Alt text" style="width:100%;padding:6px;border-radius:6px;border:1px solid #ccc;margin-top:6px;">
            `;
            galleryContainer.appendChild(card);
        });
    }

    // Wire save button
    const saveBtn = document.getElementById('apparatus-save-btn');
    if (saveBtn) saveBtn.addEventListener('click', function () {
        saveApparatusChanges(details);
    });

    // Wire main image preview update when selecting a file
    const mainFile = document.getElementById('apparatus-main-file');
    if (mainFile) mainFile.addEventListener('change', function (e) {
        const f = e.target.files && e.target.files[0];
        if (f) {
        const url = (typeof window !== 'undefined' && window.URL) ? window.URL.createObjectURL(f) : null;
            const img = document.getElementById('apparatus-main-image');
            if (img) img.src = url;
        }
    });
}

// Save handler - collects form data and sends to the server
async function saveApparatusChanges(details) {
    try {
    const fd = new window.FormData();
        fd.append('id', details.id);
        fd.append('name', details.name || '');

        // description
        if (window.currentApparatusQuill) {
            fd.append('description', window.currentApparatusQuill.root.innerHTML || '');
        } else {
            const desc = document.getElementById('apparatus-description-editor');
            fd.append('description', desc ? desc.innerHTML : '');
        }

        // main image file and alt
        const mainFile = document.getElementById('apparatus-main-file');
        if (mainFile && mainFile.files && mainFile.files[0]) fd.append('main_image', mainFile.files[0]);
        const mainAlt = document.getElementById('apparatus-main-alt');
        if (mainAlt) fd.append('main_image_alt', mainAlt.value.trim());

        // gallery files and alts
        const galleryFiles = Array.from(document.querySelectorAll('.gallery-file-input'));
        galleryFiles.forEach((input, idx) => {
            const gid = input.dataset.galleryId || idx;
            if (input.files && input.files[0]) {
                // name each file with gallery_file_<id> so server can handle
                fd.append(`gallery_file_${gid}`, input.files[0]);
            }
        });
        const galleryAlts = Array.from(document.querySelectorAll('.gallery-alt-input'));
        galleryAlts.forEach((input, idx) => {
            const gid = input.dataset.galleryId || idx;
            fd.append(`gallery_alt_${gid}`, input.value.trim());
        });

        // send to API - use PUT to /api/apparatus/:id if available
        const id = details.id;
        const resp = await fetch(`/api/apparatus/${encodeURIComponent(id)}`, {
            method: 'PUT',
            credentials: 'include',
            body: fd
        });
        const json = await resp.json();
        if (json.success) {
            window.alert('Apparatus saved successfully');
            // optionally re-fetch and re-render
            const updated = await fetchApparatusDetails(details.name);
            if (updated) renderApparatusEditor(updated);
        } else {
            window.alert('Error saving apparatus: ' + (json.message || 'Unknown'));
        }
    } catch (err) {
        console.error('Error saving apparatus changes:', err);
        window.alert('Error saving apparatus changes. See console.');
    }
}

// simple HTML escape for inserted text
function escapeHtml(str) {
    return String(str || '').replace(/[&<>'"`]/g, function (s) {
        switch (s) {
            case '&': return '&amp;';
            case '<': return '&lt;';
            case '>': return '&gt;';
            case '"': return '&quot;';
            case '\'': return '&#39;';
            case '`': return '&#96;';
            default: return s;
        }
    });
}