// Risun AI - News System
// Wikipedia API integration for news and facts

class NewsApplication {
    constructor() {
        this.categories = [
            { id: 'featured', name: 'Featured', icon: 'star' },
            { id: 'technology', name: 'Technology', icon: 'microchip' },
            { id: 'science', name: 'Science', icon: 'flask' },
            { id: 'world', name: 'World News', icon: 'globe' },
            { id: 'history', name: 'History', icon: 'landmark' },
            { id: 'culture', name: 'Culture', icon: 'palette' },
            { id: 'sports', name: 'Sports', icon: 'futbol' },
            { id: 'health', name: 'Health', icon: 'heartbeat' }
        ];
        
        this.currentCategory = 'featured';
        this.newsItems = [];
        this.wikiBaseUrl = 'https://en.wikipedia.org/api/rest_v1';
        this.init();
    }
    
    init() {
        // Initialize categories
        this.renderCategories();
        
        // Load initial news
        this.loadNews();
        
        // Initialize event listeners
        this.initEventListeners();
    }
    
    renderCategories() {
        const categoriesContainer = document.getElementById('newsCategories');
        if (!categoriesContainer) return;
        
        categoriesContainer.innerHTML = '';
        
        this.categories.forEach(category => {
            const categoryElement = document.createElement('div');
            categoryElement.className = `news-category ${category.id === this.currentCategory ? 'active' : ''}`;
            categoryElement.setAttribute('data-category', category.id);
            categoryElement.innerHTML = `<i class="fas fa-${category.icon}"></i> ${category.name}`;
            
            categoryElement.addEventListener('click', () => {
                this.switchCategory(category.id);
            });
            
            categoriesContainer.appendChild(categoryElement);
        });
    }
    
    async loadNews() {
        const newsFeed = document.getElementById('newsFeed');
        if (!newsFeed) return;
        
        // Show loading state
        newsFeed.innerHTML = `
            <div class="loading-message" style="text-align: center; padding: 3rem;">
                <div class="loading-dots">
                    <span></span>
                    <span></span>
                    <span></span>
                </div>
                <div class="loading-text">Loading ${this.currentCategory} news...</div>
            </div>
        `;
        
        try {
            // Fetch news based on category
            await this.fetchNewsByCategory();
            
            // Render news items
            this.renderNewsItems();
            
        } catch (error) {
            console.error('Failed to load news:', error);
            this.showErrorState();
        }
    }
    
    async fetchNewsByCategory() {
        // Clear previous items
        this.newsItems = [];
        
        // In production, this would fetch from Wikipedia API
        // For demo, use mock data
        await this.fetchMockNewsData();
    }
    
