// Risun AI - Onboarding System
// Interactive onboarding experience with smooth transitions

class OnboardingFlow {
    constructor() {
        this.currentStep = 1;
        this.totalSteps = 4;
        this.selectedFeatures = [];
        this.preferences = {};
        this.init();
    }
    
    init() {
        // Initialize step navigation
        this.initStepNavigation();
        
        // Initialize feature selection
        this.initFeatureSelection();
        
        // Initialize personality selection
        this.initPersonalitySelection();
        
        // Initialize checkbox interactions
        this.initCheckboxes();
        
        // Initialize progress dots
        this.initProgressDots();
        
        // Start typing animation
        this.startTypingAnimation();
        
        // Auto-progress demo (for step 2)
        this.startAutoProgress();
    }
    
    initStepNavigation() {
        // Next buttons
        document.querySelectorAll('.next-btn').forEach(button => {
            button.addEventListener('click', (e) => {
                const nextStep = e.target.getAttribute('data-next') || e.target.closest('.next-btn').getAttribute('data-next');
                if (nextStep) {
                    this.goToStep(parseInt(nextStep));
                }
            });
        });
        
        // Previous buttons
        document.querySelectorAll('.prev-btn').forEach(button => {
            button.addEventListener('click', (e) => {
                const prevStep = e.target.getAttribute('data-prev') || e.target.closest('.prev-btn').getAttribute('data-prev');
                if (prevStep) {
                    this.goToStep(parseInt(prevStep));
                }
            });
        });
        
        // Skip all button
        document.getElementById('skipAll').addEventListener('click', () => {
            this.skipOnboarding();
        });
        
        // Complete onboarding button
        document.getElementById('completeOnboarding').addEventListener('click', () => {
            this.completeOnboarding();
        });
    }
    
    initFeatureSelection() {
        const featureCards = document.querySelectorAll('.option-card[data-feature]');
        
        featureCards.forEach(card => {
            card.addEventListener('click', () => {
                const feature = card.getAttribute('data-feature');
                
                if (card.classList.contains('selected')) {
                    card.classList.remove('selected');
                    this.selectedFeatures = this.selectedFeatures.filter(f => f !== feature);
                } else {
                    card.classList.add('selected');
                    this.selectedFeatures.push(feature);
                }
                
                // Update demo chat based on selection
                this.updateDemoChat();
            });
        });
    }
    
    initPersonalitySelection() {
        const personalityCards = document.querySelectorAll('.option-card[data-personality]');
        
        personalityCards.forEach(card => {
            card.addEventListener('click', () => {
                // Remove selection from all cards
                personalityCards.forEach(c => c.classList.remove('selected'));
                
                // Select clicked card
                card.classList.add('selected');
                
                // Store preference
                this.preferences.personality = card.getAttribute('data-personality');
                
                // Update local storage
                this.savePreferences();
            });
        });
        
        // Set default personality
        const defaultCard = document.querySelector('.option-card[data-personality="friendly"]');
        if (defaultCard) {
            defaultCard.classList.add('selected');
            this.preferences.personality = 'friendly';
        }
    }
    
    initCheckboxes() {
        const checkboxes = document.querySelectorAll('.checkbox-group');
        
        checkboxes.forEach(group => {
            const checkbox = group.querySelector('.checkbox');
            
            group.addEventListener('click', () => {
                checkbox.classList.toggle('checked');
                
                const notificationType = group.getAttribute('data-notification');
                this.preferences.notifications = this.preferences.notifications || {};
                this.preferences.notifications[notificationType] = checkbox.classList.contains('checked');
                
                this.savePreferences();
            });
        });
    }
    
    initProgressDots() {
        const dots = document.querySelectorAll('.progress-dot');
        
        dots.forEach(dot => {
            dot.addEventListener('click', () => {
                const step = parseInt(dot.getAttribute('data-step'));
                this.goToStep(step);
            });
        });
    }
    
