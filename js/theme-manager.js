// RISUN AI - Theme Manager
class ThemeManager {
    constructor() {
        this.themes = {
            sunrise: {
                name: 'Sunrise',
                icon: 'sun',
                colors: {
                    primary: '#FF6B35',
                    primaryLight: '#FF8E53',
                    primaryDark: '#E55A2B',
                    secondary: '#4ECDC4',
                    secondaryLight: '#6FE7DE',
                    accent: '#FFD166',
                    accentLight: '#FFE194',
                    bgPrimary: '#0F0F1A',
                    bgSecondary: '#1A1A2E',
                    bgTertiary: '#252542',
                    textPrimary: '#FFFFFF',
                    textSecondary: 'rgba(255, 255, 255, 0.7)',
                    textTertiary: 'rgba(255, 255, 255, 0.5)',
                    borderColor: 'rgba(255, 255, 255, 0.1)',
                    success: '#06D6A0',
                    warning: '#FFD166',
                    danger: '#EF476F',
                    info: '#118AB2'
                }
            },
            moon: {
                name: 'Moon',
                icon: 'moon',
                colors: {
                    primary: '#9D4EDD',
                    primaryLight: '#C77DFF',
                    primaryDark: '#7B2CBF',
                    secondary: '#38B000',
                    secondaryLight: '#70E000',
                    accent: '#FF9E00',
                    accentLight: '#FFB74D',
                    bgPrimary: '#10002B',
                    bgSecondary: '#240046',
                    bgTertiary: '#3C096C',
                    textPrimary: '#E0AAFF',
                    textSecondary: 'rgba(224, 170, 255, 0.7)',
                    textTertiary: 'rgba(224, 170, 255, 0.5)',
                    borderColor: 'rgba(224, 170, 255, 0.1)',
                    success: '#70E000',
                    warning: '#FF9E00',
                    danger: '#FF0054',
                    info: '#00BBF9'
                }
            },
            vip: {
                name: 'VIP',
                icon: 'crown',
                colors: {
                    primary: '#00F5FF',
                    primaryLight: '#72EFDD',
                    primaryDark: '#00B4D8',
                    secondary: '#FF00FF',
                    secondaryLight: '#FF6FFF',
                    accent: '#FFFF00',
                    accentLight: '#FFF176',
                    bgPrimary: '#000814',
                    bgSecondary: '#001D3D',
                    bgTertiary: '#003566',
                    textPrimary: '#E2E2E2',
                    textSecondary: 'rgba(226, 226, 226, 0.7)',
                    textTertiary: 'rgba(226, 226, 226, 0.5)',
                    borderColor: 'rgba(226, 226, 226, 0.1)',
                    success: '#00F5FF',
                    warning: '#FFFF00',
                    danger: '#FF00FF',
                    info: '#00BBF9'
                }
            },
            cyberpunk: {
                name: 'Cyberpunk',
                icon: 'robot',
                colors: {
                    primary: '#FF0055',
                    primaryLight: '#FF3377',
                    primaryDark: '#CC0044',
                    secondary: '#00FFAA',
                    secondaryLight: '#33FFBB',
                    accent: '#FFDD00',
                    accentLight: '#FFE94A',
                    bgPrimary: '#000000',
                    bgSecondary: '#111111',
                    bgTertiary: '#222222',
                    textPrimary: '#FFFFFF',
                    textSecondary: 'rgba(255, 255, 255, 0.8)',
                    textTertiary: 'rgba(255, 255, 255, 0.6)',
                    borderColor: 'rgba(255, 255, 255, 0.15)',
                    success: '#00FFAA',
                    warning: '#FFDD00',
                    danger: '#FF0055',
                    info: '#00CCFF'
                }
            },
            nature: {
                name: 'Nature',
                icon: 'leaf',
                colors: {
                    primary: '#2E7D32',
                    primaryLight: '#4CAF50',
                    primaryDark: '#1B5E20',
                    secondary: '#FF9800',
                    secondaryLight: '#FFB74D',
                    accent: '#2196F3',
                    accentLight: '#64B5F6',
                    bgPrimary: '#0D1B1E',
                    bgSecondary: '#1C3738',
                    bgTertiary: '#294D4A',
                    textPrimary: '#E8F5E9',
                    textSecondary: 'rgba(232, 245, 233, 0.7)',
                    textTertiary: 'rgba(232, 245, 233, 0.5)',
                    borderColor: 'rgba(232, 245, 233, 0.1)',
                    success: '#4CAF50',
                    warning: '#FF9800',
                    danger: '#F44336',
                    info: '#2196F3'
                }
            },
            ocean: {
                name: 'Ocean',
                icon: 'water',
                colors: {
                    primary: '#0077B6',
                    primaryLight: '#00B4D8',
                    primaryDark: '#023E8A',
                    secondary: '#FF9E00',
                    secondaryLight: '#FFB347',
                    accent: '#9D4EDD',
                    accentLight: '#C77DFF',
                    bgPrimary: '#03045E',
                    bgSecondary: '#0077B6',
                    bgTertiary: '#00B4D8',
                    textPrimary: '#CAF0F8',
                    textSecondary: 'rgba(202, 240, 248, 0.7)',
                    textTertiary: 'rgba(202, 240, 248, 0.5)',
                    borderColor: 'rgba(202, 240, 248, 0.1)',
                    success: '#00B4D8',
                    warning: '#FF9E00',
                    danger: '#FF006E',
                    info: '#0077B6'
                }
            },
            fire: {
                name: 'Fire',
                icon: 'fire',
                colors: {
                    primary: '#FF4500',
                    primaryLight: '#FF6B35',
                    primaryDark: '#DC143C',
                    secondary: '#FFD700',
                    secondaryLight: '#FFF176',
                    accent: '#FF1493',
                    accentLight: '#FF69B4',
                    bgPrimary: '#1C0B19',
                    bgSecondary: '#301728',
                    bgTertiary: '#4D243D',
                    textPrimary: '#FFE5D9',
                    textSecondary: 'rgba(255, 229, 217, 0.7)',
                    textTertiary: 'rgba(255, 229, 217, 0.5)',
                    borderColor: 'rgba(255, 229, 217, 0.1)',
                    success: '#FFD700',
                    warning: '#FF4500',
                    danger: '#DC143C',
                    info: '#FF1493'
                }
            },
            aurora: {
                name: 'Aurora',
                icon: 'rainbow',
                colors: {
                    primary: '#00FFAB',
                    primaryLight: '#72EFDD',
                    primaryDark: '#00B894',
                    secondary: '#FF8A00',
                    secondaryLight: '#FFB347',
                    accent: '#9D4EDD',
                    accentLight: '#C77DFF',
                    bgPrimary: '#0A0E17',
                    bgSecondary: '#1A1F2C',
                    bgTertiary: '#2A3041',
                    textPrimary: '#E0F7FA',
                    textSecondary: 'rgba(224, 247, 250, 0.7)',
                    textTertiary: 'rgba(224, 247, 250, 0.5)',
                    borderColor: 'rgba(224, 247, 250, 0.1)',
                    success: '#00FFAB',
                    warning: '#FF8A00',
                    danger: '#FF4757',
                    info: '#3742FA'
                }
            }
        };

        this.currentTheme = 'sunrise';
        this.isAutoTheme = false;
        this.animationEnabled = true;
    }

