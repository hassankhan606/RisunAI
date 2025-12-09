// Risun AI - Authentication System
// Secure, Futuristic Authentication with Biometrics

class Authentication {
    constructor() {
        this.apiBase = 'https://api.risun.ai/v1';
        this.isAuthenticated = this.checkAuthStatus();
        this.init();
    }
    
    init() {
        // Initialize biometric authentication if available
        this.initBiometricAuth();
        
        // Handle login form submission
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        }
        
        // Handle social logins
        this.initSocialLogins();
        
        // Auto-login if remembered
        this.autoLogin();
    }
    
    checkAuthStatus() {
        const token = localStorage.getItem('risun-auth-token');
        const expiry = localStorage.getItem('risun-auth-expiry');
        
        if (!token || !expiry) return false;
        
        // Check if token is expired
        if (Date.now() > parseInt(expiry)) {
            this.clearAuth();
            return false;
        }
        
        return true;
    }
    
    async handleLogin(event) {
        event.preventDefault();
        
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const rememberMe = document.getElementById('rememberCheckbox').classList.contains('checked');
        
        // Show loading state
        this.setLoading(true);
        
        try {
            // Simulate API call (replace with actual API endpoint)
            const response = await this.mockAPICall('/auth/login', {
                email,
                password
            });
            
            if (response.success) {
                // Store authentication data
                this.setAuth(response.token, response.user, rememberMe);
                
                // Show success message
                this.showNotification('Welcome back!', 'success');
                
                // Redirect to onboarding or main app
                setTimeout(() => {
                    window.location.href = 'onboarding.html';
                }, 1500);
            } else {
                throw new Error(response.message || 'Login failed');
            }
        } catch (error) {
            this.showNotification(error.message, 'error');
            this.shakeLoginForm();
        } finally {
            this.setLoading(false);
        }
    }
    
    async initBiometricAuth() {
        if (!('PublicKeyCredential' in window)) return;
        
        const biometricBtn = document.getElementById('biometricLogin');
        if (!biometricBtn) return;
        
        biometricBtn.addEventListener('click', async () => {
            try {
                // Check if biometrics are available
                const available = await this.checkBiometricAvailability();
                
                if (available) {
                    await this.authenticateWithBiometrics();
                } else {
                    this.showNotification('Biometric authentication not available', 'warning');
                }
            } catch (error) {
                console.error('Biometric auth error:', error);
                this.showNotification('Biometric authentication failed', 'error');
            }
        });
    }
    
    async checkBiometricAvailability() {
        try {
            const isAvailable = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
            return isAvailable;
        } catch {
            return false;
        }
    }
    
    async authenticateWithBiometrics() {
        // This is a simplified example
        // In production, you would use WebAuthn API
        
        this.showNotification('Scan your fingerprint or face', 'info');
        
        // Simulate biometric authentication
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                const success = Math.random() > 0.2; // 80% success rate for demo
                
                if (success) {
                    this.setAuth('biometric-token-demo', { name: 'Biometric User' }, true);
                    this.showNotification('Biometric authentication successful!', 'success');
                    
                    setTimeout(() => {
                        window.location.href = 'onboarding.html';
                    }, 1000);
                    
                    resolve();
                } else {
                    reject(new Error('Biometric authentication failed'));
                }
            }, 1500);
        });
    }
    
    initSocialLogins() {
        // Google Login
        const googleBtn = document.getElementById('googleLogin');
        if (googleBtn) {
            googleBtn.addEventListener('click', () => this.socialLogin('google'));
        }
        
        // GitHub Login
        const githubBtn = document.getElementById('githubLogin');
        if (githubBtn) {
            githubBtn.addEventListener('click', () => this.socialLogin('github'));
        }
        
        // Microsoft Login
        const microsoftBtn = document.getElementById('microsoftLogin');
        if (microsoftBtn) {
            microsoftBtn.addEventListener('click', () => this.socialLogin('microsoft'));
        }
    }
    
    async socialLogin(provider) {
        this.showNotification(`Connecting to ${provider}...`, 'info');
        
        // In production, this would redirect to OAuth endpoint
        // For demo, simulate API call
        
        try {
            const response = await this.mockAPICall(`/auth/${provider}`, {});
            
            if (response.success) {
                this.setAuth(response.token, response.user, true);
                
                this.showNotification(`Logged in with ${provider}`, 'success');
                
                setTimeout(() => {
                    window.location.href = 'onboarding.html';
                }, 1500);
            }
        } catch (error) {
            this.showNotification(`${provider} login failed`, 'error');
        }
    }
    
    setAuth(token, user, rememberMe = false) {
        localStorage.setItem('risun-auth-token', token);
        localStorage.setItem('risun-auth-user', JSON.stringify(user));
        
        // Set expiry (7 days if remember me, 1 day otherwise)
        const expiry = Date.now() + (rememberMe ? 7 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000);
        localStorage.setItem('risun-auth-expiry', expiry.toString());
        
        this.isAuthenticated = true;
        
        // Dispatch auth change event
        window.dispatchEvent(new CustomEvent('authChange', { detail: { authenticated: true, user } }));
    }
    
    clearAuth() {
        localStorage.removeItem('risun-auth-token');
        localStorage.removeItem('risun-auth-user');
        localStorage.removeItem('risun-auth-expiry');
        
        this.isAuthenticated = false;
        
        window.dispatchEvent(new CustomEvent('authChange', { detail: { authenticated: false } }));
    }
    
    async mockAPICall(endpoint, data) {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Mock responses for demo
        const mockResponses = {
            '/auth/login': {
                success: true,
                token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c',
                user: {
                    id: 1,
                    email: data.email,
                    name: 'Demo User',
                    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Risun'
                }
            },
            '/auth/google': {
                success: true,
                token: 'google-mock-token',
                user: {
                    id: 2,
                    email: 'google@example.com',
                    name: 'Google User',
                    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Google'
                }
            },
            '/auth/github': {
                success: true,
                token: 'github-mock-token',
                user: {
                    id: 3,
                    email: 'github@example.com',
                    name: 'GitHub User',
                    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=GitHub'
                }
            },
            '/auth/microsoft': {
                success: true,
                token: 'microsoft-mock-token',
                user: {
                    id: 4,
                    email: 'microsoft@example.com',
                    name: 'Microsoft User',
                    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Microsoft'
                }
            }
        };
        
        return mockResponses[endpoint] || { success: false, message: 'Endpoint not found' };
    }
    
    setLoading(loading) {
        const loginText = document.getElementById('loginText');
        const loginLoading = document.getElementById('loginLoading');
        const loginBtn = document.querySelector('.login-btn');
        
        if (loginText && loginLoading && loginBtn) {
            if (loading) {
                loginText.style.display = 'none';
                loginLoading.style.display = 'inline-flex';
                loginBtn.disabled = true;
            } else {
                loginText.style.display = 'inline';
                loginLoading.style.display = 'none';
                loginBtn.disabled = false;
            }
        }
    }
    
    showNotification(message, type) {
        // Use the notification system from main.js
        if (typeof window.showNotification === 'function') {
            window.showNotification(message, type);
        } else {
            // Fallback
            alert(`${type.toUpperCase()}: ${message}`);
        }
    }
    
    shakeLoginForm() {
        const form = document.getElementById('loginForm');
        if (form) {
            form.classList.add('shake');
            setTimeout(() => form.classList.remove('shake'), 500);
        }
    }
    
    autoLogin() {
        const rememberMe = localStorage.getItem('risun-remember-me');
        const token = localStorage.getItem('risun-auth-token');
        
        if (rememberMe === 'true' && token && this.checkAuthStatus()) {
            // Auto-redirect to chat if authenticated
            if (window.location.pathname.includes('login.html') || 
                window.location.pathname.includes('signup.html')) {
                window.location.href = 'chat.html';
            }
        }
    }
    
    // Password reset functionality
    async resetPassword(email) {
        this.setLoading(true);
        
        try {
            await this.mockAPICall('/auth/reset-password', { email });
            this.showNotification('Password reset instructions sent to your email', 'success');
        } catch (error) {
            this.showNotification('Failed to send reset instructions', 'error');
        } finally {
            this.setLoading(false);
        }
    }
    
    // Logout functionality
    logout() {
        this.clearAuth();
        this.showNotification('Logged out successfully', 'success');
        
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1000);
    }
}

// Initialize authentication when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.auth = new Authentication();
});

// Add shake animation to CSS
const style = document.createElement('style');
style.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
        20%, 40%, 60%, 80% { transform: translateX(5px); }
    }
    
    .shake {
        animation: shake 0.5s cubic-bezier(.36,.07,.19,.97) both;
    }
`;
document.head.appendChild(style);