    goToStep(step) {
        // Validate step number
        if (step < 1 || step > this.totalSteps) return;
        
        // Save current step data before leaving
        this.saveStepData(this.currentStep);
        
        // Update current step
        this.currentStep = step;
        
        // Update UI
        this.updateStepUI();
        this.updateProgressDots();
        this.updateProgressBar();
        
        // Special handling for each step
        this.handleStepChange(step);
    }
    
    saveStepData(step) {
        switch(step) {
            case 2:
                // Save selected features
                this.preferences.features = [...this.selectedFeatures];
                break;
            case 3:
                // Save use case
                const useCaseSelect = document.getElementById('useCase');
                if (useCaseSelect) {
                    this.preferences.useCase = useCaseSelect.value;
                }
                break;
        }
        
        this.savePreferences();
    }
    
    savePreferences() {
        // Get additional preferences
        const useCaseSelect = document.getElementById('useCase');
        if (useCaseSelect && !this.preferences.useCase) {
            this.preferences.useCase = useCaseSelect.value;
        }
        
        // Save to localStorage
        localStorage.setItem('risun-preferences', JSON.stringify(this.preferences));
        
        // Save to user profile (simulated)
        const user = JSON.parse(localStorage.getItem('risun-auth-user') || '{}');
        user.preferences = this.preferences;
        localStorage.setItem('risun-auth-user', JSON.stringify(user));
    }
    
    updateStepUI() {
        // Hide all steps
        document.querySelectorAll('.onboarding-step').forEach(step => {
            step.classList.remove('active');
        });
        
        // Show current step
        const currentStepElement = document.getElementById(`step${this.currentStep}`);
        if (currentStepElement) {
            currentStepElement.classList.add('active');
        }
    }
    
    updateProgressDots() {
        const dots = document.querySelectorAll('.progress-dot');
        
        dots.forEach(dot => {
            const step = parseInt(dot.getAttribute('data-step'));
            
            dot.classList.remove('active', 'completed');
            
            if (step === this.currentStep) {
                dot.classList.add('active');
            } else if (step < this.currentStep) {
                dot.classList.add('completed');
            }
        });
    }
    
    updateProgressBar() {
        const progressFill = document.querySelector('.progress-fill');
        if (progressFill) {
            const percentage = (this.currentStep / this.totalSteps) * 100;
            progressFill.style.width = `${percentage}%`;
        }
    }
    
    handleStepChange(step) {
        switch(step) {
            case 2:
                this.startAutoProgress();
                break;
            case 4:
                this.loadFinalStep();
                break;
        }
    }
    
    startTypingAnimation() {
        // Simulate typing in demo chat
        const typingIndicator = document.querySelector('.typing-indicator');
        if (typingIndicator) {
            setTimeout(() => {
                typingIndicator.style.display = 'none';
                
                const message = document.createElement('div');
                message.className = 'message-text';
                message.textContent = 'Here are some key features you\'ll love: Neural Chat with real-time responses, Live News integration, Creative Tools for content generation, and Research capabilities for deep analysis.';
                
                const bubble = typingIndicator.parentElement;
                bubble.appendChild(message);
                
                // Add features to the grid
                this.populateFeatures();
                
            }, 2000);
        }
    }
    
    populateFeatures() {
        const features = [
            { icon: 'comments', title: 'Neural Chat', desc: 'Real-time AI conversations' },
            { icon: 'newspaper', title: 'Live News', desc: 'Wikipedia API integration' },
            { icon: 'paint-brush', title: 'Creative', desc: 'Art & content generation' },
            { icon: 'search', title: 'Research', desc: 'Deep analysis tools' }
        ];
        
        const optionGrid = document.querySelector('.option-grid');
        if (!optionGrid) return;
        
        features.forEach(feature => {
            const card = document.createElement('div');
            card.className = 'option-card';
            card.setAttribute('data-feature', feature.title.toLowerCase().replace(' ', '-'));
            
            card.innerHTML = `
                <div class="option-icon">
                    <i class="fas fa-${feature.icon}"></i>
                </div>
                <h4 class="option-title">${feature.title}</h4>
                <p class="option-desc">${feature.desc}</p>
            `;
            
            optionGrid.appendChild(card);
        });
        
        // Re-initialize feature selection for new cards
        this.initFeatureSelection();
    }
    
