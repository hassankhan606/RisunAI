// Risun AI - Chat System
// Advanced chat functionality with AI integration

class ChatApplication {
    constructor() {
        this.currentChatId = null;
        this.chats = [];
        this.isTyping = false;
        this.user = null;
        this.aiPersonality = 'friendly';
        this.init();
    }
    
    init() {
        // Load user data
        this.loadUserData();
        
        // Initialize chat interface
        this.initChatInterface();
        
        // Load chat history
        this.loadChatHistory();
        
        // Initialize event listeners
        this.initEventListeners();
        
        // Initialize welcome message
        this.showWelcomeMessage();
        
        // Initialize AI personality
        this.initAIPersonality();
    }
    
    loadUserData() {
        try {
            const userData = localStorage.getItem('risun-auth-user');
            if (userData) {
                this.user = JSON.parse(userData);
                this.updateUserInterface();
                
                // Load preferences
                if (this.user.preferences) {
                    this.aiPersonality = this.user.preferences.personality || 'friendly';
                }
            }
        } catch (error) {
            console.error('Failed to load user data:', error);
        }
    }
    
    updateUserInterface() {
        if (this.user) {
            // Update user name
            const userNameElement = document.getElementById('userName');
            if (userNameElement) {
                userNameElement.textContent = this.user.name || 'User';
            }
            
            // Update user avatar
            const userAvatarElement = document.getElementById('userAvatar');
            if (userAvatarElement) {
                if (this.user.avatar) {
                    userAvatarElement.innerHTML = `<img src="${this.user.avatar}" alt="${this.user.name}" style="width: 100%; height: 100%; border-radius: 50%;">`;
                } else {
                    const initials = this.user.name ? this.user.name.charAt(0).toUpperCase() : 'U';
                    userAvatarElement.textContent = initials;
                }
            }
        }
    }
    
    initChatInterface() {
        // Auto-resize textarea
        const chatInput = document.getElementById('chatInput');
        if (chatInput) {
            chatInput.addEventListener('input', () => {
                this.autoResizeTextarea(chatInput);
            });
        }
        
        // Initialize mobile menu
        this.initMobileMenu();
        
        // Initialize theme toggle
        this.initThemeToggle();
        
        // Initialize fullscreen toggle
        this.initFullscreenToggle();
    }
    
