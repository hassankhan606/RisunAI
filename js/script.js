// Risun AI - Main Application Script
document.addEventListener('DOMContentLoaded', function() {
    // Initialize the application
    initApp();
    
    // Play subtle hover sound on interactive elements
    const hoverSound = document.getElementById('hover-sound');
    const clickSound = document.getElementById('click-sound');
    
    // Add hover sound to interactive elements
    document.querySelectorAll('.btn, .nav-item, .prompt-card, .input-action').forEach(el => {
        el.addEventListener('mouseenter', () => {
            hoverSound.currentTime = 0;
            hoverSound.volume = 0.1;
            hoverSound.play().catch(e => console.log("Audio play failed:", e));
        });
    });
    
    // Add click sound to buttons
    document.querySelectorAll('.btn, .input-submit').forEach(el => {
        el.addEventListener('click', () => {
            clickSound.currentTime = 0;
            clickSound.volume = 0.2;
            clickSound.play().catch(e => console.log("Audio play failed:", e));
        });
    });
    
    // Initialize 3D particles background
    initParticles();
    
    // Simulate loading progress
    simulateLoading();
});

// Initialize the application
function initApp() {
    // Check if user is logged in (simulated)
    const isLoggedIn = localStorage.getItem('risun-ai-logged-in') === 'true';
    const currentPage = window.location.pathname.split('/').pop();
    
    // If not on auth pages and not logged in, redirect to login
    if (!isLoggedIn && !['login.html', 'signup.html', 'onboarding.html', ''].includes(currentPage)) {
        window.location.href = 'login.html';
        return;
    }
    
    // If logged in and on auth pages, redirect to main
    if (isLoggedIn && ['login.html', 'signup.html', 'onboarding.html'].includes(currentPage)) {
        window.location.href = 'main.html';
        return;
    }
    
    // Load appropriate page content
    loadPageContent(currentPage);
}

// Simulate loading progress
function simulateLoading() {
    const loadingScreen = document.getElementById('loading-screen');
    const progressFill = document.querySelector('.progress-fill');
    const progressText = document.querySelector('.progress-text');
    
    if (!loadingScreen) return;
    
    let progress = 0;
    const interval = setInterval(() => {
        progress += Math.random() * 15;
        if (progress > 100) {
            progress = 100;
            clearInterval(interval);
            
            // Hide loading screen after a short delay
            setTimeout(() => {
                loadingScreen.style.opacity = '0';
                loadingScreen.style.visibility = 'hidden';
            }, 500);
        }
        
        progressFill.style.width = `${progress}%`;
        progressText.textContent = `Loading... ${Math.round(progress)}%`;
    }, 150);
}

// Load page content dynamically
function loadPageContent(page) {
    const appContainer = document.getElementById('app-container');
    
    switch(page) {
        case 'login.html':
        case '':
            loadLoginPage(appContainer);
            break;
        case 'signup.html':
            loadSignupPage(appContainer);
            break;
        case 'onboarding.html':
            loadOnboardingPage(appContainer);
            break;
        case 'main.html':
            loadMainPage(appContainer);
            break;
        default:
            loadLoginPage(appContainer);
    }
}

// Load login page
function loadLoginPage(container) {
    container.innerHTML = `
        <div class="auth-container">
            <div class="auth-card">
                <div class="auth-header">
                    <div class="auth-logo">
                        <div class="auth-logo-icon">
                            <i class="fas fa-brain"></i>
                        </div>
                        <span class="auth-logo-text">Risun AI</span>
                    </div>
                    <h1>Welcome Back</h1>
                    <p>Sign in to continue your AI journey</p>
                </div>
                
                <form class="auth-form" id="login-form">
                    <div class="form-group">
                        <label class="form-label" for="email">
                            <i class="fas fa-envelope"></i> Email Address
                        </label>
                        <input type="email" class="form-control" id="email" placeholder="you@example.com" required>
                    </div>
                    
                    <div class="form-group">
                        <label class="form-label" for="password">
                            <i class="fas fa-lock"></i> Password
                        </label>
                        <input type="password" class="form-control" id="password" placeholder="Enter your password" required>
                    </div>
                    
                    <div class="d-flex justify-content-between align-items-center mb-4">
                        <div class="form-check">
                            <input type="checkbox" class="form-check-input" id="remember-me">
                            <label class="form-check-label" for="remember-me">Remember me</label>
                        </div>
                        <a href="#" class="text-primary text-decoration-none">Forgot password?</a>
                    </div>
                    
                    <button type="submit" class="btn btn-primary w-100 mb-3">
                        <i class="fas fa-sign-in-alt me-2"></i> Sign In
                    </button>
                    
                    <button type="button" class="btn btn-outline w-100" id="demo-login">
                        <i class="fas fa-rocket me-2"></i> Try Demo Account
                    </button>
                </form>
                
                <div class="auth-footer">
                    <p>Don't have an account? <a href="signup.html">Sign up now</a></p>
                </div>
            </div>
        </div>
    `;
    
    // Add form submission handler
    document.getElementById('login-form').addEventListener('submit', function(e) {
        e.preventDefault();
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        
        // Simulate login process
        simulateLogin(email, password);
    });
    
    // Add demo login handler
    document.getElementById('demo-login').addEventListener('click', function() {
        document.getElementById('email').value = 'demo@risun.ai';
        document.getElementById('password').value = 'password123';
        simulateLogin('demo@risun.ai', 'password123');
    });
}

