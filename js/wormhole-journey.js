// Wormhole Journey - Time Travel Experience
class WormholeJourney {
    constructor() {
        // Color palette
        this.colors = {
            deepNavy: 0x0A0F2C,
            cosmicTeal: 0x00FFE1,
            magentaLight: 0xFF00A6,
            starWhite: 0xF8F8F8
        };

        // Scene components
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.wormholeTunnel = null;
        this.lightStreaks = [];
        this.particles = null;
        this.milestones = [];

        // Animation state
        this.scrollProgress = 0;
        this.tunnelRotation = 0;
        this.warpSpeed = 0;
        this.timeCoordinate = 2024.1114;
        this.clock = new THREE.Clock();

        // Audio
        this.audioInitialized = false;
        this.cosmicDrone = null;
        this.warpSound = null;

        this.init();
    }

    async init() {
        try {
            console.log('Initializing Wormhole Journey...');
            
            // Initialize audio in background
            this.initAudio().catch(error => {
                console.warn('Audio initialization failed:', error);
            });
            
            console.log('Setting up scene...');
            this.setupScene();
            
            console.log('Creating wormhole tunnel...');
            this.createWormholeTunnel();
            
            console.log('Creating light streaks...');
            this.createLightStreaks();
            
            console.log('Creating particle field...');
            this.createParticleField();
            
            console.log('Creating hologram milestones...');
            this.createHologramMilestones();
            
            console.log('Setting up event listeners...');
            this.setupEventListeners();
            
            console.log('Starting animation...');
            this.animate();
            
            console.log('Hiding loading screen...');
            this.hideLoading();
            
            console.log('Wormhole Journey initialized successfully!');
            console.log('Scene objects:', this.scene.children.length);
            console.log('Tunnel segments:', this.wormholeTunnel ? this.wormholeTunnel.children.length : 'null');
        } catch (error) {
            console.error('Failed to initialize Wormhole Journey:', error);
            console.error('Error details:', error.stack);
            this.hideLoading();
        }
    }

    async initAudio() {
        try {
            await Tone.start();
            this.audioInitialized = true;

            // Cosmic ambient drone
            this.cosmicDrone = new Tone.Oscillator({
                frequency: 60,
                type: "sawtooth"
            }).toDestination();
            
            const droneFilter = new Tone.Filter({
                frequency: 300,
                type: "lowpass"
            }).toDestination();
            
            this.cosmicDrone.connect(droneFilter);
            this.cosmicDrone.volume.value = -30;
            this.cosmicDrone.start();

            // Warp sound effect
            this.warpSound = new Tone.Oscillator({
                frequency: 200,
                type: "sine"
            }).toDestination();
            
            this.warpSound.volume.value = -35;
            this.warpSound.start();

        } catch (error) {
            console.warn('Audio setup failed:', error);
        }
    }

    setupScene() {
        // Scene
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(this.colors.deepNavy);
        this.scene.fog = new THREE.Fog(this.colors.deepNavy, 50, 200);

        // Camera
        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.camera.position.set(0, 0, 10);

        // Renderer
        const canvas = document.getElementById('canvas');
        this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

        // Lighting
        const ambientLight = new THREE.AmbientLight(this.colors.cosmicTeal, 0.3);
        this.scene.add(ambientLight);

        const pointLight = new THREE.PointLight(this.colors.magentaLight, 1, 100);
        pointLight.position.set(0, 0, 20);
        this.scene.add(pointLight);
    }

    createWormholeTunnel() {
        console.log('Creating wormhole tunnel...');
        
        // Create tunnel segments
        const tunnelSegments = 30;
        const tunnelGroup = new THREE.Group();

        for (let i = 0; i < tunnelSegments; i++) {
            const z = -i * 6;
            const radius = 5 + Math.sin(i * 0.2) * 1;
            
            // Tunnel ring geometry - make it more visible
            const ringGeometry = new THREE.TorusGeometry(radius, 0.3, 8, 32);
            
            // Use simpler material first to ensure visibility
            const ringMaterial = new THREE.MeshBasicMaterial({
                color: i % 2 === 0 ? this.colors.cosmicTeal : this.colors.magentaLight,
                transparent: true,
                opacity: 0.7,
                wireframe: false,
                side: THREE.DoubleSide
            });

            const ring = new THREE.Mesh(ringGeometry, ringMaterial);
            ring.position.z = z;
            ring.userData = { 
                originalZ: z, 
                material: ringMaterial,
                index: i 
            };
            
            tunnelGroup.add(ring);
            console.log(`Created ring ${i} at z: ${z}, radius: ${radius}`);
        }

        // Add a simple test cube to make sure rendering works
        const testCube = new THREE.Mesh(
            new THREE.BoxGeometry(2, 2, 2),
            new THREE.MeshBasicMaterial({ color: this.colors.starWhite })
        );
        testCube.position.set(0, 0, -5);
        tunnelGroup.add(testCube);
        console.log('Added test cube');

        this.wormholeTunnel = tunnelGroup;
        this.scene.add(this.wormholeTunnel);
        console.log('Wormhole tunnel added to scene, total children:', tunnelGroup.children.length);
    }

