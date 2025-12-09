// RISUN AI - AI Engine with Multiple Models
import { APIManager } from './api.js';
import { StorageManager } from './storage.js';

class AIEngine {
    constructor() {
        this.apiManager = new APIManager();
        this.storageManager = new StorageManager();
        
        this.models = {
            gpt4: {
                name: 'GPT-4',
                provider: 'OpenAI',
                capabilities: ['text', 'analysis', 'reasoning', 'creativity'],
                maxTokens: 8192,
                costPerToken: 0.03,
                temperature: 0.7,
                isAvailable: true
            },
            claude: {
                name: 'Claude 3',
                provider: 'Anthropic',
                capabilities: ['text', 'analysis', 'reasoning', 'safety'],
                maxTokens: 100000,
                costPerToken: 0.025,
                temperature: 0.8,
                isAvailable: true
            },
            gemini: {
                name: 'Gemini Pro',
                provider: 'Google',
                capabilities: ['text', 'multimodal', 'reasoning', 'code'],
                maxTokens: 32768,
                costPerToken: 0.02,
                temperature: 0.9,
                isAvailable: true
            },
            llama: {
                name: 'Llama 3',
                provider: 'Meta',
                capabilities: ['text', 'code', 'reasoning'],
                maxTokens: 8192,
                costPerToken: 0.01,
                temperature: 0.8,
                isAvailable: true
            },
            mistral: {
                name: 'Mistral Large',
                provider: 'Mistral AI',
                capabilities: ['text', 'reasoning', 'code'],
                maxTokens: 32768,
                costPerToken: 0.015,
                temperature: 0.7,
                isAvailable: true
            },
            custom: {
                name: 'RISUN Custom',
                provider: 'RISUN AI',
                capabilities: ['career', 'analysis', 'roadmaps', 'personalized'],
                maxTokens: 4096,
                temperature: 0.6,
                isAvailable: true
            }
        };

        this.currentModel = 'gpt4';
        this.chatHistory = [];
        this.savedResponses = [];
        this.careerData = {};
        this.userPreferences = {};
        this.conversationContext = {};
        
        // Performance tracking
        this.performance = {
            totalTokens: 0,
            totalRequests: 0,
            averageResponseTime: 0,
            modelUsage: {}
        };
    }

    async init() {
        // Load chat history and preferences
        await this.loadChatHistory();
        await this.loadUserPreferences();
        
        // Initialize models
        await this.initializeModels();
        
        console.log('AI Engine initialized');
    }

    async initializeModels() {
        // Check model availability (in production, this would ping APIs)
        for (const [modelId, model] of Object.entries(this.models)) {
            model.isAvailable = await this.checkModelAvailability(modelId);
        }
    }

    async checkModelAvailability(modelId) {
        // Mock availability check
        return true;
    }

    async loadChatHistory() {
        try {
            this.chatHistory = await this.storageManager.getChats();
        } catch (error) {
            console.error('Failed to load chat history:', error);
            this.chatHistory = [];
        }
    }

    async loadUserPreferences() {
        try {
            const settings = await this.storageManager.getSettings();
            this.userPreferences = settings.ai || {};
            
            if (this.userPreferences.preferredModel) {
                this.currentModel = this.userPreferences.preferredModel;
            }
        } catch (error) {
            console.error('Failed to load user preferences:', error);
            this.userPreferences = {};
        }
    }

    async saveChatHistory() {
        try {
            // Only save last 100 chats to storage
            const recentChats = this.chatHistory.slice(-100);
            for (const chat of recentChats) {
                await this.storageManager.saveChat(chat);
            }
        } catch (error) {
            console.error('Failed to save chat history:', error);
        }
    }

    // Main AI Response Method
    async getResponse(prompt, user = null, options = {}) {
        const startTime = Date.now();
        
        try {
            // Validate prompt
            if (!prompt || prompt.trim().length === 0) {
                throw new Error('Empty prompt');
            }

            // Prepare context
            const context = await this.prepareContext(prompt, user, options);
            
            // Select model
            const modelId = options.model || this.currentModel;
            const model = this.models[modelId];
            
            if (!model || !model.isAvailable) {
                // Fallback to available model
                const fallbackModel = this.getFallbackModel();
                return this.getResponse(prompt, user, { ...options, model: fallbackModel });
            }

            // Get response from API
            const apiResponse = await this.apiManager.getAIResponse(
                prompt,
                modelId,
                context
            );

            // Process response
            const processedResponse = await this.processResponse(
                apiResponse,
                prompt,
                context,
                modelId
            );

            // Update performance tracking
            this.updatePerformanceStats(modelId, Date.now() - startTime, processedResponse);

            // Save to history
            await this.saveToHistory(prompt, processedResponse, user, modelId);

            // Return processed response
            return processedResponse;

        } catch (error) {
            console.error('AI Response error:', error);
            
            // Return fallback response
            return this.getFallbackResponse(prompt, error);
        }
    }

    async prepareContext(prompt, user, options) {
        const context = {
            user: user ? {
                id: user.id,
                name: user.name,
                careerLevel: user.careerLevel,
                industry: user.industry,
                goals: user.goals
            } : null,
            conversation: this.getConversationContext(),
            careerData: this.careerData,
            preferences: this.userPreferences,
            options: options
        };

        // Add relevant chat history
        if (options.includeHistory !== false) {
            context.recentHistory = this.getRelevantHistory(prompt);
        }

        // Add current time and date
        context.timestamp = new Date().toISOString();
        context.timeOfDay = this.getTimeOfDay();

        return context;
    }

    getConversationContext() {
        // Get last 5 messages for context
        const recentMessages = this.chatHistory
            .slice(-5)
            .map(chat => ({
                role: 'assistant',
                content: chat.aiResponse
            }));

        return recentMessages;
    }

