// js/advanced-animations.js
// Advanced Animation System with Physics and Particle Effects

class AnimationSystem {
    constructor() {
        this.animations = new Map();
        this.particles = [];
        this.effects = [];
        this.rafId = null;
        this.lastTime = 0;
        this.isRunning = false;
        
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.createBaseAnimations();
        this.startAnimationLoop();
    }
    
    setupEventListeners() {
        // Listen for animation triggers
        window.addEventListener('animation:play', (event) => {
            this.playAnimation(event.detail.name, event.detail.options);
        });
        
        window.addEventListener('animation:stop', (event) => {
            this.stopAnimation(event.detail.name);
        });
        
        window.addEventListener('particle:create', (event) => {
            this.createParticles(event.detail);
        });
        
        window.addEventListener('effect:create', (event) => {
            this.createEffect(event.detail);
        });
        
        // Scroll animations
        window.addEventListener('scroll', () => {
            this.handleScrollAnimations();
        });
        
        // Mouse move animations
        document.addEventListener('mousemove', (event) => {
            this.handleMouseMove(event);
        });
        
        // Click animations
        document.addEventListener('click', (event) => {
            this.handleClick(event);
        });
    }
    
    createBaseAnimations() {
        // Register base animations
        this.registerAnimation('fadeIn', this.createFadeInAnimation());
        this.registerAnimation('slideUp', this.createSlideUpAnimation());
        this.registerAnimation('scaleIn', this.createScaleInAnimation());
        this.registerAnimation('rotateIn', this.createRotateInAnimation());
        this.registerAnimation('glow', this.createGlowAnimation());
        this.registerAnimation('float', this.createFloatAnimation());
        this.registerAnimation('shake', this.createShakeAnimation());
        this.registerAnimation('pulse', this.createPulseAnimation());
        this.registerAnimation('wave', this.createWaveAnimation());
        this.registerAnimation('ripple', this.createRippleAnimation());
    }
    
    registerAnimation(name, animation) {
        this.animations.set(name, animation);
    }
    
    createFadeInAnimation() {
        return {
            play: (element, options = {}) => {
                const duration = options.duration || 500;
                const delay = options.delay || 0;
                
                element.style.opacity = '0';
                element.style.transform = 'translateY(20px)';
                element.style.transition = 'none';
                
                setTimeout(() => {
                    element.style.transition = `opacity ${duration}ms ease, transform ${duration}ms ease`;
                    element.style.opacity = '1';
                    element.style.transform = 'translateY(0)';
                    
                    // Clean up after animation
                    setTimeout(() => {
                        element.style.transition = '';
                    }, duration);
                }, delay);
            }
        };
    }
    
    createSlideUpAnimation() {
        return {
            play: (element, options = {}) => {
                const duration = options.duration || 600;
                const distance = options.distance || 50;
                
                element.style.transform = `translateY(${distance}px)`;
                element.style.opacity = '0';
                element.style.transition = 'none';
                
                requestAnimationFrame(() => {
                    element.style.transition = `transform ${duration}ms cubic-bezier(0.23, 1, 0.32, 1), opacity ${duration}ms ease`;
                    element.style.transform = 'translateY(0)';
                    element.style.opacity = '1';
                });
            }
        };
    }
    
    createScaleInAnimation() {
        return {
            play: (element, options = {}) => {
                const duration = options.duration || 400;
                const scaleFrom = options.scaleFrom || 0.8;
                
                element.style.transform = `scale(${scaleFrom})`;
                element.style.opacity = '0';
                element.style.transformOrigin = 'center';
                element.style.transition = 'none';
                
                requestAnimationFrame(() => {
                    element.style.transition = `transform ${duration}ms cubic-bezier(0.34, 1.56, 0.64, 1), opacity ${duration}ms ease`;
                    element.style.transform = 'scale(1)';
                    element.style.opacity = '1';
                });
            }
        };
    }
    
