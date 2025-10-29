
document.addEventListener('DOMContentLoaded', function() {
    
    // --- ETAPA 1: EL TEXTO (Sin cambios aquí) ---
    

    //Nuevo
    var options = {
        strings: [
            "Espera un momento...",
            "Creando algo especial...",
            "No es una promesa.",
            "Es solo algo bonito que quise crear para ti."
        ],
        typeSpeed: 60,
        backSpeed: 30,
        backDelay: 1500,
        startDelay: 500,
        loop: false,
        showCursor: true,
        cursorChar: '▋',
        autoInsertCss: false, 
        
        // ¡AQUÍ ESTÁ EL CAMBIO!
        onComplete: () => {
            // 1. Inicia la animación del corazón (como antes)
            animateParticlesToHeart();

            // 2. ¡NUEVO! Muestra el botón con un fade-in y "subida"
            gsap.to(".cta-button", {
                duration: 1, // 1 segundo de animación
                opacity: 1,
                visibility: "visible",
                // Anima el transform de (translate(-50%, 20px)) a (translate(-50%, 0px))
                transform: "translateX(-50%) translateY(0px)", 
                delay: 0.5 // Espera medio segundo después de que termine el texto
            });
        }
    };

    var typed = new Typed('#typed-text', options);

    // --- ETAPA 3.7: CORAZÓN NÍTIDO (COMO LA REFERENCIA) ---

    let scene, camera, renderer, particles;
    let particleGeometry;
    let targetPositions;
    let startPositions; 
    // ¡ELIMINAMOS 'sizes'! Usaremos un tamaño uniforme.

    let composer;
    let renderPass, bloomPass;
    const ENTIRE_SCENE = 0, BLOOM_SCENE = 1;
    const bloomLayer = new THREE.Layers();
    bloomLayer.set(BLOOM_SCENE);

    const materials = {}; 
    const darkMaterial = new THREE.MeshBasicMaterial({ color: "black" });

    // ¡CAMBIO CLAVE! Aumentamos mucho las partículas para más definición
    const particleCount = 8000; 
    
    let animProps = { progress: 0.0 };

    function initThree() {
        scene = new THREE.Scene();

        camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        camera.position.z = 70; 

        const canvas = document.getElementById('three-canvas');
        renderer = new THREE.WebGLRenderer({ 
            canvas: canvas,
            alpha: true, 
            antialias: true // Lo mantenemos para suavizar los puntos
        });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

        // ¡CAMBIO CLAVE! Vamos a desactivar el Bloom para un look nítido
        // Si quieres un brillo sutil, descomenta las 3 líneas de bloomPass.
        if (typeof THREE.EffectComposer !== 'undefined') {
            composer = new THREE.EffectComposer(renderer);
            renderPass = new THREE.RenderPass(scene, camera);
            composer.addPass(renderPass);

            /* --- BLOOM DESACTIVADO ---
            bloomPass = new THREE.UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 1.5, 0.4, 0.85);
            bloomPass.threshold = 0.95; 
            bloomPass.strength = 0.1;  
            bloomPass.radius = 0.1;    
            composer.addPass(bloomPass); 
            */
        } else {
            console.warn("Librerías de post-procesado de Three.js no cargadas.");
        }


        particleGeometry = new THREE.BufferGeometry();
        
        const positions = new Float32Array(particleCount * 3); 
        startPositions = new Float32Array(particleCount * 3);
        targetPositions = new Float32Array(particleCount * 3);
        // ¡ELIMINAMOS 'sizes'!


        // 2. Crear las posiciones del Corazón (misma forma, más partículas)
        const baseScale = 10; 
        const heartDepth = 6; 
        
        for (let i = 0; i < particleCount; i++) {
            const i3 = i * 3;
            
            const u = Math.random(); 
            const v = Math.random(); 
            const theta = 2 * Math.PI * u; 
            const phi = Math.acos(2 * v - 1); 
            const x_val = 16 * Math.pow(Math.sin(theta), 3);
            const y_val = 13 * Math.cos(theta) - 5 * Math.cos(2 * theta) - 2 * Math.cos(3 * theta) - Math.cos(4 * theta);
            const z_val = THREE.MathUtils.randFloatSpread(heartDepth); 

            targetPositions[i3] = x_val * 0.08 * baseScale; 
            targetPositions[i3 + 1] = y_val * 0.08 * baseScale;
            targetPositions[i3 + 2] = z_val; 

            // ¡ELIMINAMOS 'sizes[i]'!
        }

        // 3. Crear las posiciones iniciales (explosión)
        for (let i = 0; i < particleCount * 3; i++) {
            const radius = THREE.MathUtils.randFloat(80, 150); 
            const x = Math.random() * 2 - 1;
            const y = Math.random() * 2 - 1;
            const z = Math.random() * 2 - 1;
            const len = Math.sqrt(x*x + y*y + z*z); 
            startPositions[i] = x/len * radius;
        }

        positions.set(startPositions);
        particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        // ¡ELIMINAMOS setAttribute('size')!

        // ¡ELIMINAMOS 'particleTexture' y 'shaderMaterial'!
        
        // ¡CAMBIO CLAVE! Usamos un PointsMaterial simple
        const particleMaterial = new THREE.PointsMaterial({
            color: 0xFF1493, // ¡Aquí está el color ROSA!
            size: 0.1,       
            sizeAttenuation: true, 
            blending: THREE.AdditiveBlending,
            transparent: true,
            opacity: 0.9,
            depthWrite: false
        });

        particles = new THREE.Points(particleGeometry, particleMaterial); 
        scene.add(particles);

        animate();
        
        window.addEventListener('resize', onWindowResize);
    }

    function animateParticlesToHeart() {
        gsap.to(animProps, {
            progress: 1.0,
            duration: 5, 
            ease: "power3.inOut", 
            onUpdate: () => {
                camera.position.z = 70 - (40 * animProps.progress); 
            }
        });

        gsap.to(particles.scale, {
            x: 1.03, y: 1.03, z: 1.03, 
            duration: 2, 
            repeat: -1, 
            yoyo: true, 
            ease: "sine.inOut"
        });
    }

    function animate() {
        requestAnimationFrame(animate);

        const positions = particleGeometry.attributes.position.array;
        
        for (let i = 0; i < particleCount; i++) {
            const i3 = i * 3;
            const p = animProps.progress;
            
            positions[i3] = startPositions[i3] + (targetPositions[i3] - startPositions[i3]) * p;
            positions[i3 + 1] = startPositions[i3 + 1] + (targetPositions[i3 + 1] - startPositions[i3 + 1]) * p;
            positions[i3 + 2] = startPositions[i3 + 2] + (targetPositions[i3 + 2] - startPositions[i3 + 2]) * p;
        }
        
        particleGeometry.attributes.position.needsUpdate = true;
        
        if (particles) {
            particles.rotation.y += 0.003; 
            particles.rotation.x = Math.sin(Date.now() * 0.0001) * 0.07; 
        }

        // ¡CAMBIO CLAVE! Usamos el renderer normal o el composer sin bloom
        if (composer) {
            composer.render(); // Renderizará sin el bloom (porque lo comentamos)
        } else {
            renderer.render(scene, camera);
        }
    }

    function onWindowResize() {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
        if (composer) {
            composer.setSize(window.innerWidth, window.innerHeight);
        }
    }

    initThree();
});
