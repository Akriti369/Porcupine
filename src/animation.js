
import * as THREE from 'three';

import gsap from 'gsap';

export function createAnimations(
    camera,
    controls,
    animal
) {

    let timeline;

    let currentAction = animal.idleAction;

    function moveCamera(position, target, duration = 2.5) {

        if (timeline) timeline.kill();

        controls.enabled = false;

        timeline = gsap.timeline({

            onComplete() {

                controls.enabled = true;

            }

        });

        timeline.to(

            camera.position,

            {

                x: position.x,

                y: position.y,

                z: position.z,

                duration,

                ease: 'power2.inOut'

            },

            0

        );

        timeline.to(

            controls.target,

            {

                x: target.x,

                y: target.y,

                z: target.z,

                duration,

                ease: 'power2.inOut'

            },

            0

        );

    }

    function playClip(pattern) {

        const clip = animal.animations.find(item =>

            pattern.test(item.name)

        );

        if (!clip) return false;

        const action = animal.mixer.clipAction(clip);

        if (action === currentAction) return true;

        if (currentAction) {

            currentAction.fadeOut(0.4);

        }

        action.reset();

        action.setLoop(THREE.LoopRepeat, Infinity);

        action.fadeIn(0.4);

        action.play();

        currentAction = action;

        return true;

    }

    function overview() {

        moveCamera(

            { x: 6.5, y: 2.7, z: 7.5 },

            { x: 0, y: 0.9, z: 0 }

        );

        playClip(/idle|rest|breath/i);

    }

    function inspect() {

        moveCamera(

            { x: 3.5, y: 2.4, z: 3.8 },

            { x: 0, y: 1.1, z: 0 }

        );

    }

    function defensive() {

        const available = playClip(

            /defen|alert|quill|threat/i

        );

        moveCamera(

            { x: 4.2, y: 1.7, z: -4.5 },

            { x: 0, y: 1.0, z: 0 }

        );

        return available;

    }

    return {

        overview,

        inspect,

        defensive

    };

}