    createRotateInAnimation() {
        return {
            play: (element, options = {}) => {
                const duration = options.duration || 600;
                const rotation = options.rotation || 180;
                
                element.style.transform = `rotate(${rotation}deg) scale(0.5)`;
                element.style.opacity = '0';
                element.style.transformOrigin = 'center';
                element.style.transition = 'none';
                
                requestAnimationFrame(() => {
                    element.style.transition = `transform ${duration}ms cubic-bezier(0.34, 1.56, 0.64, 1), opacity ${duration}ms ease`;
                    element.style.transform = 'rotate(0deg) scale(1)';
                    element.style.opacity = '1';
                });
            }
        };
    }
    
    createGlowAnimation() {
        return {
            play: (element, options = {}) => {
                const duration = options.duration || 2000;
                const intensity = options.intensity || 0.3;
                const color = options.color || 'var(--primary-color)';
                
                const keyframes = `
                    @keyframes glow-${Date.now()} {
                        0%, 100% {
                            box-shadow: 0 0 5px ${color};
                        }
                        50% {
                            box-shadow: 0 0 30px ${color}, 0 0 40px ${color};
                        }
                    }
                `;
                
                const style = document.createElement('style');
                style.textContent = keyframes;
                document.head.appendChild(style);
                
                element.style.animation = `glow-${Date.now()} ${duration}ms ease-in-out infinite`;
                
                // Clean up style element after animation
                setTimeout(() => {
                    style.remove();
                }, duration);
            }
        };
    }
    
    createFloatAnimation() {
        return {
            play: (element, options = {}) => {
                const duration = options.duration || 3000;
                const distance = options.distance || 10;
                
                const keyframes = `
                    @keyframes float-${Date.now()} {
                        0%, 100% {
                            transform: translateY(0) rotate(0deg);
                        }
                        25% {
                            transform: translateY(-${distance}px) rotate(2deg);
                        }
                        75% {
                            transform: translateY(${distance/2}px) rotate(-2deg);
                        }
                    }
                `;
                
                const style = document.createElement('style');
                style.textContent = keyframes;
                document.head.appendChild(style);
                
                element.style.animation = `float-${Date.now()} ${duration}ms ease-in-out infinite`;
                
                setTimeout(() => {
                    style.remove();
                }, duration);
            }
        };
    }
    
    createShakeAnimation() {
        return {
            play: (element, options = {}) => {
                const duration = options.duration || 500;
                const intensity = options.intensity || 5;
                
                const keyframes = `
                    @keyframes shake-${Date.now()} {
                        0%, 100% { transform: translateX(0); }
                        10%, 30%, 50%, 70%, 90% { transform: translateX(-${intensity}px); }
                        20%, 40%, 60%, 80% { transform: translateX(${intensity}px); }
                    }
                `;
                
                const style = document.createElement('style');
                style.textContent = keyframes;
                document.head.appendChild(style);
                
                element.style.animation = `shake-${Date.now()} ${duration}ms cubic-bezier(.36,.07,.19,.97) both`;
                
                setTimeout(() => {
                    element.style.animation = '';
                    style.remove();
                }, duration);
            }
        };
    }
    
    createPulseAnimation() {
        return {
            play: (element, options = {}) => {
                const duration = options.duration || 1000;
                const scale = options.scale || 1.1;
                
                const keyframes = `
                    @keyframes pulse-${Date.now()} {
                        0%, 100% {
                            transform: scale(1);
                            opacity: 1;
                        }
                        50% {
                            transform: scale(${scale});
                            opacity: 0.8;
                        }
                    }
                `;
                
                const style = document.createElement('style');
                style.textContent = keyframes;
                document.head.appendChild(style);
                
                element.style.animation = `pulse-${Date.now()} ${duration}ms ease-in-out infinite`;
                
                setTimeout(() => {
                    style.remove();
                }, duration);
            }
        };
    }
    
