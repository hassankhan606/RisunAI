// js/voice-interface.js
// Advanced Voice Interface with Speech Recognition and Synthesis

class VoiceInterface {
    constructor() {
        this.recognition = null;
        this.synthesis = window.speechSynthesis;
        this.isListening = false;
        this.isSpeaking = false;
        this.commands = new Map();
        this.conversationMode = false;
        this.language = 'en-US';
        this.voice = null;
        this.volume = 1.0;
        this.rate = 1.0;
        this.pitch = 1.0;
        
        this.init();
    }
    
    init() {
        this.setupSpeechRecognition();
        this.setupSpeechSynthesis();
        this.setupCommands();
        this.setupEventListeners();
        this.loadSettings();
    }
    
    setupSpeechRecognition() {
        if ('webkitSpeechRecognition' in window) {
            this.recognition = new webkitSpeechRecognition();
        } else if ('SpeechRecognition' in window) {
            this.recognition = new SpeechRecognition();
        } else {
            console.warn('Speech recognition not supported');
            return;
        }
        
        this.recognition.continuous = true;
        this.recognition.interimResults = true;
        this.recognition.lang = this.language;
        this.recognition.maxAlternatives = 1;
        
        this.recognition.onstart = () => {
            this.isListening = true;
            this.emit('listening:started');
        };
        
        this.recognition.onend = () => {
            this.isListening = false;
            this.emit('listening:stopped');
            
            // Auto-restart in conversation mode
            if (this.conversationMode) {
                setTimeout(() => this.startListening(), 100);
            }
        };
        
        this.recognition.onresult = (event) => {
            let interimTranscript = '';
            let finalTranscript = '';
            
            for (let i = event.resultIndex; i < event.results.length; i++) {
                const transcript = event.results[i][0].transcript;
                
                if (event.results[i].isFinal) {
                    finalTranscript += transcript;
                } else {
                    interimTranscript += transcript;
                }
            }
            
            // Emit interim results
            if (interimTranscript) {
                this.emit('speech:interim', { transcript: interimTranscript });
            }
            
            // Process final results
            if (finalTranscript) {
                this.emit('speech:final', { transcript: finalTranscript });
                this.processSpeech(finalTranscript);
            }
        };
        
        this.recognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
            this.emit('speech:error', { error: event.error });
            
            if (event.error === 'no-speech') {
                // Auto-restart after no speech
                setTimeout(() => {
                    if (this.conversationMode) {
                        this.startListening();
                    }
                }, 1000);
            }
        };
    }
    
    setupSpeechSynthesis() {
        if (!this.synthesis) {
            console.warn('Speech synthesis not supported');
            return;
        }
        
        // Load available voices
        this.loadVoices();
        
        // Handle voice changes
        this.synthesis.onvoiceschanged = () => {
            this.loadVoices();
        };
    }
    
    loadVoices() {
        const voices = this.synthesis.getVoices();
        
        // Try to find a good default voice
        const preferredVoices = [
            'Google UK English Female',
            'Google US English',
            'Microsoft David Desktop',
            'Microsoft Zira Desktop'
        ];
        
        for (const preferred of preferredVoices) {
            const voice = voices.find(v => v.name.includes(preferred));
            if (voice) {
                this.voice = voice;
                break;
            }
        }
        
        // Fallback to first English voice
        if (!this.voice) {
            const englishVoice = voices.find(v => v.lang.startsWith('en-'));
            if (englishVoice) {
                this.voice = englishVoice;
            }
        }
        
        this.emit('voices:loaded', { voices, selected: this.voice });
    }
    
    setupCommands() {
        // Basic commands
        this.registerCommand('hello', () => {
            this.speak("Hello! I'm Risun AI. How can I help you today?");
        });
        
        this.registerCommand('what can you do', () => {
            this.speak("I can help you with chat conversations, answer questions, provide information, control the interface, and much more. Just tell me what you need!");
        });
        
        this.registerCommand('stop listening', () => {
            this.stopListening();
            this.speak("I've stopped listening. Say 'start listening' when you need me again.");
        });
        
        this.registerCommand('start listening', () => {
            this.startListening();
            this.speak("I'm listening now. What can I help you with?");
        });
        
        this.registerCommand('clear chat', () => {
            this.emit('command:clear-chat');
            this.speak("Chat cleared.");
        });
        
        this.registerCommand('new chat', () => {
            this.emit('command:new-chat');
            this.speak("Starting new conversation.");
        });
        
        this.registerCommand('open news', () => {
            this.emit('command:open-news');
            this.speak("Opening news panel.");
        });
        
        this.registerCommand('switch theme', () => {
            this.emit('command:switch-theme');
            this.speak("Switching theme.");
        });
        
        this.registerCommand('help', () => {
            this.speak("Available commands: hello, what can you do, stop listening, start listening, clear chat, new chat, open news, switch theme, help, and you can also ask me any question.");
        });
        
        // Navigation commands
        this.registerCommand('go to home', () => {
            window.location.href = '/';
            this.speak("Going to home page.");
        });
        
        this.registerCommand('go to chat', () => {
            window.location.href = '/chat.html';
            this.speak("Opening chat interface.");
        });
        
        this.registerCommand('go to settings', () => {
            window.location.href = '/settings.html';
            this.speak("Opening settings.");
        });
    }
    
    registerCommand(phrase, callback) {
        // Normalize phrase for matching
        const normalized = phrase.toLowerCase().trim();
        this.commands.set(normalized, callback);
    }
    
    setupEventListeners() {
        // Keyboard shortcut for voice control
        document.addEventListener('keydown', (event) => {
            // Ctrl+Alt+V to toggle voice control
            if (event.ctrlKey && event.altKey && event.key === 'v') {
                event.preventDefault();
                this.toggleListening();
            }
            
            // Escape to stop speaking
            if (event.key === 'Escape' && this.isSpeaking) {
                this.stopSpeaking();
            }
        });
        
        // Listen for voice interface events
        window.addEventListener('voice:start', () => {
            this.startListening();
        });
        
        window.addEventListener('voice:stop', () => {
            this.stopListening();
        });
        
        window.addEventListener('voice:speak', (event) => {
            this.speak(event.detail.text, event.detail.options);
        });
        
        window.addEventListener('voice:toggle', () => {
            this.toggleListening();
        });
    }
    
    loadSettings() {
        const settings = JSON.parse(localStorage.getItem('risun-voice-settings') || '{}');
        
        if (settings.language) {
            this.language = settings.language;
            if (this.recognition) {
                this.recognition.lang = this.language;
            }
        }
        
        if (settings.volume !== undefined) {
            this.volume = settings.volume;
        }
        
        if (settings.rate !== undefined) {
            this.rate = settings.rate;
        }
        
        if (settings.pitch !== undefined) {
            this.pitch = settings.pitch;
        }
        
        if (settings.voiceName && this.synthesis) {
            const voices = this.synthesis.getVoices();
            const voice = voices.find(v => v.name === settings.voiceName);
            if (voice) {
                this.voice = voice;
            }
        }
        
        if (settings.autoStart) {
            setTimeout(() => this.startListening(), 1000);
        }
    }
    
    saveSettings() {
        const settings = {
            language: this.language,
            volume: this.volume,
            rate: this.rate,
            pitch: this.pitch,
            voiceName: this.voice ? this.voice.name : null,
            autoStart: this.conversationMode
        };
        
        localStorage.setItem('risun-voice-settings', JSON.stringify(settings));
    }
    
    startListening() {
        if (!this.recognition) {
            console.warn('Speech recognition not available');
            return;
        }
        
        try {
            this.recognition.start();
        } catch (error) {
            console.error('Failed to start recognition:', error);
            
            // Try again after a delay
            setTimeout(() => {
                if (!this.isListening) {
                    this.recognition.start();
                }
            }, 100);
        }
    }
    
    stopListening() {
        if (this.recognition && this.isListening) {
            this.recognition.stop();
            this.conversationMode = false;
        }
    }
    
    toggleListening() {
        if (this.isListening) {
            this.stopListening();
        } else {
            this.startListening();
        }
    }
    
    processSpeech(transcript) {
        const normalized = transcript.toLowerCase().trim();
        
        // Check for commands first
        let commandExecuted = false;
        
        for (const [phrase, callback] of this.commands) {
            if (normalized.includes(phrase)) {
                callback();
                commandExecuted = true;
                break;
            }
        }
        
        // If no command matched, treat as chat message
        if (!commandExecuted) {
            this.emit('speech:message', { transcript: transcript });
            
            // In conversation mode, send to AI
            if (this.conversationMode) {
                this.sendToAI(transcript);
            }
        }
        
        // Visual feedback
        this.showSpeechFeedback(transcript);
    }
    
    async sendToAI(message) {
        // Show thinking indicator
        this.emit('ai:thinking');
        
        try {
            // Get AI response
            let response;
            
            if (window.aiIntegration) {
                response = await window.aiIntegration.sendMessage(message);
            } else if (window.chatApp) {
                response = await window.chatApp.getAIResponse(message);
            } else {
                response = "I'm here to help! How can I assist you today?";
            }
            
            // Speak the response
            this.speak(response);
            
            // Also show in chat if available
            this.emit('ai:response', { question: message, answer: response });
            
        } catch (error) {
            console.error('AI response failed:', error);
            this.speak("I encountered an error processing your request. Please try again.");
        }
    }
    
    speak(text, options = {}) {
        if (!this.synthesis || !this.voice) {
            console.warn('Speech synthesis not available');
            return;
        }
        
        // Stop any current speech
        this.stopSpeaking();
        
        const utterance = new SpeechSynthesisUtterance(text);
        
        // Apply settings
        utterance.voice = this.voice;
        utterance.volume = options.volume || this.volume;
        utterance.rate = options.rate || this.rate;
        utterance.pitch = options.pitch || this.pitch;
        utterance.lang = this.language;
        
        // Event handlers
        utterance.onstart = () => {
            this.isSpeaking = true;
            this.emit('speaking:started', { text });
        };
        
        utterance.onend = () => {
            this.isSpeaking = false;
            this.emit('speaking:ended', { text });
            
            // Auto-restart listening in conversation mode
            if (this.conversationMode) {
                setTimeout(() => {
                    if (!this.isListening) {
                        this.startListening();
                    }
                }, 500);
            }
        };
        
        utterance.onerror = (event) => {
            console.error('Speech synthesis error:', event.error);
            this.isSpeaking = false;
            this.emit('speaking:error', { error: event.error, text });
        };
        
        // Speak
        this.synthesis.speak(utterance);
    }
    
    stopSpeaking() {
        if (this.synthesis && this.isSpeaking) {
            this.synthesis.cancel();
            this.isSpeaking = false;
            this.emit('speaking:stopped');
        }
    }
    
    showSpeechFeedback(transcript) {
        // Create or update speech feedback element
        let feedback = document.getElementById('voice-feedback');
        
        if (!feedback) {
            feedback = document.createElement('div');
            feedback.id = 'voice-feedback';
            feedback.style.cssText = `
                position: fixed;
                bottom: 100px;
                left: 50%;
                transform: translateX(-50%);
                background: var(--primary-gradient);
                color: white;
                padding: 15px 30px;
                border-radius: 50px;
                font-size: 18px;
                font-weight: 600;
                box-shadow: 0 10px 30px rgba(0,0,0,0.3);
                z-index: 10000;
                backdrop-filter: blur(10px);
                border: 2px solid rgba(255,255,255,0.2);
                max-width: 80%;
                text-align: center;
                opacity: 0;
                transition: opacity 0.3s ease;
            `;
            document.body.appendChild(feedback);
        }
        
        // Update text and show
        feedback.textContent = transcript;
        feedback.style.opacity = '1';
        
        // Hide after delay
        clearTimeout(feedback.hideTimeout);
        feedback.hideTimeout = setTimeout(() => {
            feedback.style.opacity = '0';
        }, 3000);
    }
    
    setLanguage(lang) {
        this.language = lang;
        
        if (this.recognition) {
            this.recognition.lang = lang;
        }
        
        this.saveSettings();
        this.emit('language:changed', { language: lang });
    }
    
    setVoice(voiceName) {
        if (!this.synthesis) return;
        
        const voices = this.synthesis.getVoices();
        const voice = voices.find(v => v.name === voiceName);
        
        if (voice) {
            this.voice = voice;
            this.saveSettings();
            this.emit('voice:changed', { voice: voice });
        }
    }
    
    setVolume(volume) {
        this.volume = Math.max(0, Math.min(1, volume));
        this.saveSettings();
        this.emit('volume:changed', { volume: this.volume });
    }
    
    setRate(rate) {
        this.rate = Math.max(0.1, Math.min(10, rate));
        this.saveSettings();
        this.emit('rate:changed', { rate: this.rate });
    }
    
    setPitch(pitch) {
        this.pitch = Math.max(0, Math.min(2, pitch));
        this.saveSettings();
        this.emit('pitch:changed', { pitch: this.pitch });
    }
    
    enableConversationMode() {
        this.conversationMode = true;
        this.startListening();
        this.speak("Conversation mode enabled. I'm listening for your questions.");
    }
    
    disableConversationMode() {
        this.conversationMode = false;
        this.stopListening();
        this.speak("Conversation mode disabled.");
    }
    
    getAvailableVoices() {
        if (!this.synthesis) return [];
        return this.synthesis.getVoices();
    }
    
    getSupportedLanguages() {
        return [
            { code: 'en-US', name: 'English (US)' },
            { code: 'en-GB', name: 'English (UK)' },
            { code: 'es-ES', name: 'Spanish' },
            { code: 'fr-FR', name: 'French' },
            { code: 'de-DE', name: 'German' },
            { code: 'it-IT', name: 'Italian' },
            { code: 'ja-JP', name: 'Japanese' },
            { code: 'ko-KR', name: 'Korean' },
            { code: 'zh-CN', name: 'Chinese (Simplified)' }
        ];
    }
    
    emit(eventName, data) {
        const event = new CustomEvent(eventName, { detail: data });
        window.dispatchEvent(event);
    }
    
    // Public API
    getStatus() {
        return {
            isListening: this.isListening,
            isSpeaking: this.isSpeaking,
            language: this.language,
            conversationMode: this.conversationMode,
            volume: this.volume,
            rate: this.rate,
            pitch: this.pitch,
            voice: this.voice ? this.voice.name : null
        };
    }
    
    testMicrophone() {
        return new Promise((resolve, reject) => {
            navigator.mediaDevices.getUserMedia({ audio: true })
                .then(stream => {
                    stream.getTracks().forEach(track => track.stop());
                    resolve(true);
                })
                .catch(error => {
                    reject(error);
                });
        });
    }
}

// Initialize voice interface
document.addEventListener('DOMContentLoaded', () => {
    window.voiceInterface = new VoiceInterface();
});