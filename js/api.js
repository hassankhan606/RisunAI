// Risun AI - Real API Integration Service
// Handles all external API calls with caching and error handling

class APIService {
    constructor() {
        this.baseURL = 'https://api.risun.ai/v1';
        this.cache = new Map();
        this.requestQueue = new Map();
        this.rateLimits = new Map();
        
        // API Endpoints configuration
        this.endpoints = {
            // AI Services
            chat: {
                url: '/chat/completions',
                method: 'POST',
                cacheTTL: 0 // No cache for chat
            },
            
            // Wikipedia API
            wikipedia: {
                url: 'https://en.wikipedia.org/api/rest_v1',
                method: 'GET',
                cacheTTL: 300000 // 5 minutes
            },
            
            // News API (using NewsAPI.org as backup)
            news: {
                url: 'https://newsapi.org/v2',
                method: 'GET',
                cacheTTL: 600000 // 10 minutes
            },
            
            // Weather API (OpenWeatherMap)
            weather: {
                url: 'https://api.openweathermap.org/data/2.5',
                method: 'GET',
                cacheTTL: 300000 // 5 minutes
            },
            
            // User Management
            auth: {
                url: '/auth',
                method: 'POST',
                cacheTTL: 0
            },
            
            // File Processing
            files: {
                url: '/files',
                method: 'POST',
                cacheTTL: 0
            },
            
            // Analytics
            analytics: {
                url: '/analytics',
                method: 'POST',
                cacheTTL: 0
            }
        };
        
        // API Keys (In production, these would come from environment variables)
        this.apiKeys = {
            news: '5c8190401df8451580e6367befb9e9fc', // Get from https://newsapi.org
            weather: 'a52beb87b9f377c2bbc81a39d49cec83', // Get from https://openweathermap.org
            wikipedia: null // No key needed for Wikipedia
        };
        
        this.init();
    }
    
    init() {
        // Load API keys from localStorage (user can add their own)
        this.loadAPIKeys();
        
        // Setup interceptors
        this.setupInterceptors();
        
        // Initialize service worker for offline support
        this.initServiceWorker();
        
        // Start cache cleanup interval
        this.startCacheCleanup();
    }
    
    loadAPIKeys() {
        const savedKeys = localStorage.getItem('risun-api-keys');
        if (savedKeys) {
            try {
                const keys = JSON.parse(savedKeys);
                Object.assign(this.apiKeys, keys);
            } catch (error) {
                console.error('Failed to load API keys:', error);
            }
        }
    }
    
    saveAPIKeys() {
        localStorage.setItem('risun-api-keys', JSON.stringify(this.apiKeys));
    }
    
    setupInterceptors() {
        // Request interceptor
        const originalFetch = window.fetch;
        window.fetch = async (input, init = {}) => {
            const url = typeof input === 'string' ? input : input.url;
            
            // Add API key if needed
            if (this.needsAPIKey(url)) {
                init.headers = {
                    ...init.headers,
                    'Authorization': `Bearer ${this.getAPIKeyForUrl(url)}`
                };
            }
            
            // Add default headers
            init.headers = {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'X-Risun-App': 'web-2099',
                'X-Risun-Version': '1.0.0',
                ...init.headers
            };
            
            // Check cache first
            const cacheKey = this.generateCacheKey(url, init);
            const cached = this.getFromCache(cacheKey);
            
            if (cached && !init.noCache) {
                return new Response(JSON.stringify(cached.data), {
                    headers: { 'Content-Type': 'application/json' }
                });
            }
            
            // Check rate limit
            if (this.isRateLimited(url)) {
                throw new Error(`Rate limited for ${url}. Please try again later.`);
            }
            
            // Make request
            try {
                const response = await originalFetch(input, init);
                
                // Update rate limit info
                this.updateRateLimit(url, response.headers);
                
                // Cache successful responses
                if (response.ok && this.shouldCache(url)) {
                    const data = await response.clone().json();
                    this.addToCache(cacheKey, data);
                }
                
                return response;
                
            } catch (error) {
                // Return cached data if available (offline fallback)
                if (cached && navigator.onLine === false) {
                    console.warn('Using cached data due to network error:', error);
                    return new Response(JSON.stringify(cached.data), {
                        headers: { 'Content-Type': 'application/json' },
                        status: 200
                    });
                }
                
                throw error;
            }
        };
    }
    