    async fetchMockNewsData() {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Mock news data for each category
        const mockData = {
            featured: [
                {
                    id: 1,
                    title: "Artificial Intelligence Breakthrough",
                    description: "Researchers have developed a new AI model that demonstrates advanced reasoning capabilities, marking a significant milestone in machine intelligence.",
                    category: "Technology",
                    source: "Wikipedia",
                    time: "2 hours ago",
                    image: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=400&h=200&fit=crop"
                },
                {
                    id: 2,
                    title: "Climate Change Summit 2099",
                    description: "World leaders gather to discuss ambitious new targets for carbon neutrality and sustainable energy adoption.",
                    category: "World News",
                    source: "Wikipedia",
                    time: "5 hours ago",
                    image: "https://images.unsplash.com/photo-1589652717521-10c0d092dea9?w=400&h=200&fit=crop"
                }
            ],
            technology: [
                {
                    id: 3,
                    title: "Quantum Computing Milestone",
                    description: "New quantum processor achieves error correction breakthrough, bringing practical quantum computing closer to reality.",
                    category: "Technology",
                    source: "Wikipedia",
                    time: "1 day ago",
                    image: "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w-400&h=200&fit=crop"
                },
                {
                    id: 4,
                    title: "Neural Interface Advances",
                    description: "Latest brain-computer interface technology allows for unprecedented levels of human-machine interaction.",
                    category: "Technology",
                    source: "Wikipedia",
                    time: "2 days ago",
                    image: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=400&h=200&fit=crop"
                }
            ],
            science: [
                {
                    id: 5,
                    title: "Mars Colony Progress",
                    description: "International space agency reports significant progress in establishing permanent human presence on Mars.",
                    category: "Science",
                    source: "Wikipedia",
                    time: "3 hours ago",
                    image: "https://images.unsplash.com/photo-1446776653964-20c1d3a81b06?w=400&h=200&fit=crop"
                },
                {
                    id: 6,
                    title: "Genetic Therapy Breakthrough",
                    description: "New gene editing technique shows promising results in treating previously incurable genetic disorders.",
                    category: "Science",
                    source: "Wikipedia",
                    time: "1 week ago",
                    image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=400&h=200&fit=crop"
                }
            ]
        };
        
        // Add more mock data for other categories
        const allNews = [
            ...(mockData.featured || []),
            ...(mockData.technology || []),
            ...(mockData.science || []),
            {
                id: 7,
                title: "Ancient Civilization Discovery",
                description: "Archaeologists uncover previously unknown civilization dating back 5,000 years in remote region.",
                category: "History",
                source: "Wikipedia",
                time: "2 days ago",
                image: "https://images.unsplash.com/photo-1522869635100-9f4c5e86aa37?w=400&h=200&fit=crop"
            },
            {
                id: 8,
                title: "Global Cultural Festival",
                description: "Annual celebration of world cultures begins with record participation from over 200 countries.",
                category: "Culture",
                source: "Wikipedia",
                time: "Just now",
                image: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=400&h=200&fit=crop"
            },
            {
                id: 9,
                title: "Olympic Games Innovation",
                description: "Next Olympic Games to feature new sports and advanced technological integration for athletes.",
                category: "Sports",
                source: "Wikipedia",
                time: "4 hours ago",
                image: "https://images.unsplash.com/photo-1546519638-68e109498ffc?w=400&h=200&fit=crop"
            },
            {
                id: 10,
                title: "Longevity Research Update",
                description: "Scientists identify key mechanisms in cellular aging, opening new possibilities for life extension.",
                category: "Health",
                source: "Wikipedia",
                time: "1 day ago",
                image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=400&h=200&fit=crop"
            }
        ];
        
        // Filter by category or show featured
        if (this.currentCategory === 'featured') {
            this.newsItems = mockData.featured || allNews.slice(0, 3);
        } else {
            this.newsItems = allNews.filter(item => 
                item.category.toLowerCase().includes(this.currentCategory) ||
                item.category === this.categories.find(c => c.id === this.currentCategory)?.name
            );
            
            // If no specific items, show some generic ones
            if (this.newsItems.length === 0) {
                this.newsItems = allNews.slice(0, 3);
            }
        }
    }
    
    renderNewsItems() {
        const newsFeed = document.getElementById('newsFeed');
        if (!newsFeed) return;
        
        if (this.newsItems.length === 0) {
            newsFeed.innerHTML = `
                <div style="text-align: center; padding: 3rem; color: var(--text-muted);">
                    <i class="fas fa-newspaper" style="font-size: 3rem; margin-bottom: 1rem;"></i>
                    <h3>No news available</h3>
                    <p>Try selecting a different category</p>
                </div>
            `;
            return;
        }
        
        newsFeed.innerHTML = '';
        
        this.newsItems.forEach(item => {
            const newsItem = document.createElement('div');
            newsItem.className = 'news-item';
            newsItem.setAttribute('data-news-id', item.id);
            
            newsItem.innerHTML = `
                <div class="news-item-header">
                    <div class="news-item-category">${item.category}</div>
                    <div class="news-item-time">${item.time}</div>
                </div>
                <h3 class="news-item-title">${item.title}</h3>
                <p class="news-item-description">${item.description}</p>
                ${item.image ? `
                    <div class="news-item-image">
                        <img src="${item.image}" alt="${item.title}" loading="lazy">
                    </div>
                ` : ''}
                <div class="news-item-footer">
                    <div class="news-item-source">Source: ${item.source}</div>
                    <div class="news-item-actions">
                        <button class="message-action" data-action="read">
                            <i class="fas fa-book-open"></i> Read
                        </button>
                        <button class="message-action" data-action="share">
                            <i class="fas fa-share"></i> Share
                        </button>
                    </div>
                </div>
            `;
            
            // Add event listeners
            const readBtn = newsItem.querySelector('[data-action="read"]');
            const shareBtn = newsItem.querySelector('[data-action="share"]');
            
            if (readBtn) {
                readBtn.addEventListener('click', () => this.readArticle(item));
            }
            
            if (shareBtn) {
                shareBtn.addEventListener('click', () => this.shareArticle(item));
            }
            
            // Click anywhere on item to read
            newsItem.addEventListener('click', (e) => {
                if (!e.target.closest('.news-item-actions')) {
                    this.readArticle(item);
                }
            });
            
            newsFeed.appendChild(newsItem);
        });
    }
    
