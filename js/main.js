
/* =========================================================
   AUREX MOTORS — CINEMATIC 3D HERO
   Three.js + GLTFLoader + KTX2Loader + GSAP
   ========================================================= */

import * as THREE from 'three';

import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js';

import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';


/* =========================================================
   CONFIGURATION
   ========================================================= */

const MODEL_PATH = './assets/models/CarConcept.glb';

const MODEL_TARGET_SIZE = 5.5;

// Camera
const CAMERA_Z_START = 8;

// Car animation positions
const CAR_Z_START = -22;
const CAR_Z_END = 1.2;

// Set to Math.PI if the model's front faces the opposite direction.
const CAR_ROTATION_Y = Math.PI;

// Rendering
const ENABLE_SHADOWS = true;
const MAX_PIXEL_RATIO = 2;

// Animation durations
const ARRIVAL_DELAY = 0.8;
const DRIVE_DURATION = 2.8;
const BRAKE_DURATION = 0.6;


/* =========================================================
   DOM ELEMENTS
   ========================================================= */

const canvas = document.getElementById('heroCanvas');

const loaderEl = document.getElementById('loader');

const loaderBar = loaderEl?.querySelector('.loader-bar span');

const fallbackEl = document.getElementById('fallback');

const heroCinematic = document.getElementById('heroCinematic');

const scrollHint = document.getElementById('scrollHint');

const copyEyebrow = document.getElementById('copyEyebrow');

const copyTitle = document.getElementById('copyTitle');

const copyDesc = document.getElementById('copyDesc');

const copyActions = document.getElementById('copyActions');


/* =========================================================
   VALIDATE HTML
   ========================================================= */

if (!canvas || !loaderEl || !fallbackEl) {
    throw new Error(
        'AUREX MOTORS: Required hero HTML elements were not found.'
    );
}


/* =========================================================
   ACCESSIBILITY
   ========================================================= */

const prefersReduced = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
).matches;


/* =========================================================
   THREE.JS VARIABLES
   ========================================================= */

let renderer = null;

let scene = null;

let camera = null;

let car = null;

let animationStarted = false;

let animationFrame = null;

let environmentTarget = null;

let gsapTimeline = null;


/* =========================================================
   INITIALIZATION
   ========================================================= */

function init() {

    console.log('AUREX MOTORS: Initializing 3D experience...');

    if (!isWebGLAvailable()) {
        showFallback('Your browser does not support WebGL.');
        return;
    }

    try {

        setupRenderer();

        setupScene();

        setupCamera();

        setupEnvironment();

        setupLights();

        setupGround();

        loadCar();

        window.addEventListener('resize', onResize);

        animate();

    } catch (error) {

        console.error('AUREX MOTORS initialization error:', error);

        showFallback('Unable to initialize the 3D experience.');

    }

}


/* =========================================================
   RENDERER
   ========================================================= */

function setupRenderer() {

    renderer = new THREE.WebGLRenderer({

        canvas: canvas,

        antialias: true,

        alpha: false,

        powerPreference: 'high-performance'

    });

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );

    renderer.setPixelRatio(
        Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO)
    );

    renderer.outputColorSpace = THREE.SRGBColorSpace;

    renderer.toneMapping = THREE.ACESFilmicToneMapping;

    renderer.toneMappingExposure = 1.15;

    renderer.shadowMap.enabled = ENABLE_SHADOWS;

    renderer.shadowMap.type = THREE.PCFShadowMap;

}


/* =========================================================
   SCENE
   ========================================================= */

function setupScene() {

    scene = new THREE.Scene();

    scene.background = new THREE.Color(0x050505);

    scene.fog = new THREE.FogExp2(
        0x050505,
        0.018
    );

}


/* =========================================================
   CAMERA
   ========================================================= */

function setupCamera() {

    camera = new THREE.PerspectiveCamera(

        38,

        window.innerWidth / window.innerHeight,

        0.1,

        150

    );

    camera.position.set(
        0,
        1.1,
        CAMERA_Z_START
    );

    camera.lookAt(
        0,
        0.65,
        0
    );

}