    getRelevantHistory(prompt) {
        // Simple relevance scoring based on keyword matching
        const keywords = this.extractKeywords(prompt);
        
        return this.chatHistory
            .map(chat => ({
                ...chat,
                relevance: this.calculateRelevance(chat.userMessage, keywords)
            }))
            .filter(chat => chat.relevance > 0.3)
            .sort((a, b) => b.relevance - a.relevance)
            .slice(0, 3);
    }

    extractKeywords(text) {
        const words = text.toLowerCase().split(/\s+/);
        const stopWords = new Set(['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by']);
        
        return words
            .filter(word => word.length > 3 && !stopWords.has(word))
            .slice(0, 10);
    }

    calculateRelevance(text, keywords) {
        if (!keywords.length) return 0;
        
        const textWords = new Set(text.toLowerCase().split(/\s+/));
        const matches = keywords.filter(keyword => textWords.has(keyword));
        
        return matches.length / keywords.length;
    }

    async processResponse(apiResponse, prompt, context, modelId) {
        const model = this.models[modelId];
        
        // Basic response structure
        let response = {
            content: apiResponse.content,
            model: modelId,
            modelName: model.name,
            timestamp: new Date().toISOString(),
            tokens: apiResponse.tokens || this.estimateTokens(apiResponse.content),
            confidence: apiResponse.confidence || this.calculateConfidence(apiResponse.content),
            sources: apiResponse.sources || [],
            suggestions: apiResponse.suggestions || [],
            actions: []
        };

        // Add model-specific enhancements
        response = await this.enhanceWithModelCapabilities(response, model, prompt, context);

        // Add career-specific processing
        response = await this.addCareerInsights(response, prompt, context);

        // Add actionable items
        response.actions = await this.generateActions(response, prompt, context);

        // Format response
        response.content = this.formatResponse(response.content, modelId);

        return response;
    }

    async enhanceWithModelCapabilities(response, model, prompt, context) {
        const enhancements = {};

        switch (model.provider) {
            case 'OpenAI':
                // GPT-4 enhancements
                enhancements.content = this.enhanceGPT4Response(response.content);
                enhancements.creativity = this.calculateCreativityScore(response.content);
                break;
                
            case 'Anthropic':
                // Claude enhancements
                enhancements.content = this.enhanceClaudeResponse(response.content);
                enhancements.safetyScore = this.calculateSafetyScore(response.content);
                break;
                
            case 'Google':
                // Gemini enhancements
                enhancements.content = this.enhanceGeminiResponse(response.content);
                enhancements.multimodal = this.checkMultimodalContent(prompt);
                break;
                
            case 'RISUN AI':
                // Custom model enhancements
                enhancements.content = this.enhanceCustomResponse(response.content, context);
                enhancements.personalization = this.calculatePersonalizationScore(response.content, context);
                break;
        }

        return { ...response, ...enhancements };
    }

    enhanceGPT4Response(content) {
        // Add structure and clarity
        const sections = content.split('\n\n');
        const enhanced = sections.map((section, index) => {
            if (section.length > 100 && !section.startsWith('#')) {
                return `## ${this.getSectionTitle(section)}\n${section}`;
            }
            return section;
        }).join('\n\n');
        
        return enhanced;
    }

    enhanceClaudeResponse(content) {
        // Add thoughtful framing
        return `💭 *Thoughtful Analysis:*\n\n${content}\n\n---\n*This response emphasizes clarity and safety considerations.*`;
    }

    enhanceGeminiResponse(content) {
        // Add Google-style formatting
        return `🔍 **Key Insights:**\n\n${content}\n\n*Powered by Google's Gemini AI*`;
    }

    enhanceCustomResponse(content, context) {
        // Add career-specific framing
        const user = context.user;
        let personalized = content;
        
        if (user?.name) {
            personalized = `👋 **Hello ${user.name},**\n\n${content}`;
        }
        
        if (user?.careerLevel) {
            personalized += `\n\n*Tailored for ${user.careerLevel} career level*`;
        }
        
        return personalized;
    }

    getSectionTitle(text) {
        const firstSentence = text.split('.')[0];
        if (firstSentence.length < 50) {
            return firstSentence;
        }
        return 'Key Point';
    }

    calculateCreativityScore(content) {
        // Simple creativity scoring
        const creativeIndicators = ['innovative', 'creative', 'unique', 'novel', 'original'];
        const matches = creativeIndicators.filter(indicator => 
            content.toLowerCase().includes(indicator)
        ).length;
        
        return Math.min(matches / creativeIndicators.length * 100, 100);
    }

    calculateSafetyScore(content) {
        // Simple safety scoring
        const unsafeTerms = ['hack', 'exploit', 'bypass', 'illegal', 'unauthorized'];
        const matches = unsafeTerms.filter(term => 
            content.toLowerCase().includes(term)
        ).length;
        
        return Math.max(100 - (matches * 20), 0);
    }

    checkMultimodalContent(prompt) {
        // Check if prompt suggests multimodal content
        const multimodalIndicators = ['image', 'picture', 'photo', 'graph', 'chart', 'diagram'];
        return multimodalIndicators.some(indicator => 
            prompt.toLowerCase().includes(indicator)
        );
    }

    calculatePersonalizationScore(content, context) {
        if (!context.user) return 0;
        
        const userInfo = [
            context.user.name,
            context.user.careerLevel,
            context.user.industry,
            ...(context.user.goals || [])
        ].filter(Boolean);
        
        const matches = userInfo.filter(info => 
            content.toLowerCase().includes(info.toLowerCase())
        ).length;
        
        return (matches / userInfo.length) * 100;
    }