    initServiceWorker() {
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('/sw.js')
                .then(registration => {
                    console.log('ServiceWorker registered:', registration);
                })
                .catch(error => {
                    console.error('ServiceWorker registration failed:', error);
                });
        }
    }
    
    startCacheCleanup() {
        // Clean expired cache every minute
        setInterval(() => {
            this.cleanupExpiredCache();
        }, 60000);
    }
    
    // API Methods
    
    async chat(message, options = {}) {
        const endpoint = this.endpoints.chat;
        
        // Check if we should use real AI or mock
        const useRealAI = this.apiKeys.openai || options.useMock === false;
        
        if (!useRealAI) {
            // Use mock response for demo
            return this.generateMockAIResponse(message);
        }
        
        const payload = {
            model: options.model || 'gpt-4',
            messages: [
                {
                    role: 'system',
                    content: 'You are Risun AI, a helpful AI assistant with access to real-time information. Be concise, accurate, and helpful.'
                },
                ...(options.context || []),
                {
                    role: 'user',
                    content: message
                }
            ],
            max_tokens: options.maxTokens || 1000,
            temperature: options.temperature || 0.7,
            stream: options.stream || false
        };
        
        try {
            const response = await this.request('chat', payload);
            return response.choices[0].message.content;
        } catch (error) {
            console.error('AI chat error:', error);
            // Fallback to mock response
            return this.generateMockAIResponse(message);
        }
    }
    
    async getWikipediaContent(topic, options = {}) {
        const endpoint = this.endpoints.wikipedia;
        
        try {
            // Try to get page summary
            const summaryUrl = `${endpoint.url}/page/summary/${encodeURIComponent(topic)}`;
            const summary = await this.fetchJSON(summaryUrl);
            
            // Get page extracts for more details
            const extractUrl = `${endpoint.url}/page/html/${encodeURIComponent(topic)}`;
            const extract = await this.fetchJSON(extractUrl);
            
            return {
                title: summary.title,
                description: summary.description,
                extract: summary.extract,
                fullContent: extract,
                thumbnail: summary.thumbnail,
                url: summary.content_urls?.desktop?.page || `https://en.wikipedia.org/wiki/${encodeURIComponent(topic)}`
            };
        } catch (error) {
            console.error('Wikipedia API error:', error);
            
            // Fallback to search
            const searchUrl = `${endpoint.url}/page/title/${encodeURIComponent(topic)}`;
            try {
                const searchResult = await this.fetchJSON(searchUrl);
                return searchResult;
            } catch (searchError) {
                throw new Error(`Could not find information about "${topic}"`);
            }
        }
    }
    
    async getNews(category = 'general', options = {}) {
        const endpoint = this.endpoints.news;
        
        // Use NewsAPI if we have a key, otherwise use Wikipedia current events
        if (this.apiKeys.news && this.apiKeys.news !== 'YOUR_NEWSAPI_KEY') {
            try {
                const url = `${endpoint.url}/top-headlines?category=${category}&pageSize=${options.limit || 10}&country=${options.country || 'us'}&apiKey=${this.apiKeys.news}`;
                const response = await this.fetchJSON(url);
                
                return response.articles.map(article => ({
                    title: article.title,
                    description: article.description,
                    content: article.content,
                    url: article.url,
                    image: article.urlToImage,
                    source: article.source.name,
                    publishedAt: article.publishedAt,
                    category: category
                }));
            } catch (error) {
                console.error('NewsAPI error:', error);
                // Fallback to Wikipedia
            }
        }
        
        // Fallback to Wikipedia current events
        return this.getWikipediaCurrentEvents(category);
    }
    
    async getWikipediaCurrentEvents(category) {
        const endpoint = this.endpoints.wikipedia;
        const today = new Date();
        const date = `${today.getFullYear()}/${String(today.getMonth() + 1).padStart(2, '0')}/${String(today.getDate()).padStart(2, '0')}`;
        
        try {
            const url = `${endpoint.url}/feed/featured/${date}`;
            const response = await this.fetchJSON(url);
            
            // Map Wikipedia featured content to news format
            const news = [];
            
            // Add most read articles
            if (response.mostread && response.mostread.articles) {
                response.mostread.articles.slice(0, 5).forEach(article => {
                    news.push({
                        title: article.title,
                        description: `Most read Wikipedia article`,
                        url: article.content_urls?.desktop?.page,
                        image: article.thumbnail?.source,
                        source: 'Wikipedia',
                        publishedAt: today.toISOString(),
                        category: 'featured'
                    });
                });
            }
            
            // Add news items
            if (response.news) {
                response.news.forEach(item => {
                    news.push({
                        title: item.titles?.normalized,
                        description: item.story,
                        url: item.links?.map(link => link.url)[0],
                        image: null,
                        source: 'Wikipedia Current Events',
                        publishedAt: today.toISOString(),
                        category: 'world'
                    });
                });
            }
            
            // Filter by category if specified
            if (category !== 'featured') {
                // Wikipedia doesn't have categories, so we'll just return all
                return news;
            }
            
            return news.slice(0, 10);
        } catch (error) {
            console.error('Wikipedia current events error:', error);
            throw error;
        }
    }
    
    async getWeather(location, options = {}) {
        if (!this.apiKeys.weather || this.apiKeys.weather === 'YOUR_OPENWEATHERMAP_KEY') {
            throw new Error('Weather API key not configured');
        }
        
        const endpoint = this.endpoints.weather;
        
        try {
            const url = `${endpoint.url}/weather?q=${encodeURIComponent(location)}&units=${options.units || 'metric'}&appid=${this.apiKeys.weather}`;
            const response = await this.fetchJSON(url);
            
            return {
                location: response.name,
                country: response.sys.country,
                temperature: Math.round(response.main.temp),
                feelsLike: Math.round(response.main.feels_like),
                humidity: response.main.humidity,
                pressure: response.main.pressure,
                weather: response.weather[0].main,
                description: response.weather[0].description,
                icon: `https://openweathermap.org/img/wn/${response.weather[0].icon}@2x.png`,
                windSpeed: response.wind.speed,
                windDirection: response.wind.deg,
                sunrise: new Date(response.sys.sunrise * 1000),
                sunset: new Date(response.sys.sunset * 1000),
                timestamp: new Date(response.dt * 1000)
            };
        } catch (error) {
            console.error('Weather API error:', error);
            throw error;
        }
    }
    
    async searchWeb(query, options = {}) {
        // This would integrate with a search API like Google Custom Search
        // For now, we'll use Wikipedia search as a fallback
        
        const endpoint = this.endpoints.wikipedia;
        
        try {
            const url = `${endpoint.url}/page/title/${encodeURIComponent(query)}`;
            const response = await this.fetchJSON(url);
            
            return {
                query: query,
                results: [{
                    title: response.title,
                    description: response.description,
                    url: response.content_urls?.desktop?.page,
                    source: 'Wikipedia'
                }]
            };
        } catch (error) {
            console.error('Search error:', error);
            throw error;
        }
    }
    
    async uploadFile(file, options = {}) {
        const endpoint = this.endpoints.files;
        
        const formData = new FormData();
        formData.append('file', file);
        formData.append('type', options.type || 'general');
        
        try {
            const response = await this.request('files', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });
            
            return response;
        } catch (error) {
            console.error('File upload error:', error);
            throw error;
        }
    }
    
    async analyzeImage(imageUrl, options = {}) {
        // This would integrate with an image analysis API
        // For demo, return mock analysis
        
        return {
            description: "An image containing various elements",
            tags: ['image', 'visual', 'content'],
            colors: ['#6366f1', '#10b981', '#f59e0b'],
            size: 'medium',
            format: 'image'
        };
    }
    
    // Utility Methods
    
    async request(endpointName, data, options = {}) {
        const endpoint = this.endpoints[endpointName];
        if (!endpoint) {
            throw new Error(`Endpoint ${endpointName} not found`);
        }
        
        const url = endpoint.url.startsWith('http') ? endpoint.url : `${this.baseURL}${endpoint.url}`;
        
        const config = {
            method: endpoint.method,
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        };
        
        if (endpoint.method !== 'GET' && data) {
            if (data instanceof FormData) {
                config.body = data;
                delete config.headers['Content-Type'];
            } else {
                config.body = JSON.stringify(data);
            }
        }
        
        const response = await fetch(url, config);
        
        if (!response.ok) {
            const error = await response.json().catch(() => ({}));
            throw new Error(error.message || `API request failed with status ${response.status}`);
        }
        
        return response.json();
    }
    
    async fetchJSON(url, options = {}) {
        const response = await fetch(url, options);
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        return response.json();
    }
    
    generateMockAIResponse(message) {
        // Generate intelligent mock responses
        const responses = {
            greeting: [
                "Hello! I'm Risun AI, your futuristic assistant. How can I help you today?",
                "Greetings! I'm here to assist you with any questions or tasks you might have.",
                "Hi there! Ready to explore the future together? What would you like to know?"
            ],
            help: [
                "I can help you with research, writing, coding, creative projects, and much more. Feel free to ask me anything!",
                "As your AI assistant, I can provide information, generate content, analyze data, and help with problem-solving. What do you need assistance with?",
                "I'm here to help with a wide range of tasks including learning, creating, analyzing, and researching. Just let me know what you'd like to work on!"
            ],
            default: [
                `I understand you're asking about "${message}". This is an interesting topic that I can help you explore further.`,
                `Regarding "${message}", I can provide information and insights based on available knowledge.`,
                `That's a great question about "${message}". Let me share what I know about this subject.`
            ]
        };
        
        const lowerMessage = message.toLowerCase();
        
        if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
            return responses.greeting[Math.floor(Math.random() * responses.greeting.length)];
        }
        
        if (lowerMessage.includes('help') || lowerMessage.includes('what can you do')) {
            return responses.help[Math.floor(Math.random() * responses.help.length)];
        }
        
        return responses.default[Math.floor(Math.random() * responses.default.length)];
    }
    
    // Cache Management
    
    generateCacheKey(url, options) {
        const { method, body } = options;
        const key = `${method}:${url}`;
        
        if (body) {
            const bodyStr = typeof body === 'string' ? body : JSON.stringify(body);
            return `${key}:${btoa(bodyStr)}`;
        }
        
        return key;
    }
    
    getFromCache(key) {
        const cached = this.cache.get(key);
        
        if (cached && cached.expiry > Date.now()) {
            return cached;
        }
        
        // Remove expired cache
        if (cached) {
            this.cache.delete(key);
        }
        
        return null;
    }
    
    addToCache(key, data) {
        const endpoint = this.getEndpointForUrl(key);
        const ttl = endpoint?.cacheTTL || 300000;
        
        this.cache.set(key, {
            data,
            expiry: Date.now() + ttl,
            timestamp: Date.now()
        });
    }
    
    cleanupExpiredCache() {
        const now = Date.now();
        
        for (const [key, value] of this.cache.entries()) {
            if (value.expiry <= now) {
                this.cache.delete(key);
            }
        }
    }
    
    clearCache() {
        this.cache.clear();
    }
    
    // Rate Limiting
    
    isRateLimited(url) {
        const limit = this.rateLimits.get(url);
        
        if (!limit) return false;
        
        if (limit.reset <= Date.now()) {
            this.rateLimits.delete(url);
            return false;
        }
        
        return limit.remaining <= 0;
    }
    
    updateRateLimit(url, headers) {
        const remaining = headers.get('X-RateLimit-Remaining');
        const reset = headers.get('X-RateLimit-Reset');
        
        if (remaining && reset) {
            this.rateLimits.set(url, {
                remaining: parseInt(remaining),
                reset: Date.now() + (parseInt(reset) * 1000)
            });
        }
    }
    
    // Helper Methods
    
    needsAPIKey(url) {
        return url.includes('newsapi.org') || url.includes('openweathermap.org');
    }
    
    getAPIKeyForUrl(url) {
        if (url.includes('newsapi.org')) return this.apiKeys.news;
        if (url.includes('openweathermap.org')) return this.apiKeys.weather;
        return null;
    }
    
    shouldCache(url) {
        const endpoint = this.getEndpointForUrl(url);
        return endpoint?.cacheTTL > 0;
    }
    
    getEndpointForUrl(url) {
        for (const [name, endpoint] of Object.entries(this.endpoints)) {
            if (url.includes(endpoint.url.split('/')[2])) {
                return endpoint;
            }
        }
        return null;
    }
    
    // Public API
    
    setAPIKey(service, key) {
        this.apiKeys[service] = key;
        this.saveAPIKeys();
    }
    
    getAPIKeys() {
        return { ...this.apiKeys };
    }
    
    testAPIConnection(service) {
        const testUrls = {
            news: 'https://newsapi.org/v2/top-headlines?country=us&pageSize=1',
            weather: 'https://api.openweathermap.org/data/2.5/weather?q=London&units=metric',
            wikipedia: 'https://en.wikipedia.org/api/rest_v1/page/summary/Earth'
        };
        
        const url = testUrls[service];
        if (!url) return Promise.reject(new Error('Invalid service'));
        
        return this.fetchJSON(url);
    }
}

// Initialize API service
document.addEventListener('DOMContentLoaded', () => {
    window.apiService = new APIService();
});