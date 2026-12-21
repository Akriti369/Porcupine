
import * as THREE from 'three';

import { GLTFLoader }
from 'three/examples/jsm/loaders/GLTFLoader.js';

import { DRACOLoader }
from 'three/examples/jsm/loaders/DRACOLoader.js';

export async function loadPorcupine(onProgress) {

    const loader = new GLTFLoader();

    const dracoLoader = new DRACOLoader();

    dracoLoader.setDecoderPath(
        'https://www.gstatic.com/draco/versioned/decoders/1.5.7/'
    );

    loader.setDRACOLoader(dracoLoader);

    let gltf;

    try {

        gltf = await loader.loadAsync(

            `${import.meta.env.BASE_URL}models/porcupine.glb`,

            onProgress

        );

    } finally {

        dracoLoader.dispose();

    }

    const model = gltf.scene;

    const container = new THREE.Group();

    container.add(model);

    model.updateMatrixWorld(true);

    // Normalize model size
    let box = new THREE.Box3().setFromObject(model);

    const size = box.getSize(
        new THREE.Vector3()
    );

    const maxDimension = Math.max(
        size.x,
        size.y,
        size.z
    );

    if (!Number.isFinite(maxDimension) ||
        maxDimension <= 0) {

        throw new Error('Invalid model dimensions');

    }

    model.scale.multiplyScalar(
        3.8 / maxDimension
    );

    model.updateMatrixWorld(true);

    box = new THREE.Box3().setFromObject(model);

    const center = box.getCenter(
        new THREE.Vector3()
    );

    // Place model on ground
    model.position.x -= center.x;

    model.position.z -= center.z;

    model.position.y -= box.min.y;

    model.traverse(child => {

        if (child.isMesh) {

            child.castShadow = true;

            child.receiveShadow = true;

        }

    });

    // Preserve original model textures
    const mixer = new THREE.AnimationMixer(model);

    const animations = gltf.animations || [];

    console.log(
        'Available animations:',
        animations.map(clip => clip.name)
    );

    const idleClip = animations.find(clip =>

        /idle|rest|breath/i.test(clip.name)

    );

    let idleAction = null;

    if (idleClip) {

        idleAction = mixer.clipAction(idleClip);

        idleAction.play();

    }

    return {

        container,

        model,

        mixer,

        animations,

        idleAction

    };
}