    async init() {
        // Load saved theme preference
        await this.loadThemePreference();
        
        // Apply theme
        await this.applyTheme(this.currentTheme);
        
        // Setup event listeners
        this.setupEventListeners();
        
        // Setup auto theme detection
        this.setupAutoTheme();
        
        console.log('Theme Manager initialized');
    }

    async loadThemePreference() {
        try {
            // Try to get from localStorage
            const savedTheme = localStorage.getItem('risunai_theme');
            const savedAutoTheme = localStorage.getItem('risunai_auto_theme');
            
            if (savedTheme && this.themes[savedTheme]) {
                this.currentTheme = savedTheme;
            }
            
            if (savedAutoTheme) {
                this.isAutoTheme = savedAutoTheme === 'true';
            }
            
        } catch (error) {
            console.error('Failed to load theme preference:', error);
        }
    }

    async saveThemePreference() {
        try {
            localStorage.setItem('risunai_theme', this.currentTheme);
            localStorage.setItem('risunai_auto_theme', this.isAutoTheme.toString());
        } catch (error) {
            console.error('Failed to save theme preference:', error);
        }
    }

    setupEventListeners() {
        // Listen for theme change requests
        document.addEventListener('theme-change-request', (event) => {
            this.setTheme(event.detail.theme);
        });

        // Listen for auto theme toggle
        document.addEventListener('auto-theme-toggle', (event) => {
            this.toggleAutoTheme(event.detail.enabled);
        });

        // System theme change
        if (window.matchMedia) {
            window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
                if (this.isAutoTheme) {
                    this.handleSystemThemeChange(e.matches);
                }
            });
        }
    }

    setupAutoTheme() {
        if (this.isAutoTheme && window.matchMedia) {
            const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
            this.handleSystemThemeChange(prefersDark);
        }
    }

    handleSystemThemeChange(isDark) {
        const theme = isDark ? 'moon' : 'sunrise';
        this.setTheme(theme, true); // true indicates this is an auto theme change
    }

    async setTheme(themeName, isAutoChange = false) {
        if (!this.themes[themeName]) {
            console.warn(`Theme "${themeName}" not found`);
            return;
        }

        // Don't change if it's the same theme (unless it's an auto change)
        if (this.currentTheme === themeName && !isAutoChange) {
            return;
        }

        // Store previous theme for animation
        const previousTheme = this.currentTheme;
        this.currentTheme = themeName;
        
        // If manually setting a theme, disable auto theme
        if (!isAutoChange) {
            this.isAutoTheme = false;
        }

        // Save preference
        await this.saveThemePreference();

        // Apply theme with animation
        await this.applyThemeWithAnimation(themeName, previousTheme);

        // Emit theme changed event
        this.emitThemeChanged(themeName);
    }

    async applyThemeWithAnimation(newTheme, oldTheme) {
        if (!this.animationEnabled || !oldTheme) {
            await this.applyTheme(newTheme);
            return;
        }

        // Add transition class
        document.documentElement.classList.add('theme-transitioning');

        // Apply new theme
        await this.applyTheme(newTheme);

        // Remove transition class after animation
        setTimeout(() => {
            document.documentElement.classList.remove('theme-transitioning');
        }, 500);
    }

    async applyTheme(themeName) {
        const theme = this.themes[themeName];
        if (!theme) return;

        // Remove all theme classes
        document.documentElement.className = '';
        
        // Add base class and theme class
        document.documentElement.classList.add('theme-loaded', `theme-${themeName}`);

        // Apply CSS custom properties
        this.applyCSSVariables(theme.colors);

        // Update theme-specific styles
        this.updateThemeStyles(theme);

        // Update UI elements
        this.updateThemeUI(themeName);

        // Log theme change
        console.log(`Theme applied: ${theme.name}`);
    }

    applyCSSVariables(colors) {
        const root = document.documentElement;
        
        // Apply all color variables
        Object.entries(colors).forEach(([key, value]) => {
            root.style.setProperty(`--${key}`, value);
        });

        // Apply derived variables
        root.style.setProperty('--gradient-primary', `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primaryLight} 100%)`);
        root.style.setProperty('--gradient-secondary', `linear-gradient(135deg, ${colors.secondary} 0%, ${colors.secondaryLight} 100%)`);
        root.style.setProperty('--gradient-accent', `linear-gradient(135deg, ${colors.accent} 0%, ${colors.accentLight} 100%)`);
        root.style.setProperty('--gradient-bg', `linear-gradient(135deg, ${colors.bgPrimary} 0%, ${colors.bgSecondary} 100%)`);
        
        root.style.setProperty('--shadow-primary', `0 8px 32px ${this.hexToRgba(colors.primary, 0.3)}`);
        root.style.setProperty('--shadow-secondary', `0 8px 32px ${this.hexToRgba(colors.secondary, 0.3)}`);
    }

    updateThemeStyles(theme) {
        // Create or update style element
        let styleEl = document.getElementById('theme-styles');
        if (!styleEl) {
            styleEl = document.createElement('style');
            styleEl.id = 'theme-styles';
            document.head.appendChild(styleEl);
        }

        // Generate theme-specific styles
        const styles = `
            .theme-${this.currentTheme} .gradient-text {
                background: linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.secondary} 100%);
                -webkit-background-clip: text;
                -webkit-text-fill-color: transparent;
                background-clip: text;
            }
            
            .theme-${this.currentTheme} .glass {
                background: rgba(255, 255, 255, 0.05);
                backdrop-filter: blur(20px);
                border: 1px solid rgba(255, 255, 255, 0.1);
            }
            
            .theme-${this.currentTheme} .btn-primary {
                background: linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.primaryLight} 100%);
                box-shadow: 0 8px 24px ${this.hexToRgba(theme.colors.primary, 0.3)};
            }
            
            .theme-${this.currentTheme} .btn-primary:hover {
                box-shadow: 0 12px 32px ${this.hexToRgba(theme.colors.primary, 0.4)};
            }
            
            .theme-${this.currentTheme} .logo-circle {
                background: linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.secondary} 100%);
            }
            
            .theme-${this.currentTheme} .stat-value {
                background: linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.secondary} 100%);
                -webkit-background-clip: text;
                -webkit-text-fill-color: transparent;
                background-clip: text;
            }
            
            .theme-${this.currentTheme} .progress-bar {
                background: linear-gradient(90deg, ${theme.colors.primary} 0%, ${theme.colors.secondary} 100%);
            }
            
            .theme-${this.currentTheme} ::selection {
                background: ${this.hexToRgba(theme.colors.primary, 0.3)};
                color: ${theme.colors.textPrimary};
            }
            
            .theme-${this.currentTheme} ::-webkit-scrollbar-thumb {
                background: linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.secondary} 100%);
            }
            
            .theme-${this.currentTheme} .message.ai .message-content {
                background: ${this.hexToRgba(theme.colors.primary, 0.1)};
                border: 1px solid ${this.hexToRgba(theme.colors.primary, 0.2)};
            }
            
            .theme-${this.currentTheme} .message.user .message-content {
                background: linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.primaryLight} 100%);
            }
            
            .theme-${this.currentTheme} .notification.success {
                background: linear-gradient(135deg, ${theme.colors.success} 0%, ${this.lightenColor(theme.colors.success, 20)} 100%);
            }
            
            .theme-${this.currentTheme} .notification.error {
                background: linear-gradient(135deg, ${theme.colors.danger} 0%, ${this.lightenColor(theme.colors.danger, 20)} 100%);
            }
            
            .theme-${this.currentTheme} .notification.warning {
                background: linear-gradient(135deg, ${theme.colors.warning} 0%, ${this.lightenColor(theme.colors.warning, 20)} 100%);
            }
            
            .theme-${this.currentTheme} .notification.info {
                background: linear-gradient(135deg, ${theme.colors.info} 0%, ${this.lightenColor(theme.colors.info, 20)} 100%);
            }
        `;

        styleEl.textContent = styles;
    }

    updateThemeUI(themeName) {
        // Update theme buttons
        document.querySelectorAll('.theme-btn, .theme-btn-mini').forEach(btn => {
            const btnTheme = btn.dataset.theme;
            if (btnTheme === themeName) {
                btn.classList.add('active');
                // Update icon if needed
                const icon = btn.querySelector('i');
                if (icon) {
                    const theme = this.themes[themeName];
                    if (theme && theme.icon) {
                        // Only update if it's a theme icon button
                        if (btn.classList.contains('theme-btn') || btn.classList.contains('theme-btn-mini')) {
                            icon.className = `fas fa-${theme.icon}`;
                        }
                    }
                }
            } else {
                btn.classList.remove('active');
            }
        });

        // Update theme selector dropdown if exists
        const themeSelect = document.getElementById('theme-select');
        if (themeSelect) {
            themeSelect.value = themeName;
        }

        // Update auto theme toggle
        const autoThemeToggle = document.getElementById('auto-theme-toggle');
        if (autoThemeToggle) {
            autoThemeToggle.checked = this.isAutoTheme;
        }

        // Update theme name display
        const themeNameDisplay = document.getElementById('current-theme-name');
        if (themeNameDisplay) {
            themeNameDisplay.textContent = this.themes[themeName]?.name || themeName;
        }
    }

    toggleAutoTheme(enabled = null) {
        if (enabled !== null) {
            this.isAutoTheme = enabled;
        } else {
            this.isAutoTheme = !this.isAutoTheme;
        }

        if (this.isAutoTheme && window.matchMedia) {
            const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
            this.handleSystemThemeChange(prefersDark);
        }

        this.saveThemePreference();
        this.emitAutoThemeChanged(this.isAutoTheme);
    }

    toggleAnimation(enabled = null) {
        if (enabled !== null) {
            this.animationEnabled = enabled;
        } else {
            this.animationEnabled = !this.animationEnabled;
        }

        localStorage.setItem('risunai_theme_animation', this.animationEnabled.toString());
        return this.animationEnabled;
    }

    async cycleThemes() {
        const themeNames = Object.keys(this.themes);
        const currentIndex = themeNames.indexOf(this.currentTheme);
        const nextIndex = (currentIndex + 1) % themeNames.length;
        
        await this.setTheme(themeNames[nextIndex]);
        return themeNames[nextIndex];
    }

    async randomTheme() {
        const themeNames = Object.keys(this.themes);
        const randomIndex = Math.floor(Math.random() * themeNames.length);
        
        // Don't pick the current theme
        let randomTheme = themeNames[randomIndex];
        if (randomTheme === this.currentTheme) {
            randomTheme = themeNames[(randomIndex + 1) % themeNames.length];
        }
        
        await this.setTheme(randomTheme);
        return randomTheme;
    }

    getCurrentTheme() {
        return {
            name: this.currentTheme,
            data: this.themes[this.currentTheme],
            isAuto: this.isAutoTheme
        };
    }

    getAllThemes() {
        return Object.entries(this.themes).map(([id, theme]) => ({
            id,
            name: theme.name,
            icon: theme.icon,
            colors: theme.colors
        }));
    }

    getThemePreview(themeName) {
        const theme = this.themes[themeName];
        if (!theme) return null;

        return {
            name: theme.name,
            primary: theme.colors.primary,
            secondary: theme.colors.secondary,
            accent: theme.colors.accent,
            bgPrimary: theme.colors.bgPrimary,
            bgSecondary: theme.colors.bgSecondary
        };
    }

    createThemePreviewElement(themeName) {
        const theme = this.themes[themeName];
        if (!theme) return null;

        const preview = document.createElement('div');
        preview.className = 'theme-preview';
        preview.dataset.theme = themeName;
        
        preview.innerHTML = `
            <div class="theme-preview-colors">
                <div class="color primary" style="background: ${theme.colors.primary}"></div>
                <div class="color secondary" style="background: ${theme.colors.secondary}"></div>
                <div class="color accent" style="background: ${theme.colors.accent}"></div>
            </div>
            <div class="theme-preview-name">${theme.name}</div>
            <div class="theme-preview-icon">
                <i class="fas fa-${theme.icon}"></i>
            </div>
        `;

        preview.addEventListener('click', () => {
            this.setTheme(themeName);
        });

        return preview;
    }

    exportTheme(themeName) {
        const theme = this.themes[themeName];
        if (!theme) return null;

        return {
            name: theme.name,
            version: '1.0',
            exportedAt: new Date().toISOString(),
            colors: theme.colors
        };
    }

    importTheme(themeData) {
        try {
            if (!themeData.name || !themeData.colors) {
                throw new Error('Invalid theme data');
            }

            const themeId = themeData.name.toLowerCase().replace(/\s+/g, '_');
            
            this.themes[themeId] = {
                name: themeData.name,
                icon: themeData.icon || 'palette',
                colors: themeData.colors
            };

            // Save custom themes to localStorage
            this.saveCustomThemes();

            return themeId;
        } catch (error) {
            console.error('Failed to import theme:', error);
            return null;
        }
    }

    saveCustomThemes() {
        const customThemes = {};
        
        Object.entries(this.themes).forEach(([id, theme]) => {
            // Only save themes that aren't built-in
            if (!['sunrise', 'moon', 'vip', 'cyberpunk', 'nature', 'ocean', 'fire', 'aurora'].includes(id)) {
                customThemes[id] = theme;
            }
        });

        localStorage.setItem('risunai_custom_themes', JSON.stringify(customThemes));
    }

    loadCustomThemes() {
        try {
            const customThemes = JSON.parse(localStorage.getItem('risunai_custom_themes') || '{}');
            
            Object.entries(customThemes).forEach(([id, theme]) => {
                this.themes[id] = theme;
            });
            
            return Object.keys(customThemes);
        } catch (error) {
            console.error('Failed to load custom themes:', error);
            return [];
        }
    }

    deleteCustomTheme(themeId) {
        // Don't delete built-in themes
        if (['sunrise', 'moon', 'vip', 'cyberpunk', 'nature', 'ocean', 'fire', 'aurora'].includes(themeId)) {
            return false;
        }

        delete this.themes[themeId];
        this.saveCustomThemes();
        
        // If current theme was deleted, switch to default
        if (this.currentTheme === themeId) {
            this.setTheme('sunrise');
        }

        return true;
    }

    // Utility methods
    hexToRgba(hex, alpha = 1) {
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }

    lightenColor(color, percent) {
        const num = parseInt(color.replace('#', ''), 16);
        const amt = Math.round(2.55 * percent);
        const R = (num >> 16) + amt;
        const G = (num >> 8 & 0x00FF) + amt;
        const B = (num & 0x0000FF) + amt;
        
        return '#' + (
            0x1000000 +
            (R < 255 ? R < 1 ? 0 : R : 255) * 0x10000 +
            (G < 255 ? G < 1 ? 0 : G : 255) * 0x100 +
            (B < 255 ? B < 1 ? 0 : B : 255)
        ).toString(16).slice(1);
    }

    darkenColor(color, percent) {
        return this.lightenColor(color, -percent);
    }

    getContrastColor(hexColor) {
        // Convert hex to RGB
        const r = parseInt(hexColor.slice(1, 3), 16);
        const g = parseInt(hexColor.slice(3, 5), 16);
        const b = parseInt(hexColor.slice(5, 7), 16);
        
        // Calculate luminance
        const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        
        // Return black or white based on luminance
        return luminance > 0.5 ? '#000000' : '#FFFFFF';
    }

    // Event emitters
    emitThemeChanged(themeName) {
        const event = new CustomEvent('theme-changed', {
            detail: {
                theme: themeName,
                themeData: this.themes[themeName],
                isAuto: this.isAutoTheme
            }
        });
        document.dispatchEvent(event);
    }

    emitAutoThemeChanged(enabled) {
        const event = new CustomEvent('auto-theme-changed', {
            detail: { enabled }
        });
        document.dispatchEvent(event);
    }

    // Accessibility features
    async increaseContrast() {
        const theme = this.themes[this.currentTheme];
        if (!theme) return;

        // Increase contrast by adjusting colors
        const highContrastColors = {
            ...theme.colors,
            textPrimary: '#FFFFFF',
            textSecondary: '#CCCCCC',
            textTertiary: '#999999',
            borderColor: 'rgba(255, 255, 255, 0.3)'
        };

        // Apply high contrast temporarily
        this.applyCSSVariables(highContrastColors);
        
        // Store original theme for restoration
        this.originalThemeColors = theme.colors;
    }

    async decreaseContrast() {
        if (this.originalThemeColors) {
            this.applyCSSVariables(this.originalThemeColors);
            this.originalThemeColors = null;
        }
    }

    async enableColorBlindMode(type = 'deuteranopia') {
        const colorFilters = {
            deuteranopia: 'url(#deuteranopia)',
            protanopia: 'url(#protanopia)',
            tritanopia: 'url(#tritanopia)'
        };

        // Create SVG filter
        let filterEl = document.getElementById('color-blind-filter');
        if (!filterEl) {
            filterEl = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
            filterEl.id = 'color-blind-filter';
            filterEl.style.display = 'none';
            
            const filters = {
                deuteranopia: `
                    <filter id="deuteranopia">
                        <feColorMatrix type="matrix"
                            values="0.625, 0.375, 0, 0, 0
                                    0.7, 0.3, 0, 0, 0
                                    0, 0.3, 0.7, 0, 0
                                    0, 0, 0, 1, 0"/>
                    </filter>
                `,
                protanopia: `
                    <filter id="protanopia">
                        <feColorMatrix type="matrix"
                            values="0.567, 0.433, 0, 0, 0
                                    0.558, 0.442, 0, 0, 0
                                    0, 0.242, 0.758, 0, 0
                                    0, 0, 0, 1, 0"/>
                    </filter>
                `,
                tritanopia: `
                    <filter id="tritanopia">
                        <feColorMatrix type="matrix"
                            values="0.95, 0.05, 0, 0, 0
                                    0, 0.433, 0.567, 0, 0
                                    0, 0.475, 0.525, 0, 0
                                    0, 0, 0, 1, 0"/>
                    </filter>
                `
            };

            filterEl.innerHTML = filters[type] || filters.deuteranopia;
            document.body.appendChild(filterEl);
        }

        // Apply filter to entire page
        document.documentElement.style.filter = colorFilters[type] || colorFilters.deuteranopia;
    }

    async disableColorBlindMode() {
        document.documentElement.style.filter = 'none';
    }

    // Theme presets for different moods
    async setProductivityTheme() {
        await this.setTheme('sunrise');
        this.enableFocusMode();
    }

    async setRelaxationTheme() {
        await this.setTheme('ocean');
        this.enableRelaxationMode();
    }

    async setCreativeTheme() {
        await this.setTheme('cyberpunk');
        this.enableCreativeMode();
    }

    async setProfessionalTheme() {
        await this.setTheme('nature');
        this.enableProfessionalMode();
    }

    // Special modes
    enableFocusMode() {
        // Reduce visual clutter, increase focus
        document.documentElement.classList.add('focus-mode');
        
        // Additional focus mode styles
        const style = document.createElement('style');
        style.id = 'focus-mode-styles';
        style.textContent = `
            .focus-mode .sidebar,
            .focus-mode .right-sidebar,
            .focus-mode .floating-cards {
                opacity: 0.3;
                transition: opacity 0.3s ease;
            }
            
            .focus-mode .sidebar:hover,
            .focus-mode .right-sidebar:hover,
            .focus-mode .floating-cards:hover {
                opacity: 1;
            }
            
            .focus-mode .chat-container {
                border: 2px solid var(--primary);
            }
            
            .focus-mode .chat-input {
                font-size: 1.1em;
            }
        `;
        
        document.head.appendChild(style);
    }

    disableFocusMode() {
        document.documentElement.classList.remove('focus-mode');
        const style = document.getElementById('focus-mode-styles');
        if (style) style.remove();
    }

    enableRelaxationMode() {
        // Add calming animations
        document.documentElement.classList.add('relaxation-mode');
        
        // Add calming styles
        const style = document.createElement('style');
        style.id = 'relaxation-mode-styles';
        style.textContent = `
            .relaxation-mode body::before {
                animation: wave 20s ease-in-out infinite;
            }
            
            .relaxation-mode .particle {
                animation-duration: 30s;
            }
            
            .relaxation-mode .btn {
                transition: all 0.5s ease;
            }
            
            .relaxation-mode .message {
                animation: fadeIn 1s ease;
            }
            
            @keyframes wave {
                0%, 100% { transform: translateY(0) scale(1); }
                50% { transform: translateY(-20px) scale(1.02); }
            }
        `;
        
        document.head.appendChild(style);
    }

    disableRelaxationMode() {
        document.documentElement.classList.remove('relaxation-mode');
        const style = document.getElementById('relaxation-mode-styles');
        if (style) style.remove();
    }

    enableCreativeMode() {
        // Add creative animations and effects
        document.documentElement.classList.add('creative-mode');
        
        const style = document.createElement('style');
        style.id = 'creative-mode-styles';
        style.textContent = `
            .creative-mode .card {
                animation: float 6s ease-in-out infinite;
            }
            
            .creative-mode .card:nth-child(2n) {
                animation-delay: 1s;
            }
            
            .creative-mode .card:nth-child(3n) {
                animation-delay: 2s;
            }
            
            .creative-mode .gradient-text {
                animation: gradientShift 3s ease infinite;
            }
            
            .creative-mode .btn-primary {
                animation: pulse 2s infinite;
            }
            
            @keyframes gradientShift {
                0%, 100% { background-position: 0% 50%; }
                50% { background-position: 100% 50%; }
            }
        `;
        
        document.head.appendChild(style);
    }

    disableCreativeMode() {
        document.documentElement.classList.remove('creative-mode');
        const style = document.getElementById('creative-mode-styles');
        if (style) style.remove();
    }

    enableProfessionalMode() {
        // Clean, professional look
        document.documentElement.classList.add('professional-mode');
        
        const style = document.createElement('style');
        style.id = 'professional-mode-styles';
        style.textContent = `
            .professional-mode .glass {
                background: rgba(255, 255, 255, 0.03);
                backdrop-filter: blur(10px);
                border: 1px solid rgba(255, 255, 255, 0.05);
            }
            
            .professional-mode .card {
                border-radius: 8px;
            }
            
            .professional-mode h1, 
            .professional-mode h2, 
            .professional-mode h3 {
                font-weight: 600;
                letter-spacing: -0.5px;
            }
            
            .professional-mode .btn {
                border-radius: 6px;
                font-weight: 500;
            }
            
            .professional-mode .message-content {
                border-radius: 12px;
            }
        `;
        
        document.head.appendChild(style);
    }

    disableProfessionalMode() {
        document.documentElement.classList.remove('professional-mode');
        const style = document.getElementById('professional-mode-styles');
        if (style) style.remove();
    }

    // Theme scheduling
    scheduleTheme(timeOfDay) {
        const schedules = {
            morning: 'sunrise',
            afternoon: 'nature',
            evening: 'moon',
            night: 'vip'
        };

        const theme = schedules[timeOfDay] || 'sunrise';
        this.setTheme(theme);
    }

    scheduleThemeByTime() {
        const hour = new Date().getHours();
        
        if (hour >= 5 && hour < 12) {
            this.scheduleTheme('morning');
        } else if (hour >= 12 && hour < 17) {
            this.scheduleTheme('afternoon');
        } else if (hour >= 17 && hour < 21) {
            this.scheduleTheme('evening');
        } else {
            this.scheduleTheme('night');
        }
    }

    startThemeScheduler(interval = 3600000) { // 1 hour
        this.stopThemeScheduler();
        
        this.themeScheduler = setInterval(() => {
            this.scheduleThemeByTime();
        }, interval);
        
        // Initial scheduling
        this.scheduleThemeByTime();
    }

    stopThemeScheduler() {
        if (this.themeScheduler) {
            clearInterval(this.themeScheduler);
            this.themeScheduler = null;
        }
    }

    // Export current theme as CSS
    exportThemeAsCSS(themeName = this.currentTheme) {
        const theme = this.themes[themeName];
        if (!theme) return '';

        let css = `/* RISUN AI - ${theme.name} Theme */\n`;
        css += `:root {\n`;
        
        Object.entries(theme.colors).forEach(([key, value]) => {
            css += `  --${key}: ${value};\n`;
        });

        css += `  --gradient-primary: linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.primaryLight} 100%);\n`;
        css += `  --gradient-secondary: linear-gradient(135deg, ${theme.colors.secondary} 0%, ${theme.colors.secondaryLight} 100%);\n`;
        css += `  --gradient-accent: linear-gradient(135deg, ${theme.colors.accent} 0%, ${theme.colors.accentLight} 100%);\n`;
        css += `  --gradient-bg: linear-gradient(135deg, ${theme.colors.bgPrimary} 0%, ${theme.colors.bgSecondary} 100%);\n`;
        css += `  --shadow-primary: 0 8px 32px ${this.hexToRgba(theme.colors.primary, 0.3)};\n`;
        css += `  --shadow-secondary: 0 8px 32px ${this.hexToRgba(theme.colors.secondary, 0.3)};\n`;
        css += `}\n`;

        return css;
    }

    // Create theme switcher UI
    createThemeSwitcher() {
        const container = document.createElement('div');
        container.className = 'theme-switcher-container';
        
        const header = document.createElement('div');
        header.className = 'theme-switcher-header';
        header.innerHTML = `
            <h3>Select Theme</h3>
            <div class="theme-actions">
                <button class="btn btn-sm" id="random-theme">
                    <i class="fas fa-random"></i> Random
                </button>
                <button class="btn btn-sm" id="cycle-themes">
                    <i class="fas fa-rotate"></i> Cycle
                </button>
            </div>
        `;
        
        const grid = document.createElement('div');
        grid.className = 'theme-switcher-grid';
        
        // Add theme previews
        Object.entries(this.themes).forEach(([id, theme]) => {
            const preview = this.createThemePreviewElement(id);
            if (preview) {
                grid.appendChild(preview);
            }
        });
        
        // Add auto theme toggle
        const autoToggle = document.createElement('div');
        autoToggle.className = 'auto-theme-toggle';
        autoToggle.innerHTML = `
            <label class="toggle">
                <input type="checkbox" id="auto-theme-toggle" ${this.isAutoTheme ? 'checked' : ''}>
                <span class="toggle-slider"></span>
                <span class="toggle-label">Auto Theme (Follow System)</span>
            </label>
        `;
        
        container.appendChild(header);
        container.appendChild(grid);
        container.appendChild(autoToggle);
        
        // Add event listeners
        setTimeout(() => {
            document.getElementById('random-theme')?.addEventListener('click', () => {
                this.randomTheme();
            });
            
            document.getElementById('cycle-themes')?.addEventListener('click', () => {
                this.cycleThemes();
            });
            
            document.getElementById('auto-theme-toggle')?.addEventListener('change', (e) => {
                this.toggleAutoTheme(e.target.checked);
            });
        }, 100);
        
        return container;
    }
}

export { ThemeManager };