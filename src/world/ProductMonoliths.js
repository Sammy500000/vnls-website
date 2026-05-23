import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import gsap from 'gsap';

export default class ProductMonoliths {
  constructor(experience) {
    this.experience = experience;
    this.scene = this.experience.scene;
    this.time = this.experience.time;
    this.camera = this.experience.camera;
    this.sizes = this.experience.sizes;
    // fallback if experience.mouse is not a Vector2
    this.mouse = this.experience.mouse || new THREE.Vector2(0, 0);

    // Smooth mouse coordinates for cinematic tilt
    this.smoothMouse = new THREE.Vector2(0, 0);

    this.group = new THREE.Group();
    // Position it appropriately in the hero scene. 
    // Z is set slightly back to sit behind UI but interact with particles/ribbons.
    this.group.position.set(0, 0, -3);
    this.scene.add(this.group);

    this.products = [];
    this.raycaster = new THREE.Raycaster();
    this.hoveredProduct = null;

    this.init();
  }

  async init() {
    await this.loadTextures();
    this.createMonoliths();
    this.setupLighting();
    this.playEntryAnimation();

    // Bind to the Experience update loop if it emits tick events, or we can update via manual calls
    if (this.experience.time) {
      this.experience.time.on('tick', () => {
        this.update();
      });
    }
  }

  async loadTextures() {
    const textureLoader = new THREE.TextureLoader();
    try {
      this.textures = {
        matrusneha: await textureLoader.loadAsync('/products/prototype1.svg'),
        garbhika: await textureLoader.loadAsync('/products/prototype2.svg')
      };

      // Ensure correct color encoding for photorealistic rendering
      this.textures.matrusneha.colorSpace = THREE.SRGBColorSpace;
      this.textures.garbhika.colorSpace = THREE.SRGBColorSpace;
    } catch (error) {
      console.error("Error loading SVG textures:", error);
    }
  }

  createMonoliths() {
    // SVGs have a 16:9 bounding box (1440x810), so we use a 16:9 geometry
    // This ensures the embedded texture mapping is not distorted
    const width = 8;
    const height = 4.5;
    const depth = 0.5; // Physical thickness
    const radius = 0.15; // Soft beveled edges
    const segments = 4;

    const geometry = new RoundedBoxGeometry(width, height, depth, segments, radius);

    // Create Materials
    // We use an array of materials for the box.
    // Index 4 is the positive Z face (front).
    const createMaterials = (texture, edgeColorHex) => {
      const edgeMaterial = new THREE.MeshPhysicalMaterial({
        color: edgeColorHex,
        roughness: 0.4,
        metalness: 0.1,
        clearcoat: 0.3,
        clearcoatRoughness: 0.2,
      });

      const frontMaterial = new THREE.MeshPhysicalMaterial({
        map: texture,
        roughness: 0.5,
        metalness: 0.1,
        clearcoat: 0.2,
        clearcoatRoughness: 0.3,
        transparent: true,
      });

      // [right, left, top, bottom, front, back]
      return [
        edgeMaterial, // right
        edgeMaterial, // left
        edgeMaterial, // top
        edgeMaterial, // bottom
        frontMaterial, // front
        edgeMaterial  // back
      ];
    };

    // 1. MATRUSNEHA (Left)
    const matrusnehaMats = createMaterials(this.textures.matrusneha, 0x8745c8); // Violet accent
    const mesh1 = new THREE.Mesh(geometry, matrusnehaMats);
    mesh1.position.set(-2, -5, -1); // Start low for rising animation
    mesh1.rotation.set(0, 0, 0);

    // Custom data for animation states
    mesh1.userData = {
      basePosition: new THREE.Vector3(-2.5, 0, -1),
      baseRotation: new THREE.Euler(0, 0.15, -0.05),
      hoverTarget: new THREE.Vector3(-2.2, 0, 1),
      timeOffset: 0,
      isHovered: false,
      isGarbhika: false
    };

    // 2. GARBHIKA (Right)
    const garbhikaMats = createMaterials(this.textures.garbhika, 0x00d2ff); // Cyan accent
    const mesh2 = new THREE.Mesh(geometry, garbhikaMats);
    mesh2.position.set(2, -5, 1);
    mesh2.rotation.set(0, 0, 0);

    mesh2.userData = {
      basePosition: new THREE.Vector3(2.5, -0.5, 1),
      baseRotation: new THREE.Euler(0, -0.15, 0.05),
      hoverTarget: new THREE.Vector3(2.2, -0.5, 2.5),
      timeOffset: Math.PI, // Offset the sine wave
      isHovered: false,
      isGarbhika: true
    };

    // Add cinematic drop shadows
    mesh1.castShadow = true;
    mesh1.receiveShadow = true;
    mesh2.castShadow = true;
    mesh2.receiveShadow = true;

    this.group.add(mesh1, mesh2);
    this.products.push(mesh1, mesh2);

    // Bind mouse events for raycasting
    window.addEventListener('mousemove', this.onMouseMove.bind(this));
  }

