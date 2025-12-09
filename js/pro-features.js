// RISUN AI - PRO Features Manager with Stripe Integration
import { StorageManager } from './storage.js';
import { APIManager } from './api.js';

class ProFeatures {
    constructor() {
        this.storageManager = new StorageManager();
        this.apiManager = new APIManager();
        
        this.proPlans = {
            monthly: {
                id: 'pro_monthly',
                name: 'PRO Monthly',
                price: 19.99,
                interval: 'month',
                features: [
                    'Unlimited AI Conversations',
                    'Advanced Career Analytics',
                    'Priority Support',
                    'PDF Export',
                    'Custom AI Models',
                    'Interview Simulator',
                    'Salary Negotiation Tool',
                    'Resume Optimization'
                ],
                popular: false
            },
            yearly: {
                id: 'pro_yearly',
                name: 'PRO Yearly',
                price: 149.99,
                interval: 'year',
                features: [
                    'Everything in Monthly',
                    'Save 35%',
                    'Annual Career Review',
                    'Dedicated Success Manager',
                    'Early Access to Features'
                ],
                popular: true
            },
            lifetime: {
                id: 'pro_lifetime',
                name: 'PRO Lifetime',
                price: 499.99,
                interval: 'lifetime',
                features: [
                    'Everything in Yearly',
                    'One-time Payment',
                    'Lifetime Updates',
                    'VIP Support',
                    'Custom Branding',
                    'API Access'
                ],
                popular: false
            }
        };

        this.currentUser = null;
        this.isProUser = false;
        this.proExpiry = null;
        this.stripe = null;
        this.paymentModal = null;
    }

    async init() {
        // Load user data
        await this.loadUserData();
        
        // Initialize Stripe (demo mode)
        await this.initStripe();
        
        // Setup event listeners
        this.setupEventListeners();
        
        console.log('PRO Features initialized');
    }

    async loadUserData() {
        try {
            this.currentUser = await this.storageManager.getUser();
            this.isProUser = this.currentUser?.isPro || false;
            this.proExpiry = this.currentUser?.proExpiry || null;
        } catch (error) {
            console.error('Failed to load user data:', error);
        }
    }

    async initStripe() {
        // In production, load Stripe.js from CDN
        // For demo, create mock Stripe object
        this.stripe = {
            elements: () => ({
                create: (type, options) => ({
                    mount: (element) => {
                        console.log('Mock Stripe element mounted:', type);
                        // Create demo input
                        const input = document.createElement('input');
                        input.type = 'text';
                        input.placeholder = 'Demo payment details';
                        input.style.cssText = `
                            padding: 10px;
                            border: 1px solid #ccc;
                            border-radius: 4px;
                            width: 100%;
                        `;
                        element.appendChild(input);
                    },
                    on: (event, handler) => {
                        console.log('Mock event listener:', event);
                    }
                })
            }),
            createPaymentMethod: async () => ({
                paymentMethod: { id: 'demo_pm_' + Date.now() },
                error: null
            }),
            confirmCardPayment: async () => ({
                paymentIntent: { status: 'succeeded' },
                error: null
            })
        };
    }

    setupEventListeners() {
        // Listen for upgrade requests
        document.addEventListener('pro-upgrade-request', (event) => {
            this.showUpgradeModal(event.detail.plan);
        });

        // Listen for user changes
        document.addEventListener('auth-state-changed', (event) => {
            this.onUserChanged(event.detail);
        });
    }

    onUserChanged(userData) {
        this.currentUser = userData.user;
        this.isProUser = userData.user?.isPro || false;
        this.proExpiry = userData.user?.proExpiry || null;
    }

    // PRO Feature Checks
    isFeatureAvailable(feature) {
        const proFeatures = [
            'unlimited_chats',
            'advanced_analytics',
            'pdf_export',
            'custom_models',
            'interview_simulator',
            'salary_negotiation',
            'resume_optimization',
            'priority_support',
            'api_access',
            'custom_branding'
        ];

        const featureMap = {
            'unlimited_chats': 'Unlimited AI Conversations',
            'advanced_analytics': 'Advanced Career Analytics',
            'pdf_export': 'PDF Export',
            'custom_models': 'Custom AI Models',
            'interview_simulator': 'Interview Simulator',
            'salary_negotiation': 'Salary Negotiation Tool',
            'resume_optimization': 'Resume Optimization',
            'priority_support': 'Priority Support',
            'api_access': 'API Access',
            'custom_branding': 'Custom Branding'
        };

        if (!proFeatures.includes(feature)) {
            return true; // Feature not in PRO list, so it's available
        }

        if (!this.isProUser) {
            // Check if feature is in user's plan
            const userPlan = this.currentUser?.proPlan || 'free';
            const planFeatures = this.getPlanFeatures(userPlan);
            
            return planFeatures.includes(featureMap[feature]);
        }

        return true;
    }

    getPlanFeatures(planId) {
        const plan = this.proPlans[planId === 'yearly' ? 'yearly' : 'monthly'];
        return plan ? plan.features : [];
    }

