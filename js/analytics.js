// Risun AI - Analytics System
// Track usage and performance metrics

class Analytics {
    constructor() {
        this.endpoint = 'https://analytics.risun.ai/v1';
        this.sessionId = this.generateSessionId();
        this.userId = this.getUserId();
        this.events = [];
        this.metrics = {};
        this.isEnabled = this.checkAnalyticsEnabled();
        this.performanceMetrics = {};
        
        this.init();
    }
    
    init() {
        if (!this.isEnabled) return;
        
        // Track session start
        this.trackEvent('session_start', {
            url: window.location.href,
            referrer: document.referrer,
            user_agent: navigator.userAgent,
            screen_resolution: `${window.screen.width}x${window.screen.height}`,
            language: navigator.language
        });
        
        // Track page view
        this.trackPageView();
        
        // Start performance monitoring
        this.startPerformanceMonitoring();
        
        // Start event batching
        this.startEventBatching();
        
        // Track errors
        this.trackErrors();
        
        // Track engagement
        this.trackEngagement();
    }
    
    generateSessionId() {
        return 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }
    
    getUserId() {
        // Get or create user ID
        let userId = localStorage.getItem('risun-user-id');
        if (!userId) {
            userId = 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
            localStorage.setItem('risun-user-id', userId);
        }
        return userId;
    }
    
    checkAnalyticsEnabled() {
        const settings = JSON.parse(localStorage.getItem('risun-privacy-settings') || '{}');
        return settings.dataCollection !== false; // Enabled by default
    }
    