    createWaveAnimation() {
        return {
            play: (element, options = {}) => {
                const duration = options.duration || 1000;
                const color = options.color || 'var(--primary-color)';
                
                // Create wave effect
                const wave = document.createElement('div');
                wave.style.cssText = `
                    position: absolute;
                    top: 50%;
                    left: 50%;
                    width: 0;
                    height: 0;
                    border-radius: 50%;
                    background: ${color};
                    opacity: 0.3;
                    transform: translate(-50%, -50%);
                    pointer-events: none;
                    z-index: 1000;
                `;
                
                element.style.position = 'relative';
                element.appendChild(wave);
                
                const startTime = Date.now();
                const animate = () => {
                    const elapsed = Date.now() - startTime;
                    const progress = Math.min(elapsed / duration, 1);
                    
                    if (progress >= 1) {
                        wave.remove();
                        return;
                    }
                    
                    // Ease out
                    const ease = 1 - Math.pow(1 - progress, 3);
                    
                    const size = element.offsetWidth * 2 * ease;
                    wave.style.width = `${size}px`;
                    wave.style.height = `${size}px`;
                    wave.style.opacity = 0.3 * (1 - progress);
                    
                    requestAnimationFrame(animate);
                };
                
                animate();
            }
        };
    }
    
    createRippleAnimation() {
        return {
            play: (element, options = {}) => {
                const color = options.color || 'rgba(255, 255, 255, 0.6)';
                const duration = options.duration || 600;
                
                // Get click position relative to element
                const rect = element.getBoundingClientRect();
                const x = options.x || rect.width / 2;
                const y = options.y || rect.height / 2;
                
                // Create ripple element
                const ripple = document.createElement('div');
                ripple.style.cssText = `
                    position: absolute;
                    top: ${y}px;
                    left: ${x}px;
                    width: 0;
                    height: 0;
                    border-radius: 50%;
                    background: ${color};
                    transform: translate(-50%, -50%);
                    pointer-events: none;
                    z-index: 1;
                `;
                
                element.style.position = 'relative';
                element.style.overflow = 'hidden';
                element.appendChild(ripple);
                
                // Animate ripple
                const size = Math.max(rect.width, rect.height) * 2;
                
                ripple.animate([
                    {
                        width: '0px',
                        height: '0px',
                        opacity: 0.6
                    },
                    {
                        width: `${size}px`,
                        height: `${size}px`,
                        opacity: 0
                    }
                ], {
                    duration: duration,
                    easing: 'cubic-bezier(0.4, 0, 0.2, 1)'
                }).onfinish = () => {
                    ripple.remove();
                };
            }
        };
    }
    
    playAnimation(name, element, options = {}) {
        const animation = this.animations.get(name);
        
        if (animation) {
            animation.play(element, options);
            
            // Emit event
            this.emit('animation:played', { name, element, options });
            
            return true;
        }
        
        console.warn(`Animation "${name}" not found`);
        return false;
    }
    
    stopAnimation(name, element) {
        if (element) {
            element.style.animation = '';
        }
        
        this.emit('animation:stopped', { name, element });
    }
    
    createParticles(config) {
        const {
            count = 50,
            x = window.innerWidth / 2,
            y = window.innerHeight / 2,
            color = 'var(--primary-color)',
            size = 3,
            speed = 2,
            spread = 100,
            shape = 'circle',
            lifetime = 1000
        } = config;
        
        for (let i = 0; i < count; i++) {
            const particle = {
                x,
                y,
                vx: (Math.random() - 0.5) * speed * 2,
                vy: (Math.random() - 0.5) * speed * 2,
                size: Math.random() * size + 1,
                color: this.randomizeColor(color),
                shape,
                rotation: Math.random() * 360,
                rotationSpeed: (Math.random() - 0.5) * 5,
                opacity: 1,
                createdAt: Date.now(),
                lifetime
            };
            
            // Add some randomness to position
            particle.x += (Math.random() - 0.5) * spread;
            particle.y += (Math.random() - 0.5) * spread;
            
            this.particles.push(particle);
        }
        
        this.emit('particles:created', { count, x, y });
    }
    
    createEffect(config) {
        const effect = {
            type: config.type || 'sparkle',
            x: config.x || 0,
            y: config.y || 0,
            duration: config.duration || 1000,
            intensity: config.intensity || 1,
            color: config.color || 'var(--primary-color)',
            createdAt: Date.now(),
            particles: []
        };
        
        switch (effect.type) {
            case 'sparkle':
                this.createSparkleEffect(effect);
                break;
            case 'explosion':
                this.createExplosionEffect(effect);
                break;
            case 'trail':
                this.createTrailEffect(effect);
                break;
            case 'orbit':
                this.createOrbitEffect(effect);
                break;
        }
        
        this.effects.push(effect);
        this.emit('effect:created', { type: effect.type, x: effect.x, y: effect.y });
    }
    