    // Upgrade Flow
    async showUpgradeModal(planId = null) {
        // Create or show upgrade modal
        if (!this.paymentModal) {
            this.createPaymentModal();
        }

        this.paymentModal.classList.add('active');
        document.querySelector('.modal-overlay')?.classList.add('active');

        // Set selected plan
        if (planId) {
            this.selectPlan(planId);
        }
    }

    createPaymentModal() {
        const modalHTML = `
            <div class="pro-upgrade-modal">
                <div class="modal-header">
                    <h2>Upgrade to RISUN AI PRO</h2>
                    <p>Unlock premium features and accelerate your career growth</p>
                </div>

                <div class="plan-selection">
                    <div class="plan-options">
                        ${Object.values(this.proPlans).map(plan => `
                            <div class="plan-option ${plan.popular ? 'popular' : ''}" data-plan="${plan.id}">
                                ${plan.popular ? '<div class="popular-badge">Most Popular</div>' : ''}
                                <div class="plan-name">${plan.name}</div>
                                <div class="plan-price">
                                    <span class="price">$${plan.price}</span>
                                    <span class="interval">/${plan.interval}</span>
                                </div>
                                <ul class="plan-features">
                                    ${plan.features.map(feature => `
                                        <li><i class="fas fa-check"></i> ${feature}</li>
                                    `).join('')}
                                </ul>
                                <button class="btn btn-primary select-plan" data-plan="${plan.id}">
                                    Select Plan
                                </button>
                            </div>
                        `).join('')}
                    </div>
                </div>

                <div class="payment-section hidden" id="payment-section">
                    <div class="payment-header">
                        <h3>Payment Details</h3>
                        <div class="selected-plan-info" id="selected-plan-info"></div>
                    </div>

                    <form id="payment-form">
                        <div class="form-group">
                            <label>Card Information</label>
                            <div id="card-element"></div>
                            <div id="card-errors" class="error-message"></div>
                        </div>

                        <div class="form-group">
                            <label>Name on Card</label>
                            <input type="text" id="card-name" placeholder="John Doe" required>
                        </div>

                        <div class="form-row">
                            <div class="form-group">
                                <label>Email for Receipt</label>
                                <input type="email" id="card-email" placeholder="you@example.com" required>
                            </div>
                            <div class="form-group">
                                <label>Billing ZIP Code</label>
                                <input type="text" id="card-zip" placeholder="12345" required>
                            </div>
                        </div>

                        <div class="payment-actions">
                            <button type="button" class="btn btn-secondary" id="cancel-payment">
                                Cancel
                            </button>
                            <button type="submit" class="btn btn-vip" id="submit-payment">
                                <i class="fas fa-lock"></i>
                                Pay $<span id="payment-amount">0</span>
                            </button>
                        </div>
                    </form>

                    <div class="payment-security">
                        <i class="fas fa-shield-alt"></i>
                        <span>Secure payment powered by Stripe. Your data is encrypted.</span>
                    </div>
                </div>

                <div class="testimonials-section">
                    <h3>What PRO Users Say</h3>
                    <div class="testimonials">
                        <div class="testimonial">
                            <p>"The salary negotiation tool alone paid for my PRO subscription 10x over!"</p>
                            <div class="author">- Sarah, Product Manager</div>
                        </div>
                        <div class="testimonial">
                            <p>"Advanced analytics helped me identify skill gaps I didn't know I had."</p>
                            <div class="author">- Michael, Data Scientist</div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        this.paymentModal = document.createElement('div');
        this.paymentModal.className = 'modal pro-modal';
        this.paymentModal.id = 'pro-modal';
        this.paymentModal.innerHTML = modalHTML;

        document.body.appendChild(this.paymentModal);
        this.setupPaymentModal();
    }

    setupPaymentModal() {
        // Plan selection
        const planOptions = this.paymentModal.querySelectorAll('.select-plan');
        planOptions.forEach(option => {
            option.addEventListener('click', (e) => {
                const planId = e.target.dataset.plan;
                this.selectPlan(planId);
            });
        });

        // Plan option clicks
        const planCards = this.paymentModal.querySelectorAll('.plan-option');
        planCards.forEach(card => {
            card.addEventListener('click', (e) => {
                if (!e.target.closest('.select-plan')) {
                    const planId = card.dataset.plan;
                    this.selectPlan(planId);
                }
            });
        });

        // Payment form submission
        const paymentForm = this.paymentModal.querySelector('#payment-form');
        if (paymentForm) {
            paymentForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.processPayment();
            });
        }

        // Cancel payment
        const cancelBtn = this.paymentModal.querySelector('#cancel-payment');
        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => {
                this.hidePaymentSection();
            });
        }
    }

    selectPlan(planId) {
        // Update UI
        const planCards = this.paymentModal.querySelectorAll('.plan-option');
        planCards.forEach(card => {
            card.classList.remove('selected');
            if (card.dataset.plan === planId) {
                card.classList.add('selected');
            }
        });

        // Get plan details
        const plan = Object.values(this.proPlans).find(p => p.id === planId);
        if (!plan) return;

        // Update payment section
        const paymentSection = this.paymentModal.querySelector('#payment-section');
        const selectedPlanInfo = this.paymentModal.querySelector('#selected-plan-info');
        const paymentAmount = this.paymentModal.querySelector('#payment-amount');

        if (paymentSection && selectedPlanInfo && paymentAmount) {
            selectedPlanInfo.innerHTML = `
                <strong>${plan.name}</strong> - $${plan.price}/${plan.interval}
            `;
            paymentAmount.textContent = plan.price;
            paymentSection.classList.remove('hidden');
            
            // Scroll to payment section
            paymentSection.scrollIntoView({ behavior: 'smooth' });
        }

        // Initialize Stripe elements if needed
        this.initStripeElements();
    }

    hidePaymentSection() {
        const paymentSection = this.paymentModal.querySelector('#payment-section');
        if (paymentSection) {
            paymentSection.classList.add('hidden');
        }
    }

    initStripeElements() {
        // Initialize Stripe card element
        const cardElement = this.paymentModal.querySelector('#card-element');
        if (cardElement && this.stripe) {
            // Clear existing content
            cardElement.innerHTML = '';
            
            // Create card element
            const elements = this.stripe.elements();
            const card = elements.create('card', {
                style: {
                    base: {
                        fontSize: '16px',
                        color: '#32325d',
                        '::placeholder': {
                            color: '#aab7c4'
                        }
                    }
                }
            });
            
            card.mount(cardElement);
            
            // Handle validation errors
            card.on('change', (event) => {
                const displayError = document.getElementById('card-errors');
                if (displayError) {
                    if (event.error) {
                        displayError.textContent = event.error.message;
                    } else {
                        displayError.textContent = '';
                    }
                }
            });
        }
    }

    async processPayment() {
        const submitButton = this.paymentModal.querySelector('#submit-payment');
        const originalText = submitButton.innerHTML;
        
        try {
            // Show processing state
            submitButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
            submitButton.disabled = true;

            // Get selected plan
            const selectedPlan = this.paymentModal.querySelector('.plan-option.selected');
            const planId = selectedPlan?.dataset.plan;
            const plan = Object.values(this.proPlans).find(p => p.id === planId);
            
            if (!plan) {
                throw new Error('No plan selected');
            }

            // Get form data
            const cardName = this.paymentModal.querySelector('#card-name').value;
            const cardEmail = this.paymentModal.querySelector('#card-email').value;
            const cardZip = this.paymentModal.querySelector('#card-zip').value;

            // Validate form
            if (!cardName || !cardEmail || !cardZip) {
                throw new Error('Please fill in all required fields');
            }

            // In production: Create payment method with Stripe
            // For demo: Simulate payment processing
            await new Promise(resolve => setTimeout(resolve, 2000));

            // Simulate successful payment
            const paymentSuccess = Math.random() > 0.1; // 90% success rate for demo

            if (paymentSuccess) {
                // Update user to PRO
                await this.upgradeUserToPro(plan);
                
                // Show success
                submitButton.innerHTML = '<i class="fas fa-check"></i> Payment Successful!';
                submitButton.style.background = 'linear-gradient(135deg, #06D6A0 0%, #44A08D 100%)';
                
                // Close modal after delay
                setTimeout(() => {
                    this.hideUpgradeModal();
                    this.showUpgradeSuccess(plan);
                }, 1500);
            } else {
                throw new Error('Payment failed. Please try again.');
            }

        } catch (error) {
            console.error('Payment error:', error);
            
            // Show error
            submitButton.innerHTML = originalText;
            submitButton.disabled = false;
            
            const errorElement = this.paymentModal.querySelector('#card-errors');
            if (errorElement) {
                errorElement.textContent = error.message;
            }
            
            // Show notification
            this.showNotification(error.message, 'error');
        }
    }

    async upgradeUserToPro(plan) {
        try {
            // Calculate expiry date
            const now = new Date();
            let expiryDate = new Date();
            
            switch (plan.interval) {
                case 'month':
                    expiryDate.setMonth(now.getMonth() + 1);
                    break;
                case 'year':
                    expiryDate.setFullYear(now.getFullYear() + 1);
                    break;
                case 'lifetime':
                    expiryDate = new Date('2099-12-31');
                    break;
            }

            // Update user
            if (this.currentUser) {
                this.currentUser.isPro = true;
                this.currentUser.proPlan = plan.id;
                this.currentUser.proExpiry = expiryDate.toISOString();
                this.currentUser.proSince = new Date().toISOString();
                
                // Save user
                await this.storageManager.saveUser(this.currentUser);
                
                // Update local state
                this.isProUser = true;
                this.proExpiry = expiryDate.toISOString();
                
                // Emit PRO status change
                this.emitProStatusChanged(true);
                
                // Log activity
                await this.storageManager.logActivity({
                    type: 'pro_upgrade',
                    text: `Upgraded to ${plan.name}`,
                    timestamp: new Date().toISOString(),
                    icon: 'crown'
                });
            }
            
            return true;
            
        } catch (error) {
            console.error('Upgrade error:', error);
            throw error;
        }
    }

    async downgradeToFree() {
        try {
            if (this.currentUser) {
                this.currentUser.isPro = false;
                this.currentUser.proPlan = null;
                this.currentUser.proExpiry = null;
                
                await this.storageManager.saveUser(this.currentUser);
                
                this.isProUser = false;
                this.proExpiry = null;
                
                this.emitProStatusChanged(false);
                
                await this.storageManager.logActivity({
                    type: 'pro_downgrade',
                    text: 'Downgraded to Free plan',
                    timestamp: new Date().toISOString(),
                    icon: 'user'
                });
            }
            
            return true;
            
        } catch (error) {
            console.error('Downgrade error:', error);
            throw error;
        }
    }

    async checkProStatus() {
        if (!this.currentUser || !this.isProUser) {
            return { isPro: false, expiry: null, plan: null };
        }

        // Check if PRO has expired
        if (this.proExpiry) {
            const expiryDate = new Date(this.proExpiry);
            const now = new Date();
            
            if (now > expiryDate) {
                // PRO has expired
                await this.downgradeToFree();
                return { isPro: false, expiry: null, plan: null, expired: true };
            }
        }

        return {
            isPro: true,
            expiry: this.proExpiry,
            plan: this.currentUser.proPlan,
            daysRemaining: this.getDaysRemaining()
        };
    }

    getDaysRemaining() {
        if (!this.proExpiry) return null;
        
        const expiryDate = new Date(this.proExpiry);
        const now = new Date();
        const diffTime = expiryDate - now;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        return Math.max(0, diffDays);
    }

    hideUpgradeModal() {
        if (this.paymentModal) {
            this.paymentModal.classList.remove('active');
            document.querySelector('.modal-overlay')?.classList.remove('active');
        }
    }

    showUpgradeSuccess(plan) {
        // Create success modal
        const successHTML = `
            <div class="upgrade-success-modal">
                <div class="success-icon">
                    <i class="fas fa-crown"></i>
                </div>
                <h2>Welcome to RISUN AI PRO!</h2>
                <p>Your ${plan.name} subscription is now active.</p>
                
                <div class="success-features">
                    <h3>Get Started with Your PRO Features:</h3>
                    <div class="feature-grid">
                        <div class="feature">
                            <i class="fas fa-robot"></i>
                            <span>Try Unlimited AI Chat</span>
                        </div>
                        <div class="feature">
                            <i class="fas fa-chart-line"></i>
                            <span>Explore Advanced Analytics</span>
                        </div>
                        <div class="feature">
                            <i class="fas fa-file-pdf"></i>
                            <span>Export Your First PDF</span>
                        </div>
                        <div class="feature">
                            <i class="fas fa-microphone"></i>
                            <span>Start Interview Practice</span>
                        </div>
                    </div>
                </div>
                
                <div class="success-actions">
                    <button class="btn btn-primary" id="explore-pro">
                        Explore PRO Features
                    </button>
                    <button class="btn btn-secondary" id="close-success">
                        Continue to Dashboard
                    </button>
                </div>
                
                <div class="success-note">
                    <i class="fas fa-envelope"></i>
                    <span>A receipt has been sent to your email.</span>
                </div>
            </div>
        `;

        // Show success modal
        this.showCustomModal(successHTML, 'upgrade-success');

        // Add event listeners
        setTimeout(() => {
            document.getElementById('explore-pro')?.addEventListener('click', () => {
                this.hideCustomModal();
                this.showProFeaturesTour();
            });

            document.getElementById('close-success')?.addEventListener('click', () => {
                this.hideCustomModal();
            });
        }, 100);
    }

    showProFeaturesTour() {
        const tourSteps = [
            {
                title: 'Unlimited AI Conversations',
                description: 'Chat with our AI without any limits. Get detailed career advice anytime.',
                icon: 'fas fa-comments',
                selector: '.chat-container'
            },
            {
                title: 'Advanced Analytics',
                description: 'Track your career progress with detailed insights and recommendations.',
                icon: 'fas fa-chart-line',
                selector: '.analytics-view'
            },
            {
                title: 'PDF Export',
                description: 'Save and share your career plans, resumes, and interview prep as PDFs.',
                icon: 'fas fa-file-pdf',
                selector: '.export-tools'
            },
            {
                title: 'Interview Simulator',
                description: 'Practice interviews with AI-powered feedback and scoring.',
                icon: 'fas fa-microphone',
                selector: '.interview-simulator'
            }
        ];

        // Create tour modal
        let currentStep = 0;
        
        const showStep = (step) => {
            const tourHTML = `
                <div class="pro-tour-modal">
                    <div class="tour-step">
                        <div class="step-header">
                            <div class="step-icon">
                                <i class="${tourSteps[step].icon}"></i>
                            </div>
                            <div class="step-progress">
                                Step ${step + 1} of ${tourSteps.length}
                            </div>
                        </div>
                        
                        <h3>${tourSteps[step].title}</h3>
                        <p>${tourSteps[step].description}</p>
                        
                        <div class="tour-actions">
                            ${step > 0 ? `
                                <button class="btn btn-secondary" id="tour-prev">
                                    <i class="fas fa-arrow-left"></i> Previous
                                </button>
                            ` : ''}
                            
                            ${step < tourSteps.length - 1 ? `
                                <button class="btn btn-primary" id="tour-next">
                                    Next <i class="fas fa-arrow-right"></i>
                                </button>
                            ` : `
                                <button class="btn btn-vip" id="tour-finish">
                                    <i class="fas fa-check"></i> Start Using PRO
                                </button>
                            `}
                        </div>
                    </div>
                </div>
            `;

            this.showCustomModal(tourHTML, 'pro-tour');

            // Add event listeners
            setTimeout(() => {
                document.getElementById('tour-prev')?.addEventListener('click', () => {
                    currentStep--;
                    this.hideCustomModal();
                    setTimeout(() => showStep(currentStep), 300);
                });

                document.getElementById('tour-next')?.addEventListener('click', () => {
                    currentStep++;
                    this.hideCustomModal();
                    setTimeout(() => showStep(currentStep), 300);
                });

                document.getElementById('tour-finish')?.addEventListener('click', () => {
                    this.hideCustomModal();
                    this.showNotification('Enjoy your PRO features!', 'success');
                });
            }, 100);
        };

        showStep(currentStep);
    }

    showCustomModal(content, modalId = 'custom-modal') {
        // Remove existing modal
        const existingModal = document.querySelector(`.${modalId}`);
        if (existingModal) existingModal.remove();

        // Create new modal
        const modal = document.createElement('div');
        modal.className = `modal ${modalId}`;
        modal.innerHTML = content;

        // Add to DOM and show
        document.body.appendChild(modal);
        modal.classList.add('active');
        document.querySelector('.modal-overlay')?.classList.add('active');
    }

    hideCustomModal(modalClass = 'custom-modal') {
        const modal = document.querySelector(`.${modalClass}`);
        if (modal) {
            modal.classList.remove('active');
            modal.remove();
        }
        document.querySelector('.modal-overlay')?.classList.remove('active');
    }

    // PRO Feature Implementations
    async exportToPDF(content, filename = 'risunai-export.pdf') {
        if (!this.isProUser) {
            this.showUpgradeModal();
            throw new Error('PDF export is a PRO feature');
        }

        try {
            // In production, use a PDF generation library
            // For demo, simulate PDF generation
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            // Create download
            const blob = new Blob([content], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            
            // Log activity
            await this.storageManager.logActivity({
                type: 'pdf_export',
                text: `Exported PDF: ${filename}`,
                timestamp: new Date().toISOString(),
                icon: 'file-pdf'
            });
            
            return true;
            
        } catch (error) {
            console.error('PDF export error:', error);
            throw error;
        }
    }

    async generateResumePDF(resumeData) {
        const content = `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body { font-family: Arial, sans-serif; margin: 40px; }
                    .header { text-align: center; margin-bottom: 30px; }
                    .section { margin-bottom: 20px; }
                    .section-title { font-size: 18px; font-weight: bold; margin-bottom: 10px; }
                    .item { margin-bottom: 8px; }
                </style>
            </head>
            <body>
                <div class="header">
                    <h1>${resumeData.name || 'Professional Resume'}</h1>
                    <p>${resumeData.title || ''} | ${resumeData.email || ''}</p>
                </div>
                
                ${resumeData.sections?.map(section => `
                    <div class="section">
                        <div class="section-title">${section.title}</div>
                        ${section.items?.map(item => `
                            <div class="item">${item}</div>
                        `).join('')}
                    </div>
                `).join('')}
                
                <div class="footer">
                    <p>Generated by RISUN AI PRO - ${new Date().toLocaleDateString()}</p>
                </div>
            </body>
            </html>
        `;
        
        return this.exportToPDF(content, `resume-${Date.now()}.pdf`);
    }

    async analyzeCareerWithAI(userData) {
        if (!this.isProUser) {
            this.showUpgradeModal();
            throw new Error('Advanced analytics is a PRO feature');
        }

        try {
            // Simulate advanced analysis
            const analysis = {
                score: Math.floor(Math.random() * 30) + 70,
                strengths: this.identifyStrengths(userData),
                weaknesses: this.identifyWeaknesses(userData),
                opportunities: this.identifyOpportunities(userData),
                threats: this.identifyThreats(userData),
                recommendations: this.generateRecommendations(userData),
                marketComparison: await this.compareWithMarket(userData),
                timeline: this.createDevelopmentTimeline(userData)
            };
            
            // Log activity
            await this.storageManager.logActivity({
                type: 'career_analysis',
                text: 'Completed advanced career analysis',
                timestamp: new Date().toISOString(),
                icon: 'chart-line'
            });
            
            return analysis;
            
        } catch (error) {
            console.error('Career analysis error:', error);
            throw error;
        }
    }

    identifyStrengths(userData) {
        // Mock strength identification
        return [
            'Strong technical background in relevant skills',
            'Good educational foundation',
            'Proven track record in previous roles',
            'Adaptability to new technologies'
        ];
    }

    identifyWeaknesses(userData) {
        // Mock weakness identification
        return [
            'Limited leadership experience',
            'Could improve public speaking skills',
            'Need more industry certifications',
            'Network could be expanded'
        ];
    }

    identifyOpportunities(userData) {
        // Mock opportunity identification
        return [
            'High demand for AI/ML skills',
            'Remote work opportunities increasing',
            'Industry shift towards digital transformation',
            'Growing need for data-driven decision making'
        ];
    }

    identifyThreats(userData) {
        // Mock threat identification
        return [
            'Increasing competition in tech roles',
            'Rapid technology changes require constant learning',
            'Economic uncertainty affecting hiring',
            'Automation of some job functions'
        ];
    }

    generateRecommendations(userData) {
        // Mock recommendations
        return [
            {
                priority: 'High',
                action: 'Obtain AWS/Azure certification',
                timeline: '3-6 months',
                impact: 'Increase salary potential by 20%'
            },
            {
                priority: 'Medium',
                action: 'Develop public speaking skills',
                timeline: '6-12 months',
                impact: 'Improve leadership opportunities'
            },
            {
                priority: 'Low',
                action: 'Expand professional network',
                timeline: 'Ongoing',
                impact: 'Increase job opportunities'
            }
        ];
    }

    async compareWithMarket(userData) {
        // Mock market comparison
        const marketData = await this.apiManager.getMarketData();
        
        return {
            salaryPercentile: Math.floor(Math.random() * 30) + 60,
            skillDemand: 'High',
            growthPotential: 'Above Average',
            competition: 'Moderate',
            marketTrend: 'Positive'
        };
    }

    createDevelopmentTimeline(userData) {
        // Mock development timeline
        return [
            { month: 1, goals: ['Skill assessment', 'Gap analysis', 'Learning plan'] },
            { month: 3, goals: ['Complete certification', 'Build portfolio project'] },
            { month: 6, goals: ['Apply for new roles', 'Network expansion'] },
            { month: 12, goals: ['Career transition', 'Salary negotiation'] }
        ];
    }

    async simulateInterview(role, difficulty = 'medium') {
        if (!this.isProUser) {
            this.showUpgradeModal();
            throw new Error('Interview simulator is a PRO feature');
        }

        try {
            // Get interview questions
            const questions = await this.apiManager.getInterviewQuestions(role, 'mid', 'technical');
            
            const simulation = {
                id: `interview_${Date.now()}`,
                role,
                difficulty,
                questions: questions.slice(0, 5), // Limit to 5 questions
                timer: 1800, // 30 minutes
                scoring: {
                    technical: 0,
                    communication: 0,
                    problemSolving: 0,
                    overall: 0
                },
                feedback: [],
                startedAt: new Date().toISOString()
            };
            
            // Log activity
            await this.storageManager.logActivity({
                type: 'interview_simulation',
                text: `Started interview simulation for ${role}`,
                timestamp: new Date().toISOString(),
                icon: 'microphone'
            });
            
            return simulation;
            
        } catch (error) {
            console.error('Interview simulation error:', error);
            throw error;
        }
    }

    async analyzeInterviewAnswer(question, answer, simulation) {
        // Mock analysis
        const analysis = {
            score: Math.floor(Math.random() * 30) + 70,
            feedback: [
                'Good use of technical terminology',
                'Clear explanation of thought process',
                'Could provide more specific examples',
                'Good structure in response'
            ],
            improvements: [
                'Include more metrics and numbers',
                'Connect answer to business impact',
                'Practice conciseness'
            ],
            keywords: this.extractKeywords(answer),
            timeTaken: Math.floor(Math.random() * 120) + 60 // 1-3 minutes
        };
        
        // Update simulation scoring
        simulation.scoring.technical = (simulation.scoring.technical + analysis.score) / 2;
        simulation.scoring.communication = Math.floor(Math.random() * 30) + 70;
        simulation.scoring.problemSolving = Math.floor(Math.random() * 30) + 70;
        simulation.scoring.overall = Math.floor(
            (simulation.scoring.technical + simulation.scoring.communication + simulation.scoring.problemSolving) / 3
        );
        
        simulation.feedback.push({
            question,
            answer,
            analysis,
            timestamp: new Date().toISOString()
        });
        
        return analysis;
    }

    extractKeywords(text) {
        const words = text.toLowerCase().match(/\b[a-z]{4,}\b/g) || [];
        const stopWords = new Set(['with', 'this', 'that', 'have', 'from', 'they', 'what']);
        
        const frequency = {};
        words.forEach(word => {
            if (!stopWords.has(word)) {
                frequency[word] = (frequency[word] || 0) + 1;
            }
        });
        
        return Object.entries(frequency)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
            .map(([word]) => word);
    }

    async negotiateSalary(currentSalary, targetSalary, role, location) {
        if (!this.isProUser) {
            this.showUpgradeModal();
            throw new Error('Salary negotiation tool is a PRO feature');
        }

        try {
            // Get market data
            const marketData = await this.apiManager.getSalaryData(role, location, 'mid');
            
            const negotiation = {
                current: currentSalary,
                target: targetSalary,
                marketAverage: marketData.salary,
                strategy: this.generateNegotiationStrategy(currentSalary, targetSalary, marketData),
                scripts: this.generateNegotiationScripts(role, currentSalary, targetSalary),
                counterOffers: this.generateCounterOffers(currentSalary, targetSalary),
                timeline: this.createNegotiationTimeline()
            };
            
            // Log activity
            await this.storageManager.logActivity({
                type: 'salary_negotiation',
                text: `Created salary negotiation plan for ${role}`,
                timestamp: new Date().toISOString(),
                icon: 'handshake'
            });
            
            return negotiation;
            
        } catch (error) {
            console.error('Salary negotiation error:', error);
            throw error;
        }
    }

    generateNegotiationStrategy(current, target, marketData) {
        const gap = target - current;
        const percentage = (gap / current) * 100;
        
        if (percentage <= 10) {
            return {
                approach: 'Direct and Confident',
                keyPoints: ['Market research', 'Your value proposition', 'Company budget'],
                timing: 'After offer, before acceptance',
                fallback: 'Additional benefits or bonuses'
            };
        } else if (percentage <= 25) {
            return {
                approach: 'Value-Based Negotiation',
                keyPoints: ['Quantifiable achievements', 'Future contributions', 'Industry standards'],
                timing: 'Multiple conversations',
                fallback: 'Phased increase over time'
            };
        } else {
            return {
                approach: 'Transformational Negotiation',
                keyPoints: ['Role expansion', 'Additional responsibilities', 'Performance-based increases'],
                timing: 'Extended negotiation period',
                fallback: 'Alternative compensation (equity, bonuses)'
            };
        }
    }

    generateNegotiationScripts(role, current, target) {
        return [
            {
                scenario: 'Initial Response to Offer',
                script: `"Thank you for the offer. I'm excited about the opportunity to join as a ${role}. Based on my research and experience, I was expecting a salary in the range of $${target}. Could we discuss this further?"`
            },
            {
                scenario: 'Justifying Your Value',
                script: `"In my previous role, I [specific achievement]. I believe I can bring similar value here. Given the market rate for ${role} with my experience is around $${target}, I'm confident this is a fair request."`
            },
            {
                scenario: 'Handling a Low Counter',
                script: `"I appreciate the offer. While it's below my target, I understand budget constraints. Would you consider $${Math.round((current + target) / 2)} as a compromise, or could we discuss additional benefits like [bonus, equity, extra vacation]?"`
            }
        ];
    }

    generateCounterOffers(current, target) {
        const midpoint = Math.round((current + target) / 2);
        
        return [
            {
                amount: target,
                justification: 'Market rate for the role and experience',
                confidence: 'High'
            },
            {
                amount: midpoint,
                justification: 'Reasonable compromise',
                confidence: 'Medium'
            },
            {
                amount: current * 1.1,
                justification: 'Minimum acceptable increase',
                confidence: 'Low'
            }
        ];
    }

    createNegotiationTimeline() {
        return [
            { day: 1, action: 'Research market rates' },
            { day: 2, action: 'Prepare value proposition' },
            { day: 3, action: 'Initial negotiation conversation' },
            { day: 5, action: 'Follow up if needed' },
            { day: 7, action: 'Final decision' }
        ];
    }

    async optimizeResumeWithAI(resumeText, jobDescription) {
        if (!this.isProUser) {
            this.showUpgradeModal();
            throw new Error('Resume optimization is a PRO feature');
        }

        try {
            // Analyze resume
            const analysis = await this.apiManager.analyzeResume(resumeText);
            
            // Optimize for specific job
            const optimized = await this.apiManager.optimizeResume(resumeText, jobDescription);
            
            // Generate ATS score
            const atsScore = this.calculateATSScore(optimized.optimized, jobDescription);
            
            const result = {
                original: resumeText,
                optimized: optimized.optimized,
                analysis,
                atsScore,
                changes: optimized.changes,
                scoreImprovement: optimized.scoreImprovement,
                keywords: this.extractKeywords(jobDescription),
                suggestions: this.generateResumeSuggestions(analysis, jobDescription)
            };
            
            // Log activity
            await this.storageManager.logActivity({
                type: 'resume_optimization',
                text: 'Optimized resume with AI',
                timestamp: new Date().toISOString(),
                icon: 'file-alt'
            });
            
            return result;
            
        } catch (error) {
            console.error('Resume optimization error:', error);
            throw error;
        }
    }

    calculateATSScore(resumeText, jobDescription) {
        // Simple ATS score calculation
        const jobKeywords = this.extractKeywords(jobDescription);
        const resumeKeywords = this.extractKeywords(resumeText);
        
        const matches = jobKeywords.filter(keyword => 
            resumeKeywords.some(resumeKeyword => 
                resumeKeyword.includes(keyword) || keyword.includes(resumeKeyword)
            )
        ).length;
        
        return Math.min((matches / jobKeywords.length) * 100, 100);
    }

    generateResumeSuggestions(analysis, jobDescription) {
        const suggestions = [...analysis.suggestions];
        
        // Add job-specific suggestions
        const jobKeywords = this.extractKeywords(jobDescription);
        if (jobKeywords.length > 0) {
            suggestions.push(`Include keywords: ${jobKeywords.slice(0, 3).join(', ')}`);
        }
        
        // Add formatting suggestions
        suggestions.push('Use bullet points for achievements');
        suggestions.push('Quantify results with numbers');
        suggestions.push('Keep to 1-2 pages maximum');
        
        return suggestions.slice(0, 5); // Limit to 5 suggestions
    }

    // PRO Dashboard
    getProDashboard() {
        if (!this.isProUser) {
            return null;
        }

        return {
            status: 'active',
            plan: this.currentUser?.proPlan || 'monthly',
            expiry: this.proExpiry,
            daysRemaining: this.getDaysRemaining(),
            featuresUsed: this.getFeaturesUsed(),
            valueGenerated: this.calculateValueGenerated(),
            nextRenewal: this.getNextRenewalDate(),
            usage: this.getProUsage()
        };
    }

    getFeaturesUsed() {
        // Mock feature usage
        return {
            ai_chats: Math.floor(Math.random() * 100) + 50,
            pdf_exports: Math.floor(Math.random() * 20) + 5,
            interviews: Math.floor(Math.random() * 10) + 2,
            analyses: Math.floor(Math.random() * 15) + 3,
            optimizations: Math.floor(Math.random() * 8) + 2
        };
    }

    calculateValueGenerated() {
        // Mock value calculation
        const featuresUsed = this.getFeaturesUsed();
        
        const values = {
            ai_chats: featuresUsed.ai_chats * 5, // $5 per chat
            pdf_exports: featuresUsed.pdf_exports * 20, // $20 per export
            interviews: featuresUsed.interviews * 50, // $50 per interview
            analyses: featuresUsed.analyses * 100, // $100 per analysis
            optimizations: featuresUsed.optimizations * 75 // $75 per optimization
        };
        
        return Object.values(values).reduce((sum, val) => sum + val, 0);
    }

    getNextRenewalDate() {
        if (!this.proExpiry) return null;
        
        const expiry = new Date(this.proExpiry);
        return expiry.toISOString().split('T')[0];
    }

    getProUsage() {
        // Mock usage statistics
        const days = 30;
        const usage = [];
        
        for (let i = 0; i < days; i++) {
            usage.push({
                date: new Date(Date.now() - i * 86400000).toISOString().split('T')[0],
                chats: Math.floor(Math.random() * 10) + 1,
                exports: Math.floor(Math.random() * 3),
                time: Math.floor(Math.random() * 120) + 30
            });
        }
        
        return usage.reverse();
    }

    // Event Emitters
    emitProStatusChanged(isPro) {
        const event = new CustomEvent('pro-status-changed', {
            detail: {
                isPro,
                user: this.currentUser,
                expiry: this.proExpiry,
                plan: this.currentUser?.proPlan
            }
        });
        document.dispatchEvent(event);
    }

    showNotification(message, type = 'info') {
        const event = new CustomEvent('show-notification', {
            detail: { message, type }
        });
        document.dispatchEvent(event);
    }

    // Public Methods
    getProPlans() {
        return this.proPlans;
    }

    isUserPro() {
        return this.isProUser;
    }

    getProExpiry() {
        return this.proExpiry;
    }

    async refreshProStatus() {
        await this.checkProStatus();
        return this.isProUser;
    }

    async cancelSubscription() {
        try {
            const confirmed = confirm('Are you sure you want to cancel your PRO subscription? You will lose access to PRO features at the end of your billing period.');
            
            if (!confirmed) return false;
            
            // In production, call Stripe API to cancel subscription
            // For demo, simulate cancellation
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            // Update user (keep PRO until expiry)
            this.currentUser.proCancelled = true;
            await this.storageManager.saveUser(this.currentUser);
            
            this.showNotification('Subscription cancelled. PRO features available until expiry.', 'info');
            
            return true;
            
        } catch (error) {
            console.error('Cancel subscription error:', error);
            throw error;
        }
    }

    async updateBilling(planId) {
        try {
            const plan = Object.values(this.proPlans).find(p => p.id === planId);
            if (!plan) throw new Error('Invalid plan');
            
            // In production, call Stripe API to update subscription
            // For demo, simulate update
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            this.currentUser.proPlan = planId;
            await this.storageManager.saveUser(this.currentUser);
            
            this.showNotification(`Billing updated to ${plan.name}`, 'success');
            
            return true;
            
        } catch (error) {
            console.error('Update billing error:', error);
            throw error;
        }
    }

    getInvoiceHistory() {
        // Mock invoice history
        return [
            {
                id: 'inv_001',
                date: '2024-01-15',
                amount: 19.99,
                plan: 'PRO Monthly',
                status: 'paid',
                download: '#'
            },
            {
                id: 'inv_002',
                date: '2024-02-15',
                amount: 19.99,
                plan: 'PRO Monthly',
                status: 'paid',
                download: '#'
            }
        ];
    }
}

export { ProFeatures };