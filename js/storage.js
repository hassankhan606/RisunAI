// RISUN AI - Storage Manager (LocalStorage & IndexedDB)
class StorageManager {
    constructor() {
        this.dbName = 'RISUN_AI_DB';
        this.dbVersion = 3;
        this.db = null;
        this.isIndexedDBSupported = 'indexedDB' in window;
    }

    async init() {
        try {
            // Initialize IndexedDB
            if (this.isIndexedDBSupported) {
                await this.initIndexedDB();
                console.log('IndexedDB initialized');
            } else {
                console.log('IndexedDB not supported, using LocalStorage only');
            }
            
            // Initialize LocalStorage
            await this.initLocalStorage();
            
            console.log('Storage Manager initialized');
            
        } catch (error) {
            console.error('Storage initialization failed:', error);
            throw error;
        }
    }

    async initIndexedDB() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.dbVersion);
            
            request.onerror = () => reject(request.error);
            request.onsuccess = () => {
                this.db = request.result;
                resolve();
            };
            
            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                
                // Create object stores if they don't exist
                if (!db.objectStoreNames.contains('users')) {
                    const userStore = db.createObjectStore('users', { keyPath: 'id' });
                    userStore.createIndex('email', 'email', { unique: true });
                }
                
                if (!db.objectStoreNames.contains('chats')) {
                    const chatStore = db.createObjectStore('chats', { keyPath: 'id' });
                    chatStore.createIndex('userId', 'userId');
                    chatStore.createIndex('timestamp', 'timestamp');
                }
                
                if (!db.objectStoreNames.contains('career_data')) {
                    const careerStore = db.createObjectStore('career_data', { keyPath: 'userId' });
                }
                
                if (!db.objectStoreNames.contains('saved_responses')) {
                    const savedStore = db.createObjectStore('saved_responses', { keyPath: 'id' });
                    savedStore.createIndex('userId', 'userId');
                    savedStore.createIndex('timestamp', 'timestamp');
                }
                
                if (!db.objectStoreNames.contains('activity')) {
                    const activityStore = db.createObjectStore('activity', { keyPath: 'id', autoIncrement: true });
                    activityStore.createIndex('userId', 'userId');
                    activityStore.createIndex('timestamp', 'timestamp');
                }
                
                if (!db.objectStoreNames.contains('settings')) {
                    const settingsStore = db.createObjectStore('settings', { keyPath: 'userId' });
                }
                
                if (!db.objectStoreNames.contains('documents')) {
                    const documentsStore = db.createObjectStore('documents', { keyPath: 'id' });
                    documentsStore.createIndex('userId', 'userId');
                    documentsStore.createIndex('type', 'type');
                }
            };
        });
    }

    async initLocalStorage() {
        // Initialize default LocalStorage values
        if (!localStorage.getItem('risunai_settings')) {
            const defaultSettings = {
                theme: 'sunrise',
                fontSize: 'medium',
                notifications: true,
                autoSave: true,
                aiModel: 'gpt4',
                privacy: 'balanced'
            };
            localStorage.setItem('risunai_settings', JSON.stringify(defaultSettings));
        }
        
        if (!localStorage.getItem('risunai_stats')) {
            localStorage.setItem('risunai_stats', JSON.stringify({
                appLaunches: 0,
                totalTime: 0,
                lastLaunch: null
            }));
        }
        
        // Increment launch count
        const stats = JSON.parse(localStorage.getItem('risunai_stats'));
        stats.appLaunches = (stats.appLaunches || 0) + 1;
        stats.lastLaunch = new Date().toISOString();
        localStorage.setItem('risunai_stats', JSON.stringify(stats));
    }

    // User Management
    async saveUser(user) {
        try {
            // Save to IndexedDB if available
            if (this.db) {
                const transaction = this.db.transaction(['users'], 'readwrite');
                const store = transaction.objectStore('users');
                await this.promisifyRequest(store.put(user));
            }
            
            // Also save essential data to LocalStorage for quick access
            localStorage.setItem('risunai_current_user', JSON.stringify({
                id: user.id,
                name: user.name,
                email: user.email,
                avatar: user.avatar,
                isPro: user.isPro,
                lastLogin: user.lastLogin
            }));
            
            // Save user preferences
            if (user.settings) {
                await this.saveSettings(user.settings);
            }
            
            return true;
            
        } catch (error) {
            console.error('Save user error:', error);
            
            // Fallback to LocalStorage only
            localStorage.setItem('risunai_user', JSON.stringify(user));
            return false;
        }
    }

    async getUser(userId = null) {
        try {
            // First check LocalStorage for quick access
            const quickUser = localStorage.getItem('risunai_current_user');
            if (quickUser) {
                const parsed = JSON.parse(quickUser);
                if (!userId || parsed.id === userId) {
                    return parsed;
                }
            }
            
            // Check IndexedDB
            if (this.db) {
                const transaction = this.db.transaction(['users'], 'readonly');
                const store = transaction.objectStore('users');
                
                if (userId) {
                    const user = await this.promisifyRequest(store.get(userId));
                    return user || null;
                } else {
                    // Get first user (for single-user apps)
                    const users = await this.promisifyRequest(store.getAll());
                    return users.length > 0 ? users[0] : null;
                }
            }
            
            // Fallback to LocalStorage
            const fallbackUser = localStorage.getItem('risunai_user');
            return fallbackUser ? JSON.parse(fallbackUser) : null;
            
        } catch (error) {
            console.error('Get user error:', error);
            
            // Ultimate fallback
            const fallbackUser = localStorage.getItem('risunai_user');
            return fallbackUser ? JSON.parse(fallbackUser) : null;
        }
    }

    async deleteUser(userId) {
        try {
            // Delete from IndexedDB
            if (this.db) {
                const transaction = this.db.transaction(['users', 'chats', 'career_data', 'saved_responses', 'activity', 'settings', 'documents'], 'readwrite');
                
                // Delete user
                const userStore = transaction.objectStore('users');
                await this.promisifyRequest(userStore.delete(userId));
                
                // Delete user's chats
                const chatStore = transaction.objectStore('chats');
                const chatIndex = chatStore.index('userId');
                const userChats = await this.promisifyRequest(chatIndex.getAll(userId));
                userChats.forEach(chat => {
                    chatStore.delete(chat.id);
                });
                
                // Delete user's saved responses
                const savedStore = transaction.objectStore('saved_responses');
                const savedIndex = savedStore.index('userId');
                const userSaved = await this.promisifyRequest(savedIndex.getAll(userId));
                userSaved.forEach(saved => {
                    savedStore.delete(saved.id);
                });
                
                // Delete user's career data
                const careerStore = transaction.objectStore('career_data');
                await this.promisifyRequest(careerStore.delete(userId));
                
                // Delete user's activity
                const activityStore = transaction.objectStore('activity');
                const activityIndex = activityStore.index('userId');
                const userActivity = await this.promisifyRequest(activityIndex.getAll(userId));
                userActivity.forEach(activity => {
                    activityStore.delete(activity.id);
                });
                
                // Delete user's settings
                const settingsStore = transaction.objectStore('settings');
                await this.promisifyRequest(settingsStore.delete(userId));
                
                // Delete user's documents
                const docsStore = transaction.objectStore('documents');
                const docsIndex = docsStore.index('userId');
                const userDocs = await this.promisifyRequest(docsIndex.getAll(userId));
                userDocs.forEach(doc => {
                    docsStore.delete(doc.id);
                });
            }
            
            // Clear LocalStorage
            localStorage.removeItem('risunai_current_user');
            localStorage.removeItem('risunai_user');
            localStorage.removeItem('risunai_user_settings');
            
            return true;
            
        } catch (error) {
            console.error('Delete user error:', error);
            return false;
        }
    }

    // Chat Management
    async saveChat(chat) {
        try {
            if (this.db) {
                const transaction = this.db.transaction(['chats'], 'readwrite');
                const store = transaction.objectStore('chats');
                await this.promisifyRequest(store.put(chat));
                
                // Also update LocalStorage cache for recent chats
                this.updateChatCache(chat);
                
                return true;
            } else {
                // LocalStorage fallback
                const chats = JSON.parse(localStorage.getItem('risunai_chats') || '[]');
                chats.push(chat);
                
                // Keep only last 100 chats
                if (chats.length > 100) {
                    chats.shift();
                }
                
                localStorage.setItem('risunai_chats', JSON.stringify(chats));
                return true;
            }
            
        } catch (error) {
            console.error('Save chat error:', error);
            return false;
        }
    }

    async getChats(userId = null, limit = 50) {
        try {
            if (this.db) {
                const transaction = this.db.transaction(['chats'], 'readonly');
                const store = transaction.objectStore('chats');
                
                let chats;
                if (userId) {
                    const index = store.index('userId');
                    chats = await this.promisifyRequest(index.getAll(userId));
                } else {
                    chats = await this.promisifyRequest(store.getAll());
                }
                
                // Sort by timestamp descending and limit
                return chats
                    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
                    .slice(0, limit);
            } else {
                // LocalStorage fallback
                const chats = JSON.parse(localStorage.getItem('risunai_chats') || '[]');
                return chats
                    .filter(chat => !userId || chat.userId === userId)
                    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
                    .slice(0, limit);
            }
            
        } catch (error) {
            console.error('Get chats error:', error);
            return [];
        }
    }

    async deleteChat(chatId) {
        try {
            if (this.db) {
                const transaction = this.db.transaction(['chats'], 'readwrite');
                const store = transaction.objectStore('chats');
                await this.promisifyRequest(store.delete(chatId));
            } else {
                // LocalStorage fallback
                const chats = JSON.parse(localStorage.getItem('risunai_chats') || '[]');
                const filtered = chats.filter(chat => chat.id !== chatId);
                localStorage.setItem('risunai_chats', JSON.stringify(filtered));
            }
            
            return true;
            
        } catch (error) {
            console.error('Delete chat error:', error);
            return false;
        }
    }

    async clearChats(userId = null) {
        try {
            if (this.db) {
                const transaction = this.db.transaction(['chats'], 'readwrite');
                const store = transaction.objectStore('chats');
                
                if (userId) {
                    const index = store.index('userId');
                    const userChats = await this.promisifyRequest(index.getAll(userId));
                    userChats.forEach(chat => {
                        store.delete(chat.id);
                    });
                } else {
                    await this.promisifyRequest(store.clear());
                }
            } else {
                // LocalStorage fallback
                if (userId) {
                    const chats = JSON.parse(localStorage.getItem('risunai_chats') || '[]');
                    const filtered = chats.filter(chat => chat.userId !== userId);
                    localStorage.setItem('risunai_chats', JSON.stringify(filtered));
                } else {
                    localStorage.removeItem('risunai_chats');
                }
            }
            
            return true;
            
        } catch (error) {
            console.error('Clear chats error:', error);
            return false;
        }
    }

    // Career Data Management
    async saveCareerData(careerData) {
        try {
            if (this.db) {
                const transaction = this.db.transaction(['career_data'], 'readwrite');
                const store = transaction.objectStore('career_data');
                await this.promisifyRequest(store.put(careerData));
            } else {
                localStorage.setItem('risunai_career_data', JSON.stringify(careerData));
            }
            
            return true;
            
        } catch (error) {
            console.error('Save career data error:', error);
            return false;
        }
    }

    async getCareerData(userId = null) {
        try {
            if (this.db && userId) {
                const transaction = this.db.transaction(['career_data'], 'readonly');
                const store = transaction.objectStore('career_data');
                return await this.promisifyRequest(store.get(userId)) || {};
            } else {
                return JSON.parse(localStorage.getItem('risunai_career_data') || '{}');
            }
            
        } catch (error) {
            console.error('Get career data error:', error);
            return {};
        }
    }

    async updateCareerData(updates, userId = null) {
        try {
            const existing = await this.getCareerData(userId);
            const updated = { ...existing, ...updates, lastUpdated: new Date().toISOString() };
            
            if (userId) {
                updated.userId = userId;
            }
            
            return await this.saveCareerData(updated);
            
        } catch (error) {
            console.error('Update career data error:', error);
            return false;
        }
    }

    // Saved Responses Management
    async saveResponse(response) {
        try {
            if (this.db) {
                const transaction = this.db.transaction(['saved_responses'], 'readwrite');
                const store = transaction.objectStore('saved_responses');
                await this.promisifyRequest(store.put(response));
            } else {
                const saved = JSON.parse(localStorage.getItem('risunai_saved_responses') || '[]');
                saved.push(response);
                localStorage.setItem('risunai_saved_responses', JSON.stringify(saved));
            }
            
            return true;
            
        } catch (error) {
            console.error('Save response error:', error);
            return false;
        }
    }

    async getSavedResponses(userId = null) {
        try {
            if (this.db) {
                const transaction = this.db.transaction(['saved_responses'], 'readonly');
                const store = transaction.objectStore('saved_responses');
                
                let responses;
                if (userId) {
                    const index = store.index('userId');
                    responses = await this.promisifyRequest(index.getAll(userId));
                } else {
                    responses = await this.promisifyRequest(store.getAll());
                }
                
                return responses.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
            } else {
                const saved = JSON.parse(localStorage.getItem('risunai_saved_responses') || '[]');
                return saved
                    .filter(response => !userId || response.userId === userId)
                    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
            }
            
        } catch (error) {
            console.error('Get saved responses error:', error);
            return [];
        }
    }

    async deleteResponse(responseId) {
        try {
            if (this.db) {
                const transaction = this.db.transaction(['saved_responses'], 'readwrite');
                const store = transaction.objectStore('saved_responses');
                await this.promisifyRequest(store.delete(responseId));
            } else {
                const saved = JSON.parse(localStorage.getItem('risunai_saved_responses') || '[]');
                const filtered = saved.filter(response => response.id !== responseId);
                localStorage.setItem('risunai_saved_responses', JSON.stringify(filtered));
            }
            
            return true;
            
        } catch (error) {
            console.error('Delete response error:', error);
            return false;
        }
    }

    // Activity Logging
    async logActivity(activity) {
        try {
            // Add metadata
            activity.id = `activity_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
            activity.timestamp = activity.timestamp || new Date().toISOString();
            
            if (this.db) {
                const transaction = this.db.transaction(['activity'], 'readwrite');
                const store = transaction.objectStore('activity');
                await this.promisifyRequest(store.add(activity));
            } else {
                const activities = JSON.parse(localStorage.getItem('risunai_activities') || '[]');
                activities.push(activity);
                
                // Keep only last 200 activities
                if (activities.length > 200) {
                    activities.shift();
                }
                
                localStorage.setItem('risunai_activities', JSON.stringify(activities));
            }
            
            return true;
            
        } catch (error) {
            console.error('Log activity error:', error);
            return false;
        }
    }

    async getActivity(userId = null, limit = 50) {
        try {
            if (this.db) {
                const transaction = this.db.transaction(['activity'], 'readonly');
                const store = transaction.objectStore('activity');
                
                let activities;
                if (userId) {
                    const index = store.index('userId');
                    activities = await this.promisifyRequest(index.getAll(userId));
                } else {
                    activities = await this.promisifyRequest(store.getAll());
                }
                
                return activities
                    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
                    .slice(0, limit);
            } else {
                const activities = JSON.parse(localStorage.getItem('risunai_activities') || '[]');
                return activities
                    .filter(activity => !userId || activity.userId === userId)
                    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
                    .slice(0, limit);
            }
            
        } catch (error) {
            console.error('Get activity error:', error);
            return [];
        }
    }

    // Settings Management
    async saveSettings(settings) {
        try {
            if (this.db) {
                const transaction = this.db.transaction(['settings'], 'readwrite');
                const store = transaction.objectStore('settings');
                await this.promisifyRequest(store.put(settings));
            }
            
            // Always save to LocalStorage for quick access
            localStorage.setItem('risunai_settings', JSON.stringify(settings));
            
            return true;
            
        } catch (error) {
            console.error('Save settings error:', error);
            return false;
        }
    }

    async getSettings(userId = null) {
        try {
            if (this.db && userId) {
                const transaction = this.db.transaction(['settings'], 'readonly');
                const store = transaction.objectStore('settings');
                const settings = await this.promisifyRequest(store.get(userId));
                if (settings) return settings;
            }
            
            // Fallback to LocalStorage
            const settings = JSON.parse(localStorage.getItem('risunai_settings') || '{}');
            return settings;
            
        } catch (error) {
            console.error('Get settings error:', error);
            return {};
        }
    }

    async updateSettings(updates, userId = null) {
        try {
            const existing = await this.getSettings(userId);
            const updated = { ...existing, ...updates };
            
            if (userId) {
                updated.userId = userId;
            }
            
            return await this.saveSettings(updated);
            
        } catch (error) {
            console.error('Update settings error:', error);
            return false;
        }
    }

    // Documents Management
    async saveDocument(document) {
        try {
            if (this.db) {
                const transaction = this.db.transaction(['documents'], 'readwrite');
                const store = transaction.objectStore('documents');
                await this.promisifyRequest(store.put(document));
            } else {
                const documents = JSON.parse(localStorage.getItem('risunai_documents') || '[]');
                documents.push(document);
                localStorage.setItem('risunai_documents', JSON.stringify(documents));
            }
            
            return true;
            
        } catch (error) {
            console.error('Save document error:', error);
            return false;
        }
    }

    async getDocuments(userId = null, type = null) {
        try {
            if (this.db) {
                const transaction = this.db.transaction(['documents'], 'readonly');
                const store = transaction.objectStore('documents');
                
                let documents;
                if (userId) {
                    const index = store.index('userId');
                    documents = await this.promisifyRequest(index.getAll(userId));
                } else {
                    documents = await this.promisifyRequest(store.getAll());
                }
                
                if (type) {
                    documents = documents.filter(doc => doc.type === type);
                }
                
                return documents.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            } else {
                const documents = JSON.parse(localStorage.getItem('risunai_documents') || '[]');
                return documents
                    .filter(doc => (!userId || doc.userId === userId) && (!type || doc.type === type))
                    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            }
            
        } catch (error) {
            console.error('Get documents error:', error);
            return [];
        }
    }

    async deleteDocument(documentId) {
        try {
            if (this.db) {
                const transaction = this.db.transaction(['documents'], 'readwrite');
                const store = transaction.objectStore('documents');
                await this.promisifyRequest(store.delete(documentId));
            } else {
                const documents = JSON.parse(localStorage.getItem('risunai_documents') || '[]');
                const filtered = documents.filter(doc => doc.id !== documentId);
                localStorage.setItem('risunai_documents', JSON.stringify(filtered));
            }
            
            return true;
            
        } catch (error) {
            console.error('Delete document error:', error);
            return false;
        }
    }

    // Export/Import Data
    async exportUserData(userId = null) {
        try {
            const data = {
                version: '1.0',
                exportedAt: new Date().toISOString(),
                user: await this.getUser(userId),
                chats: await this.getChats(userId),
                careerData: await this.getCareerData(userId),
                savedResponses: await this.getSavedResponses(userId),
                activity: await this.getActivity(userId, 1000),
                settings: await this.getSettings(userId),
                documents: await this.getDocuments(userId)
            };
            
            // Create download
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `risunai_export_${new Date().toISOString().split('T')[0]}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            
            return true;
            
        } catch (error) {
            console.error('Export data error:', error);
            return false;
        }
    }

    async importUserData(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            
            reader.onload = async (event) => {
                try {
                    const data = JSON.parse(event.target.result);
                    
                    // Validate import data
                    if (!data.version || !data.user) {
                        throw new Error('Invalid export file format');
                    }
                    
                    // Import data
                    if (data.user) await this.saveUser(data.user);
                    if (data.settings) await this.saveSettings(data.settings);
                    
                    if (data.chats) {
                        for (const chat of data.chats) {
                            await this.saveChat(chat);
                        }
                    }
                    
                    if (data.careerData) await this.saveCareerData(data.careerData);
                    
                    if (data.savedResponses) {
                        for (const response of data.savedResponses) {
                            await this.saveResponse(response);
                        }
                    }
                    
                    if (data.documents) {
                        for (const document of data.documents) {
                            await this.saveDocument(document);
                        }
                    }
                    
                    resolve(true);
                    
                } catch (error) {
                    console.error('Import data error:', error);
                    reject(error);
                }
            };
            
            reader.onerror = () => reject(reader.error);
            reader.readAsText(file);
        });
    }

    // Statistics
    async getStatistics() {
        try {
            const stats = JSON.parse(localStorage.getItem('risunai_stats') || '{}');
            
            // Add dynamic stats
            if (this.db) {
                const transaction = this.db.transaction(['chats', 'saved_responses', 'activity'], 'readonly');
                
                const chatStore = transaction.objectStore('chats');
                const savedStore = transaction.objectStore('saved_responses');
                const activityStore = transaction.objectStore('activity');
                
                const [chats, saved, activities] = await Promise.all([
                    this.promisifyRequest(chatStore.count()),
                    this.promisifyRequest(savedStore.count()),
                    this.promisifyRequest(activityStore.count())
                ]);
                
                stats.totalChats = chats || 0;
                stats.totalSaved = saved || 0;
                stats.totalActivities = activities || 0;
            }
            
            return stats;
            
        } catch (error) {
            console.error('Get statistics error:', error);
            return {};
        }
    }

    async updateStatistics(updates) {
        try {
            const stats = await this.getStatistics();
            const updated = { ...stats, ...updates };
            localStorage.setItem('risunai_stats', JSON.stringify(updated));
            return true;
        } catch (error) {
            console.error('Update statistics error:', error);
            return false;
        }
    }

    // Cache Management
    async clearCache() {
        try {
            // Clear all data except user and settings
            if (this.db) {
                const stores = ['chats', 'saved_responses', 'activity', 'documents'];
                const transaction = this.db.transaction(stores, 'readwrite');
                
                for (const storeName of stores) {
                    const store = transaction.objectStore(storeName);
                    await this.promisifyRequest(store.clear());
                }
            }
            
            // Clear LocalStorage cache
            localStorage.removeItem('risunai_chats');
            localStorage.removeItem('risunai_saved_responses');
            localStorage.removeItem('risunai_activities');
            localStorage.removeItem('risunai_documents');
            
            return true;
            
        } catch (error) {
            console.error('Clear cache error:', error);
            return false;
        }
    }

    async clearAllUserData(userId = null) {
        try {
            if (userId) {
                await this.deleteUser(userId);
            } else {
                // Clear everything
                if (this.db) {
                    const stores = ['users', 'chats', 'career_data', 'saved_responses', 'activity', 'settings', 'documents'];
                    const transaction = this.db.transaction(stores, 'readwrite');
                    
                    for (const storeName of stores) {
                        const store = transaction.objectStore(storeName);
                        await this.promisifyRequest(store.clear());
                    }
                }
                
                // Clear LocalStorage
                localStorage.clear();
                
                // Reinitialize defaults
                await this.initLocalStorage();
            }
            
            return true;
            
        } catch (error) {
            console.error('Clear all data error:', error);
            return false;
        }
    }

    // Helper Methods
    promisifyRequest(request) {
        return new Promise((resolve, reject) => {
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    updateChatCache(chat) {
        try {
            const cacheKey = 'risunai_recent_chats';
            const cached = JSON.parse(localStorage.getItem(cacheKey) || '[]');
            
            // Remove existing chat with same id
            const filtered = cached.filter(c => c.id !== chat.id);
            
            // Add new chat to beginning
            filtered.unshift(chat);
            
            // Keep only last 20
            if (filtered.length > 20) {
                filtered.pop();
            }
            
            localStorage.setItem(cacheKey, JSON.stringify(filtered));
            
        } catch (error) {
            console.error('Update chat cache error:', error);
        }
    }

    encryptData(data, key = 'risunai_secret') {
        // Simple XOR encryption for demo purposes
        // In production, use proper encryption like Web Crypto API
        if (!data) return data;
        
        const str = JSON.stringify(data);
        let result = '';
        for (let i = 0; i < str.length; i++) {
            result += String.fromCharCode(str.charCodeAt(i) ^ key.charCodeAt(i % key.length));
        }
        return btoa(result);
    }

    decryptData(encrypted, key = 'risunai_secret') {
        try {
            const str = atob(encrypted);
            let result = '';
            for (let i = 0; i < str.length; i++) {
                result += String.fromCharCode(str.charCodeAt(i) ^ key.charCodeAt(i % key.length));
            }
            return JSON.parse(result);
        } catch (error) {
            return null;
        }
    }

    // Backup and Restore
    async createBackup() {
        try {
            const data = await this.exportUserData();
            const backup = {
                data: this.encryptData(data),
                createdAt: new Date().toISOString(),
                version: '1.0'
            };
            
            localStorage.setItem('risunai_backup', JSON.stringify(backup));
            return backup;
            
        } catch (error) {
            console.error('Create backup error:', error);
            return null;
        }
    }

    async restoreBackup() {
        try {
            const backup = JSON.parse(localStorage.getItem('risunai_backup') || '{}');
            if (!backup.data) {
                throw new Error('No backup found');
            }
            
            const data = this.decryptData(backup.data);
            if (!data) {
                throw new Error('Failed to decrypt backup');
            }
            
            return await this.importUserData(
                new Blob([JSON.stringify(data)], { type: 'application/json' })
            );
            
        } catch (error) {
            console.error('Restore backup error:', error);
            return false;
        }
    }

    // Storage Quota Management
    async getStorageUsage() {
        try {
            if (navigator.storage && navigator.storage.estimate) {
                const estimate = await navigator.storage.estimate();
                return {
                    used: estimate.usage,
                    total: estimate.quota,
                    percent: (estimate.usage / estimate.quota) * 100
                };
            }
            
            // Fallback calculation
            let total = 0;
            for (let key in localStorage) {
                if (localStorage.hasOwnProperty(key)) {
                    total += localStorage[key].length * 2; // Approximate bytes
                }
            }
            
            return {
                used: total,
                total: 5 * 1024 * 1024, // Assume 5MB for LocalStorage
                percent: (total / (5 * 1024 * 1024)) * 100
            };
            
        } catch (error) {
            console.error('Get storage usage error:', error);
            return { used: 0, total: 0, percent: 0 };
        }
    }

    async requestStoragePersistance() {
        try {
            if (navigator.storage && navigator.storage.persist) {
                const persisted = await navigator.storage.persisted();
                if (!persisted) {
                    const permission = await navigator.storage.persist();
                    return permission === 'granted';
                }
                return true;
            }
            return false;
        } catch (error) {
            console.error('Storage persistence error:', error);
            return false;
        }
    }

    // Migration
    async migrateFromLocalStorage() {
        try {
            // Migrate data from LocalStorage to IndexedDB
            const user = localStorage.getItem('risunai_user');
            if (user) {
                await this.saveUser(JSON.parse(user));
            }
            
            const chats = localStorage.getItem('risunai_chats');
            if (chats) {
                const parsedChats = JSON.parse(chats);
                for (const chat of parsedChats) {
                    await this.saveChat(chat);
                }
            }
            
            const careerData = localStorage.getItem('risunai_career_data');
            if (careerData) {
                await this.saveCareerData(JSON.parse(careerData));
            }
            
            // Clear migrated data from LocalStorage
            localStorage.removeItem('risunai_user');
            localStorage.removeItem('risunai_chats');
            localStorage.removeItem('risunai_career_data');
            
            return true;
            
        } catch (error) {
            console.error('Migration error:', error);
            return false;
        }
    }
}

export { StorageManager };