// Load signup page
function loadSignupPage(container) {
    container.innerHTML = `
        <div class="auth-container">
            <div class="auth-card">
                <div class="auth-header">
                    <div class="auth-logo">
                        <div class="auth-logo-icon">
                            <i class="fas fa-brain"></i>
                        </div>
                        <span class="auth-logo-text">Risun AI</span>
                    </div>
                    <h1>Create Account</h1>
                    <p>Join the future of AI intelligence</p>
                </div>
                
                <form class="auth-form" id="signup-form">
                    <div class="row">
                        <div class="col-md-6">
                            <div class="form-group">
                                <label class="form-label" for="first-name">
                                    <i class="fas fa-user"></i> First Name
                                </label>
                                <input type="text" class="form-control" id="first-name" placeholder="John" required>
                            </div>
                        </div>
                        <div class="col-md-6">
                            <div class="form-group">
                                <label class="form-label" for="last-name">
                                    <i class="fas fa-user"></i> Last Name
                                </label>
                                <input type="text" class="form-control" id="last-name" placeholder="Doe" required>
                            </div>
                        </div>
                    </div>
                    
                    <div class="form-group">
                        <label class="form-label" for="signup-email">
                            <i class="fas fa-envelope"></i> Email Address
                        </label>
                        <input type="email" class="form-control" id="signup-email" placeholder="you@example.com" required>
                    </div>
                    
                    <div class="form-group">
                        <label class="form-label" for="signup-password">
                            <i class="fas fa-lock"></i> Password
                        </label>
                        <input type="password" class="form-control" id="signup-password" placeholder="Create a strong password" required>
                        <small class="form-text text-muted">At least 8 characters with numbers and symbols</small>
                    </div>
                    
                    <div class="form-group">
                        <label class="form-label" for="confirm-password">
                            <i class="fas fa-lock"></i> Confirm Password
                        </label>
                        <input type="password" class="form-control" id="confirm-password" placeholder="Confirm your password" required>
                    </div>
                    
                    <div class="form-check mb-4">
                        <input type="checkbox" class="form-check-input" id="terms" required>
                        <label class="form-check-label" for="terms">
                            I agree to the <a href="#" class="text-primary">Terms of Service</a> and <a href="#" class="text-primary">Privacy Policy</a>
                        </label>
                    </div>
                    
                    <button type="submit" class="btn btn-primary w-100 mb-3">
                        <i class="fas fa-user-plus me-2"></i> Create Account
                    </button>
                    
                    <div class="auth-footer">
                        <p>Already have an account? <a href="login.html">Sign in</a></p>
                    </div>
                </form>
            </div>
        </div>
    `;
    
    // Add form submission handler
    document.getElementById('signup-form').addEventListener('submit', function(e) {
        e.preventDefault();
        const firstName = document.getElementById('first-name').value;
        const lastName = document.getElementById('last-name').value;
        const email = document.getElementById('signup-email').value;
        const password = document.getElementById('signup-password').value;
        const confirmPassword = document.getElementById('confirm-password').value;
        
        if (password !== confirmPassword) {
            alert('Passwords do not match');
            return;
        }
        
        // Simulate signup process
        simulateSignup(firstName, lastName, email, password);
    });
}