    createSparkleEffect(effect) {
        for (let i = 0; i < 20; i++) {
            const particle = {
                x: effect.x,
                y: effect.y,
                vx: (Math.random() - 0.5) * 4,
                vy: (Math.random() - 0.5) * 4,
                size: Math.random() * 3 + 1,
                color: this.randomizeColor(effect.color),
                shape: 'star',
                rotation: Math.random() * 360,
                rotationSpeed: (Math.random() - 0.5) * 10,
                opacity: 1,
                gravity: 0.05,
                createdAt: Date.now()
            };
            
            effect.particles.push(particle);
        }
    }
    
    createExplosionEffect(effect) {
        for (let i = 0; i < 100; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 5 + 2;
            
            const particle = {
                x: effect.x,
                y: effect.y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                size: Math.random() * 4 + 2,
                color: this.randomizeColor(effect.color),
                shape: Math.random() > 0.5 ? 'circle' : 'square',
                rotation: Math.random() * 360,
                rotationSpeed: (Math.random() - 0.5) * 8,
                opacity: 1,
                gravity: 0.1,
                decay: 0.02,
                createdAt: Date.now()
            };
            
            effect.particles.push(particle);
        }
    }
    
    createTrailEffect(effect) {
        // Trail effect creates particles along a path
        // This would be updated based on mouse movement
    }
    
    createOrbitEffect(effect) {
        for (let i = 0; i < 30; i++) {
            const radius = 50 + Math.random() * 100;
            const angle = Math.random() * Math.PI * 2;
            const speed = 0.01 + Math.random() * 0.02;
            
            const particle = {
                x: effect.x + Math.cos(angle) * radius,
                y: effect.y + Math.sin(angle) * radius,
                radius,
                angle,
                speed: speed * (Math.random() > 0.5 ? 1 : -1),
                size: Math.random() * 2 + 1,
                color: this.randomizeColor(effect.color),
                shape: 'circle',
                opacity: 0.7,
                createdAt: Date.now()
            };
            
            effect.particles.push(particle);
        }
    }
    
    startAnimationLoop() {
        if (this.isRunning) return;
        
        this.isRunning = true;
        this.lastTime = performance.now();
        
        const animate = (currentTime) => {
            this.rafId = requestAnimationFrame(animate);
            
            const deltaTime = currentTime - this.lastTime;
            this.lastTime = currentTime;
            
            // Update particles
            this.updateParticles(deltaTime);
            
            // Update effects
            this.updateEffects(deltaTime);
            
            // Render everything
            this.render();
        };
        
        animate(this.lastTime);
    }
    
    stopAnimationLoop() {
        if (this.rafId) {
            cancelAnimationFrame(this.rafId);
            this.rafId = null;
        }
        this.isRunning = false;
    }
    
