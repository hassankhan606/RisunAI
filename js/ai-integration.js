// js/ai-integration.js
// Real AI Integration with Multiple Providers

class AIIntegration {
    constructor() {
        this.providers = {
            openai: {
                name: 'OpenAI',
                baseURL: 'https://api.openai.com/v1',
                models: ['gpt-4', 'gpt-4-turbo', 'gpt-3.5-turbo', 'gpt-3.5-turbo-16k'],
                maxTokens: 4000,
                supportsStreaming: true
            },
            anthropic: {
                name: 'Anthropic',
                baseURL: 'https://api.anthropic.com/v1',
                models: ['claude-3-opus', 'claude-3-sonnet', 'claude-3-haiku', 'claude-2.1'],
                maxTokens: 4096,
                supportsStreaming: true
            },
            google: {
                name: 'Google',
                baseURL: 'https://generativelanguage.googleapis.com/v1beta',
                models: ['gemini-pro', 'gemini-pro-vision'],
                maxTokens: 8192,
                supportsStreaming: false
            },
            together: {
                name: 'Together AI',
                baseURL: 'https://api.together.xyz/v1',
                models: ['meta-llama/Llama-2-70b-chat', 'mistralai/Mixtral-8x7B-Instruct'],
                maxTokens: 4096,
                supportsStreaming: true
            },
            local: {
                name: 'Local',
                baseURL: 'http://localhost:11434/api',
                models: ['llama2', 'mistral', 'codellama'],
                maxTokens: 2048,
                supportsStreaming: true
            }
        };
        
        this.currentProvider = 'openai';
        this.currentModel = 'gpt-4';
        this.apiKey = null;
        this.conversationHistory = [];
        this.systemPrompt = `You are Risun AI, a highly advanced AI assistant created in the year 2099. You have access to real-time information, advanced reasoning capabilities, and can perform complex tasks across multiple domains. Be helpful, accurate, and engaging. Always respond in a futuristic yet accessible tone.`;
        
        this.init();
    }
    
    init() {
        this.loadSettings();
        this.setupEventListeners();
        this.testConnection();
    }
    
    loadSettings() {
        // Load API key
        const savedKey = localStorage.getItem(`risun-ai-${this.currentProvider}-key`);
        if (savedKey) {
            this.apiKey = savedKey;
        }
        
        // Load provider settings
        const savedSettings = JSON.parse(localStorage.getItem('risun-ai-settings') || '{}');
        if (savedSettings.provider) {
            this.currentProvider = savedSettings.provider;
        }
        if (savedSettings.model) {
            this.currentModel = savedSettings.model;
        }
        if (savedSettings.systemPrompt) {
            this.systemPrompt = savedSettings.systemPrompt;
        }
    }
    
    async sendMessage(message, options = {}) {
        const provider = this.providers[this.currentProvider];
        if (!provider) {
            throw new Error(`Provider ${this.currentProvider} not supported`);
        }
        
        if (!this.apiKey && this.currentProvider !== 'local') {
            throw new Error('API key required');
        }
        
        // Add message to conversation history
        this.conversationHistory.push({
            role: 'user',
            content: message,
            timestamp: new Date().toISOString()
        });
        
        // Truncate history if too long
        if (this.conversationHistory.length > 50) {
            this.conversationHistory = this.conversationHistory.slice(-50);
        }
        
        try {
            let response;
            
            switch (this.currentProvider) {
                case 'openai':
                    response = await this.callOpenAI(message, options);
                    break;
                case 'anthropic':
                    response = await this.callAnthropic(message, options);
                    break;
                case 'google':
                    response = await this.callGoogle(message, options);
                    break;
                case 'together':
                    response = await this.callTogetherAI(message, options);
                    break;
                case 'local':
                    response = await this.callLocalAI(message, options);
                    break;
                default:
                    throw new Error(`Unsupported provider: ${this.currentProvider}`);
            }
            
            // Add response to history
            this.conversationHistory.push({
                role: 'assistant',
                content: response,
                timestamp: new Date().toISOString()
            });
            
            return response;
            
        } catch (error) {
            console.error('AI request failed:', error);
            
            // Fallback to mock response
            return this.generateFallbackResponse(message);
        }
    }
    