    updateDemoChat() {
        // This would update the demo chat based on selected features
        // For now, just update the last message
        const lastMessage = document.querySelector('.demo-chat .message-text:last-child');
        if (lastMessage && this.selectedFeatures.length > 0) {
            lastMessage.textContent = `Great choices! You've selected: ${this.selectedFeatures.join(', ')}. These features will be prioritized in your experience.`;
        }
    }
    
    startAutoProgress() {
        // Auto-progress to next step after a delay (for demo purposes)
        if (this.currentStep === 2) {
            setTimeout(() => {
                if (this.currentStep === 2) { // Only if still on step 2
                    this.goToStep(3);
                }
            }, 10000); // 10 seconds
        }
    }
    
    loadFinalStep() {
        // Load user's name for final welcome
        const user = JSON.parse(localStorage.getItem('risun-auth-user') || '{}');
        const welcomeMessage = document.querySelector('#step4 .message-text:first-child');
        
        if (welcomeMessage && user.name) {
            welcomeMessage.textContent = `Hello ${user.name}! I'm Risun AI, your intelligent assistant for the future. I'm ready to help you explore knowledge, create amazing things, and accomplish your goals. What would you like to start with?`;
        }
        
        // Update features based on preferences
        this.updateFinalFeatures();
    }
    
    updateFinalFeatures() {
        const features = document.querySelectorAll('#step4 .feature-item');
        
        if (this.preferences.useCase) {
            const useCaseFeatures = {
                work: [
                    { icon: 'tasks', title: 'Task Management', desc: 'Organize and prioritize' },
                    { icon: 'chart-line', title: 'Data Analysis', desc: 'Process information' },
                    { icon: 'file-alt', title: 'Documentation', desc: 'Create and edit docs' },
                    { icon: 'calendar', title: 'Scheduling', desc: 'Manage your calendar' }
                ],
                learning: [
                    { icon: 'book', title: 'Study Assistant', desc: 'Learn any subject' },
                    { icon: 'graduation-cap', title: 'Tutoring', desc: 'Personalized guidance' },
                    { icon: 'language', title: 'Language Learning', desc: 'Practice languages' },
                    { icon: 'lightbulb', title: 'Concept Explanation', desc: 'Understand complex topics' }
                ],
                creative: [
                    { icon: 'paint-brush', title: 'Art Generation', desc: 'Create visual art' },
                    { icon: 'pen-fancy', title: 'Writing Assistant', desc: 'Craft stories & content' },
                    { icon: 'music', title: 'Music Creation', desc: 'Compose and arrange' },
                    { icon: 'video', title: 'Video Scripts', desc: 'Write video content' }
                ],
                personal: [
                    { icon: 'calendar-check', title: 'Personal Planning', desc: 'Organize your life' },
                    { icon: 'shopping-cart', title: 'Shopping Assistant', desc: 'Find the best deals' },
                    { icon: 'utensils', title: 'Recipe Generator', desc: 'Create meal plans' },
                    { icon: 'heart', title: 'Wellness Coach', desc: 'Health & fitness tips' }
                ],
                all: [
                    { icon: 'star', title: 'Premium Features', desc: 'Full access to all tools' },
                    { icon: 'bolt', title: 'Priority Access', desc: 'Faster responses' },
                    { icon: 'crown', title: 'Advanced AI', desc: 'Latest models' },
                    { icon: 'shield-alt', title: 'Enhanced Security', desc: 'Privacy protection' }
                ]
            };
            
            const selectedFeatures = useCaseFeatures[this.preferences.useCase] || useCaseFeatures.all;
            
            features.forEach((feature, index) => {
                if (selectedFeatures[index]) {
                    feature.innerHTML = `
                        <i class="fas fa-${selectedFeatures[index].icon}"></i>
                        <h4>${selectedFeatures[index].title}</h4>
                        <p>${selectedFeatures[index].desc}</p>
                    `;
                }
            });
        }
    }
    
