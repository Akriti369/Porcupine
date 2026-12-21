
import * as THREE from 'three';

import gsap from 'gsap';

import { OrbitControls }
from 'three/examples/jsm/controls/OrbitControls.js';

import { loadPorcupine } from './porcupine.js';

import { createEnvironment } from './environment.js';

import { createAnimations } from './animation.js';

import './style.css';

// ============================================
// SCENE
// ============================================

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(

    38,

    window.innerWidth / window.innerHeight,

    0.1,

    150

);

camera.position.set(6.5, 2.7, 7.5);

// ============================================
// RENDERER
// ============================================

const renderer = new THREE.WebGLRenderer({

    canvas: document.getElementById('scene'),

    antialias: true,

    powerPreference: 'high-performance'

});

renderer.setSize(

    window.innerWidth,

    window.innerHeight

);

renderer.setPixelRatio(

    Math.min(window.devicePixelRatio, 1.75)

);

renderer.shadowMap.enabled = true;

renderer.shadowMap.type = THREE.PCFSoftShadowMap;

renderer.outputColorSpace = THREE.SRGBColorSpace;

renderer.toneMapping = THREE.ACESFilmicToneMapping;

renderer.toneMappingExposure = 1.15;

// ============================================
// CAMERA CONTROLS
// ============================================

const controls = new OrbitControls(

    camera,

    renderer.domElement

);

controls.enableDamping = true;

controls.dampingFactor = 0.06;

controls.enablePan = false;

controls.minDistance = 3.5;

controls.maxDistance = 20;

controls.maxPolarAngle = Math.PI / 2 - 0.04;

controls.target.set(0, 0.9, 0);

controls.update();

// ============================================
// ENVIRONMENT
// ============================================

createEnvironment(scene);

// ============================================
// LOADING SCREEN
// ============================================

const loading = document.getElementById('loading');

const progress = document.getElementById('progress');

const loadingText =
    document.getElementById('loading-text');

const status = document.getElementById('status');

let animal = null;

let animations = null;

// ============================================
// LOAD PORCUPINE
// ============================================

async function init() {

    try {

        animal = await loadPorcupine(event => {

            if (event.total > 0) {

                const percent = Math.min(

                    100,

                    Math.round(

                        event.loaded / event.total * 100

                    )

                );

                progress.style.width = `${percent}%`;

                loadingText.textContent =

                    `Loading specimen — ${percent}%`;

            } else {

                loadingText.textContent =

                    'Loading specimen...';

            }

        });

        scene.add(animal.container);

        animations = createAnimations(

            camera,

            controls,

            animal

        );

        progress.style.width = '100%';

        gsap.to(loading, {

            opacity: 0,

            duration: 1,

            delay: 0.4,

            onComplete() {

                loading.style.display = 'none';

            }

        });

        document.querySelectorAll('.reveal').forEach(

            (element, index) => {

                gsap.fromTo(

                    element,

                    {

                        opacity: 0,

                        y: 18

                    },

                    {

                        opacity: 1,

                        y: 0,

                        duration: 1.2,

                        delay: 0.6 + index * 0.15,

                        ease: 'power3.out'

                    }

                );

            }

        );

        status.textContent =

            'A quiet encounter with the wild.';

    } catch (error) {

        console.error(error);

        loadingText.textContent =

            'Model could not be loaded.';

        document.getElementById('loading-error')
            .textContent =

            'Check public/models/porcupine.glb and the browser console.';

    }

}

init();

// ============================================
// INTERACTION
// ============================================

document.getElementById('overview')
    .addEventListener('click', () => {

        if (!animations) return;

        animations.overview();

        status.textContent =

            'A quiet encounter with the wild.';

    });

document.getElementById('inspect')
    .addEventListener('click', () => {

        if (!animations) return;

        animations.inspect();

        status.textContent =

            'A closer look at nature’s armour.';

    });

document.getElementById('defence')
    .addEventListener('click', () => {

        if (!animations) return;

        const available = animations.defensive();

        status.textContent = available

            ? 'An instinctive display of defence.'

            : 'Exploring the protective quills.';

    });

// ============================================
// RESPONSIVE RESIZE
// ============================================

window.addEventListener('resize', () => {

    camera.aspect =

        window.innerWidth / window.innerHeight;

    camera.updateProjectionMatrix();

    renderer.setSize(

        window.innerWidth,

        window.innerHeight

    );

});

// ============================================
// RENDER LOOP
// ============================================

let previousTime = performance.now();

function animate(now) {

    requestAnimationFrame(animate);

    const delta = Math.min(

        (now - previousTime) / 1000,

        0.05

    );

    previousTime = now;

    if (animal) {

        animal.mixer.update(delta);

    }

    controls.update();

    renderer.render(scene, camera);

}

requestAnimationFrame(animate);