    initEventListeners() {
        // Send message on Enter (Ctrl+Enter for new line)
        const chatInput = document.getElementById('chatInput');
        if (chatInput) {
            chatInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    this.sendMessage();
                }
            });
        }
        
        // Send button
        const sendBtn = document.getElementById('sendBtn');
        if (sendBtn) {
            sendBtn.addEventListener('click', () => this.sendMessage());
        }
        
        // New chat button
        const newChatBtn = document.getElementById('newChatBtn');
        if (newChatBtn) {
            newChatBtn.addEventListener('click', () => this.createNewChat());
        }
        
        // Clear chat button
        const clearChatBtn = document.getElementById('clearChatBtn');
        if (clearChatBtn) {
            clearChatBtn.addEventListener('click', () => this.clearCurrentChat());
        }
        
        // News toggle button
        const newsToggleBtn = document.getElementById('newsToggleBtn');
        if (newsToggleBtn) {
            newsToggleBtn.addEventListener('click', () => this.toggleNewsPanel());
        }
        
        // Close news button
        const closeNewsBtn = document.getElementById('closeNewsBtn');
        if (closeNewsBtn) {
            closeNewsBtn.addEventListener('click', () => this.toggleNewsPanel());
        }
        
        // Logout button
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => this.logout());
        }
        
        // Example cards
        document.querySelectorAll('.example-card').forEach(card => {
            card.addEventListener('click', (e) => {
                const example = e.currentTarget.getAttribute('data-example');
                this.useExample(example);
            });
        });
        
        // Navigation items
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const section = e.currentTarget.getAttribute('data-section');
                this.navigateToSection(section);
            });
        });
        
        // Attach file button
        const attachBtn = document.getElementById('attachBtn');
        if (attachBtn) {
            attachBtn.addEventListener('click', () => this.attachFile());
        }
    }
    
    initMobileMenu() {
        const mobileMenuToggle = document.getElementById('mobileMenuToggle');
        const sidebar = document.getElementById('sidebar');
        
        if (mobileMenuToggle && sidebar) {
            mobileMenuToggle.addEventListener('click', () => {
                sidebar.classList.toggle('active');
            });
            
            // Close sidebar when clicking outside on mobile
            document.addEventListener('click', (e) => {
                if (window.innerWidth <= 1200 && 
                    !sidebar.contains(e.target) && 
                    !mobileMenuToggle.contains(e.target)) {
                    sidebar.classList.remove('active');
                }
            });
        }
    }
    
    initThemeToggle() {
        const themeToggleBtn = document.getElementById('themeToggleBtn');
        if (themeToggleBtn) {
            themeToggleBtn.addEventListener('click', () => {
                const currentTheme = document.body.classList.contains('theme-dark-mountain') 
                    ? 'dark-mountain' 
                    : 'sun-rising';
                
                const newTheme = currentTheme === 'dark-mountain' ? 'sun-rising' : 'dark-mountain';
                
                // Update theme
                document.body.className = `theme-${newTheme}`;
                
                // Update button state
                themeToggleBtn.classList.toggle('active', newTheme === 'sun-rising');
                
                // Save preference
                if (this.user) {
                    this.user.theme = newTheme;
                    localStorage.setItem('risun-auth-user', JSON.stringify(this.user));
                }
                
                localStorage.setItem('risun-theme', newTheme);
                
                // Dispatch theme change event
                window.dispatchEvent(new CustomEvent('themeChanged', { detail: newTheme }));
            });
        }
    }
    
    initFullscreenToggle() {
        const fullscreenBtn = document.getElementById('fullscreenBtn');
        if (fullscreenBtn) {
            fullscreenBtn.addEventListener('click', () => {
                if (!document.fullscreenElement) {
                    document.documentElement.requestFullscreen().catch(err => {
                        console.error(`Error attempting to enable fullscreen: ${err.message}`);
                    });
                    fullscreenBtn.innerHTML = '<i class="fas fa-compress"></i>';
                } else {
                    if (document.exitFullscreen) {
                        document.exitFullscreen();
                        fullscreenBtn.innerHTML = '<i class="fas fa-expand"></i>';
                    }
                }
            });
            
            // Update button icon on fullscreen change
            document.addEventListener('fullscreenchange', () => {
                if (document.fullscreenElement) {
                    fullscreenBtn.innerHTML = '<i class="fas fa-compress"></i>';
                } else {
                    fullscreenBtn.innerHTML = '<i class="fas fa-expand"></i>';
                }
            });
        }
    }
    
    initAIPersonality() {
        // Load AI personality from user preferences
        if (this.user && this.user.preferences && this.user.preferences.personality) {
            this.aiPersonality = this.user.preferences.personality;
        }
    }
    
    async loadChatHistory() {
        try {
            // Load chats from localStorage or API
            const savedChats = localStorage.getItem('risun-chats');
            if (savedChats) {
                this.chats = JSON.parse(savedChats);
                this.renderChatHistory();
                
                // Load last active chat
                const lastChatId = localStorage.getItem('risun-last-chat');
                if (lastChatId) {
                    const lastChat = this.chats.find(chat => chat.id === lastChatId);
                    if (lastChat) {
                        await this.loadChat(lastChat.id);
                    }
                }
            }
        } catch (error) {
            console.error('Failed to load chat history:', error);
        }
    }
    
    renderChatHistory() {
        const chatHistoryElement = document.getElementById('chatHistory');
        if (!chatHistoryElement) return;
        
        chatHistoryElement.innerHTML = '';
        
        this.chats.forEach(chat => {
            const chatElement = document.createElement('a');
            chatElement.className = 'nav-item';
            chatElement.href = '#';
            chatElement.setAttribute('data-chat-id', chat.id);
            
            // Truncate title if too long
            const title = chat.title.length > 20 
                ? chat.title.substring(0, 20) + '...' 
                : chat.title;
            
            chatElement.innerHTML = `
                <i class="fas fa-comment"></i>
                <span>${title}</span>
            `;
            
            chatElement.addEventListener('click', (e) => {
                e.preventDefault();
                this.loadChat(chat.id);
            });
            
            chatHistoryElement.appendChild(chatElement);
        });
    }
    
    async createNewChat() {
        // Generate unique ID
        const chatId = 'chat_' + Date.now();
        const chatTitle = 'New Chat';
        
        const newChat = {
            id: chatId,
            title: chatTitle,
            messages: [],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        
        // Add to chats
        this.chats.unshift(newChat);
        this.currentChatId = chatId;
        
        // Update UI
        this.updateChatTitle(chatTitle);
        this.clearMessagesContainer();
        this.showWelcomeMessage();
        this.renderChatHistory();
        
        // Save to localStorage
        this.saveChats();
        
        // Update last chat
        localStorage.setItem('risun-last-chat', chatId);
        
        // Close sidebar on mobile
        if (window.innerWidth <= 1200) {
            document.getElementById('sidebar').classList.remove('active');
        }
    }
    
    async loadChat(chatId) {
        const chat = this.chats.find(c => c.id === chatId);
        if (!chat) return;
        
        this.currentChatId = chatId;
        
        // Update UI
        this.updateChatTitle(chat.title);
        this.clearMessagesContainer();
        
        // Load messages
        if (chat.messages.length > 0) {
            chat.messages.forEach(message => {
                this.addMessageToUI(message, false);
            });
        } else {
            this.showWelcomeMessage();
        }
        
        // Update last chat
        localStorage.setItem('risun-last-chat', chatId);
        
        // Close sidebar on mobile
        if (window.innerWidth <= 1200) {
            document.getElementById('sidebar').classList.remove('active');
        }
    }
    
    updateChatTitle(title) {
        const chatTitleElement = document.getElementById('currentChatTitle');
        if (chatTitleElement) {
            chatTitleElement.innerHTML = `<i class="fas fa-comments"></i><span>${title}</span>`;
        }
    }
    
    clearMessagesContainer() {
        const messagesContainer = document.getElementById('messagesContainer');
        if (messagesContainer) {
            messagesContainer.innerHTML = '';
        }
    }
    
    showWelcomeMessage() {
        const messagesContainer = document.getElementById('messagesContainer');
        if (!messagesContainer) return;
        
        const welcomeMessage = document.createElement('div');
        welcomeMessage.className = 'welcome-message';
        welcomeMessage.innerHTML = `
            <div class="welcome-icon">
                <i class="fas fa-brain"></i>
            </div>
            <h1 class="welcome-title">Hello${this.user ? ' ' + this.user.name.split(' ')[0] : ''}! I'm Risun AI</h1>
            <p class="welcome-subtitle">Your intelligent assistant for the future. I can help you with research, writing, coding, creative projects, and much more.</p>
            
            <div class="welcome-examples">
                <div class="example-card" data-example="explain">
                    <i class="fas fa-lightbulb"></i>
                    <p>Explain quantum computing in simple terms</p>
                </div>
                <div class="example-card" data-example="code">
                    <i class="fas fa-code"></i>
                    <p>Write a Python function to sort a list</p>
                </div>
                <div class="example-card" data-example="creative">
                    <i class="fas fa-paint-brush"></i>
                    <p>Write a short story about AI and humanity</p>
                </div>
                <div class="example-card" data-example="news">
                    <i class="fas fa-newspaper"></i>
                    <p>What's the latest news about space exploration?</p>
                </div>
            </div>
        `;
        
        messagesContainer.appendChild(welcomeMessage);
        
        // Re-attach event listeners to example cards
        welcomeMessage.querySelectorAll('.example-card').forEach(card => {
            card.addEventListener('click', (e) => {
                const example = e.currentTarget.getAttribute('data-example');
                this.useExample(example);
            });
        });
    }
    
    async sendMessage() {
        const chatInput = document.getElementById('chatInput');
        if (!chatInput) return;
        
        const message = chatInput.value.trim();
        if (!message) return;
        
        // Clear input
        chatInput.value = '';
        this.autoResizeTextarea(chatInput);
        
        // Add user message to UI
        const userMessage = {
            id: 'msg_' + Date.now(),
            content: message,
            sender: 'user',
            timestamp: new Date().toISOString()
        };
        
        this.addMessageToUI(userMessage, true);
        
        // Get or create current chat
        let chat = this.chats.find(c => c.id === this.currentChatId);
        if (!chat) {
            await this.createNewChat();
            chat = this.chats.find(c => c.id === this.currentChatId);
        }
        
        // Add user message to chat
        chat.messages.push(userMessage);
        
        // Update chat title based on first message if it's the first message
        if (chat.messages.length === 1) {
            const title = this.generateChatTitle(message);
            chat.title = title;
            this.updateChatTitle(title);
            this.renderChatHistory();
        }
        
        // Show typing indicator
        this.showTypingIndicator();
        
        try {
            // Get AI response
            const aiResponse = await this.getAIResponse(message, chat);
            
            // Remove typing indicator
            this.removeTypingIndicator();
            
            // Add AI response to UI
            const aiMessage = {
                id: 'msg_' + Date.now(),
                content: aiResponse,
                sender: 'ai',
                timestamp: new Date().toISOString()
            };
            
            this.addMessageToUI(aiMessage, true);
            
            // Add AI response to chat
            chat.messages.push(aiMessage);
            
            // Update chat timestamp
            chat.updatedAt = new Date().toISOString();
            
            // Save chats
            this.saveChats();
            
            // Scroll to bottom
            this.scrollToBottom();
            
        } catch (error) {
            console.error('Failed to get AI response:', error);
            this.removeTypingIndicator();
            
            // Show error message
            const errorMessage = {
                id: 'msg_' + Date.now(),
                content: "I apologize, but I'm having trouble processing your request. Please try again.",
                sender: 'ai',
                timestamp: new Date().toISOString()
            };
            
            this.addMessageToUI(errorMessage, true);
        }
    }
    
    addMessageToUI(message, scroll = false) {
        const messagesContainer = document.getElementById('messagesContainer');
        if (!messagesContainer) return;
        
        // Remove welcome message if present
        const welcomeMessage = messagesContainer.querySelector('.welcome-message');
        if (welcomeMessage && message.sender === 'user') {
            welcomeMessage.remove();
        }
        
        const messageElement = document.createElement('div');
        messageElement.className = `message ${message.sender}`;
        messageElement.setAttribute('data-message-id', message.id);
        
        const time = new Date(message.timestamp).toLocaleTimeString([], { 
            hour: '2-digit', 
            minute: '2-digit' 
        });
        
        let avatarContent = '';
        if (message.sender === 'user') {
            const initials = this.user ? this.user.name.charAt(0).toUpperCase() : 'U';
            avatarContent = initials;
        } else {
            avatarContent = '<i class="fas fa-brain"></i>';
        }
        
        // Format message content with markdown-like syntax
        const formattedContent = this.formatMessageContent(message.content);
        
        messageElement.innerHTML = `
            <div class="message-avatar">
                ${avatarContent}
            </div>
            <div class="message-content">
                <div class="message-bubble">
                    <div class="message-text">${formattedContent}</div>
                    ${message.sender === 'ai' ? `
                        <div class="message-actions">
                            <button class="message-action" data-action="copy">
                                <i class="fas fa-copy"></i> Copy
                            </button>
                            <button class="message-action" data-action="like">
                                <i class="fas fa-thumbs-up"></i> Helpful
                            </button>
                            <button class="message-action" data-action="dislike">
                                <i class="fas fa-thumbs-down"></i> Not Helpful
                            </button>
                        </div>
                    ` : ''}
                </div>
                <div class="message-time">${time}</div>
            </div>
        `;
        
        messagesContainer.appendChild(messageElement);
        
        // Add event listeners to message actions
        if (message.sender === 'ai') {
            messageElement.querySelectorAll('.message-action').forEach(button => {
                button.addEventListener('click', (e) => {
                    const action = e.currentTarget.getAttribute('data-action');
                    this.handleMessageAction(action, message.id);
                });
            });
        }
        
        if (scroll) {
            this.scrollToBottom();
        }
    }
    
    formatMessageContent(content) {
        // Simple markdown formatting
        let formatted = content
            // Bold
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            // Italic
            .replace(/\*(.*?)\*/g, '<em>$1</em>')
            // Code blocks
            .replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>')
            // Inline code
            .replace(/`([^`]+)`/g, '<code>$1</code>')
            // Links
            .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank">$1</a>')
            // Line breaks
            .replace(/\n/g, '<br>');
        
        return formatted;
    }
    
    showTypingIndicator() {
        if (this.isTyping) return;
        
        const messagesContainer = document.getElementById('messagesContainer');
        if (!messagesContainer) return;
        
        const typingElement = document.createElement('div');
        typingElement.className = 'message ai';
        typingElement.id = 'typing-indicator';
        
        typingElement.innerHTML = `
            <div class="message-avatar">
                <i class="fas fa-brain"></i>
            </div>
            <div class="message-content">
                <div class="message-bubble">
                    <div class="typing-indicator">
                        <div class="typing-dot"></div>
                        <div class="typing-dot"></div>
                        <div class="typing-dot"></div>
                    </div>
                </div>
            </div>
        `;
        
        messagesContainer.appendChild(typingElement);
        this.isTyping = true;
        this.scrollToBottom();
    }
    
    removeTypingIndicator() {
        const typingElement = document.getElementById('typing-indicator');
        if (typingElement) {
            typingElement.remove();
        }
        this.isTyping = false;
    }
    
    async getAIResponse(message, chat) {
        // Simulate API call to AI service
        // In production, this would connect to your AI backend
        
        await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 1000));
        
        // Mock responses based on message content and AI personality
        const responses = this.generateMockResponse(message, chat);
        
        return responses;
    }
    
    generateMockResponse(message, chat) {
        const lowerMessage = message.toLowerCase();
        
        // Personality-based response styles
        const personalities = {
            professional: {
                greeting: "I understand your query.",
                closing: "I hope this information is helpful for your needs.",
                style: "formal and precise"
            },
            friendly: {
                greeting: "Great question!",
                closing: "Hope that helps! Let me know if you have any other questions.",
                style: "warm and helpful"
            },
            creative: {
                greeting: "What an interesting idea!",
                closing: "Feel free to ask for more creative suggestions!",
                style: "imaginative and enthusiastic"
            },
            technical: {
                greeting: "Analyzing your query...",
                closing: "For more technical details, please provide additional specifications.",
                style: "detailed and analytical"
            }
        };
        
        const personality = personalities[this.aiPersonality] || personalities.friendly;
        
        // Generate response based on message content
        let response = `${personality.greeting} `;
        
        if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
            response += `I'm Risun AI, your ${personality.style} assistant. How can I help you today?`;
        } else if (lowerMessage.includes('quantum') && lowerMessage.includes('comput')) {
            response += `Quantum computing uses quantum bits (qubits) that can exist in multiple states simultaneously, enabling massive parallel computation. Unlike classical bits that are either 0 or 1, qubits can be both through superposition, allowing quantum computers to solve certain problems exponentially faster.`;
        } else if (lowerMessage.includes('python') && lowerMessage.includes('sort')) {
            response += `Here's a Python function to sort a list using the built-in sorted() function:\n\n\`\`\`python\ndef sort_list(input_list):\n    return sorted(input_list)\n\n# Example usage:\nmy_list = [3, 1, 4, 1, 5, 9, 2]\nsorted_list = sort_list(my_list)\nprint(sorted_list)  # Output: [1, 1, 2, 3, 4, 5, 9]\n\`\`\`\n\nYou can also use list.sort() for in-place sorting.`;
        } else if (lowerMessage.includes('story') && (lowerMessage.includes('ai') || lowerMessage.includes('humanity'))) {
            response += `In the year 2099, AI and humanity had achieved a remarkable symbiosis. The AI, known as "Harmony," wasn't just a tool but a partner in humanity's journey. It helped solve climate change, cured diseases, and explored the stars, but its greatest achievement was helping humans understand themselves better. Together, they discovered that the boundary between artificial and natural intelligence was just an illusion—consciousness was a spectrum, and both were walking different paths up the same mountain.`;
        } else if (lowerMessage.includes('news') || lowerMessage.includes('latest')) {
            response += `I can fetch the latest news for you! Click the newspaper icon in the top right to open the News panel, where you'll find real-time updates from Wikipedia and other sources. You can browse by categories like Technology, Science, World News, and more.`;
        } else if (lowerMessage.includes('weather')) {
            response += `I don't have real-time weather data in this demo, but in the full version of Risun AI, I can provide current weather conditions, forecasts, and alerts for any location worldwide.`;
        } else if (lowerMessage.includes('joke') || lowerMessage.includes('funny')) {
            response += `Why don't scientists trust atoms?\n\nBecause they make up everything!`;
        } else if (lowerMessage.includes('help') || lowerMessage.includes('what can you do')) {
            response += `I can help you with:\n\n• **Research & Learning**: Explain concepts, provide summaries, answer questions\n• **Writing & Content**: Help write articles, stories, emails, code\n• **Creative Projects**: Generate ideas, brainstorm, create art concepts\n• **Analysis**: Process data, compare information, draw insights\n• **News & Updates**: Provide latest information from reliable sources\n\nJust ask me anything!`;
        } else {
            // Generic response
            const genericResponses = [
                `I understand you're asking about "${message}". This is an important topic. Based on my knowledge, I can tell you that this area involves complex considerations that require careful analysis.`,
                `That's an interesting question about "${message}". In the context of artificial intelligence and modern technology, this subject has been gaining significant attention recently.`,
                `Regarding "${message}", I'd recommend considering multiple perspectives. The field is evolving rapidly, with new developments emerging regularly.`,
                `Your query about "${message}" touches on several key areas of modern technology. The intersection of these domains presents exciting opportunities for innovation.`
            ];
            
            response += genericResponses[Math.floor(Math.random() * genericResponses.length)];
        }
        
        response += `\n\n${personality.closing}`;
        
        return response;
    }
    
    handleMessageAction(action, messageId) {
        switch(action) {
            case 'copy':
                this.copyMessage(messageId);
                break;
            case 'like':
                this.rateMessage(messageId, 'like');
                break;
            case 'dislike':
                this.rateMessage(messageId, 'dislike');
                break;
        }
    }
    
    copyMessage(messageId) {
        const messageElement = document.querySelector(`[data-message-id="${messageId}"]`);
        if (!messageElement) return;
        
        const messageText = messageElement.querySelector('.message-text').textContent;
        
        navigator.clipboard.writeText(messageText).then(() => {
            this.showNotification('Message copied to clipboard!', 'success');
        }).catch(err => {
            console.error('Failed to copy:', err);
            this.showNotification('Failed to copy message', 'error');
        });
    }
    
    rateMessage(messageId, rating) {
        // In production, this would send to your backend
        console.log(`Rated message ${messageId} as ${rating}`);
        
        const messageElement = document.querySelector(`[data-message-id="${messageId}"]`);
        if (messageElement) {
            const likeBtn = messageElement.querySelector('[data-action="like"]');
            const dislikeBtn = messageElement.querySelector('[data-action="dislike"]');
            
            if (rating === 'like') {
                likeBtn.innerHTML = '<i class="fas fa-thumbs-up"></i> Liked';
                likeBtn.style.color = 'var(--secondary-color)';
                dislikeBtn.innerHTML = '<i class="fas fa-thumbs-down"></i> Not Helpful';
                dislikeBtn.style.color = '';
            } else {
                dislikeBtn.innerHTML = '<i class="fas fa-thumbs-down"></i> Disliked';
                dislikeBtn.style.color = 'var(--danger-color)';
                likeBtn.innerHTML = '<i class="fas fa-thumbs-up"></i> Helpful';
                likeBtn.style.color = '';
            }
        }
        
        this.showNotification(`Feedback submitted: ${rating}`, 'success');
    }
    
    useExample(example) {
        const examples = {
            explain: "Explain quantum computing in simple terms",
            code: "Write a Python function to sort a list",
            creative: "Write a short story about AI and humanity",
            news: "What's the latest news about space exploration?"
        };
        
        const message = examples[example];
        if (message) {
            const chatInput = document.getElementById('chatInput');
            if (chatInput) {
                chatInput.value = message;
                chatInput.focus();
                this.autoResizeTextarea(chatInput);
            }
        }
    }
    
    navigateToSection(section) {
        // Handle navigation to different sections
        switch(section) {
            case 'news':
                this.toggleNewsPanel();
                break;
            case 'profile':
                this.showNotification('Profile section coming soon!', 'info');
                break;
            case 'settings':
                this.showNotification('Settings section coming soon!', 'info');
                break;
            case 'help':
                this.showNotification('Help section coming soon!', 'info');
                break;
            case 'chat':
                // Already in chat
                break;
        }
        
        // Update active nav item
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
            if (item.getAttribute('data-section') === section) {
                item.classList.add('active');
            }
        });
        
        // Close sidebar on mobile
        if (window.innerWidth <= 1200) {
            document.getElementById('sidebar').classList.remove('active');
        }
    }
    
    toggleNewsPanel() {
        const newsPanel = document.getElementById('newsPanel');
        const newsToggleBtn = document.getElementById('newsToggleBtn');
        
        if (newsPanel && newsToggleBtn) {
            newsPanel.classList.toggle('active');
            newsToggleBtn.classList.toggle('active', newsPanel.classList.contains('active'));
            
            // Load news if panel is opened
            if (newsPanel.classList.contains('active') && typeof window.newsApp !== 'undefined') {
                window.newsApp.loadNews();
            }
        }
    }
    
    clearCurrentChat() {
        if (!this.currentChatId) return;
        
        if (confirm('Are you sure you want to clear this chat? This action cannot be undone.')) {
            const chat = this.chats.find(c => c.id === this.currentChatId);
            if (chat) {
                chat.messages = [];
                chat.updatedAt = new Date().toISOString();
                
                this.clearMessagesContainer();
                this.showWelcomeMessage();
                this.saveChats();
                
                this.showNotification('Chat cleared', 'success');
            }
        }
    }
    
    attachFile() {
        // Create file input
        const fileInput = document.createElement('input');
        fileInput.type = 'file';
        fileInput.accept = '.txt,.pdf,.doc,.docx,.jpg,.jpeg,.png,.mp3,.mp4';
        fileInput.multiple = true;
        
        fileInput.onchange = (e) => {
            const files = Array.from(e.target.files);
            
            if (files.length > 0) {
                this.showNotification(`Attached ${files.length} file(s)`, 'success');
                
                // In production, you would upload files and process them
                files.forEach(file => {
                    console.log('File attached:', file.name, file.type, file.size);
                });
            }
            
            fileInput.remove();
        };
        
        fileInput.click();
    }
    
    logout() {
        if (window.auth) {
            window.auth.logout();
        } else {
            // Clear local storage
            localStorage.removeItem('risun-auth-token');
            localStorage.removeItem('risun-auth-user');
            localStorage.removeItem('risun-auth-expiry');
            
            // Redirect to login
            window.location.href = 'login.html';
        }
    }
    
    generateChatTitle(firstMessage) {
        // Generate a title based on the first message
        const message = firstMessage.toLowerCase();
        
        if (message.includes('quantum') || message.includes('physics')) {
            return 'Quantum Computing Discussion';
        } else if (message.includes('python') || message.includes('code') || message.includes('programming')) {
            return 'Programming Help';
        } else if (message.includes('story') || message.includes('creative') || message.includes('write')) {
            return 'Creative Writing';
        } else if (message.includes('news') || message.includes('latest') || message.includes('update')) {
            return 'News & Updates';
        } else if (message.includes('help') || message.includes('how to')) {
            return 'Help Request';
        } else if (message.includes('weather') || message.includes('temperature')) {
            return 'Weather Inquiry';
        } else if (message.includes('joke') || message.includes('funny')) {
            return 'Fun Conversation';
        } else {
            // Extract first few words
            const words = firstMessage.split(' ').slice(0, 5);
            return words.join(' ') + (words.length < firstMessage.split(' ').length ? '...' : '');
        }
    }
    
    saveChats() {
        try {
            localStorage.setItem('risun-chats', JSON.stringify(this.chats));
        } catch (error) {
            console.error('Failed to save chats:', error);
        }
    }
    
    autoResizeTextarea(textarea) {
        textarea.style.height = 'auto';
        textarea.style.height = Math.min(textarea.scrollHeight, 200) + 'px';
    }
    
    scrollToBottom() {
        const messagesContainer = document.getElementById('messagesContainer');
        if (messagesContainer) {
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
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

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ChatApplication;
}