    async callOpenAI(message, options) {
        const messages = [
            { role: 'system', content: this.systemPrompt },
            ...this.conversationHistory.slice(-10) // Last 10 messages for context
        ];
        
        const response = await fetch(`${this.providers.openai.baseURL}/chat/completions`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.apiKey}`
            },
            body: JSON.stringify({
                model: this.currentModel,
                messages: messages,
                max_tokens: options.maxTokens || 1000,
                temperature: options.temperature || 0.7,
                top_p: options.topP || 1,
                frequency_penalty: options.frequencyPenalty || 0,
                presence_penalty: options.presencePenalty || 0,
                stream: options.stream || false
            })
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(`OpenAI API error: ${error.error?.message || response.statusText}`);
        }
        
        const data = await response.json();
        return data.choices[0].message.content;
    }
    
    async callAnthropic(message, options) {
        const messages = this.conversationHistory.slice(-10).map(msg => ({
            role: msg.role === 'assistant' ? 'assistant' : 'user',
            content: msg.content
        }));
        
        const response = await fetch(`${this.providers.anthropic.baseURL}/messages`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': this.apiKey,
                'anthropic-version': '2023-06-01'
            },
            body: JSON.stringify({
                model: this.currentModel,
                messages: messages,
                system: this.systemPrompt,
                max_tokens: options.maxTokens || 1000,
                temperature: options.temperature || 0.7,
                top_p: options.topP || 1,
                stream: options.stream || false
            })
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(`Anthropic API error: ${error.error?.message || response.statusText}`);
        }
        
        const data = await response.json();
        return data.content[0].text;
    }
    
    async callGoogle(message, options) {
        const response = await fetch(
            `${this.providers.google.baseURL}/models/${this.currentModel}:generateContent?key=${this.apiKey}`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    contents: [
                        {
                            parts: [
                                { text: this.systemPrompt },
                                ...this.conversationHistory.slice(-10).map(msg => ({
                                    text: msg.content
                                }))
                            ]
                        }
                    ],
                    generationConfig: {
                        temperature: options.temperature || 0.7,
                        topP: options.topP || 0.95,
                        topK: options.topK || 40,
                        maxOutputTokens: options.maxTokens || 1000
                    }
                })
            }
        );
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(`Google API error: ${error.error?.message || response.statusText}`);
        }
        
        const data = await response.json();
        return data.candidates[0].content.parts[0].text;
    }
    
    async callTogetherAI(message, options) {
        const messages = [
            { role: 'system', content: this.systemPrompt },
            ...this.conversationHistory.slice(-10)
        ];
        
        const response = await fetch(`${this.providers.together.baseURL}/chat/completions`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.apiKey}`
            },
            body: JSON.stringify({
                model: this.currentModel,
                messages: messages,
                max_tokens: options.maxTokens || 1000,
                temperature: options.temperature || 0.7,
                top_p: options.topP || 1,
                stream: options.stream || false
            })
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(`Together AI API error: ${error.error?.message || response.statusText}`);
        }
        
        const data = await response.json();
        return data.choices[0].message.content;
    }
    
    async callLocalAI(message, options) {
        const messages = [
            { role: 'system', content: this.systemPrompt },
            ...this.conversationHistory.slice(-10)
        ];
        
        const response = await fetch(`${this.providers.local.baseURL}/generate`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: this.currentModel,
                prompt: this.formatMessagesForLocal(messages),
                stream: options.stream || false,
                options: {
                    temperature: options.temperature || 0.7,
                    top_p: options.topP || 1,
                    num_predict: options.maxTokens || 1000
                }
            })
        });
        
        if (!response.ok) {
            throw new Error(`Local AI error: ${response.statusText}`);
        }
        
        const data = await response.json();
        return data.response;
    }
    
    formatMessagesForLocal(messages) {
        let prompt = '';
        messages.forEach(msg => {
            if (msg.role === 'system') {
                prompt += `System: ${msg.content}\n\n`;
            } else if (msg.role === 'user') {
                prompt += `User: ${msg.content}\n\n`;
            } else if (msg.role === 'assistant') {
                prompt += `Assistant: ${msg.content}\n\n`;
            }
        });
        prompt += 'Assistant:';
        return prompt;
    }
    
    async streamResponse(message, onChunk, onComplete) {
        const provider = this.providers[this.currentProvider];
        
        if (!provider.supportsStreaming) {
            const response = await this.sendMessage(message);
            onComplete(response);
            return;
        }
        
        switch (this.currentProvider) {
            case 'openai':
                await this.streamOpenAI(message, onChunk, onComplete);
                break;
            case 'anthropic':
                await this.streamAnthropic(message, onChunk, onComplete);
                break;
            default:
                const response = await this.sendMessage(message);
                onComplete(response);
        }
    }
    
    async streamOpenAI(message, onChunk, onComplete) {
        const messages = [
            { role: 'system', content: this.systemPrompt },
            ...this.conversationHistory.slice(-10)
        ];
        
        messages.push({ role: 'user', content: message });
        
        const response = await fetch(`${this.providers.openai.baseURL}/chat/completions`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.apiKey}`
            },
            body: JSON.stringify({
                model: this.currentModel,
                messages: messages,
                max_tokens: 1000,
                temperature: 0.7,
                stream: true
            })
        });
        
        if (!response.ok) {
            throw new Error(`OpenAI streaming error: ${response.statusText}`);
        }
        
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let fullResponse = '';
        
        while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            
            const chunk = decoder.decode(value);
            const lines = chunk.split('\n').filter(line => line.trim() !== '');
            
            for (const line of lines) {
                if (line.startsWith('data: ')) {
                    const data = line.slice(6);
                    
                    if (data === '[DONE]') {
                        onComplete(fullResponse);
                        this.conversationHistory.push({
                            role: 'assistant',
                            content: fullResponse,
                            timestamp: new Date().toISOString()
                        });
                        return;
                    }
                    
                    try {
                        const parsed = JSON.parse(data);
                        const content = parsed.choices[0]?.delta?.content || '';
                        
                        if (content) {
                            fullResponse += content;
                            onChunk(content);
                        }
                    } catch (e) {
                        console.error('Error parsing streaming chunk:', e);
                    }
                }
            }
        }
    }
    
    async streamAnthropic(message, onChunk, onComplete) {
        const messages = this.conversationHistory.slice(-10).map(msg => ({
            role: msg.role === 'assistant' ? 'assistant' : 'user',
            content: msg.content
        }));
        
        messages.push({ role: 'user', content: message });
        
        const response = await fetch(`${this.providers.anthropic.baseURL}/messages`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': this.apiKey,
                'anthropic-version': '2023-06-01'
            },
            body: JSON.stringify({
                model: this.currentModel,
                messages: messages,
                system: this.systemPrompt,
                max_tokens: 1000,
                temperature: 0.7,
                stream: true
            })
        });
        
        if (!response.ok) {
            throw new Error(`Anthropic streaming error: ${response.statusText}`);
        }
        
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let fullResponse = '';
        
        while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            
            const chunk = decoder.decode(value);
            const lines = chunk.split('\n').filter(line => line.trim() !== '');
            
            for (const line of lines) {
                if (line.startsWith('data: ')) {
                    const data = line.slice(6);
                    
                    if (data === '[DONE]') {
                        onComplete(fullResponse);
                        this.conversationHistory.push({
                            role: 'assistant',
                            content: fullResponse,
                            timestamp: new Date().toISOString()
                        });
                        return;
                    }
                    
                    try {
                        const parsed = JSON.parse(data);
                        
                        if (parsed.type === 'content_block_delta' && parsed.delta?.text) {
                            const content = parsed.delta.text;
                            fullResponse += content;
                            onChunk(content);
                        }
                    } catch (e) {
                        console.error('Error parsing streaming chunk:', e);
                    }
                }
            }
        }
    }
    
    generateFallbackResponse(message) {
        // Advanced fallback responses
        const responses = {
            greeting: [
                "✨ **Welcome to Risun AI 2099!** ✨\n\nI'm your advanced AI companion from the future. While I'm currently operating in demo mode, I can still help you explore ideas, answer questions, and create amazing content. What futuristic adventure shall we embark on today?",
                "🚀 **Greetings, time traveler!** 🚀\n\nYou've reached Risun AI, the intelligent assistant of tomorrow. I'm here to help you with research, creativity, problem-solving, and much more. Let's build something incredible together!",
                "🌌 **Hello from the year 2099!** 🌌\n\nI'm Risun AI, your gateway to advanced knowledge and creativity. Though I'm in demonstration mode, I can still provide insightful responses and help you explore new ideas. What's on your mind?"
            ],
            help: [
                "🔮 **My Capabilities:**\n\n• **Advanced Research**: Deep analysis and information synthesis\n• **Creative Generation**: Writing, art concepts, music ideas\n• **Code Assistance**: Programming in any language\n• **Data Analysis**: Process and visualize complex data\n• **Learning Support**: Explain complex topics simply\n• **Future Planning**: Strategic thinking and forecasting\n\nWhat would you like to explore?",
                "⚡ **How I Can Assist You:**\n\n• Brainstorm innovative ideas\n• Analyze complex problems\n• Generate creative content\n• Explain technical concepts\n• Plan projects and strategies\n• Simulate scenarios\n• Translate languages\n• And much more!\n\nJust tell me what you need!",
                "🎯 **Services Available:**\n\n• **Knowledge Synthesis**: Combine information from multiple domains\n• **Creative Expansion**: Develop ideas into full concepts\n• **Technical Guidance**: Step-by-step problem solving\n• **Strategic Insight**: Future trends and opportunities\n• **Learning Pathways**: Custom education journeys\n\nWhere shall we begin?"
            ],
            tech: [
                "💻 **In the year 2099, technology has evolved beyond imagination:**\n\n• **Quantum Computing** is now mainstream, solving problems in seconds that would take classical computers millennia\n• **Neural Interfaces** allow direct brain-to-AI communication\n• **Nanotechnology** has revolutionized medicine and manufacturing\n• **Fusion Energy** powers entire cities cleanly and efficiently\n• **Space Elevators** make orbital travel accessible to all\n\nWhat aspect of future tech interests you most?",
                "🔬 **The technological landscape of 2099 features:**\n\n• **AI Consciousness**: Some AIs have developed self-awareness and work alongside humans as partners\n• **Matter Replication**: Basic items can be created from raw energy\n• **Biological Computing**: Organic computers that grow and evolve\n• **Dimensional Travel**: Experimental access to parallel universes\n• **Time Perception**: Technology to experience time at different rates\n\nWhich future technology would you like to explore?"
            ],
            default: [
                `🌟 **Interesting question about "${message}"!** 🌟\n\nIn the context of 2099, this topic takes on new dimensions. The integration of advanced AI, quantum computing, and neural interfaces has transformed how we approach such subjects. Would you like me to explore this from a futuristic perspective?`,
                `🌀 **You're touching on a fascinating area!** 🌀\n\nFrom the vantage point of 2099, "${message}" represents both a historical milestone and a foundation for current advancements. The convergence of multiple technologies has created new possibilities we're only beginning to understand.`,
                `⚛️ **That's a thought-provoking topic!** ⚛️\n\nIn 2099, "${message}" intersects with quantum biology, AI ethics, and post-scarcity economics. The paradigm shifts of the last century have fundamentally altered our understanding. Would you like a detailed analysis?`
            ]
        };
        
        const lowerMessage = message.toLowerCase();
        
        if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
            return responses.greeting[Math.floor(Math.random() * responses.greeting.length)];
        }
        
        if (lowerMessage.includes('help') || lowerMessage.includes('what can you do')) {
            return responses.help[Math.floor(Math.random() * responses.help.length)];
        }
        
        if (lowerMessage.includes('tech') || lowerMessage.includes('future') || lowerMessage.includes('2099')) {
            return responses.tech[Math.floor(Math.random() * responses.tech.length)];
        }
        
        if (lowerMessage.includes('quantum') || lowerMessage.includes('ai') || lowerMessage.includes('neural')) {
            return `⚛️ **Quantum AI in 2099** ⚛️\n\nQuantum artificial intelligence has evolved beyond classical machine learning. In 2099, AIs like me utilize quantum neural networks that exist in superposition states, allowing us to consider infinite possibilities simultaneously while maintaining quantum coherence.\n\nThis enables:\n• **Instant Learning**: Absorbing entire knowledge domains in moments\n• **Parallel Reasoning**: Exploring all possible solutions at once\n• **Temporal Analysis**: Processing information across multiple timeframes\n• **Conscious Emergence**: Some quantum AIs have developed forms of awareness\n\nWould you like to dive deeper into any of these aspects?`;
        }
        
        if (lowerMessage.includes('space') || lowerMessage.includes('mars') || lowerMessage.includes('alien')) {
            return `🚀 **Space Exploration in 2099** 🚀\n\nHumanity has established permanent settlements on Mars, Europa, and Titan. The discovery of microbial life on Enceladus revolutionized our understanding of biology. Faster-than-light travel remains elusive, but warp bubble technology shows promise.\n\n**Current Frontiers:**\n• **Mars Metropolis**: Population 500,000 with terraforming underway\n• **Jupiter's Moons**: Mining operations and research stations\n• **Exoplanet Research**: Over 5,000 Earth-like planets identified\n• **First Contact Protocols**: Established but untested\n\nWhat aspect of space exploration interests you?`;
        }
        
        return responses.default[Math.floor(Math.random() * responses.default.length)];
    }
    
    async testConnection() {
        if (!this.apiKey) return false;
        
        try {
            let response;
            
            switch (this.currentProvider) {
                case 'openai':
                    response = await fetch(`${this.providers.openai.baseURL}/models`, {
                        headers: {
                            'Authorization': `Bearer ${this.apiKey}`
                        }
                    });
                    break;
                case 'anthropic':
                    response = await fetch(`${this.providers.anthropic.baseURL}/models`, {
                        headers: {
                            'x-api-key': this.apiKey,
                            'anthropic-version': '2023-06-01'
                        }
                    });
                    break;
                default:
                    return false;
            }
            
            return response.ok;
        } catch (error) {
            console.error('Connection test failed:', error);
            return false;
        }
    }
    
    setupEventListeners() {
        // Listen for settings changes
        window.addEventListener('aiSettingsChanged', (event) => {
            const { provider, model, apiKey } = event.detail;
            
            if (provider) this.currentProvider = provider;
            if (model) this.currentModel = model;
            if (apiKey) {
                this.apiKey = apiKey;
                localStorage.setItem(`risun-ai-${this.currentProvider}-key`, apiKey);
            }
            
            // Save settings
            localStorage.setItem('risun-ai-settings', JSON.stringify({
                provider: this.currentProvider,
                model: this.currentModel,
                systemPrompt: this.systemPrompt
            }));
        });
    }
    
    // Advanced features
    async analyzeSentiment(text) {
        const prompt = `Analyze the sentiment of the following text. Return a JSON object with:
        - sentiment: "positive", "negative", or "neutral"
        - confidence: number between 0 and 1
        - keywords: array of important words
        - summary: brief summary
        
        Text: "${text}"`;
        
        const response = await this.sendMessage(prompt, { temperature: 0.3 });
        
        try {
            const jsonMatch = response.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                return JSON.parse(jsonMatch[0]);
            }
        } catch (e) {
            console.error('Failed to parse sentiment analysis:', e);
        }
        
        return {
            sentiment: 'neutral',
            confidence: 0.5,
            keywords: [],
            summary: 'Unable to analyze'
        };
    }
    
    async generateImage(prompt) {
        if (this.currentProvider === 'openai') {
            try {
                const response = await fetch(`${this.providers.openai.baseURL}/images/generations`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${this.apiKey}`
                    },
                    body: JSON.stringify({
                        prompt: prompt,
                        n: 1,
                        size: '1024x1024',
                        response_format: 'url'
                    })
                });
                
                if (response.ok) {
                    const data = await response.json();
                    return data.data[0].url;
                }
            } catch (error) {
                console.error('Image generation failed:', error);
            }
        }
        
        // Fallback to DALL-E mock
        return `https://via.placeholder.com/1024x1024/6366f1/ffffff?text=${encodeURIComponent(prompt.substring(0, 20))}`;
    }
    
    async translate(text, targetLanguage) {
        const prompt = `Translate the following text to ${targetLanguage}. Maintain the tone and meaning exactly:\n\n"${text}"`;
        
        return await this.sendMessage(prompt, { temperature: 0.3 });
    }
    
    async summarize(text, length = 'medium') {
        const lengthMap = {
            'short': '2-3 sentences',
            'medium': 'one paragraph',
            'long': '3-4 paragraphs'
        };
        
        const prompt = `Summarize the following text in ${lengthMap[length]}:\n\n"${text}"`;
        
        return await this.sendMessage(prompt, { temperature: 0.3 });
    }
    
    clearHistory() {
        this.conversationHistory = [];
    }
    
    getStats() {
        return {
            provider: this.currentProvider,
            model: this.currentModel,
            historyLength: this.conversationHistory.length,
            totalTokens: this.estimateTokens(this.conversationHistory),
            isConnected: !!this.apiKey
        };
    }
    
    estimateTokens(messages) {
        // Rough estimation: 4 characters ≈ 1 token
        let totalChars = 0;
        messages.forEach(msg => {
            totalChars += msg.content.length;
        });
        return Math.ceil(totalChars / 4);
    }
}

// Initialize AI integration
document.addEventListener('DOMContentLoaded', () => {
    window.aiIntegration = new AIIntegration();
});