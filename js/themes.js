// Risun AI - Advanced Theme System
// Dynamic 3D themes with real-time environment effects

class ThemeManager {
    constructor() {
        this.currentTheme = 'dark-mountain';
        this.themeConfigs = {
            'dark-mountain': {
                name: 'Dark Mountain',
                background: '#0a0a0f',
                primary: '#6366f1',
                secondary: '#10b981',
                accent: '#f59e0b',
                particleColor: '#6366f1',
                particleCount: 1000,
                fogColor: '#0a0a0f',
                fogDensity: 0.1,
                lightColor: '#6366f1',
                lightIntensity: 0.5
            },
            'sun-rising': {
                name: 'Sun Rising',
                background: '#0f172a',
                primary: '#f59e0b',
                secondary: '#0ea5e9',
                accent: '#8b5cf6',
                particleColor: '#f59e0b',
                particleCount: 800,
                fogColor: '#1e293b',
                fogDensity: 0.05,
                lightColor: '#f59e0b',
                lightIntensity: 0.7
            },
            'cyberpunk': {
                name: 'Cyberpunk',
                background: '#00001a',
                primary: '#00ff9d',
                secondary: '#ff00ff',
                accent: '#00d9ff',
                particleColor: '#00ff9d',
                particleCount: 1200,
                fogColor: '#00001a',
                fogDensity: 0.15,
                lightColor: '#ff00ff',
                lightIntensity: 0.8
            },
            'ocean-deep': {
                name: 'Ocean Deep',
                background: '#001233',
                primary: '#00bbf9',
                secondary: '#00f5d4',
                accent: '#9b5de5',
                particleColor: '#00bbf9',
                particleCount: 900,
                fogColor: '#001233',
                fogDensity: 0.2,
                lightColor: '#00f5d4',
                lightIntensity: 0.4
            },
            'quantum': {
                name: 'Quantum',
                background: '#1a0033',
                primary: '#9d4edd',
                secondary: '#c77dff',
                accent: '#e0aaff',
                particleColor: '#9d4edd',
                particleCount: 1500,
                fogColor: '#1a0033',
                fogDensity: 0.12,
                lightColor: '#c77dff',
                lightIntensity: 0.6
            }
        };
        
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.particles = null;
        this.lights = [];
        this.isInitialized = false;
        
        this.init();
    }
    
    init() {
        // Load saved theme
        const savedTheme = localStorage.getItem('risun-theme') || 'dark-mountain';
        this.currentTheme = savedTheme;
        
        // Apply initial theme
        this.applyTheme(this.currentTheme);
        
        // Initialize 3D scene
        this.init3DScene();
        
        // Initialize theme switcher
        this.initThemeSwitcher();
        
        // Listen for system theme changes
        this.initSystemThemeListener();
    }
    