    createLightStreaks() {
        console.log('Creating light streaks...');
        const streakCount = 50; // Reduced for better performance
        
        for (let i = 0; i < streakCount; i++) {
            const streakGeometry = new THREE.CylinderGeometry(0.05, 0.05, 10, 6);
            const streakMaterial = new THREE.MeshBasicMaterial({
                color: Math.random() > 0.5 ? this.colors.cosmicTeal : this.colors.magentaLight,
                transparent: true,
                opacity: 0.9
            });

            const streak = new THREE.Mesh(streakGeometry, streakMaterial);
            
            // Random position around the tunnel
            const angle = Math.random() * Math.PI * 2;
            const radius = 3 + Math.random() * 3;
            streak.position.x = Math.cos(angle) * radius;
            streak.position.y = Math.sin(angle) * radius;
            streak.position.z = -Math.random() * 100;
            
            // Align with tunnel direction
            streak.rotation.x = Math.PI / 2;
            streak.rotation.z = angle;
            
            streak.userData = {
                originalZ: streak.position.z,
                speed: 0.5 + Math.random() * 1.5,
                angle: angle,
                radius: radius
            };

            this.lightStreaks.push(streak);
            this.scene.add(streak);
        }
        console.log('Created', streakCount, 'light streaks');
    }

    createParticleField() {
        const particleCount = 2000;
        const positions = new Float32Array(particleCount * 3);
        const colors = new Float32Array(particleCount * 3);
        const sizes = new Float32Array(particleCount);

        for (let i = 0; i < particleCount; i++) {
            const i3 = i * 3;
            
            // Random positions in a large sphere
            const radius = 50 + Math.random() * 100;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.random() * Math.PI;
            
            positions[i3] = radius * Math.sin(phi) * Math.cos(theta);
            positions[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
            positions[i3 + 2] = -Math.random() * 300;
            
            // Color variation
            const colorChoice = Math.random();
            if (colorChoice < 0.4) {
                // Cosmic teal
                colors[i3] = 0.0;
                colors[i3 + 1] = 1.0;
                colors[i3 + 2] = 0.88;
            } else if (colorChoice < 0.8) {
                // Magenta
                colors[i3] = 1.0;
                colors[i3 + 1] = 0.0;
                colors[i3 + 2] = 0.65;
            } else {
                // Star white
                colors[i3] = 0.97;
                colors[i3 + 1] = 0.97;
                colors[i3 + 2] = 0.97;
            }
            
            sizes[i] = Math.random() * 3 + 1;
        }

        const particleGeometry = new THREE.BufferGeometry();
        particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        particleGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        particleGeometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

        const particleMaterial = new THREE.ShaderMaterial({
            uniforms: {
                time: { value: 0 },
                progress: { value: 0 }
            },
            vertexShader: `
                attribute float size;
                varying vec3 vColor;
                uniform float time;
                uniform float progress;
                
                void main() {
                    vColor = color;
                    
                    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
                    gl_PointSize = size * (300.0 / -mvPosition.z) * (1.0 + progress * 2.0);
                    gl_Position = projectionMatrix * mvPosition;
                }
            `,
            fragmentShader: `
                varying vec3 vColor;
                
                void main() {
                    float distanceToCenter = distance(gl_PointCoord, vec2(0.5));
                    float alpha = 1.0 - smoothstep(0.0, 0.5, distanceToCenter);
                    
                    gl_FragColor = vec4(vColor, alpha);
                }
            `,
            transparent: true,
            vertexColors: true,
            blending: THREE.AdditiveBlending
        });

        this.particles = new THREE.Points(particleGeometry, particleMaterial);
        this.scene.add(this.particles);
    }

    createHologramMilestones() {
        // Milestones will be managed through DOM elements
        // We'll create 3D markers for them
        const milestonePositions = [
            { x: -15, y: 8, z: -20 },
            { x: 20, y: -10, z: -60 },
            { x: -10, y: 5, z: -100 },
            { x: 15, y: -8, z: -140 },
            { x: -20, y: 12, z: -180 }
        ];

        milestonePositions.forEach((pos, index) => {
            const markerGeometry = new THREE.OctahedronGeometry(1);
            const markerMaterial = new THREE.MeshBasicMaterial({
                color: this.colors.cosmicTeal,
                transparent: true,
                opacity: 0.7,
                wireframe: true
            });

            const marker = new THREE.Mesh(markerGeometry, markerMaterial);
            marker.position.set(pos.x, pos.y, pos.z);
            marker.userData = { 
                index: index,
                originalPosition: pos,
                domElement: document.getElementById(`milestone${index + 1}`)
            };

            this.milestones.push(marker);
            this.scene.add(marker);
        });
    }

    setupEventListeners() {
        // Scroll event
        let ticking = false;
        
        const updateScroll = () => {
            const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
            const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
            const newProgress = Math.min(scrollTop / scrollHeight, 1);
            
            console.log('Scroll detected:', {
                scrollTop,
                scrollHeight,
                progress: newProgress,
                oldProgress: this.scrollProgress
            });
            
            this.scrollProgress = newProgress;
            
            this.updateWormhole();
            this.updateHUD();
            this.updateMilestones();
            
            ticking = false;
        };

        window.addEventListener('scroll', (e) => {
            console.log('Scroll event triggered');
            if (!ticking) {
                requestAnimationFrame(updateScroll);
                ticking = true;
            }
        });

        // Also listen for wheel events as backup
        window.addEventListener('wheel', (e) => {
            console.log('Wheel event:', e.deltaY);
            // Simulate scroll progress with wheel
            this.scrollProgress = Math.max(0, Math.min(1, this.scrollProgress + (e.deltaY * 0.001)));
            this.updateWormhole();
            this.updateHUD();
            this.updateMilestones();
        });

        // Mouse movement for custom cursor
        const cursor = document.querySelector('.cosmic-cursor');
        document.addEventListener('mousemove', (e) => {
            cursor.style.left = e.clientX + 'px';
            cursor.style.top = e.clientY + 'px';
        });

        // Window resize
        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });
    }

    updateWormhole() {
        if (!this.wormholeTunnel) {
            console.log('No wormhole tunnel found');
            return;
        }

        const elapsedTime = this.clock.getElapsedTime();
        
        // Continuous rotation + scroll-based rotation
        this.tunnelRotation += 0.005 + (this.scrollProgress * 0.02);
        this.wormholeTunnel.rotation.z = this.tunnelRotation;

        console.log('Updating wormhole - Progress:', this.scrollProgress, 'Rotation:', this.tunnelRotation);

        // Update tunnel segments
        this.wormholeTunnel.children.forEach((ring, index) => {
            if (!ring.userData) return;
            
            const material = ring.userData.material;
            
            // Stretch tunnel forward based on scroll
            const stretchFactor = 1 + this.scrollProgress * 3;
            ring.position.z = ring.userData.originalZ * stretchFactor;
            
            // Fade out distant rings
            const distance = Math.abs(ring.position.z);
            const opacity = Math.max(0.2, 1 - distance / 150);
            
            if (material) {
                material.opacity = opacity;
                
                // Add some pulsing effect
                const pulse = Math.sin(elapsedTime * 2 + index * 0.5) * 0.2 + 0.8;
                material.opacity *= pulse;
            }
        });

        // Update light streaks
        this.lightStreaks.forEach(streak => {
            const speed = streak.userData.speed * (1 + this.scrollProgress * 5);
            streak.position.z += speed;
            
            // Reset position when too far
            if (streak.position.z > 50) {
                streak.position.z = -200;
            }
            
            // Animate position around tunnel
            const time = this.clock.getElapsedTime();
            const angle = streak.userData.angle + time * 0.5;
            const radius = streak.userData.radius + Math.sin(time * 2) * 0.5;
            
            streak.position.x = Math.cos(angle) * radius;
            streak.position.y = Math.sin(angle) * radius;
            
            // Update opacity based on distance
            const distance = Math.abs(streak.position.z);
            streak.material.opacity = Math.max(0.2, 1 - distance / 150);
        });

        // Update particles
        if (this.particles) {
            const positions = this.particles.geometry.attributes.position.array;
            
            for (let i = 0; i < positions.length; i += 3) {
                positions[i + 2] += (1 + this.scrollProgress * 10) * 0.5;
                
                // Reset particles that are too close
                if (positions[i + 2] > 50) {
                    positions[i + 2] = -300;
                }
            }
            
            this.particles.geometry.attributes.position.needsUpdate = true;
            this.particles.material.uniforms.time.value = this.clock.getElapsedTime();
            this.particles.material.uniforms.progress.value = this.scrollProgress;
        }

        // Update camera position for depth effect
        this.camera.position.z = 10 - this.scrollProgress * 5;
        
        // Update audio
        this.updateAudio();
    }

    updateAudio() {
        if (!this.audioInitialized) return;

        // Update warp speed sound
        this.warpSpeed = this.scrollProgress;
        const warpFreq = 200 + (this.warpSpeed * 800);
        this.warpSound.frequency.setValueAtTime(warpFreq, Tone.now());
        this.warpSound.volume.value = -35 + (this.warpSpeed * 15);

        // Update cosmic drone
        const droneFreq = 60 + (this.warpSpeed * 40);
        this.cosmicDrone.frequency.setValueAtTime(droneFreq, Tone.now());
    }

    updateHUD() {
        // Update time coordinate
        this.timeCoordinate = 2024.1114 + (this.scrollProgress * 1000);
        document.getElementById('timeValue').textContent = this.timeCoordinate.toFixed(4);

        // Update speed
        const speedValue = (this.scrollProgress * 0.99).toFixed(2);
        document.getElementById('speedValue').textContent = speedValue + 'c';

        // Update progress bar
        document.getElementById('progressFill').style.width = (this.scrollProgress * 100) + '%';
    }

    updateMilestones() {
        this.milestones.forEach((marker, index) => {
            const domElement = marker.userData.domElement;
            if (!domElement) return;

            // Calculate visibility based on scroll progress
            const milestoneProgress = (index + 1) / this.milestones.length;
            const threshold = 0.1;
            const isVisible = this.scrollProgress >= (milestoneProgress - threshold) && 
                             this.scrollProgress <= (milestoneProgress + threshold);

            if (isVisible) {
                domElement.classList.add('visible');
                marker.material.opacity = 1;
            } else {
                domElement.classList.remove('visible');
                marker.material.opacity = 0.3;
            }

            // Rotate marker
            marker.rotation.x += 0.01;
            marker.rotation.y += 0.02;
        });
    }

    animate() {
        requestAnimationFrame(() => this.animate());

        const deltaTime = this.clock.getDelta();
        const elapsedTime = this.clock.getElapsedTime();

        // Continuously update wormhole (even without scrolling)
        this.updateWormhole();
        this.updateHUD();

        // Continuous rotation and animation
        if (this.wormholeTunnel) {
            this.wormholeTunnel.children.forEach(ring => {
                if (ring.userData.material && ring.userData.material.uniforms) {
                    ring.userData.material.uniforms.time.value = elapsedTime;
                }
            });
        }

        this.renderer.render(this.scene, this.camera);
    }

    hideLoading() {
        console.log('Hiding loading screen...');
        
        // Force hide loading after 3 seconds no matter what
        setTimeout(() => {
            const loading = document.getElementById('loading');
            if (loading && loading.style.display !== 'none') {
                console.log('Force hiding loading screen');
                loading.style.display = 'none';
            }
        }, 3000);
        
        // Normal hide sequence
        setTimeout(() => {
            const loading = document.getElementById('loading');
            if (loading) {
                console.log('Starting loading fade out...');
                loading.style.opacity = '0';
                setTimeout(() => {
                    loading.style.display = 'none';
                    console.log('Loading screen hidden');
                }, 1000);
            }
        }, 1500);
    }
}

// Initialize when page loads
window.addEventListener('load', () => {
    console.log('Page loaded, initializing Wormhole Journey...');
    try {
        new WormholeJourney();
    } catch (error) {
        console.error('Failed to create WormholeJourney:', error);
        // Force hide loading screen if initialization fails
        setTimeout(() => {
            const loading = document.getElementById('loading');
            if (loading) {
                loading.style.display = 'none';
                document.body.innerHTML += '<div style="position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); color: #00FFE1; font-family: monospace; text-align: center; z-index: 9999;"><h2>Wormhole Journey</h2><p>Initialization Error</p><p>Please check the browser console for details.</p></div>';
            }
        }, 1000);
    }
});

// Backup initialization
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, checking if wormhole needs initialization...');
    setTimeout(() => {
        const loading = document.getElementById('loading');
        if (loading && loading.style.display !== 'none') {
            console.log('Loading still visible, attempting backup initialization...');
            try {
                new WormholeJourney();
            } catch (error) {
                console.error('Backup initialization failed:', error);
            }
        }
    }, 2000);
});