    trackEvent(eventName, properties = {}) {
        if (!this.isEnabled) return;
        
        const event = {
            event: eventName,
            properties: {
                ...properties,
                session_id: this.sessionId,
                user_id: this.userId,
                timestamp: new Date().toISOString(),
                page_url: window.location.href,
                platform: 'web'
            },
            timestamp: new Date().toISOString()
        };
        
        this.events.push(event);
        
        // Log to console in development
        if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
            console.log(`[Analytics] ${eventName}:`, properties);
        }
    }
    
    trackPageView() {
        const pageViewData = {
            title: document.title,
            path: window.location.pathname,
            search: window.location.search,
            hash: window.location.hash
        };
        
        this.trackEvent('page_view', pageViewData);
        
        // Update on navigation
        this.setupNavigationTracking();
    }
    
    setupNavigationTracking() {
        // Track SPA navigation
        const originalPushState = history.pushState;
        const originalReplaceState = history.replaceState;
        
        history.pushState = function(state, title, url) {
            originalPushState.apply(this, arguments);
            window.dispatchEvent(new Event('pushstate'));
            window.dispatchEvent(new Event('locationchange'));
        };
        
        history.replaceState = function(state, title, url) {
            originalReplaceState.apply(this, arguments);
            window.dispatchEvent(new Event('replacestate'));
            window.dispatchEvent(new Event('locationchange'));
        };
        
        window.addEventListener('popstate', () => {
            window.dispatchEvent(new Event('locationchange'));
        });
        
        window.addEventListener('locationchange', () => {
            this.trackPageView();
        });
    }
    
    startPerformanceMonitoring() {
        // Monitor Core Web Vitals
        this.monitorCLS();
        this.monitorFID();
        this.monitorLCP();
        
        // Monitor resource timing
        this.monitorResourceTiming();
        
        // Monitor memory usage
        this.monitorMemory();
    }
    
    monitorCLS() {
        let clsValue = 0;
        let clsEntries = [];
        
        const observer = new PerformanceObserver((entryList) => {
            for (const entry of entryList.getEntries()) {
                if (!entry.hadRecentInput) {
                    clsEntries.push(entry);
                    clsValue += entry.value;
                }
            }
        });
        
        observer.observe({ type: 'layout-shift', buffered: true });
        
        // Report CLS on visibility change
        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'hidden') {
                this.trackEvent('web_vital_cls', {
                    value: clsValue,
                    entries: clsEntries.length
                });
                
                // Send to analytics endpoint
                this.sendMetric('cls', clsValue);
            }
        });
    }
    
    monitorFID() {
        new PerformanceObserver((entryList) => {
            const entries = entryList.getEntries();
            const lastEntry = entries[entries.length - 1];
            
            if (lastEntry) {
                const fid = lastEntry.processingStart - lastEntry.startTime;
                
                this.trackEvent('web_vital_fid', {
                    value: fid
                });
                
                this.sendMetric('fid', fid);
            }
        }).observe({ type: 'first-input', buffered: true });
    }
    
    monitorLCP() {
        new PerformanceObserver((entryList) => {
            const entries = entryList.getEntries();
            const lastEntry = entries[entries.length - 1];
            
            if (lastEntry) {
                this.trackEvent('web_vital_lcp', {
                    value: lastEntry.startTime,
                    element: lastEntry.element?.tagName || 'unknown'
                });
                
                this.sendMetric('lcp', lastEntry.startTime);
            }
        }).observe({ type: 'largest-contentful-paint', buffered: true });
    }
    
    monitorResourceTiming() {
        // Monitor important resources
        const resources = [
            '/css/style.css',
            '/js/main.js',
            '/js/chat.js'
        ];
        
        window.addEventListener('load', () => {
            const timing = performance.getEntriesByType('resource');
            
            resources.forEach(resource => {
                const entry = timing.find(e => e.name.includes(resource));
                if (entry) {
                    this.trackEvent('resource_load', {
                        resource: resource,
                        duration: entry.duration,
                        size: entry.transferSize || 0
                    });
                }
            });
        });
    }
    
    monitorMemory() {
        if (performance.memory) {
            setInterval(() => {
                this.trackEvent('memory_usage', {
                    used_js_heap_size: performance.memory.usedJSHeapSize,
                    total_js_heap_size: performance.memory.totalJSHeapSize,
                    js_heap_size_limit: performance.memory.jsHeapSizeLimit
                });
            }, 60000); // Every minute
        }
    }
    
    trackErrors() {
        // Track JavaScript errors
        window.addEventListener('error', (event) => {
            this.trackEvent('error', {
                message: event.message,
                filename: event.filename,
                lineno: event.lineno,
                colno: event.colno,
                error: event.error?.toString()
            });
        });
        
        // Track unhandled promise rejections
        window.addEventListener('unhandledrejection', (event) => {
            this.trackEvent('unhandled_rejection', {
                reason: event.reason?.toString()
            });
        });
    }
    
    trackEngagement() {
        // Track clicks on important elements
        document.addEventListener('click', (event) => {
            const target = event.target;
            const element = target.closest('[data-track]');
            
            if (element) {
                const trackData = element.getAttribute('data-track');
                this.trackEvent('click', {
                    element: trackData,
                    text: target.textContent?.trim(),
                    href: target.href || element.href
                });
            }
        });
        
        // Track form interactions
        document.addEventListener('submit', (event) => {
            const form = event.target;
            if (form.id) {
                this.trackEvent('form_submit', {
                    form_id: form.id,
                    form_action: form.action
                });
            }
        });
        
        // Track chat interactions
        this.trackChatInteractions();
    }
    
    trackChatInteractions() {
        // Track chat messages
        const originalSendMessage = window.chatApp?.sendMessage;
        if (originalSendMessage) {
            window.chatApp.sendMessage = function(...args) {
                // Track before sending
                window.analytics?.trackEvent('chat_message_sent', {
                    length: args[0]?.length || 0
                });
                
                return originalSendMessage.apply(this, args);
            };
        }
        
        // Track AI responses
        const trackAIResponse = (response) => {
            this.trackEvent('chat_message_received', {
                length: response?.length || 0,
                response_time: Date.now() - this.lastMessageTime
            });
        };
        
        // Monitor chat container for new messages
        const chatContainer = document.getElementById('messagesContainer');
        if (chatContainer) {
            const observer = new MutationObserver((mutations) => {
                mutations.forEach(mutation => {
                    if (mutation.addedNodes.length > 0) {
                        mutation.addedNodes.forEach(node => {
                            if (node.classList?.contains('message') && node.classList.contains('ai')) {
                                this.trackEvent('chat_message_displayed');
                            }
                        });
                    }
                });
            });
            
            observer.observe(chatContainer, { childList: true });
        }
    }
    
    startEventBatching() {
        // Send events in batches every 30 seconds
        setInterval(() => {
            this.sendEvents();
        }, 30000);
        
        // Also send on page unload
        window.addEventListener('beforeunload', () => {
            this.sendEvents(true); // Send immediately
        });
    }
    
    async sendEvents(immediate = false) {
        if (this.events.length === 0) return;
        
        // Batch events (max 50 per request)
        const batchSize = 50;
        const batches = [];
        
        for (let i = 0; i < this.events.length; i += batchSize) {
            batches.push(this.events.slice(i, i + batchSize));
        }
        
        // Clear events that will be sent
        const eventsToSend = this.events.splice(0, batches[0].length);
        
        if (!immediate && !navigator.onLine) {
            // Save events for later if offline
            this.saveOfflineEvents(eventsToSend);
            return;
        }
        
        try {
            const response = await fetch(`${this.endpoint}/events`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    events: eventsToSend,
                    session_id: this.sessionId,
                    user_id: this.userId
                })
            });
            
            if (response.ok) {
                // Clear successfully sent events
                this.events = this.events.filter(e => !eventsToSend.includes(e));
            } else {
                // Re-add events to queue if failed
                this.events.unshift(...eventsToSend);
                this.saveOfflineEvents(eventsToSend);
            }
        } catch (error) {
            // Re-add events to queue on error
            this.events.unshift(...eventsToSend);
            this.saveOfflineEvents(eventsToSend);
        }
    }
    
    async sendMetric(metricName, value) {
        if (!this.isEnabled) return;
        
        this.metrics[metricName] = this.metrics[metricName] || [];
        this.metrics[metricName].push({
            value: value,
            timestamp: new Date().toISOString()
        });
        
        // Send metrics in batches
        if (this.metrics[metricName].length >= 10) {
            try {
                await fetch(`${this.endpoint}/metrics`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        metric: metricName,
                        values: this.metrics[metricName],
                        session_id: this.sessionId,
                        user_id: this.userId
                    })
                });
                
                // Clear sent metrics
                this.metrics[metricName] = [];
            } catch (error) {
                console.error('Failed to send metrics:', error);
            }
        }
    }
    
    saveOfflineEvents(events) {
        try {
            const offlineEvents = JSON.parse(localStorage.getItem('risun-offline-events') || '[]');
            offlineEvents.push(...events);
            localStorage.setItem('risun-offline-events', JSON.stringify(offlineEvents));
        } catch (error) {
            console.error('Failed to save offline events:', error);
        }
    }
    
    sendOfflineEvents() {
        if (!navigator.onLine) return;
        
        try {
            const offlineEvents = JSON.parse(localStorage.getItem('risun-offline-events') || '[]');
            if (offlineEvents.length > 0) {
                // Add offline events to current queue
                this.events.unshift(...offlineEvents);
                
                // Clear offline storage
                localStorage.removeItem('risun-offline-events');
                
                // Send immediately
                this.sendEvents(true);
            }
        } catch (error) {
            console.error('Failed to send offline events:', error);
        }
    }
    
    // Feature usage tracking
    trackFeatureUsage(featureName, properties = {}) {
        this.trackEvent('feature_used', {
            feature: featureName,
            ...properties
        });
    }
    
    // User behavior tracking
    trackUserBehavior(action, properties = {}) {
        this.trackEvent('user_behavior', {
            action: action,
            ...properties
        });
    }
    
    // Performance tracking
    trackPerformance(metric, value, properties = {}) {
        this.trackEvent('performance', {
            metric: metric,
            value: value,
            ...properties
        });
    }
    
    // Get analytics summary
    getSummary() {
        return {
            session_id: this.sessionId,
            user_id: this.userId,
            events_count: this.events.length,
            metrics_count: Object.keys(this.metrics).length,
            is_enabled: this.isEnabled
        };
    }
    
    // Enable/disable analytics
    setEnabled(enabled) {
        this.isEnabled = enabled;
        
        if (enabled) {
            localStorage.removeItem('risun-analytics-disabled');
        } else {
            localStorage.setItem('risun-analytics-disabled', 'true');
        }
    }
}

// Initialize analytics
document.addEventListener('DOMContentLoaded', () => {
    window.analytics = new Analytics();
    
    // Send offline events when coming back online
    window.addEventListener('online', () => {
        window.analytics.sendOfflineEvents();
    });
});

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Analytics;
}