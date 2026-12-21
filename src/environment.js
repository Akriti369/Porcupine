
import * as THREE from 'three';

export function createEnvironment(scene) {

    scene.background = new THREE.Color(0x080d0a);

    scene.fog = new THREE.FogExp2(
        0x080d0a,
        0.055
    );

    // ========================================
    // PROCEDURAL FOREST FLOOR TEXTURE
    // ========================================

    const canvas = document.createElement('canvas');

    canvas.width = 1024;

    canvas.height = 1024;

    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#242a1d';

    ctx.fillRect(0, 0, 1024, 1024);

    for (let i = 0; i < 45000; i++) {

        const x = Math.random() * 1024;

        const y = Math.random() * 1024;

        const radius = Math.random() * 5 + 0.5;

        const colors = [

            '#303426',
            '#171d13',
            '#424631',
            '#555039',
            '#252a20'

        ];

        ctx.fillStyle =
            colors[
                Math.floor(Math.random() * colors.length)
            ];

        ctx.globalAlpha =
            0.15 + Math.random() * 0.4;

        ctx.beginPath();

        ctx.ellipse(

            x,
            y,
            radius,
            radius * 0.55,
            Math.random() * Math.PI,
            0,
            Math.PI * 2

        );

        ctx.fill();

    }

    const texture = new THREE.CanvasTexture(canvas);

    texture.colorSpace = THREE.SRGBColorSpace;

    texture.wrapS = THREE.RepeatWrapping;

    texture.wrapT = THREE.RepeatWrapping;

    texture.repeat.set(10, 10);

    const ground = new THREE.Mesh(

        new THREE.PlaneGeometry(100, 100),

        new THREE.MeshStandardMaterial({

            map: texture,

            roughness: 1,

            metalness: 0

        })

    );

    ground.rotation.x = -Math.PI / 2;

    ground.position.y = -0.025;

    ground.receiveShadow = true;

    scene.add(ground);

    // ========================================
    // NATURAL ROCKS
    // ========================================

    const rockGeometry =
        new THREE.IcosahedronGeometry(1, 2);

    const rockMaterial =
        new THREE.MeshStandardMaterial({

            color: 0x41483b,

            roughness: 0.98

        });

    const rocks = new THREE.InstancedMesh(

        rockGeometry,

        rockMaterial,

        65

    );

    const dummy = new THREE.Object3D();

    for (let i = 0; i < 65; i++) {

        const angle = Math.random() * Math.PI * 2;

        const distance = 2.5 + Math.random() * 7;

        const size = 0.06 + Math.random() * 0.25;

        dummy.position.set(

            Math.cos(angle) * distance,

            size * 0.15,

            Math.sin(angle) * distance

        );

        dummy.scale.set(

            size,

            size * 0.45,

            size * 0.75

        );

        dummy.rotation.set(

            Math.random(),

            Math.random() * Math.PI,

            Math.random()

        );

        dummy.updateMatrix();

        rocks.setMatrixAt(i, dummy.matrix);

    }

    rocks.instanceMatrix.needsUpdate = true;

    rocks.castShadow = true;

    rocks.receiveShadow = true;

    scene.add(rocks);

    // ========================================
    // FOREST GRASS
    // ========================================

    const grassGeometry = new THREE.BufferGeometry();

    const vertices = new Float32Array([

        -0.025, 0, 0,

         0.025, 0, 0,

        -0.012, 0.15, 0.025,

         0.012, 0.15, 0.025,

         0.035, 0.34, 0.08

    ]);

    grassGeometry.setAttribute(

        'position',

        new THREE.BufferAttribute(vertices, 3)

    );

    grassGeometry.setIndex([

        0, 1, 2,

        1, 3, 2,

        2, 3, 4

    ]);

    grassGeometry.computeVertexNormals();

    const grass = new THREE.InstancedMesh(

        grassGeometry,

        new THREE.MeshStandardMaterial({

            color: 0xffffff,

            side: THREE.DoubleSide,

            roughness: 0.95

        }),

        2200

    );

    const greenA = new THREE.Color(0x293e20);

    const greenB = new THREE.Color(0x627344);

    for (let i = 0; i < 2200; i++) {

        const angle = Math.random() * Math.PI * 2;

        const distance = 2.4 + Math.random() * 8;

        dummy.position.set(

            Math.cos(angle) * distance,

            0,

            Math.sin(angle) * distance

        );

        dummy.rotation.set(

            Math.random() * 0.2,

            Math.random() * Math.PI * 2,

            (Math.random() - 0.5) * 0.4

        );

        dummy.scale.set(

            0.7 + Math.random() * 0.8,

            0.4 + Math.random() * 1.2,

            1

        );

        dummy.updateMatrix();

        grass.setMatrixAt(i, dummy.matrix);

        grass.setColorAt(

            i,

            greenA.clone().lerp(
                greenB,
                Math.random()
            )

        );

    }

    grass.instanceMatrix.needsUpdate = true;

    grass.instanceColor.needsUpdate = true;

    scene.add(grass);

    // ========================================
    // CINEMATIC LIGHTING
    // ========================================

    const ambient = new THREE.HemisphereLight(

        0xb5c8bc,

        0x30301c,

        1.3

    );

    scene.add(ambient);

    const key = new THREE.SpotLight(

        0xffe1b5,

        95,

        25,

        Math.PI / 5,

        0.85,

        2

    );

    key.position.set(-3, 6, 5);

    key.target.position.set(0, 0.8, 0);

    key.castShadow = true;

    key.shadow.mapSize.set(2048, 2048);

    key.shadow.bias = -0.0002;

    key.shadow.normalBias = 0.025;

    scene.add(key);

    scene.add(key.target);

    // Cool moonlight
    const moon = new THREE.DirectionalLight(

        0x9abbd5,

        1.6

    );

    moon.position.set(4, 5, -5);

    scene.add(moon);

    // Golden rim light on the quills
    const rim = new THREE.DirectionalLight(

        0xffd09a,

        1.8

    );

    rim.position.set(-3, 3, -4);

    scene.add(rim);

    const fill = new THREE.DirectionalLight(

        0xd5e1ce,

        0.55

    );

    fill.position.set(4, 2, 5);

    scene.add(fill);

    return {

        ground,

        rocks,

        grass,

        key,

        rim

    };

}