  setupLighting() {
    // Cinematic Lighting dedicated to the monoliths
    const lightGroup = new THREE.Group();

    // Main soft overhead
    const dirLight = new THREE.DirectionalLight(0xffffff, 1.5);
    dirLight.position.set(0, 10, 5);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 1024;
    dirLight.shadow.mapSize.height = 1024;
    dirLight.shadow.camera.near = 0.5;
    dirLight.shadow.camera.far = 25;

    // Rim lighting (Violet)
    const rimLightLeft = new THREE.PointLight(0x8745c8, 5, 20);
    rimLightLeft.position.set(-8, 2, -2);

    // Rim lighting (Cyan)
    const rimLightRight = new THREE.PointLight(0x00d2ff, 5, 20);
    rimLightRight.position.set(8, 2, 2);

    // Soft fill
    const fillLight = new THREE.AmbientLight(0xffffff, 0.6);

    lightGroup.add(dirLight, rimLightLeft, rimLightRight, fillLight);
    this.group.add(lightGroup);
  }

  playEntryAnimation() {
    const tl = gsap.timeline({ delay: 0.5 });

    this.products.forEach((mesh, index) => {
      // Rise up
      tl.to(mesh.position, {
        y: mesh.userData.basePosition.y,
        duration: 2.0,
        ease: 'power3.out'
      }, index * 0.2);

      // Rotate to base rotation
      tl.to(mesh.rotation, {
        x: mesh.userData.baseRotation.x,
        y: mesh.userData.baseRotation.y,
        z: mesh.userData.baseRotation.z,
        duration: 2.0,
        ease: 'power3.out'
      }, index * 0.2);
    });
  }

  onMouseMove(event) {
    // Normalize mouse coordinates for raycaster
    this.mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    this.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
  }

  update() {
    if (!this.products || this.products.length === 0) return;

    // Lerp smooth mouse
    this.smoothMouse.x += (this.mouse.x - this.smoothMouse.x) * 0.05;
    this.smoothMouse.y += (this.mouse.y - this.smoothMouse.y) * 0.05;

    // Raycasting for hover detection
    this.raycaster.setFromCamera(this.mouse, this.camera.instance);
    const intersects = this.raycaster.intersectObjects(this.products);

    // Reset hover state
    this.products.forEach(p => p.userData.isHovered = false);

    if (intersects.length > 0) {
      // Set hovered state for the closest object
      intersects[0].object.userData.isHovered = true;
      document.body.style.cursor = 'pointer';
    } else {
      document.body.style.cursor = 'default';
    }

    const elapsedTime = this.time.elapsed / 1000; // Seconds

    // Update positions and rotations based on state
    this.products.forEach((mesh) => {
      const data = mesh.userData;

      if (data.isHovered) {
        // Hover state: move towards camera, scale up slightly, apply dynamic mouse tilt

        // Target rotation based on mouse
        const targetRotX = data.baseRotation.x + (this.smoothMouse.y * -0.2);
        const targetRotY = data.baseRotation.y + (this.smoothMouse.x * 0.3);

        // Lerp rotation
        mesh.rotation.x += (targetRotX - mesh.rotation.x) * 0.1;
        mesh.rotation.y += (targetRotY - mesh.rotation.y) * 0.1;

        // Lerp position towards hover target
        mesh.position.lerp(data.hoverTarget, 0.1);

        // Lerp scale
        const targetScale = 1.05;
        mesh.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);

      } else {
        // Idle state: microscopic drifting and sine oscillation

        const floatY = Math.sin(elapsedTime * 1.5 + data.timeOffset) * 0.15;
        const floatRotY = Math.sin(elapsedTime * 0.8 + data.timeOffset) * 0.02;

        // Target idle position
        const targetPos = new THREE.Vector3(
          data.basePosition.x,
          data.basePosition.y + floatY,
          data.basePosition.z
        );

        // Target idle rotation
        const targetRot = new THREE.Euler(
          data.baseRotation.x,
          data.baseRotation.y + floatRotY,
          data.baseRotation.z
        );

        // Lerp back to idle
        mesh.position.lerp(targetPos, 0.05);
        mesh.rotation.x += (targetRot.x - mesh.rotation.x) * 0.05;
        mesh.rotation.y += (targetRot.y - mesh.rotation.y) * 0.05;
        mesh.rotation.z += (targetRot.z - mesh.rotation.z) * 0.05;

        // Lerp scale back to 1
        mesh.scale.lerp(new THREE.Vector3(1, 1, 1), 0.05);
      }
    });
  }
}