    switchCategory(categoryId) {
        this.currentCategory = categoryId;
        
        // Update active category
        document.querySelectorAll('.news-category').forEach(cat => {
            cat.classList.toggle('active', cat.getAttribute('data-category') === categoryId);
        });
        
        // Load news for new category
        this.loadNews();
    }
    
    initEventListeners() {
        // Search functionality could be added here
    }
    
    async readArticle(article) {
        // Show article in a modal or new tab
        this.showNotification(`Opening article: ${article.title}`, 'info');
        
        // In production, this would fetch full article from Wikipedia
        // For demo, show a modal with more details
        
        const modal = this.createArticleModal(article);
        document.body.appendChild(modal);
        
        // Add escape key to close
        const escapeHandler = (e) => {
            if (e.key === 'Escape') {
                modal.remove();
                document.removeEventListener('keydown', escapeHandler);
            }
        };
        
        document.addEventListener('keydown', escapeHandler);
    }
    
    createArticleModal(article) {
        const modal = document.createElement('div');
        modal.className = 'article-modal';
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.8);
            backdrop-filter: blur(10px);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10000;
            padding: 2rem;
            animation: fadeIn 0.3s ease;
        `;
        
        modal.innerHTML = `
            <div style="
                background: var(--bg-card);
                border: 1px solid var(--border-color);
                border-radius: 20px;
                max-width: 800px;
                width: 100%;
                max-height: 90vh;
                overflow-y: auto;
                position: relative;
            ">
                <button class="close-modal" style="
                    position: absolute;
                    top: 1rem;
                    right: 1rem;
                    width: 40px;
                    height: 40px;
                    border-radius: 12px;
                    background: rgba(255, 255, 255, 0.05);
                    border: 1px solid var(--border-color);
                    color: var(--text-secondary);
                    cursor: pointer;
                    z-index: 10;
                ">
                    <i class="fas fa-times"></i>
                </button>
                
                ${article.image ? `
                    <div style="
                        height: 300px;
                        background: var(--bg-tertiary);
                        border-radius: 20px 20px 0 0;
                        overflow: hidden;
                    ">
                        <img src="${article.image}" alt="${article.title}" style="
                            width: 100%;
                            height: 100%;
                            object-fit: cover;
                        ">
                    </div>
                ` : ''}
                
                <div style="padding: 2rem;">
                    <div style="
                        display: flex;
                        align-items: center;
                        justify-content: space-between;
                        margin-bottom: 1rem;
                    ">
                        <div class="news-item-category">${article.category}</div>
                        <div class="news-item-time">${article.time}</div>
                    </div>
                    
                    <h1 style="
                        font-size: 2rem;
                        margin-bottom: 1rem;
                        line-height: 1.2;
                    ">${article.title}</h1>
                    
                    <div style="
                        font-size: 0.875rem;
                        color: var(--text-muted);
                        margin-bottom: 2rem;
                    ">
                        Source: ${article.source}
                    </div>
                    
                    <div style="
                        line-height: 1.6;
                        margin-bottom: 2rem;
                    ">
                        <p>${article.description}</p>
                        
                        <h3>Full Article Content</h3>
                        <p>In a groundbreaking development that has captured global attention, ${article.title.toLowerCase()}. This represents a significant milestone in the field and has far-reaching implications for the future.</p>
                        
                        <p>The discovery was made by an international team of researchers who have been working on this project for several years. Their findings were published in a prestigious scientific journal and have already sparked widespread discussion in academic circles.</p>
                        
                        <h3>Key Findings</h3>
                        <ul>
                            <li>Major breakthrough in understanding fundamental principles</li>
                            <li>Potential applications across multiple industries</li>
                            <li>Opens new avenues for future research and development</li>
                            <li>Addresses long-standing challenges in the field</li>
                        </ul>
                        
                        <p>Experts agree that this development could lead to significant advancements in technology and improve quality of life worldwide. Further research is already underway to explore additional applications and implications.</p>
                    </div>
                    