    skipOnboarding() {
        if (confirm('Skip onboarding and go straight to the main application?')) {
            this.completeOnboarding();
        }
    }
    
    async completeOnboarding() {
        // Show loading state
        const completeBtn = document.getElementById('completeOnboarding');
        const originalText = completeBtn.innerHTML;
        completeBtn.innerHTML = '<div class="loading-dots"><span></span><span></span><span></span></div>';
        completeBtn.disabled = true;
        
        // Save final preferences
        this.saveStepData(this.currentStep);
        
        try {
            // Simulate API call to complete onboarding
            await this.mockAPICall('/onboarding/complete', {
                preferences: this.preferences,
                step: this.currentStep
            });
            
            // Show success animation
            this.showCompletionAnimation();
            
            // Redirect to chat after delay
            setTimeout(() => {
                window.location.href = 'chat.html';
            }, 2000);
            
        } catch (error) {
            console.error('Onboarding completion failed:', error);
            completeBtn.innerHTML = originalText;
            completeBtn.disabled = false;
            this.showNotification('Failed to complete onboarding. Please try again.', 'error');
        }
    }
    
    showCompletionAnimation() {
        // Create celebration animation
        const container = document.querySelector('.onboarding-container');
        const confetti = document.createElement('div');
        confetti.className = 'confetti-container';
        confetti.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            pointer-events: none;
            z-index: 1000;
        `;
        
        container.appendChild(confetti);
        
        // Create confetti particles
        for (let i = 0; i < 50; i++) {
            const particle = document.createElement('div');
            particle.style.cssText = `
                position: absolute;
                width: 10px;
                height: 10px;
                background: ${i % 3 === 0 ? 'var(--primary-color)' : i % 3 === 1 ? 'var(--secondary-color)' : 'var(--accent-color)'};
                top: -20px;
                left: ${Math.random() * 100}%;
                border-radius: ${i % 2 === 0 ? '50%' : '2px'};
                animation: confettiFall ${Math.random() * 2 + 1}s linear forwards;
            `;
            
            confetti.appendChild(particle);
        }
        
        // Add confetti animation to CSS
        const style = document.createElement('style');
        style.textContent = `
            @keyframes confettiFall {
                0% {
                    transform: translateY(0) rotate(0deg);
                    opacity: 1;
                }
                100% {
                    transform: translateY(100vh) rotate(${Math.random() * 360}deg);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
        
        // Remove confetti after animation
        setTimeout(() => {
            confetti.remove();
            style.remove();
        }, 2000);
    }
    
    async mockAPICall(endpoint, data) {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        return {
            success: true,
            message: 'Onboarding completed successfully'
        };
    }
    
    showNotification(message, type) {
        if (typeof window.showNotification === 'function') {
            window.showNotification(message, type);
        } else {
            alert(`${type.toUpperCase()}: ${message}`);
        }
    }
}

// Add confetti animation to CSS when needed
function addConfettiStyles() {
    if (!document.getElementById('confetti-styles')) {
        const style = document.createElement('style');
        style.id = 'confetti-styles';
        style.textContent = `
            .confetti {
                position: absolute;
                width: 10px;
                height: 10px;
                background: var(--primary-color);
                top: 0;
                opacity: 0;
            }
            
            @keyframes confetti-fall {
                0% {
                    transform: translateY(0) rotate(0deg);
                    opacity: 1;
                }
                100% {
                    transform: translateY(100vh) rotate(360deg);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
    }
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = OnboardingFlow;
}