    updateParticles(deltaTime) {
        const now = Date.now();
        
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const particle = this.particles[i];
            const age = now - particle.createdAt;
            
            // Remove old particles
            if (age > particle.lifetime) {
                this.particles.splice(i, 1);
                continue;
            }
            
            // Update position
            particle.x += particle.vx;
            particle.y += particle.vy;
            
            // Apply gravity if exists
            if (particle.gravity) {
                particle.vy += particle.gravity;
            }
            
            // Apply decay if exists
            if (particle.decay) {
                particle.opacity -= particle.decay;
                if (particle.opacity < 0) {
                    this.particles.splice(i, 1);
                    continue;
                }
            }
            
            // Update rotation
            particle.rotation += particle.rotationSpeed;
            
            // Bounce off edges (optional)
            if (particle.x < 0 || particle.x > window.innerWidth) {
                particle.vx *= -0.8;
            }
            if (particle.y < 0 || particle.y > window.innerHeight) {
                particle.vy *= -0.8;
            }
        }
    }
    
    updateEffects(deltaTime) {
        const now = Date.now();
        
        for (let i = this.effects.length - 1; i >= 0; i--) {
            const effect = this.effects[i];
            const age = now - effect.createdAt;
            
            // Remove old effects
            if (age > effect.duration) {
                this.effects.splice(i, 1);
                continue;
            }
            
            // Update effect particles
            this.updateEffectParticles(effect, deltaTime);
        }
    }
    
    updateEffectParticles(effect, deltaTime) {
        const now = Date.now();
        
        for (let i = effect.particles.length - 1; i >= 0; i--) {
            const particle = effect.particles[i];
            const age = now - particle.createdAt;
            
            if (age > effect.duration) {
                effect.particles.splice(i, 1);
                continue;
            }
            
            switch (effect.type) {
                case 'orbit':
                    // Update orbit position
                    particle.angle += particle.speed;
                    particle.x = effect.x + Math.cos(particle.angle) * particle.radius;
                    particle.y = effect.y + Math.sin(particle.angle) * particle.radius;
                    break;
                    
                default:
                    // Update normal particle physics
                    particle.x += particle.vx;
                    particle.y += particle.vy;
                    
                    if (particle.gravity) {
                        particle.vy += particle.gravity;
                    }
                    
                    particle.rotation += particle.rotationSpeed;
                    break;
            }
            
            // Fade out
            const progress = age / effect.duration;
            particle.opacity = 1 - progress;
        }
    }
    
    render() {
        // Get or create canvas for particle rendering
        let canvas = document.getElementById('animation-canvas');
        
        if (!canvas) {
            canvas = document.createElement('canvas');
            canvas.id = 'animation-canvas';
            canvas.style.cssText = `
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                pointer-events: none;
                z-index: 9998;
            `;
            document.body.appendChild(canvas);
        }
        
        const ctx = canvas.getContext('2d');
        
        // Resize canvas to match window
        if (canvas.width !== window.innerWidth || canvas.height !== window.innerHeight) {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        }
        
        // Clear canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Draw particles
        this.drawParticles(ctx);
        
        // Draw effects
        this.drawEffects(ctx);
    }
    
    drawParticles(ctx) {
        this.particles.forEach(particle => {
            ctx.save();
            ctx.globalAlpha = particle.opacity;
            ctx.fillStyle = particle.color;
            ctx.translate(particle.x, particle.y);
            ctx.rotate(particle.rotation * Math.PI / 180);
            
            switch (particle.shape) {
                case 'circle':
                    ctx.beginPath();
                    ctx.arc(0, 0, particle.size, 0, Math.PI * 2);
                    ctx.fill();
                    break;
                    
                case 'square':
                    ctx.fillRect(-particle.size, -particle.size, particle.size * 2, particle.size * 2);
                    break;
                    
                case 'star':
                    this.drawStar(ctx, 0, 0, particle.size, particle.size * 2, 5);
                    ctx.fill();
                    break;
            }
            
            ctx.restore();
        });
    }
    
    drawEffects(ctx) {
        this.effects.forEach(effect => {
            effect.particles.forEach(particle => {
                ctx.save();
                ctx.globalAlpha = particle.opacity;
                ctx.fillStyle = particle.color;
                ctx.translate(particle.x, particle.y);
                ctx.rotate(particle.rotation * Math.PI / 180);
                
                switch (particle.shape) {
                    case 'circle':
                        ctx.beginPath();
                        ctx.arc(0, 0, particle.size, 0, Math.PI * 2);
                        ctx.fill();
                        break;
                        
                    case 'square':
                        ctx.fillRect(-particle.size, -particle.size, particle.size * 2, particle.size * 2);
                        break;
                        
                    case 'star':
                        this.drawStar(ctx, 0, 0, particle.size, particle.size * 2, 5);
                        ctx.fill();
                        break;
                }
                
                ctx.restore();
            });
        });
    }
    
    drawStar(ctx, cx, cy, spikes, outerRadius, innerRadius) {
        let rot = Math.PI / 2 * 3;
        let x = cx;
        let y = cy;
        let step = Math.PI / spikes;
        
        ctx.beginPath();
        ctx.moveTo(cx, cy - outerRadius);
        
        for (let i = 0; i < spikes; i++) {
            x = cx + Math.cos(rot) * outerRadius;
            y = cy + Math.sin(rot) * outerRadius;
            ctx.lineTo(x, y);
            rot += step;
            
            x = cx + Math.cos(rot) * innerRadius;
            y = cy + Math.sin(rot) * innerRadius;
            ctx.lineTo(x, y);
            rot += step;
        }
        
        ctx.lineTo(cx, cy - outerRadius);
        ctx.closePath();
    }
    
    handleScrollAnimations() {
        // Animate elements based on scroll position
        const animatedElements = document.querySelectorAll('[data-animate-on-scroll]');
        
        animatedElements.forEach(element => {
            const rect = element.getBoundingClientRect();
            const windowHeight = window.innerHeight;
            
            // Check if element is in viewport
            if (rect.top < windowHeight * 0.8 && rect.bottom > 0) {
                const animation = element.getAttribute('data-animate-on-scroll');
                if (animation && !element.hasAttribute('data-animated')) {
                    this.playAnimation(animation, element);
                    element.setAttribute('data-animated', 'true');
                }
            }
        });
    }
    
    handleMouseMove(event) {
        // Create trailing particles
        if (Math.random() > 0.7) {
            this.createParticles({
                count: 1,
                x: event.clientX,
                y: event.clientY,
                color: 'var(--primary-color)',
                size: 1,
                speed: 0.5,
                spread: 5,
                lifetime: 1000
            });
        }
        
        // Parallax effect for elements with data-parallax
        const parallaxElements = document.querySelectorAll('[data-parallax]');
        
        parallaxElements.forEach(element => {
            const depth = parseFloat(element.getAttribute('data-parallax-depth') || 0.5);
            const moveX = (event.clientX - window.innerWidth / 2) * depth;
            const moveY = (event.clientY - window.innerHeight / 2) * depth;
            
            element.style.transform = `translate(${moveX}px, ${moveY}px)`;
        });
    }
    
    handleClick(event) {
        // Ripple effect on clickable elements
        const clickable = event.target.closest('button, .btn, .card, [data-ripple]');
        
        if (clickable) {
            const rect = clickable.getBoundingClientRect();
            const x = event.clientX - rect.left;
            const y = event.clientY - rect.top;
            
            this.playAnimation('ripple', clickable, { x, y });
        }
        
        // Create click explosion
        this.createEffect({
            type: 'explosion',
            x: event.clientX,
            y: event.clientY,
            color: 'var(--primary-color)',
            duration: 1000
        });
    }
    
    randomizeColor(baseColor) {
        // Convert hex to rgb
        let r, g, b;
        
        if (baseColor.startsWith('#')) {
            r = parseInt(baseColor.slice(1, 3), 16);
            g = parseInt(baseColor.slice(3, 5), 16);
            b = parseInt(baseColor.slice(5, 7), 16);
        } else if (baseColor.startsWith('rgb')) {
            const match = baseColor.match(/\d+/g);
            r = parseInt(match[0]);
            g = parseInt(match[1]);
            b = parseInt(match[2]);
        } else {
            return baseColor;
        }
        
        // Randomize slightly
        const variation = 30;
        r = Math.max(0, Math.min(255, r + (Math.random() - 0.5) * variation));
        g = Math.max(0, Math.min(255, g + (Math.random() - 0.5) * variation));
        b = Math.max(0, Math.min(255, b + (Math.random() - 0.5) * variation));
        
        return `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`;
    }
    
    emit(eventName, data) {
        const event = new CustomEvent(eventName, { detail: data });
        window.dispatchEvent(event);
    }
    
    // Public API
    getAnimations() {
        return Array.from(this.animations.keys());
    }
    
    clearParticles() {
        this.particles = [];
    }
    
    clearEffects() {
        this.effects = [];
    }
    
    getStats() {
        return {
            particles: this.particles.length,
            effects: this.effects.length,
            animations: this.animations.size,
            isRunning: this.isRunning
        };
    }
}

// Initialize animation system
document.addEventListener('DOMContentLoaded', () => {
    window.animationSystem = new AnimationSystem();
});