// Load onboarding page
function loadOnboardingPage(container) {
    container.innerHTML = `
        <div class="onboarding-container">
            <div class="onboarding-card">
                <div class="onboarding-header">
                    <div class="onboarding-progress">
                        <div class="progress-step active" data-step="1">
                            <div class="step-number">1</div>
                            <span class="step-label">Welcome</span>
                        </div>
                        <div class="progress-step" data-step="2">
                            <div class="step-number">2</div>
                            <span class="step-label">Preferences</span>
                        </div>
                        <div class="progress-step" data-step="3">
                            <div class="step-number">3</div>
                            <span class="step-label">Customization</span>
                        </div>
                        <div class="progress-step" data-step="4">
                            <div class="step-number">4</div>
                            <span class="step-label">Complete</span>
                        </div>
                    </div>
                </div>
                
                <div class="onboarding-content">
                    <div class="onboarding-slide active" data-slide="1">
                        <div class="onboarding-icon">
                            <i class="fas fa-rocket"></i>
                        </div>
                        <h2>Welcome to Risun AI</h2>
                        <p>Experience the future of artificial intelligence. Our next-generation platform combines cutting-edge technology with intuitive design to deliver unparalleled AI capabilities.</p>
                    </div>
                    
                    <div class="onboarding-slide" data-slide="2">
                        <div class="onboarding-icon">
                            <i class="fas fa-cogs"></i>
                        </div>
                        <h2>Set Your Preferences</h2>
                        <p>Tell us about your interests and how you plan to use Risun AI. This helps us personalize your experience and provide more relevant responses.</p>
                        
                        <div class="preferences-list mt-4">
                            <div class="form-check mb-3">
                                <input class="form-check-input" type="checkbox" id="pref-research">
                                <label class="form-check-label" for="pref-research">
                                    <i class="fas fa-search me-2"></i> Research & Analysis
                                </label>
                            </div>
                            <div class="form-check mb-3">
                                <input class="form-check-input" type="checkbox" id="pref-creative">
                                <label class="form-check-label" for="pref-creative">
                                    <i class="fas fa-paint-brush me-2"></i> Creative Writing
                                </label>
                            </div>
                            <div class="form-check mb-3">
                                <input class="form-check-input" type="checkbox" id="pref-code">
                                <label class="form-check-label" for="pref-code">
                                    <i class="fas fa-code me-2"></i> Coding & Development
                                </label>
                            </div>
                            <div class="form-check">
                                <input class="form-check-input" type="checkbox" id="pref-learning">
                                <label class="form-check-label" for="pref-learning">
                                    <i class="fas fa-graduation-cap me-2"></i> Learning & Education
                                </label>
                            </div>
                        </div>
                    </div>
                    
                    <div class="onboarding-slide" data-slide="3">
                        <div class="onboarding-icon">
                            <i class="fas fa-palette"></i>
                        </div>
                        <h2>Customize Your Experience</h2>
                        <p>Choose your preferred interface theme and response style. You can always change these settings later.</p>
                        
                        <div class="theme-selection mt-4">
                            <div class="row">
                                <div class="col-md-6 mb-3">
                                    <div class="theme-option active" data-theme="dark">
                                        <div class="theme-preview dark-theme-preview"></div>
                                        <div class="theme-name">Dark Mountain</div>
                                    </div>
                                </div>
                                <div class="col-md-6 mb-3">
                                    <div class="theme-option" data-theme="light">
                                        <div class="theme-preview light-theme-preview"></div>
                                        <div class="theme-name">Sun Rising</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="onboarding-slide" data-slide="4">
                        <div class="onboarding-icon">
                            <i class="fas fa-check-circle"></i>
                        </div>
                        <h2>You're All Set!</h2>
                        <p>Your Risun AI experience is now personalized and ready to go. Start exploring the limitless possibilities of next-generation AI.</p>
                        
                        <div class="completion-animation mt-4">
                            <div class="spinner-border text-primary" role="status">
                                <span class="visually-hidden">Loading...</span>
                            </div>
                            <p class="mt-3">Finalizing your setup...</p>
                        </div>
                    </div>
                </div>
                
                <div class="onboarding-footer">
                    <button class="btn btn-outline" id="prev-btn" disabled>
                        <i class="fas fa-arrow-left me-2"></i> Previous
                    </button>
                    <button class="btn btn-primary" id="next-btn">
                        Next <i class="fas fa-arrow-right ms-2"></i>
                    </button>
                </div>
            </div>
        </div>
    `;
    
    // Initialize onboarding functionality
    initOnboarding();
}

