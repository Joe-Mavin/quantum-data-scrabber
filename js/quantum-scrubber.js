// Quantum Data Scrubber - Main Application
class QuantumDataScrubber {
    constructor() {
        // Color palette
        this.colors = {
            gunmetalGray: 0x333A40,
            alertOrange: 0xFF6B00,
            glacierWhite: 0xF0F8FF,
            containedBlue: 0x0096FF
        };

        // Scene setup
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.acceleratorChamber = null;
        this.energyField = null;
        this.particles = [];
        this.dataObjects = [];
        this.activeDataObject = null;

        // Interaction state
        this.energySaturation = 0;
        this.scrollVelocity = 0;
        this.isScrolling = false;
        this.cameraShake = { x: 0, y: 0, z: 0 };

        // Audio system
        this.audioContext = null;
        this.ambientDrone = null;
        this.electronicWhine = null;
        this.isAudioInitialized = false;

        // Animation
        this.animationId = null;
        this.clock = new THREE.Clock();

        this.init();
    }

    async init() {
        try {
            console.log('Initializing Quantum Data Scrubber...');
            
            // Initialize audio in background (non-blocking)
            this.initAudio().catch(error => {
                console.warn('Audio initialization failed, continuing without audio:', error);
            });
            
            console.log('Setting up scene...');
            this.setupScene();
            
            console.log('Creating accelerator chamber...');
            this.createAcceleratorChamber();
            
            console.log('Creating energy field...');
            this.createEnergyField();
            
            console.log('Creating data objects...');
            this.createDataObjects();
            
            console.log('Setting up event listeners...');
            this.setupEventListeners();
            
            console.log('Starting animation...');
            this.animate();
            
            console.log('Hiding loading screen...');
            this.hideLoading();
            
            console.log('Quantum Data Scrubber initialized successfully!');
        } catch (error) {
            console.error('Failed to initialize Quantum Data Scrubber:', error);
            // Still try to hide loading screen even if there's an error
            this.hideLoading();
        }
    }

    async initAudio() {
        try {
            await Tone.start();
            this.isAudioInitialized = true;

            // Ambient drone - low RPM mechanical grinding
            this.ambientDrone = new Tone.Oscillator({
                frequency: 45,
                type: "sawtooth"
            }).toDestination();
            
            const droneFilter = new Tone.Filter({
                frequency: 200,
                type: "lowpass"
            }).toDestination();
            
            this.ambientDrone.connect(droneFilter);
            this.ambientDrone.volume.value = -25;
            this.ambientDrone.start();

            // Electronic whine for scroll interaction
            this.electronicWhine = new Tone.Oscillator({
                frequency: 800,
                type: "sine"
            }).toDestination();
            
            this.electronicWhine.volume.value = -40;
            this.electronicWhine.start();

        } catch (error) {
            console.warn('Audio initialization failed:', error);
        }
    }

    setupScene() {
        // Scene
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x0a0a0a);
        this.scene.fog = new THREE.Fog(0x0a0a0a, 10, 100);

        // Camera - fixed position looking down the accelerator
        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.camera.position.set(0, 0, 15);
        this.camera.lookAt(0, 0, 0);

        // Renderer
        const canvas = document.getElementById('canvas');
        this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

        // Lighting
        const ambientLight = new THREE.AmbientLight(this.colors.containedBlue, 0.2);
        this.scene.add(ambientLight);

