// Education page functionality
document.addEventListener('DOMContentLoaded', function() {
    // Get all the buttons and info sections
    const adultInfoButtons = document.querySelectorAll('.adult-info-button');
    const youthInfoButtons = document.querySelectorAll('.youth-info-button');
    const adultInfoSection = document.querySelector('.adult-info');
    const youthInfoSection = document.querySelector('.youth-info');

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

    // Function to format article content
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
    function createArticleElement(article, index) {
        const articleDiv = document.createElement('div');
        
        // Add section divider before each article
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

    // Function to display articles in a section
    async function displayArticles(sectionElement, sectionId, sectionTitle) {
        // Show loading message
        sectionElement.innerHTML = `<h2>${sectionTitle}</h2><p>Loading articles...</p>`;
        
        // Load articles from database
        const articles = await loadArticles(sectionId);
        
        // Clear section and add title
        sectionElement.innerHTML = `<h2>${sectionTitle}</h2>`;
        
        if (articles.length === 0) {
            const noArticlesMsg = document.createElement('p');
            noArticlesMsg.textContent = 'No articles available at this time.';
            noArticlesMsg.style.textAlign = 'center';
            noArticlesMsg.style.color = '#666';
            sectionElement.appendChild(noArticlesMsg);
            return;
        }
        
        // Create and append article elements
        articles.forEach((article, index) => {
            const articleElement = createArticleElement(article, index);
            sectionElement.appendChild(articleElement);
        });
    }

    // Function to show adult info and hide youth info
    async function showAdultInfo() {
        if (adultInfoSection) {
            adultInfoSection.classList.add('active');
            // Load adult articles (section_id = 1)
            await displayArticles(adultInfoSection, 1, 'Adult Fire Safety Information');
        }
        if (youthInfoSection) {
            youthInfoSection.classList.remove('active');
        }
    }

    // Function to show youth info and hide adult info
    async function showYouthInfo() {
        if (youthInfoSection) {
            youthInfoSection.classList.add('active');
            // Load youth articles (section_id = 2)
            await displayArticles(youthInfoSection, 2, 'Youth Fire Safety Information');
        }
        if (adultInfoSection) {
            adultInfoSection.classList.remove('active');
        }
    }

    // Add event listeners to all adult info buttons
    adultInfoButtons.forEach(button => {
        button.addEventListener('click', showAdultInfo);
    });

    // Add event listeners to all youth info buttons
    youthInfoButtons.forEach(button => {
        button.addEventListener('click', showYouthInfo);
    });
});