    async addCareerInsights(response, prompt, context) {
        const careerKeywords = [
            'career', 'job', 'salary', 'promotion', 'interview', 'resume',
            'skills', 'learning', 'development', 'path', 'roadmap'
        ];
        
        const isCareerRelated = careerKeywords.some(keyword => 
            prompt.toLowerCase().includes(keyword)
        );
        
        if (isCareerRelated) {
            const insights = await this.generateCareerInsights(prompt, context);
            response.insights = insights;
            response.careerScore = this.calculateCareerRelevanceScore(prompt);
        }
        
        return response;
    }

    async generateCareerInsights(prompt, context) {
        const insights = [];
        
        // Industry trends
        if (context.user?.industry) {
            insights.push({
                type: 'industry_trend',
                title: `${context.user.industry} Trends`,
                content: `Current trends in ${context.user.industry} show growth in AI integration and remote work adoption.`,
                relevance: 0.8
            });
        }
        
        // Skill recommendations
        insights.push({
            type: 'skill_recommendation',
            title: 'Recommended Skills',
            content: 'Based on market analysis: Python, Cloud Computing, and Data Analysis are high-demand skills.',
            relevance: 0.7
        });
        
        // Salary insights
        if (prompt.toLowerCase().includes('salary')) {
            insights.push({
                type: 'salary_insight',
                title: 'Salary Benchmark',
                content: 'Average salaries for similar roles range from $85K to $130K depending on location and experience.',
                relevance: 0.9
            });
        }
        
        return insights;
    }

    calculateCareerRelevanceScore(prompt) {
        const careerTerms = [
            'career', 'job', 'work', 'employment', 'profession',
            'salary', 'pay', 'compensation', 'income',
            'promotion', 'advancement', 'growth',
            'interview', 'hiring', 'recruitment',
            'resume', 'cv', 'portfolio',
            'skills', 'qualifications', 'experience',
            'education', 'training', 'certification',
            'networking', 'connections', 'relationships'
        ];
        
        const words = prompt.toLowerCase().split(/\s+/);
        const matches = careerTerms.filter(term => 
            words.some(word => word.includes(term))
        ).length;
        
        return (matches / careerTerms.length) * 100;
    }

    async generateActions(response, prompt, context) {
        const actions = [];
        
        // Always include basic actions
        actions.push({
            id: 'save_response',
            label: 'Save Response',
            icon: 'save',
            type: 'secondary',
            handler: () => this.saveResponse(response)
        });
        
        actions.push({
            id: 'copy_response',
            label: 'Copy to Clipboard',
            icon: 'copy',
            type: 'secondary',
            handler: () => this.copyToClipboard(response.content)
        });
        
        // Career-specific actions
        if (response.careerScore > 50) {
            actions.push({
                id: 'create_roadmap',
                label: 'Create Career Roadmap',
                icon: 'road',
                type: 'primary',
                handler: () => this.createCareerRoadmap(prompt, response)
            });
            
            actions.push({
                id: 'analyze_skills',
                label: 'Analyze Skills',
                icon: 'chart-bar',
                type: 'primary',
                handler: () => this.analyzeSkills(prompt)
            });
        }
        
        // Learning actions
        if (prompt.toLowerCase().includes('learn') || prompt.toLowerCase().includes('skill')) {
            actions.push({
                id: 'find_courses',
                label: 'Find Courses',
                icon: 'graduation-cap',
                type: 'primary',
                handler: () => this.findLearningResources(prompt)
            });
        }
        
        // Interview actions
        if (prompt.toLowerCase().includes('interview')) {
            actions.push({
                id: 'practice_interview',
                label: 'Practice Interview',
                icon: 'microphone',
                type: 'primary',
                handler: () => this.startInterviewPractice(prompt)
            });
        }
        
        return actions;
    }

    formatResponse(content, modelId) {
        // Apply model-specific formatting
        switch (modelId) {
            case 'gpt4':
                return this.formatGPT4Response(content);
            case 'claude':
                return this.formatClaudeResponse(content);
            case 'gemini':
                return this.formatGeminiResponse(content);
            default:
                return this.formatDefaultResponse(content);
        }
    }

    formatGPT4Response(content) {
        // Add structured formatting
        const lines = content.split('\n');
        const formatted = lines.map(line => {
            if (line.startsWith('## ')) {
                return `<h3 class="response-heading">${line.substring(3)}</h3>`;
            } else if (line.startsWith('# ')) {
                return `<h2 class="response-heading">${line.substring(2)}</h2>`;
            } else if (line.startsWith('- ') || line.startsWith('* ')) {
                return `<li class="response-item">${line.substring(2)}</li>`;
            } else if (/^\d+\./.test(line)) {
                return `<li class="response-item">${line}</li>`;
            } else if (line.trim() === '') {
                return '<br>';
            } else {
                return `<p class="response-paragraph">${line}</p>`;
            }
        }).join('');
        
        return formatted;
    }

    formatClaudeResponse(content) {
        // Add thoughtful formatting
        return `<div class="claude-response">${content}</div>`;
    }

    formatGeminiResponse(content) {
        // Add Google-style formatting
        return `<div class="gemini-response">${content}</div>`;
    }

    formatDefaultResponse(content) {
        // Default formatting
        return `<div class="ai-response">${content}</div>`;
    }

    updatePerformanceStats(modelId, responseTime, response) {
        this.performance.totalRequests++;
        this.performance.totalTokens += response.tokens || 0;
        
        // Update average response time
        this.performance.averageResponseTime = 
            (this.performance.averageResponseTime * (this.performance.totalRequests - 1) + responseTime) 
            / this.performance.totalRequests;
        
        // Update model usage
        if (!this.performance.modelUsage[modelId]) {
            this.performance.modelUsage[modelId] = {
                count: 0,
                totalTokens: 0,
                totalTime: 0
            };
        }
        
        this.performance.modelUsage[modelId].count++;
        this.performance.modelUsage[modelId].totalTokens += response.tokens || 0;
        this.performance.modelUsage[modelId].totalTime += responseTime;
    }