// Load main application page
function loadMainPage(container) {
    container.innerHTML = `
        <div class="main-app">
            <!-- Sidebar -->
            <div class="sidebar" id="sidebar">
                <div class="sidebar-header">
                    <div class="sidebar-logo">
                        <div class="sidebar-logo-icon">
                            <i class="fas fa-brain"></i>
                        </div>
                        <span class="sidebar-logo-text">Risun AI</span>
                    </div>
                </div>
                
                <div class="sidebar-nav">
                    <a href="#" class="nav-item active" data-section="chat">
                        <i class="fas fa-comment-dots"></i>
                        <span class="nav-label">Chat</span>
                    </a>
                    <a href="#" class="nav-item" data-section="news">
                        <i class="fas fa-newspaper"></i>
                        <span class="nav-label">News & Facts</span>
                        <span class="nav-badge">New</span>
                    </a>
                    <a href="#" class="nav-item" data-section="settings">
                        <i class="fas fa-cog"></i>
                        <span class="nav-label">Settings</span>
                    </a>
                    <a href="#" class="nav-item" data-section="profile">
                        <i class="fas fa-user"></i>
                        <span class="nav-label">Profile</span>
                    </a>
                    
                    <div class="mt-4">
                        <div class="nav-label mb-2" style="color: var(--text-secondary); font-size: 0.9rem;">RECENT CHATS</div>
                        <a href="#" class="nav-item">
                            <i class="fas fa-robot"></i>
                            <span class="nav-label">Future of AI Ethics</span>
                        </a>
                        <a href="#" class="nav-item">
                            <i class="fas fa-chart-line"></i>
                            <span class="nav-label">Market Analysis Q4</span>
                        </a>
                        <a href="#" class="nav-item">
                            <i class="fas fa-code"></i>
                            <span class="nav-label">React Optimization</span>
                        </a>
                    </div>
                </div>
                
                <div class="sidebar-footer">
                    <div class="user-profile">
                        <div class="user-avatar">
                            <span>JD</span>
                        </div>
                        <div class="user-info">
                            <h4>John Doe</h4>
                            <p>Premium User</p>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- Main Content -->
            <div class="main-content">
                <!-- Top Bar -->
                <div class="top-bar">
                    <div class="d-flex align-items-center">
                        <div class="mobile-menu-toggle" id="mobile-menu-toggle">
                            <i class="fas fa-bars"></i>
                        </div>
                        <div class="search-bar">
                            <i class="fas fa-search"></i>
                            <input type="text" placeholder="Ask Risun AI anything...">
                        </div>
                    </div>
                    
                    <div class="top-actions">
                        <div class="theme-toggle" id="theme-toggle">
                            <div class="toggle-slider"></div>
                        </div>
                        
                        <div class="notification-btn" id="notification-btn">
                            <i class="fas fa-bell"></i>
                            <span class="notification-badge">3</span>
                        </div>
                    </div>
                </div>
                
                <!-- Chat Section (Default) -->
                <div class="chat-container" id="chat-section">
                    <div class="chat-welcome">
                        <h1>How can I help you today?</h1>
                        <p>I'm Risun AI, your next-generation intelligence assistant. I can help with research, creative projects, coding, analysis, and much more.</p>
                        
                        <div class="chat-prompts">
                            <div class="prompt-card" data-prompt="Explain quantum computing in simple terms">
                                <div class="prompt-icon">
                                    <i class="fas fa-atom"></i>
                                </div>
                                <h4>Quantum Computing</h4>
                                <p>Explain quantum computing in simple terms</p>
                            </div>
                            
                            <div class="prompt-card" data-prompt="Write a creative story about a future where AI and humans coexist">
                                <div class="prompt-icon">
                                    <i class="fas fa-book-open"></i>
                                </div>
                                <h4>Creative Story</h4>
                                <p>Write a creative story about AI-human coexistence</p>
                            </div>
                            
                            <div class="prompt-card" data-prompt="Generate a React component for a futuristic dashboard">
                                <div class="prompt-icon">
                                    <i class="fas fa-code"></i>
                                </div>
                                <h4>React Component</h4>
                                <p>Generate a React component for a futuristic dashboard</p>
                            </div>
                            
                            <div class="prompt-card" data-prompt="Analyze the latest trends in renewable energy">
                                <div class="prompt-icon">
                                    <i class="fas fa-chart-line"></i>
                                </div>
                                <h4>Market Analysis</h4>
                                <p>Analyze the latest trends in renewable energy</p>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Chat Messages -->
                    <div class="chat-messages" id="chat-messages">
                        <!-- Messages will be added here dynamically -->
                    </div>
                    
                    <!-- Chat Input -->
                    <div class="chat-input-container">
                        <div class="chat-input">
                            <div class="input-actions">
                                <div class="input-action">
                                    <i class="fas fa-plus"></i>
                                </div>
                                <div class="input-action">
                                    <i class="fas fa-image"></i>
                                </div>
                                <div class="input-action">
                                    <i class="fas fa-music"></i>
                                </div>
                            </div>
                            
                            <div class="input-field">
                                <textarea id="message-input" placeholder="Message Risun AI..."></textarea>
                            </div>
                            
                            <button class="input-submit" id="send-message">
                                <i class="fas fa-paper-plane"></i>
                            </button>
                        </div>
                    </div>
                </div>
                
                <!-- News Section -->
                <div class="news-container" id="news-section" style="display: none;">
                    <div class="news-header">
                        <h2>Today's News & Facts</h2>
                        <button class="btn btn-primary" id="refresh-news">
                            <i class="fas fa-sync-alt me-2"></i> Refresh
                        </button>
                    </div>
                    
                    <div class="news-grid" id="news-grid">
                        <!-- News cards will be loaded here via API -->
                        <div class="text-center py-5">
                            <div class="spinner-border text-primary" role="status">
                                <span class="visually-hidden">Loading news...</span>
                            </div>
                            <p class="mt-3">Loading today's news...</p>
                        </div>
                    </div>
                </div>
                
                <!-- Settings Section -->
                <div class="settings-container" id="settings-section" style="display: none;">
                    <div class="section-header">
                        <h1>Settings</h1>
                        <p>Customize your Risun AI experience</p>
                    </div>
                    
                    <div class="settings-card">
                        <h3><i class="fas fa-user-cog"></i> Account Settings</h3>
                        
                        <div class="setting-item">
                            <div class="setting-info">
                                <h4>Personal Information</h4>
                                <p>Update your name, email, and profile details</p>
                            </div>
                            <button class="btn btn-outline">Edit</button>
                        </div>
                        
                        <div class="setting-item">
                            <div class="setting-info">
                                <h4>Subscription Plan</h4>
                                <p>You're currently on the Premium plan</p>
                            </div>
                            <button class="btn btn-outline">Manage</button>
                        </div>
                        
                        <div class="setting-item">
                            <div class="setting-info">
                                <h4>Privacy & Security</h4>
                                <p>Manage your data and security settings</p>
                            </div>
                            <button class="btn btn-outline">Configure</button>
                        </div>
                    </div>
                    
                    <div class="settings-card">
                        <h3><i class="fas fa-palette"></i> Appearance</h3>
                        
                        <div class="setting-item">
                            <div class="setting-info">
                                <h4>Theme</h4>
                                <p>Switch between Dark Mountain and Sun Rising themes</p>
                            </div>
                            <div class="theme-toggle">
                                <div class="toggle-slider"></div>
                            </div>
                        </div>
                        
                        <div class="setting-item">
                            <div class="setting-info">
                                <h4>Animation Intensity</h4>
                                <p>Control the level of animations in the interface</p>
                            </div>
                            <select class="form-select" style="width: 150px;">
                                <option>High</option>
                                <option selected>Medium</option>
                                <option>Low</option>
                                <option>None</option>
                            </select>
                        </div>
                    </div>
                    
                    <div class="settings-card">
                        <h3><i class="fas fa-robot"></i> AI Preferences</h3>
                        
                        <div class="setting-item">
                            <div class="setting-info">
                                <h4>Response Style</h4>
                                <p>Choose how formal or casual AI responses should be</p>
                            </div>
                            <select class="form-select" style="width: 150px;">
                                <option>Professional</option>
                                <option selected>Balanced</option>
                                <option>Creative</option>
                                <option>Concise</option>
                            </select>
                        </div>
                        
                        <div class="setting-item">
                            <div class="setting-info">
                                <h4>Knowledge Cut-off</h4>
                                <p>Set how recent information should be</p>
                            </div>
                            <select class="form-select" style="width: 150px;">
                                <option>Real-time</option>
                                <option selected>Last 6 months</option>
                                <option>Last year</option>
                                <option>All time</option>
                            </select>
                        </div>
                    </div>
                </div>
                
                <!-- Profile Section -->
                <div class="profile-container" id="profile-section" style="display: none;">
                    <div class="section-header">
                        <h1>My Profile</h1>
                        <p>Manage your account and preferences</p>
                    </div>
                    
                    <div class="profile-card">
                        <h3><i class="fas fa-user-circle"></i> Profile Information</h3>
                        
                        <div class="row mb-4">
                            <div class="col-md-3 text-center">
                                <div class="user-avatar-large mx-auto mb-3">
                                    <span>JD</span>
                                </div>
                                <button class="btn btn-outline btn-sm">Change Photo</button>
                            </div>
                            <div class="col-md-9">
                                <div class="row">
                                    <div class="col-md-6 mb-3">
                                        <label class="form-label">First Name</label>
                                        <input type="text" class="form-control" value="John">
                                    </div>
                                    <div class="col-md-6 mb-3">
                                        <label class="form-label">Last Name</label>
                                        <input type="text" class="form-control" value="Doe">
                                    </div>
                                    <div class="col-md-12 mb-3">
                                        <label class="form-label">Email Address</label>
                                        <input type="email" class="form-control" value="john.doe@example.com">
                                    </div>
                                    <div class="col-md-12 mb-3">
                                        <label class="form-label">Bio</label>
                                        <textarea class="form-control" rows="3">AI enthusiast and futurist. Exploring the boundaries of human-machine collaboration.</textarea>
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        <button class="btn btn-primary">Save Changes</button>
                    </div>
                    
                    <div class="profile-card">
                        <h3><i class="fas fa-chart-bar"></i> Usage Statistics</h3>
                        
                        <div class="row">
                            <div class="col-md-4 text-center mb-3">
                                <div class="stat-value">1,247</div>
                                <div class="stat-label">Total Queries</div>
                            </div>
                            <div class="col-md-4 text-center mb-3">
                                <div class="stat-value">89%</div>
                                <div class="stat-label">Satisfaction Rate</div>
                            </div>
                            <div class="col-md-4 text-center mb-3">
                                <div class="stat-value">42</div>
                                <div class="stat-label">Saved Chats</div>
                            </div>
                        </div>
                        
                        <div class="mt-4">
                            <h5>Most Used Features</h5>
                            <div class="progress mb-2" style="height: 8px;">
                                <div class="progress-bar" role="progressbar" style="width: 75%"></div>
                            </div>
                            <small>Research & Analysis</small>
                            
                            <div class="progress mb-2" style="height: 8px;">
                                <div class="progress-bar" role="progressbar" style="width: 60%"></div>
                            </div>
                            <small>Creative Writing</small>
                            
                            <div class="progress mb-2" style="height: 8px;">
                                <div class="progress-bar" role="progressbar" style="width: 45%"></div>
                            </div>
                            <small>Code Generation</small>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Initialize main application functionality
    initMainApp();
}

// Initialize onboarding functionality
function initOnboarding() {
    const nextBtn = document.getElementById('next-btn');
    const prevBtn = document.getElementById('prev-btn');
    const progressSteps = document.querySelectorAll('.progress-step');
    const slides = document.querySelectorAll('.onboarding-slide');
    const themeOptions = document.querySelectorAll('.theme-option');
    
    let currentSlide = 1;
    const totalSlides = slides.length;
    
    // Update progress steps
    function updateProgress() {
        progressSteps.forEach(step => {
            const stepNum = parseInt(step.dataset.step);
            
            step.classList.remove('active', 'completed');
            
            if (stepNum < currentSlide) {
                step.classList.add('completed');
            } else if (stepNum === currentSlide) {
                step.classList.add('active');
            }
        });
    }
    
    // Show current slide
    function showSlide(slideNum) {
        slides.forEach(slide => {
            slide.classList.remove('active');
            if (parseInt(slide.dataset.slide) === slideNum) {
                slide.classList.add('active');
            }
        });
        
        // Update buttons
        prevBtn.disabled = slideNum === 1;
        
        if (slideNum === totalSlides) {
            nextBtn.innerHTML = 'Complete <i class="fas fa-check ms-2"></i>';
        } else {
            nextBtn.innerHTML = 'Next <i class="fas fa-arrow-right ms-2"></i>';
        }
        
        // Update progress
        updateProgress();
    }
    
    // Next button click
    nextBtn.addEventListener('click', function() {
        if (currentSlide < totalSlides) {
            currentSlide++;
            showSlide(currentSlide);
            
            // If last slide, simulate completion
            if (currentSlide === totalSlides) {
                setTimeout(() => {
                    document.querySelector('.completion-animation').innerHTML = `
                        <div class="text-success">
                            <i class="fas fa-check-circle fa-3x"></i>
                        </div>
                        <p class="mt-3 fw-bold">Setup Complete!</p>
                    `;
                    
                    // Redirect to main page after a delay
                    setTimeout(() => {
                        localStorage.setItem('risun-ai-logged-in', 'true');
                        window.location.href = 'main.html';
                    }, 1500);
                }, 1000);
            }
        }
    });
    
    // Previous button click
    prevBtn.addEventListener('click', function() {
        if (currentSlide > 1) {
            currentSlide--;
            showSlide(currentSlide);
        }
    });
    
    // Theme selection
    themeOptions.forEach(option => {
        option.addEventListener('click', function() {
            const theme = this.dataset.theme;
            
            themeOptions.forEach(opt => opt.classList.remove('active'));
            this.classList.add('active');
            
            // Apply theme
            document.body.className = `theme-${theme}`;
            document.body.setAttribute('data-theme', theme);
            localStorage.setItem('risun-ai-theme', theme);
        });
    });
    
    // Initialize with first slide
    showSlide(1);
}

// Initialize main application functionality
function initMainApp() {
    // Mobile menu toggle
    const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
    const sidebar = document.getElementById('sidebar');
    
    if (mobileMenuToggle) {
        mobileMenuToggle.addEventListener('click', function() {
            sidebar.classList.toggle('active');
        });
    }
    
    // Theme toggle
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', function() {
            this.classList.toggle('active');
            
            const currentTheme = document.body.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            
            document.body.className = `theme-${newTheme}`;
            document.body.setAttribute('data-theme', newTheme);
            localStorage.setItem('risun-ai-theme', newTheme);
        });
    }
    
    // Navigation between sections
    const navItems = document.querySelectorAll('.nav-item');
    const sections = {
        'chat': document.getElementById('chat-section'),
        'news': document.getElementById('news-section'),
        'settings': document.getElementById('settings-section'),
        'profile': document.getElementById('profile-section')
    };
    
    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const section = this.dataset.section;
            
            // Update active nav item
            navItems.forEach(nav => nav.classList.remove('active'));
            this.classList.add('active');
            
            // Show selected section, hide others
            Object.keys(sections).forEach(key => {
                if (sections[key]) {
                    sections[key].style.display = key === section ? 'flex' : 'none';
                    
                    if (key === 'news' && section === 'news') {
                        // Load news when news section is shown
                        loadNews();
                    }
                }
            });
            
            // Close sidebar on mobile
            if (window.innerWidth < 992) {
                sidebar.classList.remove('active');
            }
        });
    });
    
    // Chat functionality
    const messageInput = document.getElementById('message-input');
    const sendMessageBtn = document.getElementById('send-message');
    const chatMessages = document.getElementById('chat-messages');
    const promptCards = document.querySelectorAll('.prompt-card');
    
    // Send message function
    function sendMessage() {
        const message = messageInput.value.trim();
        if (!message) return;
        
        // Add user message
        addMessage(message, 'user');
        
        // Clear input
        messageInput.value = '';
        
        // Disable send button while processing
        sendMessageBtn.disabled = true;
        
        // Simulate AI thinking
        setTimeout(() => {
            // Generate AI response
            generateAIResponse(message);
            sendMessageBtn.disabled = false;
        }, 1000 + Math.random() * 1000);
    }
    
    // Add message to chat
    function addMessage(text, sender) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}`;
        
        const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        
        messageDiv.innerHTML = `
            <div class="message-avatar">
                ${sender === 'user' ? 'U' : '<i class="fas fa-brain"></i>'}
            </div>
            <div class="message-content">
                <div class="message-text">${text}</div>
                <div class="message-time">${time}</div>
            </div>
        `;
        
        chatMessages.appendChild(messageDiv);
        
        // Scroll to bottom
        chatMessages.scrollTop = chatMessages.scrollHeight;
        
        // Add animation
        messageDiv.style.animation = 'slideIn 0.3s ease';
    }
    
    // Generate AI response
    function generateAIResponse(userMessage) {
        // Simulate AI processing
        const responses = [
            `I understand you're asking about "${userMessage}". Based on my analysis, this is a fascinating topic in the realm of next-generation AI systems. The key insights suggest that we're moving toward more adaptive, contextual intelligence that can understand nuanced human needs.`,
            `That's an excellent question about "${userMessage}". The current research indicates significant breakthroughs in neural architecture optimization, particularly with transformer models that can process multiple modalities simultaneously.`,
            `Regarding "${userMessage}", the data suggests we're entering a new era of human-AI collaboration. The most promising developments focus on enhancing interpretability while maintaining computational efficiency.`,
            `I've analyzed your query about "${userMessage}". The consensus among leading researchers points toward decentralized AI systems that can learn continuously from diverse data streams while preserving privacy.`
        ];
        
        const randomResponse = responses[Math.floor(Math.random() * responses.length)];
        
        // Simulate typing effect
        simulateTyping(randomResponse);
    }
    
    // Simulate typing effect for AI response
    function simulateTyping(text) {
        const typingIndicator = document.createElement('div');
        typingIndicator.className = 'message ai';
        typingIndicator.innerHTML = `
            <div class="message-avatar">
                <i class="fas fa-brain"></i>
            </div>
            <div class="message-content">
                <div class="message-text typing-indicator">
                    <span></span><span></span><span></span>
                </div>
            </div>
        `;
        
        chatMessages.appendChild(typingIndicator);
        chatMessages.scrollTop = chatMessages.scrollHeight;
        
        // Remove typing indicator after delay and show actual response
        setTimeout(() => {
            typingIndicator.remove();
            addMessage(text, 'ai');
        }, 1500);
    }
    
    // Send message on button click
    if (sendMessageBtn) {
        sendMessageBtn.addEventListener('click', sendMessage);
    }
    
    // Send message on Enter key (but allow Shift+Enter for new line)
    if (messageInput) {
        messageInput.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
            }
        });
    }
    
    // Prompt card clicks
    promptCards.forEach(card => {
        card.addEventListener('click', function() {
            const prompt = this.dataset.prompt;
            messageInput.value = prompt;
            messageInput.focus();
        });
    });
    
    // Load news on page load
    loadNews();
    
    // Refresh news button
    const refreshNewsBtn = document.getElementById('refresh-news');
    if (refreshNewsBtn) {
        refreshNewsBtn.addEventListener('click', loadNews);
    }
    
    // Apply saved theme
    const savedTheme = localStorage.getItem('risun-ai-theme') || 'dark';
    document.body.className = `theme-${savedTheme}`;
    document.body.setAttribute('data-theme', savedTheme);
    
    if (themeToggle) {
        if (savedTheme === 'light') {
            themeToggle.classList.add('active');
        }
    }
}