/* =========================================================
   ENVIRONMENT REFLECTIONS
   ========================================================= */

function setupEnvironment() {

    const pmremGenerator = new THREE.PMREMGenerator(renderer);

    const environment = new RoomEnvironment();

    environmentTarget = pmremGenerator.fromScene(
        environment,
        0.04
    );

    scene.environment = environmentTarget.texture;

    scene.environmentIntensity = 0.65;

    environment.dispose();

    pmremGenerator.dispose();

}


/* =========================================================
   LIGHTING
   ========================================================= */

function setupLights() {

    // Soft ambient lighting

    const ambient = new THREE.AmbientLight(
        0xffffff,
        0.7
    );

    scene.add(ambient);


    // Main front light

    const keyLight = new THREE.DirectionalLight(
        0xffffff,
        3
    );

    keyLight.position.set(
        4,
        7,
        8
    );

    keyLight.castShadow = ENABLE_SHADOWS;

    keyLight.shadow.mapSize.set(
        1024,
        1024
    );

    keyLight.shadow.camera.near = 1;

    keyLight.shadow.camera.far = 40;

    keyLight.shadow.camera.left = -8;

    keyLight.shadow.camera.right = 8;

    keyLight.shadow.camera.top = 8;

    keyLight.shadow.camera.bottom = -8;

    scene.add(keyLight);


    // Silver rim lighting

    const rimLight = new THREE.DirectionalLight(
        0xc7c7c7,
        2
    );

    rimLight.position.set(
        -6,
        4,
        -7
    );

    scene.add(rimLight);


    // Front fill light

    const fillLight = new THREE.PointLight(
        0xffffff,
        35,
        35
    );

    fillLight.position.set(
        0,
        2,
        7
    );

    scene.add(fillLight);


    // Overhead lighting

    const topLight = new THREE.PointLight(
        0xffffff,
        45,
        25
    );

    topLight.position.set(
        0,
        7,
        0
    );

    scene.add(topLight);


    // Left-side silver lighting

    const leftLight = new THREE.PointLight(
        0xc7c7c7,
        18,
        20
    );

    leftLight.position.set(
        -6,
        2,
        1
    );

    scene.add(leftLight);


    // Right-side silver lighting

    const rightLight = new THREE.PointLight(
        0xffffff,
        18,
        20
    );

    rightLight.position.set(
        6,
        2,
        1
    );

    scene.add(rightLight);

}


/* =========================================================
   GROUND
   ========================================================= */

function setupGround() {

    const geometry = new THREE.PlaneGeometry(
        100,
        100
    );

    const material = new THREE.MeshStandardMaterial({

        color: 0x080808,

        roughness: 0.25,

        metalness: 0.45

    });

    const ground = new THREE.Mesh(
        geometry,
        material
    );

    ground.rotation.x = -Math.PI / 2;

    ground.position.y = -0.03;

    ground.receiveShadow = true;

    scene.add(ground);


    // Subtle ground light

    const groundLight = new THREE.PointLight(
        0xffffff,
        12,
        25
    );

    groundLight.position.set(
        0,
        0.2,
        3
    );

    scene.add(groundLight);

}


/* =========================================================
   LOAD 3D CAR
   ========================================================= */

function loadCar() {

    console.log('AUREX MOTORS: Loading 3D vehicle...');

    const loader = new GLTFLoader();


    // KTX2 TEXTURE SUPPORT

    const ktx2Loader = new KTX2Loader();

    ktx2Loader.setTranscoderPath(
        'https://cdn.jsdelivr.net/npm/three@0.187.0/examples/jsm/libs/basis/'
    );

    ktx2Loader.detectSupport(renderer);

    loader.setKTX2Loader(ktx2Loader);


    loader.load(

        MODEL_PATH,


        // SUCCESS

        (gltf) => {

            console.log(
                'AUREX MOTORS: 3D CAR LOADED SUCCESSFULLY!',
                gltf
            );

            try {

                createCar(gltf);

                if (loaderBar) {
                    loaderBar.style.width = '100%';
                }

                setTimeout(() => {

                    loaderEl.classList.add('hidden');

                    startSequence();

                }, 500);

            } catch (error) {

                console.error(
                    'Car preparation failed:',
                    error
                );

                showFallback(
                    'The 3D vehicle could not be prepared.'
                );

            }

        },


        // LOADING PROGRESS

        (progress) => {

            if (progress.total > 0 && loaderBar) {

                const percentage = Math.min(

                    (progress.loaded / progress.total) * 100,

                    100

                );

                loaderBar.style.width = percentage + '%';

            }

        },


        // ERROR

        (error) => {

            console.error(
                'AUREX MOTORS: 3D MODEL LOADING FAILED:',
                error
            );

            console.error(
                'Model path:',
                MODEL_PATH
            );

            showFallback(
                'Unable to load the 3D vehicle. Check your model file and browser console.'
            );

        }

    );

}


