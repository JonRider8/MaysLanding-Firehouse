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
    
    // Close any open modals
    closeEditModal();
    
    // Show dashboard cards again
    const dashboardCards = document.querySelector('.dashboard-cards');
    dashboardCards.style.display = 'grid';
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



// Dashboard card functions - home page article management implementation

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
    // Strip HTML tags for length calculation
    const textContent = content.replace(/<[^>]*>/g, '');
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
    
    // Create a temporary div to properly handle HTML truncation
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = content;
    
    let currentLength = 0;
    let result = '';
    
    function processNode(node) {
        if (currentLength >= truncated.length) return false;
        
        if (node.nodeType === Node.TEXT_NODE) {
            const remainingLength = truncated.length - currentLength;
            const nodeText = node.textContent;
            
            if (currentLength + nodeText.length <= truncated.length) {
                result += nodeText;
                currentLength += nodeText.length;
                return true;
            } else {
                const partialText = nodeText.substring(0, remainingLength);
                result += partialText;
                currentLength += partialText.length;
                return false;
            }
        } else if (node.nodeType === Node.ELEMENT_NODE) {
            const tagName = node.tagName.toLowerCase();
            result += `<${tagName}`;
            
            // Add attributes
            for (let attr of node.attributes) {
                result += ` ${attr.name}="${attr.value}"`;
            }
            result += '>';
            
            // Process children
            let shouldContinue = true;
            for (let child of node.childNodes) {
                if (!processNode(child)) {
                    shouldContinue = false;
                    break;
                }
            }
            
            result += `</${tagName}>`;
            return shouldContinue;
        }
        return true;
    }
    
    for (let child of tempDiv.childNodes) {
        if (!processNode(child)) break;
    }
    
    return result + '<span class="fade-out">...</span>';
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
            alert('Error loading article: ' + data.message);
        }
    })
    .catch(error => {
        console.error('Error loading article:', error);
        alert('Error loading article. Please try again.');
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
        alert('Please enter a title for the article');
        return;
    }
    
    if (!author) {
        alert('Please enter an author for the article');
        return;
    }
    
    if (!content || content === '<p><br></p>') {
        alert('Please enter content for the article');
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
            alert('Article updated successfully!');
            // Cancel the edit mode and reload articles
            cancelEditArticle();
            loadHomeArticles();
        } else {
            alert('Error updating article: ' + data.message);
        }
    })
    .catch(error => {
        console.error('Error updating article:', error);
        alert('Error updating article. Please try again.');
    });
}

function deleteArticle(articleId) {
    closeEditModal();
    if (confirm('Are you sure you want to delete this article? This action cannot be undone.')) {
        // Send DELETE request to server
        fetch(`/api/articles/${articleId}`, {
            method: 'DELETE',
            credentials: 'include'
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                alert('Article deleted successfully!');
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
                alert('Error deleting article: ' + data.message);
            }
        })
        .catch(error => {
            console.error('Error deleting article:', error);
            alert('Error deleting article. Please try again.');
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
        alert('Please enter a title for the article');
        return;
    }
    
    if (!author) {
        alert('Please enter an author for the article');
        return;
    }
    
    if (!content || content === '<p><br></p>') {
        alert('Please enter content for the article');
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
            alert('Article saved successfully!');
            // Return to the articles list
            cancelCreateArticle();
            // Reload the articles to show the new one
            loadHomeArticles();
        } else {
            alert('Error saving article: ' + data.message);
        }
    })
    .catch(error => {
        console.error('Error saving article:', error);
        alert('Error saving article. Please try again.');
    });
}





function manageEducation() {
    alert('Education Management feature coming soon!');
    // TODO: Implement education management
}

function manageApparel() {
    alert('Apparel Management feature coming soon!');
    // TODO: Implement apparel management
}