// Load news from Wikipedia API
async function loadNews() {
    const newsGrid = document.getElementById('news-grid');
    if (!newsGrid) return;
    
    newsGrid.innerHTML = `
        <div class="text-center py-5">
            <div class="spinner-border text-primary" role="status">
                <span class="visually-hidden">Loading news...</span>
            </div>
            <p class="mt-3">Loading today's news...</p>
        </div>
    `;
    
    try {
        // In a real app, this would fetch from Wikipedia API
        // For demo purposes, we'll simulate with static data
        setTimeout(() => {
            const newsData = [
                {
                    category: "Technology",
                    title: "Breakthrough in Quantum Computing Achieves 99.9% Qubit Stability",
                    excerpt: "Researchers have demonstrated a new error-correction method that significantly improves quantum bit stability, bringing practical quantum computers closer to reality.",
                    image: "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80"
                },
                {
                    category: "Science",
                    title: "NASA Discovers Earth-like Exoplanet in Habitable Zone of Nearby Star",
                    excerpt: "The newly discovered planet, named Kepler-452f, shows promising signs of liquid water and an atmosphere that could potentially support life.",
                    image: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80"
                },
                {
                    category: "AI Research",
                    title: "New Neural Network Architecture Mimics Human Brain's Efficiency",
                    excerpt: "Scientists have developed an AI model that processes information with unprecedented efficiency, using 100x less energy than current models.",
                    image: "https://images.unsplash.com/photo-1555949963-aa79dcee981c?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80"
                },
                {
                    category: "Environment",
                    title: "Global Carbon Emissions Decline for Second Consecutive Year",
                    excerpt: "Renewable energy adoption and improved efficiency have led to a 3.2% reduction in global carbon emissions, exceeding climate targets.",
                    image: "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80"
                },
                {
                    category: "Health",
                    title: "AI-Powered Drug Discovery Identifies Potential Alzheimer's Treatment",
                    excerpt: "Machine learning algorithms have identified a compound that shows promise in reversing cognitive decline in early-stage Alzheimer's patients.",
                    image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80"
                },
                {
                    category: "Space",
                    title: "Private Space Company Announces First Commercial Lunar Base by 2030",
                    excerpt: "The ambitious plan includes a permanently occupied lunar station that will serve as a launchpad for deeper space exploration.",
                    image: "https://images.unsplash.com/photo-1446776653964-20c1d3a81b06?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80"
                }
            ];
            
            newsGrid.innerHTML = '';
            
            newsData.forEach(news => {
                const newsCard = document.createElement('div');
                newsCard.className = 'news-card';
                newsCard.innerHTML = `
                    <div class="news-image">
                        <img src="${news.image}" alt="${news.title}">
                    </div>
                    <div class="news-content">
                        <span class="news-category">${news.category}</span>
                        <h3 class="news-title">${news.title}</h3>
                        <p class="news-excerpt">${news.excerpt}</p>
                        <div class="news-footer">
                            <span>2 hours ago</span>
                            <span><i class="fas fa-share-alt me-1"></i> Share</span>
                        </div>
                    </div>
                `;
                
                newsGrid.appendChild(newsCard);
            });
        }, 1000);
    } catch (error) {
        console.error('Error loading news:', error);
        newsGrid.innerHTML = `
            <div class="text-center py-5">
                <i class="fas fa-exclamation-triangle fa-2x text-warning mb-3"></i>
                <p>Unable to load news at this time. Please try again later.</p>
            </div>
        `;
    }
}