/* =========================================================
   PREPARE AND CENTER CAR
   ========================================================= */

function createCar(gltf) {

    const model = gltf.scene;


    // Create a root group.
    // This makes animation positioning easier.

    car = new THREE.Group();


    // Add actual 3D model

    car.add(model);


    // Initial bounding box

    let bounds = new THREE.Box3().setFromObject(model);

    const size = new THREE.Vector3();

    const center = new THREE.Vector3();

    bounds.getSize(size);

    bounds.getCenter(center);


    const maxDimension = Math.max(
        size.x,
        size.y,
        size.z
    );

    if (!maxDimension || !Number.isFinite(maxDimension)) {

        throw new Error(
            'Invalid 3D model dimensions.'
        );

    }


    // Automatically scale model

    const scale = MODEL_TARGET_SIZE / maxDimension;

    model.scale.setScalar(scale);


    // Recalculate bounds after scaling

    bounds = new THREE.Box3().setFromObject(model);

    bounds.getSize(size);

    bounds.getCenter(center);


    // Center model horizontally and place it on ground

    model.position.x -= center.x;

    model.position.y -= bounds.min.y;

    model.position.z -= center.z;


    // Improve materials and shadows

    model.traverse((child) => {

        if (child.isMesh) {

            child.castShadow = true;

            child.receiveShadow = true;

            if (child.material) {

                const materials = Array.isArray(child.material)
                    ? child.material
                    : [child.material];

                materials.forEach((material) => {

                    if ('envMapIntensity' in material) {

                        material.envMapIntensity = 1.2;

                    }

                    material.needsUpdate = true;

                });

            }

        }

    });


    // Set vehicle orientation

    car.rotation.y = CAR_ROTATION_Y;


    // Position vehicle in the distance

    car.position.set(

        0,

        0,

        CAR_Z_START

    );


    scene.add(car);


    console.log('Vehicle dimensions:', size);

    console.log('Vehicle scale:', scale);

    console.log('Vehicle prepared successfully.');

}


/* =========================================================
   CINEMATIC ANIMATION
   ========================================================= */