    init3DScene() {
        const container = document.getElementById('bg3d-container');
        if (!container) return;
        
        // Clear any existing canvas
        while (container.firstChild) {
            container.removeChild(container.firstChild);
        }
        
        // Create Three.js scene
        this.scene = new THREE.Scene();
        
        // Camera setup
        this.camera = new THREE.PerspectiveCamera(
            75,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );
        this.camera.position.z = 5;
        
        // Renderer setup
        this.renderer = new THREE.WebGLRenderer({
            alpha: true,
            antialias: true,
            powerPreference: "high-performance"
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.setClearColor(0x000000, 0);
        
        container.appendChild(this.renderer.domElement);
        
        // Add ambient light
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
        this.scene.add(ambientLight);
        this.lights.push(ambientLight);
        
        // Add directional light
        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(5, 5, 5);
        this.scene.add(directionalLight);
        this.lights.push(directionalLight);
        
        // Create particles
        this.createParticles();
        
        // Add fog
        this.updateFog();
        
        // Handle window resize
        window.addEventListener('resize', () => this.onWindowResize());
        
        // Mouse interaction
        this.initMouseInteraction();
        
        // Start animation loop
        this.animate();
        
        this.isInitialized = true;
    }
    
    createParticles() {
        const theme = this.themeConfigs[this.currentTheme];
        
        // Remove existing particles
        if (this.particles) {
            this.scene.remove(this.particles);
            this.particles.geometry.dispose();
            this.particles.material.dispose();
        }
        
        // Create particle geometry
        const geometry = new THREE.BufferGeometry();
        const vertices = [];
        const colors = [];
        
        const color = new THREE.Color(theme.particleColor);
        
        for (let i = 0; i < theme.particleCount; i++) {
            // Position
            vertices.push(
                (Math.random() - 0.5) * 20,
                (Math.random() - 0.5) * 20,
                (Math.random() - 0.5) * 20
            );
            
            // Color variation
            const colorVariation = new THREE.Color(
                Math.min(1, color.r * (0.8 + Math.random() * 0.4)),
                Math.min(1, color.g * (0.8 + Math.random() * 0.4)),
                Math.min(1, color.b * (0.8 + Math.random() * 0.4))
            );
            
            colors.push(colorVariation.r, colorVariation.g, colorVariation.b);
        }
        
        geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
        geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
        
        // Create particle material
        const material = new THREE.PointsMaterial({
            size: 0.05,
            vertexColors: true,
            transparent: true,
            opacity: 0.8,
            blending: THREE.AdditiveBlending,
            sizeAttenuation: true
        });
        
        // Create particle system
        this.particles = new THREE.Points(geometry, material);
        this.scene.add(this.particles);
        
        // Store particle data for animation
        this.particleData = [];
        for (let i = 0; i < theme.particleCount; i++) {
            this.particleData.push({
                velocity: new THREE.Vector3(
                    (Math.random() - 0.5) * 0.02,
                    (Math.random() - 0.5) * 0.02,
                    (Math.random() - 0.5) * 0.02
                ),
                rotation: Math.random() * Math.PI * 2
            });
        }
    }
    
    updateFog() {
        const theme = this.themeConfigs[this.currentTheme];
        
        // Remove existing fog
        this.scene.fog = null;
        
        // Add new fog
        this.scene.fog = new THREE.FogExp2(
            new THREE.Color(theme.fogColor).getHex(),
            theme.fogDensity
        );
    }
    
    initMouseInteraction() {
        let mouseX = 0;
        let mouseY = 0;
        
        document.addEventListener('mousemove', (event) => {
            mouseX = (event.clientX / window.innerWidth) * 2 - 1;
            mouseY = -(event.clientY / window.innerHeight) * 2 + 1;
        });
        
        // Store mouse position for animation
        this.mousePosition = {
            x: 0,
            y: 0
        };
        
        // Smooth mouse following
        setInterval(() => {
            this.mousePosition.x += (mouseX - this.mousePosition.x) * 0.05;
            this.mousePosition.y += (mouseY - this.mousePosition.y) * 0.05;
        }, 16);
    }
    
    initThemeSwitcher() {
        // Create theme switcher if not exists
        let switcher = document.querySelector('.theme-switcher');
        if (!switcher) {
            switcher = document.createElement('div');
            switcher.className = 'theme-switcher';
            document.body.appendChild(switcher);
        }
        
        // Clear existing buttons
        switcher.innerHTML = '';
        
        // Add theme buttons
        Object.keys(this.themeConfigs).forEach(themeId => {
            const theme = this.themeConfigs[themeId];
            const button = document.createElement('button');
            button.className = `theme-btn ${themeId === this.currentTheme ? 'active' : ''}`;
            button.setAttribute('data-theme', themeId);
            button.title = theme.name;
            
            // Create color preview
            const preview = document.createElement('div');
            preview.className = 'theme-preview';
            preview.style.background = `linear-gradient(135deg, ${theme.primary}, ${theme.secondary})`;
            button.appendChild(preview);
            
            button.addEventListener('click', () => this.switchTheme(themeId));
            switcher.appendChild(button);
        });
    }
    
    initSystemThemeListener() {
        // Listen for system theme changes
        if (window.matchMedia) {
            const darkModeMediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
            darkModeMediaQuery.addListener((e) => {
                if (!localStorage.getItem('risun-theme')) {
                    this.switchTheme(e.matches ? 'dark-mountain' : 'sun-rising');
                }
            });
        }
    }
    
    async switchTheme(themeId) {
        if (!this.themeConfigs[themeId]) return;
        
        // Show transition overlay
        this.showThemeTransition();
        
        // Update current theme
        this.currentTheme = themeId;
        
        // Update UI
        this.applyTheme(themeId);
        
        // Update 3D scene
        this.updateSceneForTheme();
        
        // Update active button
        document.querySelectorAll('.theme-btn').forEach(btn => {
            btn.classList.toggle('active', btn.getAttribute('data-theme') === themeId);
        });
        
        // Save preference
        localStorage.setItem('risun-theme', themeId);
        
        // Dispatch event
        window.dispatchEvent(new CustomEvent('themeChanged', { detail: themeId }));
        
        // Show notification
        this.showNotification(`Theme changed to ${this.themeConfigs[themeId].name}`, 'success');
    }
    
    applyTheme(themeId) {
        const theme = this.themeConfigs[themeId];
        
        // Update CSS variables
        const root = document.documentElement;
        root.style.setProperty('--bg-primary', theme.background);
        root.style.setProperty('--primary-color', theme.primary);
        root.style.setProperty('--secondary-color', theme.secondary);
        root.style.setProperty('--accent-color', theme.accent);
        
        // Update gradient
        root.style.setProperty('--primary-gradient', `linear-gradient(135deg, ${theme.primary}, ${theme.secondary})`);
        
        // Update body class
        document.body.className = `theme-${themeId}`;
    }
    
    updateSceneForTheme() {
        if (!this.isInitialized) return;
        
        const theme = this.themeConfigs[this.currentTheme];
        
        // Update particles
        this.createParticles();
        
        // Update fog
        this.updateFog();
        
        // Update lights
        this.lights.forEach((light, index) => {
            if (index === 0) { // Ambient light
                light.intensity = theme.lightIntensity * 0.5;
            } else { // Directional light
                light.color.set(theme.lightColor);
                light.intensity = theme.lightIntensity;
            }
        });
    }
    
    showThemeTransition() {
        // Create transition overlay
        const overlay = document.createElement('div');
        overlay.className = 'theme-transition-overlay';
        overlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: var(--primary-gradient);
            z-index: 9999;
            opacity: 0;
            pointer-events: none;
            animation: themePulse 0.6s ease;
        `;
        
        document.body.appendChild(overlay);
        
        // Remove after animation
        setTimeout(() => {
            overlay.remove();
        }, 600);
    }
    
    onWindowResize() {
        if (!this.isInitialized) return;
        
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }
    
    animate() {
        if (!this.isInitialized) return;
        
        requestAnimationFrame(() => this.animate());
        
        // Animate particles
        if (this.particles && this.particleData) {
            const positions = this.particles.geometry.attributes.position.array;
            
            for (let i = 0; i < positions.length; i += 3) {
                const index = i / 3;
                const data = this.particleData[index];
                
                // Update position
                positions[i] += data.velocity.x;
                positions[i + 1] += data.velocity.y;
                positions[i + 2] += data.velocity.z;
                
                // Bounce off boundaries
                if (Math.abs(positions[i]) > 10) data.velocity.x *= -1;
                if (Math.abs(positions[i + 1]) > 10) data.velocity.y *= -1;
                if (Math.abs(positions[i + 2]) > 10) data.velocity.z *= -1;
                
                // Add mouse interaction
                positions[i] += this.mousePosition.x * 0.1;
                positions[i + 1] += this.mousePosition.y * 0.1;
            }
            
            this.particles.geometry.attributes.position.needsUpdate = true;
            
            // Rotate particle system
            this.particles.rotation.x += 0.001;
            this.particles.rotation.y += 0.001;
        }
        
        // Camera movement
        if (this.camera && this.mousePosition) {
            this.camera.position.x += (this.mousePosition.x * 2 - this.camera.position.x) * 0.05;
            this.camera.position.y += (-this.mousePosition.y * 2 - this.camera.position.y) * 0.05;
            this.camera.lookAt(this.scene.position);
        }
        
        // Render scene
        this.renderer.render(this.scene, this.camera);
    }
    
    showNotification(message, type) {
        if (typeof window.showNotification === 'function') {
            window.showNotification(message, type);
        }
    }
    
    // Public API
    getCurrentTheme() {
        return this.currentTheme;
    }
    
    getThemeConfig(themeId) {
        return this.themeConfigs[themeId];
    }
    
    getAllThemes() {
        return this.themeConfigs;
    }
    
    // Add new theme dynamically
    addTheme(themeId, config) {
        this.themeConfigs[themeId] = config;
        this.initThemeSwitcher();
    }
}

// Initialize theme manager
document.addEventListener('DOMContentLoaded', () => {
    window.themeManager = new ThemeManager();
});

// Add theme pulse animation to CSS
if (!document.getElementById('theme-animations')) {
    const style = document.createElement('style');
    style.id = 'theme-animations';
    style.textContent = `
        @keyframes themePulse {
            0% {
                opacity: 0;
            }
            50% {
                opacity: 0.3;
            }
            100% {
                opacity: 0;
            }
        }
        
        .theme-btn {
            position: relative;
            width: 40px;
            height: 40px;
            border-radius: 12px;
            background: var(--bg-secondary);
            border: 1px solid var(--border-color);
            padding: 0;
            cursor: pointer;
            transition: all 0.3s ease;
            overflow: hidden;
        }
        
        .theme-btn:hover {
            transform: translateY(-2px);
            box-shadow: var(--shadow-md);
        }
        
        .theme-btn.active {
            box-shadow: 0 0 0 2px var(--primary-color);
        }
        
        .theme-preview {
            width: 100%;
            height: 100%;
            border-radius: 10px;
        }
        
        .theme-switcher {
            display: flex;
            gap: 8px;
            padding: 12px;
            background: var(--bg-card);
            border-radius: 16px;
            border: 1px solid var(--border-color);
            position: fixed;
            bottom: 20px;
            right: 20px;
            z-index: 1000;
            backdrop-filter: blur(10px);
        }
    `;
    document.head.appendChild(style);
}