// Initialize 3D particles background
function initParticles() {
    const container = document.getElementById('particles');
    if (!container) return;
    
    // Create canvas for particles
    const canvas = document.createElement('canvas');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    container.appendChild(canvas);
    
    const ctx = canvas.getContext('2d');
    const particles = [];
    const particleCount = 50;
    
    // Particle class
    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 2 + 0.5;
            this.speedX = Math.random() * 0.5 - 0.25;
            this.speedY = Math.random() * 0.5 - 0.25;
            this.color = `rgba(${Math.floor(Math.random() * 100 + 155)}, ${Math.floor(Math.random() * 100 + 155)}, 255, ${Math.random() * 0.5 + 0.1})`;
        }
        
        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            
            if (this.x > canvas.width) this.x = 0;
            else if (this.x < 0) this.x = canvas.width;
            
            if (this.y > canvas.height) this.y = 0;
            else if (this.y < 0) this.y = canvas.height;
        }
        
        draw() {
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    
    // Create particles
    for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
    }
    
    // Connect particles with lines
    function connectParticles() {
        const maxDistance = 100;
        
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < maxDistance) {
                    ctx.strokeStyle = `rgba(99, 102, 241, ${0.2 * (1 - distance / maxDistance)})`;
                    ctx.lineWidth = 0.5;
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.stroke();
                }
            }
        }
    }
    
    // Animation loop
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        particles.forEach(particle => {
            particle.update();
            particle.draw();
        });
        
        connectParticles();
        requestAnimationFrame(animate);
    }
    
    // Handle window resize
    window.addEventListener('resize', function() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    });
    
    // Start animation
    animate();
}

// Simulate login process
function simulateLogin(email, password) {
    // Show loading state
    const submitBtn = document.querySelector('#login-form button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i> Signing In...';
    submitBtn.disabled = true;
    
    // Simulate API call
    setTimeout(() => {
        // For demo purposes, always succeed
        localStorage.setItem('risun-ai-logged-in', 'true');
        localStorage.setItem('risun-ai-user-email', email);
        
        // Redirect to onboarding
        window.location.href = 'onboarding.html';
    }, 1500);
}

// Simulate signup process
function simulateSignup(firstName, lastName, email, password) {
    // Show loading state
    const submitBtn = document.querySelector('#signup-form button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i> Creating Account...';
    submitBtn.disabled = true;
    
    // Simulate API call
    setTimeout(() => {
        // For demo purposes, always succeed
        localStorage.setItem('risun-ai-logged-in', 'true');
        localStorage.setItem('risun-ai-user-email', email);
        localStorage.setItem('risun-ai-user-name', `${firstName} ${lastName}`);
        
        // Redirect to onboarding
        window.location.href = 'onboarding.html';
    }, 1500);
}