function startSequence() {

    if (!car || animationStarted) return;

    animationStarted = true;


    // Reduced motion support

    if (prefersReduced) {

        car.position.z = CAR_Z_END;

        revealCopyInstant();

        return;

    }


    // GSAP availability check

    if (!window.gsap) {

        console.warn(
            'GSAP not available. Using immediate hero reveal.'
        );

        car.position.z = CAR_Z_END;

        revealCopyInstant();

        return;

    }


    const gsap = window.gsap;


    const timeline = gsap.timeline({

        defaults: {
            ease: 'power2.inOut'
        }

    });

    gsapTimeline = timeline;


    // SCENE 1: CAR WAITING IN DISTANCE

    timeline.to(car.position, {

        z: CAR_Z_START,

        duration: ARRIVAL_DELAY

    });


    // SCENE 2: ACCELERATION

    timeline.to(car.position, {

        z: CAR_Z_END + 1.5,

        duration: DRIVE_DURATION,

        ease: 'power3.in'

    });


    // SCENE 3: BRAKING

    timeline.to(car.position, {

        z: CAR_Z_END,

        duration: BRAKE_DURATION,

        ease: 'power3.out'

    });


    // Suspension dip

    timeline.to(car.position, {

        y: -0.06,

        duration: 0.16,

        ease: 'power2.in'

    }, '-=0.3');


    // Suspension recovery

    timeline.to(car.position, {

        y: 0.035,

        duration: 0.22,

        ease: 'power2.out'

    });


    timeline.to(car.position, {

        y: 0,

        duration: 0.25,

        ease: 'power1.out'

    });


    // SCENE 4: TEXT REVEAL

    timeline.to(copyEyebrow, {

        opacity: 1,

        y: 0,

        duration: 0.7,

        ease: 'power3.out'

    }, '-=0.25');


    timeline.to(copyTitle, {

        opacity: 1,

        y: 0,

        duration: 0.9,

        ease: 'power3.out'

    }, '-=0.45');


    timeline.to(copyDesc, {

        opacity: 1,

        y: 0,

        duration: 0.8,

        ease: 'power3.out'

    }, '-=0.5');


    timeline.to(copyActions, {

        opacity: 1,

        y: 0,

        duration: 0.7,

        ease: 'power3.out'

    }, '-=0.45');


    timeline.to([heroCinematic, scrollHint], {

        opacity: 1,

        duration: 0.9,

        stagger: 0.15,

        ease: 'power2.out'

    }, '-=0.4');

}


/* =========================================================
   IMMEDIATE TEXT REVEAL
   ========================================================= */

function revealCopyInstant() {

    const elements = [

        copyEyebrow,

        copyTitle,

        copyDesc,

        copyActions,

        heroCinematic,

        scrollHint

    ];

    elements.forEach((element) => {

        if (!element) return;

        element.style.opacity = '1';

        element.style.transform = 'none';

    });

}


/* =========================================================
   RENDER LOOP
   ========================================================= */

function animate() {

    animationFrame = requestAnimationFrame(animate);


    if (!renderer || !scene || !camera) return;


    // Gentle idle movement after car stops

    if (car && animationStarted && !prefersReduced) {

        const elapsed = performance.now() * 0.001;

        if (gsapTimeline && gsapTimeline.isActive()) {

            // Let GSAP control the car while the cinematic sequence plays.

        } else {

            car.rotation.z = Math.sin(elapsed * 0.7) * 0.0015;

        }

    }


    renderer.render(
        scene,
        camera
    );

}


/* =========================================================
   RESPONSIVE RESIZING
   ========================================================= */

function onResize() {

    if (!renderer || !camera) return;


    const width = window.innerWidth;

    const height = window.innerHeight;


    camera.aspect = width / height;

    camera.updateProjectionMatrix();


    renderer.setSize(
        width,
        height
    );


    renderer.setPixelRatio(

        Math.min(
            window.devicePixelRatio,
            MAX_PIXEL_RATIO
        )

    );

}


/* =========================================================
   WEBGL SUPPORT
   ========================================================= */

function isWebGLAvailable() {

    try {

        const testCanvas = document.createElement('canvas');

        const context =

            testCanvas.getContext('webgl2') ||

            testCanvas.getContext('webgl') ||

            testCanvas.getContext('experimental-webgl');


        return Boolean(context);

    } catch (error) {

        console.error('WebGL check failed:', error);

        return false;

    }

}


/* =========================================================
   FALLBACK
   ========================================================= */

function showFallback(message) {

    console.error('AUREX MOTORS:', message);


    if (loaderEl) {

        loaderEl.classList.add('hidden');

    }


    if (fallbackEl) {

        fallbackEl.hidden = false;

        const description = fallbackEl.querySelector(
            '.fallback-desc'
        );

        if (description && message) {

            description.textContent = message;

        }

    }

}


/* =========================================================
   CLEANUP
   ========================================================= */

window.addEventListener('pagehide', () => {

    if (animationFrame !== null) {

        cancelAnimationFrame(animationFrame);

    }

    if (gsapTimeline) {

        gsapTimeline.kill();

    }

    if (renderer) {

        renderer.dispose();

    }

    if (environmentTarget) {

        environmentTarget.dispose();

    }

});


/* =========================================================
   START EXPERIENCE
   ========================================================= */

init();