                    <div style="
                        display: flex;
                        gap: 1rem;
                        margin-top: 2rem;
                        padding-top: 2rem;
                        border-top: 1px solid var(--border-color);
                    ">
                        <button class="message-action" data-action="share-full" style="flex: 1;">
                            <i class="fas fa-share"></i> Share Article
                        </button>
                        <button class="message-action" data-action="chat" style="flex: 1;">
                            <i class="fas fa-comment"></i> Discuss with AI
                        </button>
                        <button class="message-action" data-action="save" style="flex: 1;">
                            <i class="fas fa-bookmark"></i> Save for Later
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        // Add event listeners
        const closeBtn = modal.querySelector('.close-modal');
        closeBtn.addEventListener('click', () => modal.remove());
        
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });
        
        // Add action buttons
        const shareBtn = modal.querySelector('[data-action="share-full"]');
        const chatBtn = modal.querySelector('[data-action="chat"]');
        const saveBtn = modal.querySelector('[data-action="save"]');
        
        if (shareBtn) {
            shareBtn.addEventListener('click', () => this.shareArticle(article));
        }
        
        if (chatBtn) {
            chatBtn.addEventListener('click', () => {
                modal.remove();
                this.discussWithAI(article);
            });
        }
        
        if (saveBtn) {
            saveBtn.addEventListener('click', () => {
                this.saveArticle(article);
                saveBtn.innerHTML = '<i class="fas fa-check"></i> Saved';
                saveBtn.disabled = true;
            });
        }
        
        return modal;
    }
    
    shareArticle(article) {
        if (navigator.share) {
            navigator.share({
                title: article.title,
                text: article.description,
                url: window.location.href
            }).then(() => {
                this.showNotification('Article shared successfully!', 'success');
            }).catch(err => {
                console.error('Error sharing:', err);
                this.copyArticleLink(article);
            });
        } else {
            this.copyArticleLink(article);
        }
    }
    
    copyArticleLink(article) {
        const text = `${article.title}\n\n${article.description}\n\nRead more on Risun AI`;
        
        navigator.clipboard.writeText(text).then(() => {
            this.showNotification('Article link copied to clipboard!', 'success');
        }).catch(err => {
            console.error('Failed to copy:', err);
            this.showNotification('Failed to copy article link', 'error');
        });
    }
    
    discussWithAI(article) {
        // Switch to chat and send a message about the article
        const chatInput = document.getElementById('chatInput');
        if (chatInput && window.chatApp) {
            const message = `Tell me more about this news article: "${article.title}" - ${article.description}`;
            chatInput.value = message;
            chatInput.focus();
            
            // Auto-resize textarea
            chatInput.style.height = 'auto';
            chatInput.style.height = Math.min(chatInput.scrollHeight, 200) + 'px';
            
            // Close news panel if open
            const newsPanel = document.getElementById('newsPanel');
            if (newsPanel && newsPanel.classList.contains('active')) {
                newsPanel.classList.remove('active');
                const newsToggleBtn = document.getElementById('newsToggleBtn');
                if (newsToggleBtn) {
                    newsToggleBtn.classList.remove('active');
                }
            }
            
            this.showNotification('Ready to discuss the article with AI! Press Enter to send.', 'info');
        }
    }
    
    saveArticle(article) {
        // Save article to localStorage
        try {
            const savedArticles = JSON.parse(localStorage.getItem('risun-saved-articles') || '[]');
            
            // Check if already saved
            if (!savedArticles.find(a => a.id === article.id)) {
                savedArticles.push({
                    ...article,
                    savedAt: new Date().toISOString()
                });
                
                localStorage.setItem('risun-saved-articles', JSON.stringify(savedArticles));
                this.showNotification('Article saved for later!', 'success');
            } else {
                this.showNotification('Article already saved', 'info');
            }
        } catch (error) {
            console.error('Failed to save article:', error);
            this.showNotification('Failed to save article', 'error');
        }
    }
    
    showErrorState() {
        const newsFeed = document.getElementById('newsFeed');
        if (!newsFeed) return;
        
        newsFeed.innerHTML = `
            <div style="text-align: center; padding: 3rem;">
                <i class="fas fa-exclamation-triangle" style="font-size: 3rem; color: var(--danger-color); margin-bottom: 1rem;"></i>
                <h3 style="margin-bottom: 0.5rem;">Failed to Load News</h3>
                <p style="color: var(--text-muted); margin-bottom: 1.5rem;">Please check your internet connection and try again.</p>
                <button id="retryNews" style="
                    padding: 0.75rem 1.5rem;
                    background: var(--primary-gradient);
                    border: none;
                    border-radius: 12px;
                    color: white;
                    font-weight: 600;
                    cursor: pointer;
                ">
                    <i class="fas fa-redo"></i> Retry
                </button>
            </div>
        `;
        
        const retryBtn = document.getElementById('retryNews');
        if (retryBtn) {
            retryBtn.addEventListener('click', () => this.loadNews());
        }
    }
    
    showNotification(message, type) {
        if (typeof window.showNotification === 'function') {
            window.showNotification(message, type);
        } else {
            alert(`${type.toUpperCase()}: ${message}`);
        }
    }
}

// Initialize news app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.newsApp = new NewsApplication();
});