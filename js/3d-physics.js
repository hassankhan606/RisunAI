// js/3d-physics.js
// Real-time 3D Theme Physics Engine

class Physics3D {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.particles = [];
        this.lights = [];
        this.meshes = [];
        this.clock = new THREE.Clock();
        this.mouse = new THREE.Vector2();
        this.raycaster = new THREE.Raycaster();
        this.intersected = null;
        this.isInitialized = false;
        
        this.init();
    }
    
    init() {
        this.setupScene();
        this.setupCamera();
        this.setupRenderer();
        this.setupLights();
        this.setupEventListeners();
        this.animate();
        this.isInitialized = true;
    }
    
    setupScene() {
        this.scene = new THREE.Scene();
        this.scene.fog = new THREE.FogExp2(0x000000, 0.001);
        
        // Add stars
        this.createStarField();
        
        // Add floating particles
        this.createFloatingParticles();
        
        // Add main object
        this.createMainObject();
    }
    
    setupCamera() {
        this.camera = new THREE.PerspectiveCamera(
            75,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );
        this.camera.position.z = 15;
        this.camera.position.y = 5;
    }
    
    setupRenderer() {
        this.renderer = new THREE.WebGLRenderer({
            alpha: true,
            antialias: true,
            powerPreference: "high-performance"
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        
        const container = document.getElementById('bg3d-container');
        if (container) {
            container.appendChild(this.renderer.domElement);
        }
    }
    
    setupLights() {
        // Ambient light
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
        this.scene.add(ambientLight);
        this.lights.push(ambientLight);
        
        // Directional light
        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(10, 10, 5);
        directionalLight.castShadow = true;
        directionalLight.shadow.mapSize.width = 2048;
        directionalLight.shadow.mapSize.height = 2048;
        this.scene.add(directionalLight);
        this.lights.push(directionalLight);
        
        // Point lights
        const colors = [0x6366f1, 0x10b981, 0xf59e0b, 0x8b5cf6];
        colors.forEach((color, i) => {
            const light = new THREE.PointLight(color, 0.5, 50);
            light.position.set(
                Math.cos(i * Math.PI / 2) * 10,
                5,
                Math.sin(i * Math.PI / 2) * 10
            );
            this.scene.add(light);
            this.lights.push(light);
        });
    }
    
    createStarField() {
        const starGeometry = new THREE.BufferGeometry();
        const starCount = 2000;
        const positions = new Float32Array(starCount * 3);
        
        for (let i = 0; i < starCount * 3; i += 3) {
            positions[i] = (Math.random() - 0.5) * 2000;
            positions[i + 1] = (Math.random() - 0.5) * 2000;
            positions[i + 2] = (Math.random() - 0.5) * 2000;
        }
        
        starGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        
        const starMaterial = new THREE.PointsMaterial({
            size: 0.7,
            sizeAttenuation: true,
            color: 0xffffff,
            transparent: true,
            opacity: 0.8
        });
        
        const stars = new THREE.Points(starGeometry, starMaterial);
        this.scene.add(stars);
        this.particles.push(stars);
    }
    
    createFloatingParticles() {
        const particleCount = 100;
        const geometry = new THREE.IcosahedronGeometry(0.2, 0);
        const material = new THREE.MeshPhysicalMaterial({
            color: 0x6366f1,
            metalness: 0.3,
            roughness: 0.4,
            clearcoat: 0.5,
            clearcoatRoughness: 0.1,
            emissive: 0x6366f1,
            emissiveIntensity: 0.2
        });
        
        for (let i = 0; i < particleCount; i++) {
            const particle = new THREE.Mesh(geometry, material.clone());
            
            // Random position
            particle.position.x = (Math.random() - 0.5) * 50;
            particle.position.y = (Math.random() - 0.5) * 50;
            particle.position.z = (Math.random() - 0.5) * 50;
            
            // Random velocity
            particle.userData.velocity = new THREE.Vector3(
                (Math.random() - 0.5) * 0.02,
                (Math.random() - 0.5) * 0.02,
                (Math.random() - 0.5) * 0.02
            );
            
            // Random rotation
            particle.userData.rotation = new THREE.Vector3(
                Math.random() * 0.02,
                Math.random() * 0.02,
                Math.random() * 0.02
            );
            
            // Random scale
            const scale = 0.5 + Math.random() * 1.5;
            particle.scale.set(scale, scale, scale);
            
            // Random color
            const colors = [
                0x6366f1, // Primary
                0x10b981, // Secondary
                0xf59e0b, // Accent
                0x8b5cf6  // Purple
            ];
            particle.material.color.setHex(colors[Math.floor(Math.random() * colors.length)]);
            
            this.scene.add(particle);
            this.particles.push(particle);
        }
    }
    
    createMainObject() {
        // Create a futuristic core object
        const coreGeometry = new THREE.IcosahedronGeometry(3, 2);
        const coreMaterial = new THREE.MeshPhysicalMaterial({
            color: 0x6366f1,
            metalness: 0.8,
            roughness: 0.2,
            clearcoat: 1,
            clearcoatRoughness: 0.1,
            emissive: 0x6366f1,
            emissiveIntensity: 0.3,
            transparent: true,
            opacity: 0.8
        });
        
        this.core = new THREE.Mesh(coreGeometry, coreMaterial);
        this.core.position.y = 2;
        this.scene.add(this.core);
        this.meshes.push(this.core);
        
        // Create orbiting rings
        this.createOrbitingRings();
        
        // Create floating cubes
        this.createFloatingCubes();
    }
    
    createOrbitingRings() {
        const ringCount = 3;
        const ringColors = [0x6366f1, 0x10b981, 0xf59e0b];
        
        for (let i = 0; i < ringCount; i++) {
            const ringGeometry = new THREE.TorusGeometry(5 + i * 2, 0.2, 16, 100);
            const ringMaterial = new THREE.MeshPhysicalMaterial({
                color: ringColors[i],
                metalness: 0.7,
                roughness: 0.2,
                emissive: ringColors[i],
                emissiveIntensity: 0.3,
                transparent: true,
                opacity: 0.6
            });
            
            const ring = new THREE.Mesh(ringGeometry, ringMaterial);
            ring.rotation.x = Math.PI / 2;
            ring.position.y = 2;
            
            // Store orbit data
            ring.userData = {
                speed: 0.01 + i * 0.005,
                radius: 5 + i * 2,
                height: 2
            };
            
            this.scene.add(ring);
            this.meshes.push(ring);
        }
    }
    
    createFloatingCubes() {
        const cubeCount = 20;
        const cubeGeometry = new THREE.BoxGeometry(1, 1, 1);
        
        for (let i = 0; i < cubeCount; i++) {
            const material = new THREE.MeshPhysicalMaterial({
                color: Math.random() > 0.5 ? 0x6366f1 : 0x10b981,
                metalness: 0.5,
                roughness: 0.3,
                transparent: true,
                opacity: 0.7
            });
            
            const cube = new THREE.Mesh(cubeGeometry, material);
            
            // Position in a sphere
            const radius = 10 + Math.random() * 10;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.random() * Math.PI;
            
            cube.position.x = radius * Math.sin(phi) * Math.cos(theta);
            cube.position.y = (Math.random() - 0.5) * 20;
            cube.position.z = radius * Math.sin(phi) * Math.sin(theta);
            
            // Random rotation
            cube.rotation.x = Math.random() * Math.PI;
            cube.rotation.y = Math.random() * Math.PI;
            
            // Store physics data
            cube.userData = {
                velocity: new THREE.Vector3(
                    (Math.random() - 0.5) * 0.01,
                    (Math.random() - 0.5) * 0.01,
                    (Math.random() - 0.5) * 0.01
                ),
                rotationSpeed: new THREE.Vector3(
                    Math.random() * 0.01,
                    Math.random() * 0.01,
                    Math.random() * 0.01
                ),
                orbitRadius: radius,
                orbitAngle: theta,
                orbitSpeed: (Math.random() - 0.5) * 0.005
            };
            
            this.scene.add(cube);
            this.meshes.push(cube);
        }
    }
    
    setupEventListeners() {
        // Mouse movement
        document.addEventListener('mousemove', (event) => {
            this.mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
            this.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
        });
        
        // Window resize
        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });
        
        // Scroll effect
        window.addEventListener('scroll', () => {
            const scrollY = window.scrollY;
            const maxScroll = document.body.scrollHeight - window.innerHeight;
            const scrollPercent = scrollY / maxScroll;
            
            // Adjust camera based on scroll
            this.camera.position.y = 5 - scrollPercent * 10;
            this.camera.lookAt(this.scene.position);
        });
    }
    
    animate() {
        requestAnimationFrame(() => this.animate());
        const delta = this.clock.getDelta();
        
        // Update particles
        this.updateParticles(delta);
        
        // Update orbiting rings
        this.updateOrbitingRings(delta);
        
        // Update floating cubes
        this.updateFloatingCubes(delta);
        
        // Update core rotation
        if (this.core) {
            this.core.rotation.x += 0.001;
            this.core.rotation.y += 0.002;
            this.core.rotation.z += 0.0005;
            
            // Pulsing effect
            const pulse = Math.sin(Date.now() * 0.001) * 0.1 + 1;
            this.core.scale.set(pulse, pulse, pulse);
        }
        
        // Mouse interaction
        this.updateMouseInteraction();
        
        // Render scene
        this.renderer.render(this.scene, this.camera);
    }
    
    updateParticles(delta) {
        this.particles.forEach((particle, index) => {
            if (particle.userData.velocity) {
                // Update position
                particle.position.x += particle.userData.velocity.x;
                particle.position.y += particle.userData.velocity.y;
                particle.position.z += particle.userData.velocity.z;
                
                // Update rotation
                particle.rotation.x += particle.userData.rotation.x;
                particle.rotation.y += particle.userData.rotation.y;
                particle.rotation.z += particle.userData.rotation.z;
                
                // Boundary check
                const bounds = 30;
                if (Math.abs(particle.position.x) > bounds) particle.userData.velocity.x *= -1;
                if (Math.abs(particle.position.y) > bounds) particle.userData.velocity.y *= -1;
                if (Math.abs(particle.position.z) > bounds) particle.userData.velocity.z *= -1;
                
                // Pulsing effect
                const pulse = Math.sin(Date.now() * 0.001 + index) * 0.2 + 1;
                particle.scale.set(pulse, pulse, pulse);
            }
        });
    }
    
    updateOrbitingRings(delta) {
        this.meshes.forEach(mesh => {
            if (mesh.userData.speed) {
                // Rotate around Y axis
                mesh.rotation.y += mesh.userData.speed;
                
                // Bobbing motion
                mesh.position.y = mesh.userData.height + Math.sin(Date.now() * 0.001) * 0.5;
                
                // Color cycling
                const time = Date.now() * 0.001;
                const hue = (time * 0.1 + mesh.userData.speed * 100) % 1;
                mesh.material.color.setHSL(hue, 0.7, 0.5);
            }
        });
    }
    
    updateFloatingCubes(delta) {
        this.meshes.forEach(mesh => {
            if (mesh.userData.orbitRadius) {
                // Orbit around center
                mesh.userData.orbitAngle += mesh.userData.orbitSpeed;
                mesh.position.x = Math.cos(mesh.userData.orbitAngle) * mesh.userData.orbitRadius;
                mesh.position.z = Math.sin(mesh.userData.orbitAngle) * mesh.userData.orbitRadius;
                
                // Bobbing motion
                mesh.position.y += Math.sin(Date.now() * 0.001 + mesh.userData.orbitAngle) * 0.01;
                
                // Rotation
                mesh.rotation.x += mesh.userData.rotationSpeed.x;
                mesh.rotation.y += mesh.userData.rotationSpeed.y;
                mesh.rotation.z += mesh.userData.rotationSpeed.z;
                
                // Scale pulsing
                const pulse = Math.sin(Date.now() * 0.002 + mesh.userData.orbitAngle) * 0.1 + 1;
                mesh.scale.set(pulse, pulse, pulse);
            }
        });
    }
    
    updateMouseInteraction() {
        // Update raycaster
        this.raycaster.setFromCamera(this.mouse, this.camera);
        
        // Find intersections
        const intersects = this.raycaster.intersectObjects(this.meshes);
        
        if (intersects.length > 0) {
            if (this.intersected !== intersects[0].object) {
                if (this.intersected) {
                    // Reset previous intersection
                    this.intersected.material.emissive.setHex(this.intersected.currentHex);
                }
                
                // Store new intersection
                this.intersected = intersects[0].object;
                this.intersected.currentHex = this.intersected.material.emissive.getHex();
                this.intersected.material.emissive.setHex(0xff0000);
            }
        } else {
            if (this.intersected) {
                this.intersected.material.emissive.setHex(this.intersected.currentHex);
            }
            this.intersected = null;
        }
    }
    
    // Theme switching methods
    changeTheme(themeName) {
        const themes = {
            'dark-mountain': {
                fogColor: 0x0a0a0f,
                particleColor: 0x6366f1,
                lightColor: 0x6366f1,
                bgColor: 0x0a0a0f
            },
            'sun-rising': {
                fogColor: 0x0f172a,
                particleColor: 0xf59e0b,
                lightColor: 0xf59e0b,
                bgColor: 0x0f172a
            },
            'cyberpunk': {
                fogColor: 0x00001a,
                particleColor: 0x00ff9d,
                lightColor: 0xff00ff,
                bgColor: 0x00001a
            },
            'ocean-deep': {
                fogColor: 0x001233,
                particleColor: 0x00bbf9,
                lightColor: 0x00f5d4,
                bgColor: 0x001233
            },
            'quantum': {
                fogColor: 0x1a0033,
                particleColor: 0x9d4edd,
                lightColor: 0xc77dff,
                bgColor: 0x1a0033
            }
        };
        
        const theme = themes[themeName];
        if (!theme) return;
        
        // Animate theme change
        this.animateThemeChange(theme);
    }
    
    animateThemeChange(newTheme) {
        // Store current colors
        const oldFogColor = new THREE.Color(this.scene.fog.color);
        const newFogColor = new THREE.Color(newTheme.fogColor);
        
        // Animate particles
        this.particles.forEach((particle, index) => {
            if (particle.material.color) {
                const targetColor = new THREE.Color(newTheme.particleColor);
                const currentColor = particle.material.color.clone();
                
                // Create animation
                const startTime = Date.now();
                const duration = 1000;
                
                const animate = () => {
                    const elapsed = Date.now() - startTime;
                    const progress = Math.min(elapsed / duration, 1);
                    
                    // Ease function
                    const ease = 1 - Math.pow(1 - progress, 3);
                    
                    // Interpolate color
                    const color = currentColor.lerp(targetColor, ease);
                    particle.material.color.copy(color);
                    
                    if (progress < 1) {
                        requestAnimationFrame(animate);
                    }
                };
                
                animate();
            }
        });
        
        // Animate lights
        this.lights.forEach((light, index) => {
            if (light.isPointLight || light.isDirectionalLight) {
                const targetColor = new THREE.Color(newTheme.lightColor);
                const currentColor = light.color.clone();
                
                const startTime = Date.now();
                const duration = 1000;
                
                const animate = () => {
                    const elapsed = Date.now() - startTime;
                    const progress = Math.min(elapsed / duration, 1);
                    const ease = 1 - Math.pow(1 - progress, 3);
                    
                    const color = currentColor.lerp(targetColor, ease);
                    light.color.copy(color);
                    
                    if (progress < 1) {
                        requestAnimationFrame(animate);
                    }
                };
                
                animate();
            }
        });
        
        // Animate fog
        const startTime = Date.now();
        const duration = 1000;
        
        const animateFog = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const ease = 1 - Math.pow(1 - progress, 3);
            
            const color = oldFogColor.lerp(newFogColor, ease);
            this.scene.fog.color.copy(color);
            
            if (progress < 1) {
                requestAnimationFrame(animateFog);
            }
        };
        
        animateFog();
    }
    
    // Interactive methods
    addExplosion(x, y, z) {
        const particleCount = 50;
        const geometry = new THREE.SphereGeometry(0.1, 8, 8);
        
        for (let i = 0; i < particleCount; i++) {
            const material = new THREE.MeshBasicMaterial({
                color: Math.random() > 0.5 ? 0xff0000 : 0xffff00,
                transparent: true,
                opacity: 0.8
            });
            
            const particle = new THREE.Mesh(geometry, material);
            particle.position.set(x, y, z);
            
            // Random velocity
            const velocity = new THREE.Vector3(
                (Math.random() - 0.5) * 0.2,
                (Math.random() - 0.5) * 0.2,
                (Math.random() - 0.5) * 0.2
            );
            
            particle.userData = {
                velocity: velocity,
                life: 1.0,
                decay: 0.02 + Math.random() * 0.03
            };
            
            this.scene.add(particle);
            
            // Remove after animation
            setTimeout(() => {
                this.scene.remove(particle);
                particle.geometry.dispose();
                particle.material.dispose();
            }, 1000);
        }
    }
    
    createWave(x, z) {
        const waveGeometry = new THREE.RingGeometry(1, 10, 32);
        const waveMaterial = new THREE.MeshBasicMaterial({
            color: 0x6366f1,
            transparent: true,
            opacity: 0.5,
            side: THREE.DoubleSide
        });
        
        const wave = new THREE.Mesh(waveGeometry, waveMaterial);
        wave.position.set(x, 0, z);
        wave.rotation.x = Math.PI / 2;
        
        this.scene.add(wave);
        
        // Animate wave
        const startTime = Date.now();
        const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / 1000, 1);
            
            if (progress >= 1) {
                this.scene.remove(wave);
                wave.geometry.dispose();
                wave.material.dispose();
                return;
            }
            
            // Expand
            const scale = 1 + progress * 3;
            wave.scale.set(scale, scale, scale);
            
            // Fade out
            waveMaterial.opacity = 0.5 * (1 - progress);
            
            requestAnimationFrame(animate);
        };
        
        animate();
    }
}

// Initialize 3D physics
document.addEventListener('DOMContentLoaded', () => {
    window.physics3D = new Physics3D();
});