    async saveToHistory(prompt, response, user, modelId) {
        const chat = {
            id: `chat_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            userId: user?.id || 'anonymous',
            userMessage: prompt,
            aiResponse: response.content,
            model: modelId,
            timestamp: new Date().toISOString(),
            metadata: {
                tokens: response.tokens,
                confidence: response.confidence,
                modelName: response.modelName
            }
        };
        
        this.chatHistory.push(chat);
        
        // Keep history manageable
        if (this.chatHistory.length > 1000) {
            this.chatHistory = this.chatHistory.slice(-500);
        }
        
        // Save to storage
        await this.saveChatHistory();
        
        return chat;
    }

    getFallbackResponse(prompt, error) {
        console.warn('Using fallback response:', error);
        
        return {
            content: `I apologize, but I'm experiencing technical difficulties. Here's what I can suggest based on your question about "${prompt.substring(0, 50)}...":\n\n1. Check our career resources section\n2. Try rephrasing your question\n3. Contact support if the issue persists\n\n*Error: ${error.message}*`,
            model: 'fallback',
            modelName: 'Fallback Model',
            timestamp: new Date().toISOString(),
            tokens: 0,
            confidence: 10,
            sources: [],
            suggestions: ['Try again later', 'Check your connection', 'Use simpler language'],
            actions: []
        };
    }

    getFallbackModel() {
        // Get first available model
        for (const [modelId, model] of Object.entries(this.models)) {
            if (model.isAvailable && modelId !== this.currentModel) {
                return modelId;
            }
        }
        
        return 'custom'; // Always fall back to custom model
    }

    estimateTokens(text) {
        // Rough estimation: 1 token ≈ 4 characters
        return Math.ceil(text.length / 4);
    }

    calculateConfidence(content) {
        // Simple confidence calculation based on response characteristics
        let confidence = 70; // Base confidence
        
        // Increase confidence for longer, structured responses
        if (content.length > 200) confidence += 10;
        if (content.includes('## ') || content.includes('1.')) confidence += 5;
        
        // Decrease confidence for uncertain language
        const uncertainTerms = ['maybe', 'perhaps', 'possibly', 'I think', 'not sure'];
        const uncertainCount = uncertainTerms.filter(term => 
            content.toLowerCase().includes(term)
        ).length;
        
        confidence -= uncertainCount * 5;
        
        return Math.max(Math.min(confidence, 100), 10);
    }

    getTimeOfDay() {
        const hour = new Date().getHours();
        
        if (hour >= 5 && hour < 12) return 'morning';
        if (hour >= 12 && hour < 17) return 'afternoon';
        if (hour >= 17 && hour < 21) return 'evening';
        return 'night';
    }

    // Action Handlers
    async saveResponse(response) {
        try {
            const savedResponse = {
                id: `saved_${Date.now()}`,
                content: response.content,
                model: response.model,
                timestamp: new Date().toISOString(),
                tags: ['saved', response.model],
                metadata: {
                    confidence: response.confidence,
                    tokens: response.tokens
                }
            };
            
            await this.storageManager.saveResponse(savedResponse);
            this.savedResponses.push(savedResponse);
            
            return savedResponse;
        } catch (error) {
            console.error('Failed to save response:', error);
            throw error;
        }
    }

    async copyToClipboard(text) {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch (error) {
            console.error('Failed to copy to clipboard:', error);
            
            // Fallback method
            const textarea = document.createElement('textarea');
            textarea.value = text;
            document.body.appendChild(textarea);
            textarea.select();
            document.execCommand('copy');
            document.body.removeChild(textarea);
            
            return false;
        }
    }

    async createCareerRoadmap(prompt, response) {
        // Generate career roadmap based on prompt and response
        const roadmap = {
            id: `roadmap_${Date.now()}`,
            title: `Career Roadmap: ${prompt.substring(0, 50)}...`,
            description: 'Personalized career development plan',
            steps: this.extractRoadmapSteps(response.content),
            timeline: '3-6 months',
            difficulty: 'Intermediate',
            resources: await this.getRoadmapResources(prompt),
            createdAt: new Date().toISOString()
        };
        
        return roadmap;
    }

    extractRoadmapSteps(content) {
        // Extract steps from response content
        const steps = [];
        const lines = content.split('\n');
        
        lines.forEach((line, index) => {
            if (/^\d+\./.test(line) || line.startsWith('- ') || line.startsWith('* ')) {
                steps.push({
                    step: steps.length + 1,
                    description: line.replace(/^[\d\.\-\*]\s*/, ''),
                    estimatedTime: '1-2 weeks',
                    priority: steps.length < 3 ? 'High' : 'Medium'
                });
            }
        });
        
        // If no steps found, create generic ones
        if (steps.length === 0) {
            steps.push(
                { step: 1, description: 'Assess current skills and experience', estimatedTime: '1 week', priority: 'High' },
                { step: 2, description: 'Identify skill gaps and learning goals', estimatedTime: '2 weeks', priority: 'High' },
                { step: 3, description: 'Create learning plan with resources', estimatedTime: '1 week', priority: 'Medium' },
                { step: 4, description: 'Start implementation and track progress', estimatedTime: 'Ongoing', priority: 'Medium' }
            );
        }
        
        return steps.slice(0, 6); // Limit to 6 steps
    }

    async getRoadmapResources(prompt) {
        // Get learning resources for roadmap
        const resources = [];
        
        // Mock resources based on prompt
        if (prompt.toLowerCase().includes('data')) {
            resources.push(
                { type: 'course', title: 'Data Science Specialization', provider: 'Coursera', url: '#' },
                { type: 'book', title: 'Python for Data Analysis', provider: 'O\'Reilly', url: '#' },
                { type: 'tool', title: 'Kaggle Competitions', provider: 'Google', url: '#' }
            );
        } else if (prompt.toLowerCase().includes('web')) {
            resources.push(
                { type: 'course', title: 'Full Stack Web Development', provider: 'freeCodeCamp', url: '#' },
                { type: 'book', title: 'Eloquent JavaScript', provider: 'No Starch Press', url: '#' },
                { type: 'tool', title: 'GitHub Portfolio', provider: 'GitHub', url: '#' }
            );
        } else {
            resources.push(
                { type: 'course', title: 'Career Development Fundamentals', provider: 'LinkedIn Learning', url: '#' },
                { type: 'book', title: 'The 2-Hour Job Search', provider: 'Ten Speed Press', url: '#' },
                { type: 'tool', title: 'Professional Networking Guide', provider: 'RISUN AI', url: '#' }
            );
        }
        
        return resources;
    }

    async analyzeSkills(prompt) {
        // Analyze skills mentioned in prompt
        const skills = this.extractSkills(prompt);
        
        const analysis = {
            skills,
            inDemand: skills.filter(skill => this.isSkillInDemand(skill)),
            missing: this.getRecommendedSkills(skills),
            marketValue: this.calculateSkillMarketValue(skills),
            recommendations: this.getSkillDevelopmentRecommendations(skills)
        };
        
        return analysis;
    }

    extractSkills(prompt) {
        const skillKeywords = [
            'python', 'javascript', 'java', 'c++', 'c#', 'ruby', 'php', 'swift', 'kotlin',
            'react', 'angular', 'vue', 'node', 'django', 'spring', 'laravel',
            'aws', 'azure', 'gcp', 'docker', 'kubernetes', 'terraform',
            'sql', 'nosql', 'mongodb', 'postgresql', 'mysql',
            'machine learning', 'ai', 'data science', 'analytics', 'statistics',
            'agile', 'scrum', 'kanban', 'devops', 'ci/cd',
            'communication', 'leadership', 'project management', 'problem solving'
        ];
        
        return skillKeywords.filter(skill => 
            prompt.toLowerCase().includes(skill.toLowerCase())
        );
    }

    isSkillInDemand(skill) {
        const highDemandSkills = [
            'python', 'javascript', 'react', 'aws', 'azure', 'docker', 'kubernetes',
            'machine learning', 'data science', 'cloud computing', 'devops',
            'cybersecurity', 'sql', 'agile', 'scrum'
        ];
        
        return highDemandSkills.includes(skill.toLowerCase());
    }

    getRecommendedSkills(currentSkills) {
        const allRecommended = [
            'Python Programming',
            'Cloud Certification',
            'Data Analysis',
            'Project Management',
            'Communication Skills',
            'AI/ML Fundamentals',
            'DevOps Practices',
            'Security Awareness'
        ];
        
        return allRecommended.filter(skill => 
            !currentSkills.some(s => s.toLowerCase().includes(skill.toLowerCase()))
        );
    }

    calculateSkillMarketValue(skills) {
        const skillValues = {
            'python': 15000,
            'aws': 20000,
            'machine learning': 25000,
            'docker': 12000,
            'react': 10000,
            'sql': 8000,
            'javascript': 12000,
            'azure': 18000,
            'data science': 22000
        };
        
        const baseSalary = 50000;
        const skillBonus = skills.reduce((total, skill) => {
            const value = skillValues[skill.toLowerCase()] || 5000;
            return total + value;
        }, 0);
        
        return baseSalary + skillBonus;
    }

    getSkillDevelopmentRecommendations(skills) {
        const recommendations = [];
        
        if (!skills.some(s => s.toLowerCase().includes('python'))) {
            recommendations.push({
                skill: 'Python',
                priority: 'High',
                reason: 'Most in-demand programming language',
                resources: ['Python.org', 'Real Python', 'Automate the Boring Stuff'],
                timeline: '2-3 months'
            });
        }
        
        if (!skills.some(s => s.toLowerCase().includes('cloud'))) {
            recommendations.push({
                skill: 'Cloud Computing',
                priority: 'High',
                reason: 'Essential for modern development',
                resources: ['AWS Certified Cloud Practitioner', 'Azure Fundamentals', 'Google Cloud Essentials'],
                timeline: '1-2 months'
            });
        }
        
        if (!skills.some(s => s.toLowerCase().includes('communication'))) {
            recommendations.push({
                skill: 'Communication',
                priority: 'Medium',
                reason: 'Critical for career advancement',
                resources: ['Toastmasters', 'Effective Communication Course', 'Writing Workshops'],
                timeline: 'Ongoing'
            });
        }
        
        return recommendations;
    }

    async findLearningResources(prompt) {
        const resources = await this.apiManager.getLearningResources(
            this.extractLearningTopic(prompt),
            'beginner'
        );
        
        return {
            topic: this.extractLearningTopic(prompt),
            level: this.determineLearningLevel(prompt),
            resources: resources || this.getFallbackLearningResources(prompt),
            estimatedTimeline: this.estimateLearningTimeline(prompt)
        };
    }

    extractLearningTopic(prompt) {
        const topics = [
            'python', 'javascript', 'web development', 'data science',
            'machine learning', 'cloud computing', 'cybersecurity',
            'project management', 'leadership', 'communication'
        ];
        
        const matched = topics.find(topic => 
            prompt.toLowerCase().includes(topic.toLowerCase())
        );
        
        return matched || 'Career Development';
    }

    determineLearningLevel(prompt) {
        const levelIndicators = {
            beginner: ['beginner', 'start', 'learn', 'basics', 'fundamentals', 'intro'],
            intermediate: ['intermediate', 'advanced', 'deep dive', 'master', 'expert'],
            advanced: ['expert', 'master', 'professional', 'specialist']
        };
        
        for (const [level, indicators] of Object.entries(levelIndicators)) {
            if (indicators.some(indicator => prompt.toLowerCase().includes(indicator))) {
                return level;
            }
        }
        
        return 'beginner';
    }

    getFallbackLearningResources(prompt) {
        return [
            {
                type: 'course',
                name: 'Introduction to Career Development',
                provider: 'Coursera',
                duration: '4 weeks',
                free: true,
                url: '#'
            },
            {
                type: 'book',
                name: 'The Career Development Guide',
                provider: 'Amazon',
                duration: '300 pages',
                free: false,
                url: '#'
            },
            {
                type: 'tutorial',
                name: 'Skill Building Workshop',
                provider: 'YouTube',
                duration: '5 hours',
                free: true,
                url: '#'
            }
        ];
    }

    estimateLearningTimeline(prompt) {
        const level = this.determineLearningLevel(prompt);
        
        const timelines = {
            beginner: '1-3 months',
            intermediate: '3-6 months',
            advanced: '6-12 months'
        };
        
        return timelines[level] || '1-3 months';
    }

    async startInterviewPractice(prompt) {
        const role = this.extractJobRole(prompt);
        const level = this.determineExperienceLevel(prompt);
        
        const interview = {
            role,
            level,
            questions: await this.apiManager.getInterviewQuestions(role, level),
            tips: this.getInterviewTips(role, level),
            practiceMode: 'simulated',
            estimatedDuration: '30-60 minutes'
        };
        
        return interview;
    }

    extractJobRole(prompt) {
        const roles = [
            'software engineer', 'data scientist', 'product manager',
            'web developer', 'devops engineer', 'ux designer',
            'project manager', 'business analyst', 'marketing manager'
        ];
        
        const matched = roles.find(role => 
            prompt.toLowerCase().includes(role.toLowerCase())
        );
        
        return matched || 'Professional Role';
    }

    determineExperienceLevel(prompt) {
        const levelIndicators = {
            entry: ['entry', 'junior', 'beginner', '0-2', 'first'],
            mid: ['mid', 'senior', 'experienced', '3-5', '5+'],
            senior: ['senior', 'lead', 'principal', '10+', 'expert']
        };
        
        for (const [level, indicators] of Object.entries(levelIndicators)) {
            if (indicators.some(indicator => prompt.toLowerCase().includes(indicator))) {
                return level;
            }
        }
        
        return 'mid';
    }

    getInterviewTips(role, level) {
        const tips = {
            technical: [
                'Practice coding problems regularly',
                'Understand data structures and algorithms',
                'Be prepared to explain your thought process',
                'Write clean, readable code'
            ],
            behavioral: [
                'Use STAR method for answering questions',
                'Prepare specific examples from your experience',
                'Research the company and role thoroughly',
                'Prepare thoughtful questions to ask'
            ],
            general: [
                'Dress professionally',
                'Arrive early (virtually or physically)',
                'Maintain good eye contact and body language',
                'Follow up with a thank-you email'
            ]
        };
        
        return {
            ...tips,
            roleSpecific: this.getRoleSpecificTips(role),
            levelSpecific: this.getLevelSpecificTips(level)
        };
    }

    getRoleSpecificTips(role) {
        const roleTips = {
            'software engineer': [
                'Review system design principles',
                'Practice whiteboard coding',
                'Understand the full development lifecycle',
                'Be familiar with the company\'s tech stack'
            ],
            'data scientist': [
                'Prepare to discuss statistical methods',
                'Practice data manipulation problems',
                'Understand machine learning algorithms',
                'Be ready to explain model evaluation'
            ],
            'product manager': [
                'Prepare product case studies',
                'Understand agile methodologies',
                'Be ready to discuss market analysis',
                'Practice stakeholder communication'
            ]
        };
        
        return roleTips[role] || [];
    }

    getLevelSpecificTips(level) {
        const levelTips = {
            entry: [
                'Focus on learning attitude and potential',
                'Show enthusiasm for the role',
                'Highlight relevant coursework and projects',
                'Be open to feedback and learning'
            ],
            mid: [
                'Demonstrate impact in previous roles',
                'Show leadership in projects',
                'Discuss technical depth and breadth',
                'Highlight mentorship experience'
            ],
            senior: [
                'Show strategic thinking',
                'Discuss architectural decisions',
                'Highlight team leadership',
                'Demonstrate business impact'
            ]
        };
        
        return levelTips[level] || [];
    }

    // Model Management
    setModel(modelId) {
        if (this.models[modelId] && this.models[modelId].isAvailable) {
            this.currentModel = modelId;
            return true;
        }
        return false;
    }

    getAvailableModels() {
        return Object.entries(this.models)
            .filter(([_, model]) => model.isAvailable)
            .map(([id, model]) => ({
                id,
                name: model.name,
                provider: model.provider,
                capabilities: model.capabilities,
                maxTokens: model.maxTokens,
                temperature: model.temperature
            }));
    }

    getModelInfo(modelId) {
        const model = this.models[modelId];
        if (!model) return null;
        
        return {
            ...model,
            usage: this.performance.modelUsage[modelId] || { count: 0, totalTokens: 0, totalTime: 0 }
        };
    }

    compareModels(prompt) {
        const availableModels = this.getAvailableModels();
        const comparisons = [];
        
        for (const model of availableModels) {
            const suitability = this.calculateModelSuitability(model.id, prompt);
            comparisons.push({
                model: model.name,
                provider: model.provider,
                suitability: suitability.score,
                reasons: suitability.reasons,
                bestFor: this.getModelBestUseCases(model.id)
            });
        }
        
        return comparisons.sort((a, b) => b.suitability - a.suitability);
    }

    calculateModelSuitability(modelId, prompt) {
        const model = this.models[modelId];
        const promptLower = prompt.toLowerCase();
        
        let score = 50; // Base score
        const reasons = [];
        
        // Adjust based on model capabilities
        if (model.capabilities.includes('career') && this.isCareerRelated(promptLower)) {
            score += 20;
            reasons.push('Excellent for career-related questions');
        }
        
        if (model.capabilities.includes('code') && this.isCodeRelated(promptLower)) {
            score += 15;
            reasons.push('Strong coding capabilities');
        }
        
        if (model.capabilities.includes('analysis') && this.isAnalysisRelated(promptLower)) {
            score += 15;
            reasons.push('Good for analytical questions');
        }
        
        if (model.capabilities.includes('creativity') && this.isCreativeRelated(promptLower)) {
            score += 10;
            reasons.push('Creative problem solving');
        }
        
        // Adjust based on prompt length
        if (prompt.length > 500 && model.maxTokens >= 16000) {
            score += 10;
            reasons.push('Handles long prompts well');
        }
        
        return {
            score: Math.min(score, 100),
            reasons
        };
    }

    isCareerRelated(prompt) {
        const careerTerms = ['career', 'job', 'salary', 'interview', 'resume', 'skills'];
        return careerTerms.some(term => prompt.includes(term));
    }

    isCodeRelated(prompt) {
        const codeTerms = ['code', 'programming', 'algorithm', 'function', 'variable', 'bug'];
        return codeTerms.some(term => prompt.includes(term));
    }

    isAnalysisRelated(prompt) {
        const analysisTerms = ['analyze', 'compare', 'evaluate', 'assess', 'data', 'trend'];
        return analysisTerms.some(term => prompt.includes(term));
    }

    isCreativeRelated(prompt) {
        const creativeTerms = ['creative', 'innovative', 'idea', 'brainstorm', 'design', 'story'];
        return creativeTerms.some(term => prompt.includes(term));
    }

    getModelBestUseCases(modelId) {
        const useCases = {
            gpt4: ['Complex reasoning', 'Creative writing', 'Technical analysis', 'Detailed explanations'],
            claude: ['Long documents', 'Safety-focused responses', 'Thoughtful analysis', 'Ethical considerations'],
            gemini: ['Multimodal content', 'Google ecosystem', 'Real-time information', 'Code generation'],
            llama: ['Open source projects', 'Code generation', 'Research papers', 'Educational content'],
            mistral: ['Efficiency', 'Multilingual support', 'Business applications', 'Technical documentation'],
            custom: ['Career guidance', 'Personalized advice', 'Roadmap creation', 'Skill analysis']
        };
        
        return useCases[modelId] || ['General assistance', 'Question answering', 'Information retrieval'];
    }

    // Multi-Model Responses
    async getMultiModelResponse(prompt, models = ['gpt4', 'claude', 'gemini']) {
        const availableModels = models.filter(model => 
            this.models[model] && this.models[model].isAvailable
        );
        
        if (availableModels.length === 0) {
            return this.getResponse(prompt);
        }
        
        // Get responses from all available models
        const responses = await Promise.allSettled(
            availableModels.map(model => this.getResponse(prompt, null, { model }))
        );
        
        // Process successful responses
        const successfulResponses = responses
            .filter(r => r.status === 'fulfilled')
            .map(r => r.value);
        
        if (successfulResponses.length === 0) {
            return this.getFallbackResponse(prompt, new Error('All models failed'));
        }
        
        // Combine responses
        const combinedResponse = this.combineResponses(successfulResponses, prompt);
        
        return combinedResponse;
    }

    combineResponses(responses, prompt) {
        // Extract key points from each response
        const keyPoints = responses.map(response => 
            this.extractKeyPoints(response.content)
        ).flat();
        
        // Remove duplicates
        const uniquePoints = [...new Set(keyPoints)];
        
        // Create combined response
        const combinedContent = `
            **Multi-Model Analysis Results:**
            
            ${responses.length} AI models analyzed your question about "${prompt.substring(0, 50)}..."
            
            **Key Insights from All Models:**
            ${uniquePoints.map(point => `• ${point}`).join('\n')}
            
            **Consensus Recommendations:**
            ${this.getConsensusRecommendations(responses)}
            
            *Note: Responses combined from ${responses.map(r => r.modelName).join(', ')}*
        `;
        
        return {
            content: combinedContent,
            models: responses.map(r => r.model),
            modelNames: responses.map(r => r.modelName),
            timestamp: new Date().toISOString(),
            tokens: responses.reduce((sum, r) => sum + (r.tokens || 0), 0),
            confidence: Math.max(...responses.map(r => r.confidence || 0)),
            sources: responses.flatMap(r => r.sources || []),
            suggestions: this.combineSuggestions(responses),
            actions: responses[0]?.actions || []
        };
    }

    extractKeyPoints(content) {
        // Simple extraction of bullet points and numbered lists
        const lines = content.split('\n');
        const keyPoints = [];
        
        lines.forEach(line => {
            const cleanLine = line.trim();
            if (cleanLine.startsWith('• ') || cleanLine.startsWith('- ') || cleanLine.startsWith('* ')) {
                keyPoints.push(cleanLine.substring(2));
            } else if (/^\d+\./.test(cleanLine)) {
                keyPoints.push(cleanLine.replace(/^\d+\.\s*/, ''));
            } else if (cleanLine.startsWith('## ') && cleanLine.length < 100) {
                keyPoints.push(cleanLine.substring(3));
            }
        });
        
        // If no structured points found, take first few sentences
        if (keyPoints.length === 0) {
            const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 0);
            keyPoints.push(...sentences.slice(0, 3).map(s => s.trim()));
        }
        
        return keyPoints.slice(0, 5); // Limit to 5 key points
    }

    getConsensusRecommendations(responses) {
        // Find common recommendations across responses
        const allRecommendations = responses.flatMap(r => 
            r.suggestions || this.extractRecommendations(r.content)
        );
        
        // Count frequency
        const frequency = {};
        allRecommendations.forEach(rec => {
            const key = rec.toLowerCase().trim();
            frequency[key] = (frequency[key] || 0) + 1;
        });
        
        // Get most common recommendations
        const consensus = Object.entries(frequency)
            .filter(([_, count]) => count > 1)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 3)
            .map(([rec]) => rec);
        
        if (consensus.length === 0) {
            return 'All models suggest different approaches. Consider trying multiple strategies.';
        }
        
        return consensus.map(rec => `• ${rec.charAt(0).toUpperCase() + rec.slice(1)}`).join('\n');
    }

    extractRecommendations(content) {
        const recommendationKeywords = ['recommend', 'suggest', 'advise', 'should', 'consider', 'try'];
        const sentences = content.split(/[.!?]+/);
        
        return sentences
            .filter(sentence => 
                recommendationKeywords.some(keyword => 
                    sentence.toLowerCase().includes(keyword)
                )
            )
            .map(s => s.trim())
            .slice(0, 3);
    }

    combineSuggestions(responses) {
        const allSuggestions = responses.flatMap(r => r.suggestions || []);
        return [...new Set(allSuggestions)].slice(0, 5);
    }

    // Advanced Features
    async analyzeResponseQuality(response) {
        const analysis = {
            readability: this.calculateReadabilityScore(response.content),
            clarity: this.calculateClarityScore(response.content),
            relevance: response.confidence || 70,
            structure: this.assessStructure(response.content),
            actionability: this.assessActionability(response.content),
            overall: 0
        };
        
        // Calculate overall score
        analysis.overall = Math.round(
            (analysis.readability + analysis.clarity + analysis.relevance + 
             analysis.structure + analysis.actionability) / 5
        );
        
        return analysis;
    }

    calculateReadabilityScore(text) {
        // Simple readability score based on sentence length and complexity
        const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
        const words = text.split(/\s+/).length;
        
        if (sentences.length === 0) return 50;
        
        const avgSentenceLength = words / sentences.length;
        
        // Ideal sentence length is 15-20 words
        if (avgSentenceLength >= 15 && avgSentenceLength <= 20) return 90;
        if (avgSentenceLength >= 10 && avgSentenceLength <= 25) return 70;
        if (avgSentenceLength >= 5 && avgSentenceLength <= 30) return 50;
        return 30;
    }

    calculateClarityScore(text) {
        // Check for unclear language
        const unclearTerms = [
            'maybe', 'perhaps', 'possibly', 'could be', 'might be',
            'sort of', 'kind of', 'somewhat', 'rather', 'quite'
        ];
        
        const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
        let unclearSentences = 0;
        
        sentences.forEach(sentence => {
            if (unclearTerms.some(term => sentence.toLowerCase().includes(term))) {
                unclearSentences++;
            }
        });
        
        const clarity = 100 - (unclearSentences / sentences.length * 100);
        return Math.max(clarity, 0);
    }

    assessStructure(text) {
        // Check for structured formatting
        const hasHeadings = text.includes('## ') || text.includes('# ');
        const hasLists = text.includes('• ') || text.includes('- ') || text.includes('* ') || /\d+\./.test(text);
        const hasParagraphs = text.split('\n\n').length > 1;
        
        let score = 0;
        if (hasHeadings) score += 40;
        if (hasLists) score += 30;
        if (hasParagraphs) score += 30;
        
        return score;
    }

    assessActionability(text) {
        // Check for actionable advice
        const actionVerbs = [
            'create', 'build', 'develop', 'implement', 'start',
            'learn', 'practice', 'apply', 'use', 'try',
            'contact', 'reach out', 'network', 'connect',
            'update', 'improve', 'enhance', 'optimize'
        ];
        
        const sentences = text.split(/[.!?]+/);
        let actionableSentences = 0;
        
        sentences.forEach(sentence => {
            if (actionVerbs.some(verb => sentence.toLowerCase().includes(verb))) {
                actionableSentences++;
            }
        });
        
        const actionability = (actionableSentences / sentences.length) * 100;
        return Math.min(actionability, 100);
    }

    // Getters and Setters
    getChatHistory() {
        return this.chatHistory;
    }

    setChatHistory(history) {
        this.chatHistory = history;
    }

    getSavedResponses() {
        return this.savedResponses;
    }

    setSavedResponses(responses) {
        this.savedResponses = responses;
    }

    getCareerData() {
        return this.careerData;
    }

    setCareerData(data) {
        this.careerData = data;
    }

    getUserPreferences() {
        return this.userPreferences;
    }

    setUserPreferences(preferences) {
        this.userPreferences = preferences;
    }

    getPerformanceStats() {
        return this.performance;
    }

    clearChatHistory() {
        this.chatHistory = [];
        return true;
    }

    clearPerformanceStats() {
        this.performance = {
            totalTokens: 0,
            totalRequests: 0,
            averageResponseTime: 0,
            modelUsage: {}
        };
        return true;
    }
}

export { AIEngine };