        const directionalLight = new THREE.DirectionalLight(this.colors.glacierWhite, 0.8);
        directionalLight.position.set(0, 10, 10);
        directionalLight.castShadow = true;
        this.scene.add(directionalLight);
    }

    createAcceleratorChamber() {
        // Main cylindrical chamber
        const chamberGeometry = new THREE.CylinderGeometry(8, 8, 30, 32, 1, true);
        const chamberMaterial = new THREE.MeshLambertMaterial({
            color: this.colors.gunmetalGray,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.8
        });

        this.acceleratorChamber = new THREE.Mesh(chamberGeometry, chamberMaterial);
        this.acceleratorChamber.rotation.x = Math.PI / 2;
        this.scene.add(this.acceleratorChamber);

        // Chamber end caps
        const capGeometry = new THREE.CircleGeometry(8, 32);
        const capMaterial = new THREE.MeshLambertMaterial({
            color: this.colors.gunmetalGray,
            transparent: true,
            opacity: 0.9
        });

        const frontCap = new THREE.Mesh(capGeometry, capMaterial);
        frontCap.position.z = 15;
        this.scene.add(frontCap);

        const backCap = new THREE.Mesh(capGeometry, capMaterial);
        backCap.position.z = -15;
        backCap.rotation.y = Math.PI;
        this.scene.add(backCap);

        // Warning rings
        for (let i = 0; i < 5; i++) {
            const ringGeometry = new THREE.TorusGeometry(8.2, 0.1, 8, 32);
            const ringMaterial = new THREE.MeshBasicMaterial({
                color: this.colors.alertOrange,
                transparent: true,
                opacity: 0.6
            });
            const ring = new THREE.Mesh(ringGeometry, ringMaterial);
            ring.position.z = -12 + (i * 6);
            this.scene.add(ring);
        }
    }

    createEnergyField() {
        // Central energy field - rotating white/orange field
        const fieldGeometry = new THREE.CylinderGeometry(3, 3, 8, 16, 1, true);
        const fieldMaterial = new THREE.ShaderMaterial({
            uniforms: {
                time: { value: 0 },
                energy: { value: 0 },
                color1: { value: new THREE.Color(this.colors.glacierWhite) },
                color2: { value: new THREE.Color(this.colors.alertOrange) }
            },
            vertexShader: `
                varying vec2 vUv;
                varying vec3 vPosition;
                void main() {
                    vUv = uv;
                    vPosition = position;
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                uniform float time;
                uniform float energy;
                uniform vec3 color1;
                uniform vec3 color2;
                varying vec2 vUv;
                varying vec3 vPosition;
                
                void main() {
                    float noise = sin(vPosition.y * 10.0 + time * 5.0) * 0.5 + 0.5;
                    float energyNoise = sin(vPosition.x * 8.0 + time * 3.0) * 0.5 + 0.5;
                    
                    vec3 color = mix(color1, color2, noise * energy);
                    float alpha = (0.3 + energy * 0.7) * (0.8 + energyNoise * 0.2);
                    
                    gl_FragColor = vec4(color, alpha);
                }
            `,
            transparent: true,
            side: THREE.DoubleSide
        });

        this.energyField = new THREE.Mesh(fieldGeometry, fieldMaterial);
        this.energyField.rotation.x = Math.PI / 2;
        this.scene.add(this.energyField);

        // Particle system for energy effects
        this.createParticleSystem();
    }

    createParticleSystem() {
        const particleCount = 1000;
        const positions = new Float32Array(particleCount * 3);
        const velocities = new Float32Array(particleCount * 3);
        const colors = new Float32Array(particleCount * 3);

        for (let i = 0; i < particleCount; i++) {
            const i3 = i * 3;
            
            // Random positions within the energy field
            const radius = Math.random() * 2.5;
            const angle = Math.random() * Math.PI * 2;
            const height = (Math.random() - 0.5) * 6;
            
            positions[i3] = Math.cos(angle) * radius;
            positions[i3 + 1] = Math.sin(angle) * radius;
            positions[i3 + 2] = height;
            
            velocities[i3] = (Math.random() - 0.5) * 0.02;
            velocities[i3 + 1] = (Math.random() - 0.5) * 0.02;
            velocities[i3 + 2] = Math.random() * 0.05;
            
            // Color variation between white and orange
            const colorMix = Math.random();
            colors[i3] = 1.0;
            colors[i3 + 1] = 0.97 - colorMix * 0.55;
            colors[i3 + 2] = 1.0 - colorMix * 0.58;
        }

        const particleGeometry = new THREE.BufferGeometry();
        particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        particleGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

        const particleMaterial = new THREE.PointsMaterial({
            size: 0.05,
            vertexColors: true,
            transparent: true,
            opacity: 0.8,
            blending: THREE.AdditiveBlending
        });

        this.particles = new THREE.Points(particleGeometry, particleMaterial);
        this.particles.userData = { velocities };
        this.scene.add(this.particles);
    }

    createDataObjects() {
        // Create draggable data objects
        const objectTypes = [
            { geometry: new THREE.BoxGeometry(0.5, 0.5, 0.5), name: 'cube' },
            { geometry: new THREE.SphereGeometry(0.3, 16, 16), name: 'sphere' },
            { geometry: new THREE.OctahedronGeometry(0.4), name: 'file' }
        ];

        for (let i = 0; i < 6; i++) {
            const type = objectTypes[i % objectTypes.length];
            const material = new THREE.MeshLambertMaterial({
                color: this.colors.containedBlue,
                transparent: true,
                opacity: 0.8
            });

            const dataObject = new THREE.Mesh(type.geometry, material);
            dataObject.position.set(
                (Math.random() - 0.5) * 20,
                (Math.random() - 0.5) * 10,
                10 + Math.random() * 5
            );
            
            dataObject.userData = {
                type: type.name,
                isDragging: false,
                isInField: false,
                integrity: 100,
                originalPosition: dataObject.position.clone()
            };

            this.dataObjects.push(dataObject);
            this.scene.add(dataObject);
        }
    }

    setupEventListeners() {
        // Mouse events for drag and drop
        let isDragging = false;
        let dragObject = null;
        const mouse = new THREE.Vector2();
        const raycaster = new THREE.Raycaster();

        const onMouseDown = (event) => {
            mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
            mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

            raycaster.setFromCamera(mouse, this.camera);
            const intersects = raycaster.intersectObjects(this.dataObjects);

            if (intersects.length > 0) {
                isDragging = true;
                dragObject = intersects[0].object;
                dragObject.userData.isDragging = true;
                document.body.style.cursor = 'grabbing';
            }
        };

        const onMouseMove = (event) => {
            if (isDragging && dragObject) {
                mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
                mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

                raycaster.setFromCamera(mouse, this.camera);
                const intersectPoint = raycaster.ray.at(15, new THREE.Vector3());
                
                dragObject.position.copy(intersectPoint);
                
                // Check if object is in the scrubbing field
                const distance = dragObject.position.length();
                dragObject.userData.isInField = distance < 3;
                
                if (dragObject.userData.isInField) {
                    this.activeDataObject = dragObject;
                    dragObject.material.color.setHex(this.colors.alertOrange);
                } else {
                    dragObject.material.color.setHex(this.colors.containedBlue);
                }
            }
        };

        const onMouseUp = () => {
            if (isDragging && dragObject) {
                isDragging = false;
                dragObject.userData.isDragging = false;
                dragObject = null;
                document.body.style.cursor = 'crosshair';
            }
        };

        // Scroll events for energy control
        const onWheel = (event) => {
            event.preventDefault();
            
            if (this.activeDataObject && this.activeDataObject.userData.isInField) {
                const delta = event.deltaY * 0.01;
                this.scrollVelocity = Math.max(-1, Math.min(1, delta));
                this.energySaturation = Math.max(0, Math.min(1, this.energySaturation + delta));
                
                this.updateAudio();
                this.updateHUD();
                
                if (this.energySaturation >= 1) {
                    this.scrubDataObject();
                }
            }
        };

        // Window resize
        const onWindowResize = () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        };

        // Add event listeners
        document.addEventListener('mousedown', onMouseDown);
        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseUp);
        document.addEventListener('wheel', onWheel, { passive: false });
        window.addEventListener('resize', onWindowResize);
    }

    updateAudio() {
        if (!this.isAudioInitialized) return;

        // Update electronic whine frequency based on energy saturation
        const whineFreq = 800 + (this.energySaturation * 1200);
        this.electronicWhine.frequency.setValueAtTime(whineFreq, Tone.now());
        this.electronicWhine.volume.value = -40 + (this.energySaturation * 20);

        // Update ambient drone intensity
        this.ambientDrone.volume.value = -25 + (this.energySaturation * 10);
    }

    updateHUD() {
        const energyFill = document.getElementById('energyFill');
        const energyStatus = document.getElementById('energyStatus');
        const dataIntegrity = document.getElementById('dataIntegrity');
        const quantumState = document.getElementById('quantumState');
        const warningText = document.getElementById('warningText');

        energyFill.style.width = (this.energySaturation * 100) + '%';

        if (this.energySaturation < 0.3) {
            energyStatus.textContent = 'STANDBY';
            quantumState.textContent = 'STABLE';
            warningText.textContent = 'QUANTUM ACCELERATOR READY';
        } else if (this.energySaturation < 0.7) {
            energyStatus.textContent = 'CHARGING';
            quantumState.textContent = 'UNSTABLE';
            warningText.textContent = 'ENERGY SATURATION RISING';
        } else if (this.energySaturation < 1.0) {
            energyStatus.textContent = 'CRITICAL';
            quantumState.textContent = 'VOLATILE';
            warningText.textContent = 'WARNING: APPROACHING DELETION THRESHOLD';
        } else {
            energyStatus.textContent = 'MAXIMUM';
            quantumState.textContent = 'QUANTUM FLUX';
            warningText.textContent = 'DATA SCRUBBING IN PROGRESS';
        }

        if (this.activeDataObject) {
            dataIntegrity.textContent = Math.round(this.activeDataObject.userData.integrity) + '%';
        }
    }

    scrubDataObject() {
        if (!this.activeDataObject) return;

        // Play zap sound
        if (this.isAudioInitialized) {
            const zap = new Tone.Noise("white").toDestination();
            zap.volume.value = -10;
            zap.start();
            zap.stop("+0.1");
        }

        // Create flash effect
        const flash = new THREE.PointLight(this.colors.glacierWhite, 2, 50);
        flash.position.copy(this.activeDataObject.position);
        this.scene.add(flash);

        // Remove object with particle explosion
        this.createExplosionEffect(this.activeDataObject.position);
        this.scene.remove(this.activeDataObject);
        
        const index = this.dataObjects.indexOf(this.activeDataObject);
        if (index > -1) {
            this.dataObjects.splice(index, 1);
        }

        this.activeDataObject = null;
        this.energySaturation = 0;

        // Remove flash after brief moment
        setTimeout(() => {
            this.scene.remove(flash);
        }, 100);

        this.updateHUD();
    }

    createExplosionEffect(position) {
        const particleCount = 50;
        const explosionGeometry = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);
        const velocities = [];

        for (let i = 0; i < particleCount; i++) {
            const i3 = i * 3;
            positions[i3] = position.x;
            positions[i3 + 1] = position.y;
            positions[i3 + 2] = position.z;

            velocities.push(new THREE.Vector3(
                (Math.random() - 0.5) * 0.5,
                (Math.random() - 0.5) * 0.5,
                (Math.random() - 0.5) * 0.5
            ));
        }

        explosionGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

        const explosionMaterial = new THREE.PointsMaterial({
            color: this.colors.alertOrange,
            size: 0.1,
            transparent: true,
            opacity: 1,
            blending: THREE.AdditiveBlending
        });

        const explosion = new THREE.Points(explosionGeometry, explosionMaterial);
        explosion.userData = { velocities, life: 1.0 };
        this.scene.add(explosion);

        // Animate explosion
        const animateExplosion = () => {
            const positions = explosion.geometry.attributes.position.array;
            explosion.userData.life -= 0.02;

            for (let i = 0; i < particleCount; i++) {
                const i3 = i * 3;
                const velocity = explosion.userData.velocities[i];
                
                positions[i3] += velocity.x;
                positions[i3 + 1] += velocity.y;
                positions[i3 + 2] += velocity.z;
            }

            explosion.geometry.attributes.position.needsUpdate = true;
            explosion.material.opacity = explosion.userData.life;

            if (explosion.userData.life > 0) {
                requestAnimationFrame(animateExplosion);
            } else {
                this.scene.remove(explosion);
            }
        };

        animateExplosion();
    }

    updateCameraShake() {
        const intensity = this.energySaturation * 0.1;
        this.cameraShake.x = (Math.random() - 0.5) * intensity;
        this.cameraShake.y = (Math.random() - 0.5) * intensity;
        this.cameraShake.z = (Math.random() - 0.5) * intensity;

        this.camera.position.x = this.cameraShake.x;
        this.camera.position.y = this.cameraShake.y;
        this.camera.position.z = 15 + this.cameraShake.z;
    }

    animate() {
        this.animationId = requestAnimationFrame(() => this.animate());

        const deltaTime = this.clock.getDelta();
        const elapsedTime = this.clock.getElapsedTime();

        // Update energy field
        if (this.energyField) {
            this.energyField.rotation.z += 0.02 + (this.energySaturation * 0.1);
            this.energyField.material.uniforms.time.value = elapsedTime;
            this.energyField.material.uniforms.energy.value = this.energySaturation;
        }

        // Update particles
        if (this.particles) {
            const positions = this.particles.geometry.attributes.position.array;
            const velocities = this.particles.userData.velocities;

            for (let i = 0; i < positions.length; i += 3) {
                positions[i] += velocities[i] * (1 + this.energySaturation * 5);
                positions[i + 1] += velocities[i + 1] * (1 + this.energySaturation * 5);
                positions[i + 2] += velocities[i + 2] * (1 + this.energySaturation * 3);

                // Reset particles that go too far
                if (Math.abs(positions[i + 2]) > 4) {
                    positions[i + 2] = (Math.random() - 0.5) * 6;
                }
            }

            this.particles.geometry.attributes.position.needsUpdate = true;
        }

        // Update camera shake
        this.updateCameraShake();

        // Decay energy saturation when not scrolling
        if (this.energySaturation > 0) {
            this.energySaturation = Math.max(0, this.energySaturation - 0.005);
            this.updateHUD();
            this.updateAudio();
        }

        this.renderer.render(this.scene, this.camera);
    }

    hideLoading() {
        console.log('Attempting to hide loading screen...');
        
        // Immediate fallback - hide loading after 3 seconds no matter what
        setTimeout(() => {
            const loading = document.getElementById('loading');
            if (loading && loading.style.display !== 'none') {
                console.log('Fallback: Force hiding loading screen');
                loading.style.display = 'none';
            }
        }, 3000);
        
        // Normal hide sequence
        setTimeout(() => {
            const loading = document.getElementById('loading');
            if (loading) {
                console.log('Hiding loading screen with fade...');
                loading.style.opacity = '0';
                setTimeout(() => {
                    loading.style.display = 'none';
                    console.log('Loading screen hidden successfully');
                }, 500);
            } else {
                console.warn('Loading element not found');
            }
        }, 1500);
    }
}

// Initialize the application when the page loads
window.addEventListener('load', () => {
    console.log('Page loaded, initializing Quantum Data Scrubber...');
    try {
        new QuantumDataScrubber();
    } catch (error) {
        console.error('Failed to create QuantumDataScrubber:', error);
        // Force hide loading screen if initialization fails
        setTimeout(() => {
            const loading = document.getElementById('loading');
            if (loading) {
                loading.style.display = 'none';
                document.body.innerHTML += '<div style="position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); color: #FF6B00; font-family: monospace; text-align: center; z-index: 9999;"><h2>Quantum Data Scrubber</h2><p>Initialization Error</p><p>Please check the browser console for details.</p></div>';
            }
        }, 1000);
    }
});

// Backup initialization in case 'load' event doesn't fire
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, checking if app needs initialization...');
    setTimeout(() => {
        const loading = document.getElementById('loading');
        if (loading && loading.style.display !== 'none') {
            console.log('Loading still visible, attempting backup initialization...');
            try {
                new QuantumDataScrubber();
            } catch (error) {
                console.error('Backup initialization failed:', error);
            }
        }
    }, 2000);
});
