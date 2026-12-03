import * as THREE from 'three';
import {
  createSteakTextures,
  createSteakCutInteriorTexture,
  createOrangePeelTextures,
  createOrangeSliceTexture,
  createCeramicTexture
} from './textures.js';

/**
 * Builds photorealistic, neat and perfectly organized 3D culinary assets:
 * - NO messy clipping or intersections
 * - NO whole orange colliding with or falling through the plate
 * - Crystal clear transparent glass with vibrant natural cold-pressed orange juice
 * - Perfectly placed seared Ribeye steak resting gently on its artisanal plate
 * - Clean, spacious editorial presentation
 */

export function buildSceneAssets() {
  const assetsGroup = new THREE.Group();
  assetsGroup.name = 'culinaryWorld';

  const steakTex = createSteakTextures();
  const cutTex = createSteakCutInteriorTexture();
  const orangeTex = createOrangePeelTextures();
  const sliceTex = createOrangeSliceTexture();
  const ceramicTex = createCeramicTexture();

  // =========================================================================
  // 1. ARTISANAL CERAMIC COUPE PLATE & TABLEWARE
  // (Created first so steak sits cleanly on top of it without clipping)
  // =========================================================================
  const tablewareGroup = new THREE.Group();
  tablewareGroup.name = 'tableware';

  const platePoints = [];
  platePoints.push(new THREE.Vector2(0, 0));
  platePoints.push(new THREE.Vector2(2.2, 0.04));
  platePoints.push(new THREE.Vector2(3.0, 0.32));
  platePoints.push(new THREE.Vector2(3.2, 0.38));
  platePoints.push(new THREE.Vector2(3.0, 0.28));
  platePoints.push(new THREE.Vector2(2.1, 0.0));
  platePoints.push(new THREE.Vector2(0, -0.04));

  const plateGeo = new THREE.LatheGeometry(platePoints, 72);
  const plateMat = new THREE.MeshStandardMaterial({
    map: ceramicTex,
    roughness: 0.35,
    metalness: 0.03,
    color: 0xFAF7F2
  });
  const plateMesh = new THREE.Mesh(plateGeo, plateMat);
  plateMesh.position.set(0, 0, 0);
  plateMesh.receiveShadow = true;
  tablewareGroup.add(plateMesh);

  // Elegant Cutlery beside plate
  const cutleryGroup = createCutlery();
  cutleryGroup.position.set(0, 0.05, 0);
  tablewareGroup.add(cutleryGroup);

  // Position the plate on the left side of the scene, lower down
  tablewareGroup.position.set(-2.6, -1.15, -0.3);
  tablewareGroup.scale.set(0.88, 0.88, 0.88);
  assetsGroup.add(tablewareGroup);

  // =========================================================================
  // 2. PHOTOREALISTIC SEARED RIBEYE STEAK
  // (Rests directly and cleanly on the plate surface: plate is y: -0.4, steak is y: -0.15)
  // =========================================================================
  const steakGroup = new THREE.Group();
  steakGroup.name = 'steakMain';

  const steakShape = new THREE.Shape();
  steakShape.moveTo(-1.5, -0.2);
  steakShape.bezierCurveTo(-1.8, 0.5, -1.2, 1.3, -0.4, 1.5);
  steakShape.bezierCurveTo(0.35, 1.7, 1.25, 1.35, 1.7, 0.65);
  steakShape.bezierCurveTo(2.1, 0.0, 1.9, -0.7, 1.25, -1.15);
  steakShape.bezierCurveTo(0.4, -1.5, -0.4, -1.3, -1.05, -0.95);
  steakShape.bezierCurveTo(-1.4, -0.65, -1.5, -0.4, -1.5, -0.2);

  const extrudeSettings = {
    steps: 6,
    depth: 0.46,
    bevelEnabled: true,
    bevelThickness: 0.15,
    bevelSize: 0.14,
    bevelOffset: -0.02,
    bevelSegments: 10
  };

  const steakGeometry = new THREE.ExtrudeGeometry(steakShape, extrudeSettings);
  steakGeometry.center();

  // Subtle organic meat perturbation
  const posAttr = steakGeometry.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const y = posAttr.getY(i);
    const z = posAttr.getZ(i);
    const noise = Math.sin(x * 3.8) * Math.cos(y * 3.4) * 0.025 + Math.sin(z * 8.0) * 0.01;
    posAttr.setZ(i, z + noise);
  }
  steakGeometry.computeVertexNormals();

  const steakMaterial = new THREE.MeshPhysicalMaterial({
    map: steakTex.albedo,
    bumpMap: steakTex.bump,
    bumpScale: 0.045,
    roughnessMap: steakTex.roughness,
    roughness: 0.38,
    metalness: 0.04,
    clearcoat: 0.35,
    clearcoatRoughness: 0.25,
    color: 0xFFF2EA
  });

  const steakMesh = new THREE.Mesh(steakGeometry, steakMaterial);
  steakMesh.castShadow = true;
  steakMesh.receiveShadow = true;
  steakGroup.add(steakMesh);

  // Cut slice revealing the juicy medium-rare interior
  const cutGeometry = new THREE.BoxGeometry(0.60, 0.95, 0.48);
  const cutMaterials = [
    steakMaterial,
    new THREE.MeshPhysicalMaterial({
      map: cutTex,
      roughness: 0.22,
      clearcoat: 0.5,
      clearcoatRoughness: 0.15,
      metalness: 0.02
    }),
    steakMaterial,
    steakMaterial,
    steakMaterial,
    steakMaterial
  ];
  const cutSlice = new THREE.Mesh(cutGeometry, cutMaterials);
  cutSlice.position.set(1.25, 0.22, 0.08);
  cutSlice.rotation.set(0.08, 0.38, -0.08);
  cutSlice.castShadow = true;
  steakGroup.add(cutSlice);

  // Pan jus / butter glaze pool on top of the steak
  const glazeGeo = new THREE.CircleGeometry(0.32, 24);
  const glazeMat = new THREE.MeshPhysicalMaterial({
    color: 0xEE9216,
    transmission: 0.88,
    opacity: 0.88,
    transparent: true,
    roughness: 0.03,
    ior: 1.49
  });
  const glazeMesh = new THREE.Mesh(glazeGeo, glazeMat);
  glazeMesh.position.set(-0.25, 0.1, 0.36);
  glazeMesh.rotation.x = -0.1;
  steakGroup.add(glazeMesh);

  // Steak resting flat on the plate (rotated -Math.PI/2 on X so it lies horizontally)
  steakGroup.position.set(-2.6, -0.65, -0.3);
  steakGroup.rotation.set(-1.35, -0.15, 0.2);
  steakGroup.scale.set(0.85, 0.85, 0.85);
  assetsGroup.add(steakGroup);

  // Fresh Rosemary sprig nestled cleanly across the plate edge
  const rosemaryGroup = createRosemarySprig();
  rosemaryGroup.name = 'rosemary';
  rosemaryGroup.position.set(-1.8, 0.25, 0.1);
  rosemaryGroup.rotation.set(0.12, -0.35, 0.2);
  rosemaryGroup.scale.set(0.82, 0.82, 0.82);
  assetsGroup.add(rosemaryGroup);

  // =========================================================================
  // 3. PHOTOREALISTIC CRYSTAL ORANGE JUICE GLASS CUP
  // =========================================================================
  const juiceGlassGroup = new THREE.Group();
  juiceGlassGroup.name = 'juiceGlass';

  const glassPoints = [];
  glassPoints.push(new THREE.Vector2(0, 0));
  glassPoints.push(new THREE.Vector2(0.80, 0.04));
  glassPoints.push(new THREE.Vector2(0.83, 0.26));
  glassPoints.push(new THREE.Vector2(0.96, 2.25));
  glassPoints.push(new THREE.Vector2(0.99, 2.75));
  glassPoints.push(new THREE.Vector2(0.93, 2.75));
  glassPoints.push(new THREE.Vector2(0.88, 2.18));
  glassPoints.push(new THREE.Vector2(0.75, 0.28));
  glassPoints.push(new THREE.Vector2(0, 0.24));

  const glassGeo = new THREE.LatheGeometry(glassPoints, 72);
  // Outer glass wall: Crystal clear refraction
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xFFFFFF,
    metalness: 0.0,
    roughness: 0.01,
    transmission: 0.98,
    ior: 1.54,
    thickness: 0.5,
    specularIntensity: 1.5,
    specularColor: 0xffffff,
    transparent: true,
    opacity: 0.95,
    depthWrite: false
  });

  const glassMesh = new THREE.Mesh(glassGeo, glassMat);
  glassMesh.castShadow = true;
  juiceGlassGroup.add(glassMesh);

  // Liquid Column: Rich, warm, saturated Valencia orange juice
  const liquidPoints = [];
  liquidPoints.push(new THREE.Vector2(0, 0.26));
  liquidPoints.push(new THREE.Vector2(0.73, 0.29));
  liquidPoints.push(new THREE.Vector2(0.86, 2.15));
  liquidPoints.push(new THREE.Vector2(0, 2.15));

  const liquidGeo = new THREE.LatheGeometry(liquidPoints, 72);
  const liquidMat = new THREE.MeshPhysicalMaterial({
    color: 0xFF6A00,       // Deep radiant orange
    emissive: 0x882800,    // Warm internal citrus glow (eliminates milky/grey look!)
    roughness: 0.18,
    transmission: 0.35,    // Cloudy fruit juice, not transparent water
    thickness: 1.5,
    ior: 1.35,
    transparent: true,
    opacity: 0.99
  });

  const liquidMesh = new THREE.Mesh(liquidGeo, liquidMat);
  juiceGlassGroup.add(liquidMesh);

  // Micro-bubbles
  const bubbleGeo = new THREE.SphereGeometry(0.022, 10, 10);
  const bubbleMat = new THREE.MeshStandardMaterial({
    color: 0xFFE2C2,
    roughness: 0.08,
    metalness: 0.1,
    transparent: true,
    opacity: 0.85
  });

  const bubbleGroup = new THREE.Group();
  for (let i = 0; i < 28; i++) {
    const bubble = new THREE.Mesh(bubbleGeo, bubbleMat);
    const angle = Math.random() * Math.PI * 2;
    const rad = Math.random() * 0.55;
    const h = 0.40 + Math.random() * 1.5;
    bubble.position.set(Math.cos(angle) * rad, h, Math.sin(angle) * rad);
    const s = 0.6 + Math.random() * 0.8;
    bubble.scale.set(s, s, s);
    bubbleGroup.add(bubble);
  }
  juiceGlassGroup.add(bubbleGroup);

  // Clear ice cubes
  const iceGeo = new THREE.BoxGeometry(0.38, 0.38, 0.38);
  const iceMat = new THREE.MeshPhysicalMaterial({
    color: 0xFFFFFF,
    roughness: 0.05,
    transmission: 0.95,
    ior: 1.31,
    transparent: true,
    opacity: 0.90
  });
  const ice1 = new THREE.Mesh(iceGeo, iceMat);
  ice1.position.set(0.12, 1.15, 0.05);
  ice1.rotation.set(0.3, 0.4, 0.2);
  juiceGlassGroup.add(ice1);

  const ice2 = new THREE.Mesh(iceGeo, iceMat);
  ice2.position.set(-0.16, 1.68, -0.08);
  ice2.rotation.set(0.2, 0.8, -0.3);
  juiceGlassGroup.add(ice2);

  // Orange wheel garnish slotted onto the glass rim
  const rimSliceGroup = createOrangeSliceMesh(sliceTex, orangeTex);
  rimSliceGroup.scale.set(0.50, 0.50, 0.50);
  rimSliceGroup.position.set(0.92, 2.70, 0);
  rimSliceGroup.rotation.set(0.25, 0.15, 0.75);
  juiceGlassGroup.add(rimSliceGroup);

  // Place glass on the right side with clean space
  juiceGlassGroup.position.set(1.5, -0.65, 0.3);
  juiceGlassGroup.rotation.set(0.08, -0.2, 0.04);
  juiceGlassGroup.scale.set(1.0, 1.0, 1.0);
  assetsGroup.add(juiceGlassGroup);

  // =========================================================================
  // 4. WHOLE NAVEL ORANGE
  // (Positioned on the RIGHT foreground, completely away from the plate on the left!)
  // =========================================================================
  const wholeOrangeGeo = new THREE.SphereGeometry(0.85, 64, 64);
  wholeOrangeGeo.scale(1.0, 0.95, 1.0);
  const wholeOrangeMat = new THREE.MeshPhysicalMaterial({
    map: orangeTex.albedo,
    bumpMap: orangeTex.bump,
    bumpScale: 0.038,
    roughness: 0.35,
    clearcoat: 0.2,
    clearcoatRoughness: 0.3,
    metalness: 0.02
  });
  const wholeOrange = new THREE.Mesh(wholeOrangeGeo, wholeOrangeMat);
  wholeOrange.name = 'wholeOrange';
  // Positioned in lower right foreground: x: 3.2, y: -1.3, z: 0.6
  // Zero collision with plate (which is over at x: -2.6)
  wholeOrange.position.set(3.2, -1.3, 0.6);
  wholeOrange.rotation.set(0.3, 0.5, 0.15);
  wholeOrange.castShadow = true;

  const stemGeo = new THREE.CylinderGeometry(0.03, 0.02, 0.18, 8);
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x48582C, roughness: 0.8 });
  const stem = new THREE.Mesh(stemGeo, stemMat);
  stem.position.set(0, 0.82, 0);
  stem.rotation.z = 0.2;
  wholeOrange.add(stem);

  assetsGroup.add(wholeOrange);

  // =========================================================================
  // 5. FLOATING ORANGE SLICES (Neat, balanced frame)
  // =========================================================================
  const orangeSlicesGroup = new THREE.Group();
  orangeSlicesGroup.name = 'orangeSlices';

  const slicePositions = [
    { pos: [3.6, 1.8, -0.5], rot: [-0.4, 0.6, -0.3], scale: 0.80 },  // Upper-right
    { pos: [-3.8, 1.8, -0.8], rot: [0.3, -0.4, 0.2], scale: 0.72 },  // Upper-left
    { pos: [0.0, -2.4, 1.0], rot: [1.2, 0.05, -0.2], scale: 0.78 }   // Bottom-center
  ];

  slicePositions.forEach((cfg, idx) => {
    const slice = createOrangeSliceMesh(sliceTex, orangeTex);
    slice.name = `floatingSlice_${idx}`;
    slice.position.set(...cfg.pos);
    slice.rotation.set(...cfg.rot);
    slice.scale.set(cfg.scale, cfg.scale, cfg.scale);
    slice.userData = {
      basePos: new THREE.Vector3(...cfg.pos),
      baseRot: new THREE.Vector3(...cfg.rot),
      floatSpeed: 0.5 + idx * 0.18
    };
    orangeSlicesGroup.add(slice);
  });
  assetsGroup.add(orangeSlicesGroup);

  // =========================================================================
  // 6. DELICATE SEASONING PARTICLES (Small, refined, neat)
  // =========================================================================
  const seasoningGroup = createSeasoningParticles();
  seasoningGroup.name = 'seasoningParticles';
  assetsGroup.add(seasoningGroup);

  // =========================================================================
  // 7. STEAM VAPOR
  // =========================================================================
  const steamGroup = createSteamSystem();
  steamGroup.name = 'steakSteam';
  steakGroup.add(steamGroup);

  return {
    assetsGroup,
    steakGroup,
    juiceGlassGroup,
    orangeSlicesGroup,
    wholeOrange,
    rosemaryGroup,
    seasoningGroup,
    tablewareGroup,
    steamGroup
  };
}

/**
 * Creates Orange Slice Mesh with translucent pulp
 */
function createOrangeSliceMesh(sliceTex, orangeTex) {
  const group = new THREE.Group();
  const radius = 1.0;
  const thickness = 0.15;
  const cylinderGeo = new THREE.CylinderGeometry(radius, radius, thickness, 48);

  const rindMat = new THREE.MeshPhysicalMaterial({
    map: orangeTex.albedo,
    bumpMap: orangeTex.bump,
    bumpScale: 0.04,
    roughness: 0.40,
    clearcoat: 0.1,
    metalness: 0.02
  });

  const sliceFaceMat = new THREE.MeshPhysicalMaterial({
    map: sliceTex,
    roughness: 0.20,
    transmission: 0.40,
    thickness: 0.3,
    ior: 1.34,
    transparent: true,
    opacity: 0.98
  });

  const materials = [rindMat, sliceFaceMat, sliceFaceMat];
  const sliceMesh = new THREE.Mesh(cylinderGeo, materials);
  sliceMesh.rotation.x = Math.PI / 2;
  sliceMesh.castShadow = true;
  group.add(sliceMesh);

  return group;
}

/**
 * Creates Rosemary Sprig
 */
function createRosemarySprig() {
  const group = new THREE.Group();

  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.14, 0.40, 0.06),
    new THREE.Vector3(0.08, 0.80, -0.06),
    new THREE.Vector3(0.22, 1.20, 0.03),
    new THREE.Vector3(0.30, 1.60, 0.10)
  ]);

  const stemGeo = new THREE.TubeGeometry(curve, 20, 0.025, 8, false);
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x483626, roughness: 0.9 });
  const stemMesh = new THREE.Mesh(stemGeo, stemMat);
  group.add(stemMesh);

  const needleGeo = new THREE.CylinderGeometry(0.010, 0.014, 0.26, 6);
  needleGeo.translate(0, 0.13, 0);
  const needleMat = new THREE.MeshStandardMaterial({
    color: 0x3E5828,
    roughness: 0.5,
    metalness: 0.05
  });

  const count = 38;
  for (let i = 0; i < count; i++) {
    const t = 0.1 + (i / count) * 0.88;
    const point = curve.getPoint(t);
    const needle = new THREE.Mesh(needleGeo, needleMat);
    needle.position.copy(point);

    const angle = (i * 137.5 * Math.PI) / 180;
    const outVec = new THREE.Vector3(Math.cos(angle), 0.3, Math.sin(angle)).normalize();
    needle.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), outVec);
    group.add(needle);
  }

  return group;
}

/**
 * Creates seasoning particles
 */
function createSeasoningParticles() {
  const group = new THREE.Group();

  // Peppercorns
  const pepperGeo = new THREE.DodecahedronGeometry(0.035, 1);
  const pepperMat = new THREE.MeshStandardMaterial({
    color: 0x1A1412,
    roughness: 0.85,
    metalness: 0.08
  });
  const pepperCount = 14;
  const pepperMesh = new THREE.InstancedMesh(pepperGeo, pepperMat, pepperCount);

  const dummy = new THREE.Object3D();
  for (let i = 0; i < pepperCount; i++) {
    const r = 0.8 + Math.random() * 2.0;
    const theta = Math.random() * Math.PI * 2;
    const y = -0.4 + Math.random() * 1.6;
    dummy.position.set(Math.cos(theta) * r, y, Math.sin(theta) * r);
    dummy.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
    const s = 0.5 + Math.random() * 0.5;
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    pepperMesh.setMatrixAt(i, dummy.matrix);
  }
  pepperMesh.instanceMatrix.needsUpdate = true;
  group.add(pepperMesh);

  // Sea Salt Flakes
  const saltGeo = new THREE.BoxGeometry(0.038, 0.038, 0.038);
  const saltMat = new THREE.MeshPhysicalMaterial({
    color: 0xFFFFFF,
    roughness: 0.15,
    transmission: 0.82,
    ior: 1.54,
    transparent: true,
    opacity: 0.95
  });
  const saltCount = 18;
  const saltMesh = new THREE.InstancedMesh(saltGeo, saltMat, saltCount);

  for (let i = 0; i < saltCount; i++) {
    const r = 0.7 + Math.random() * 2.2;
    const theta = Math.random() * Math.PI * 2;
    const y = -0.4 + Math.random() * 1.8;
    dummy.position.set(Math.cos(theta) * r, y, Math.sin(theta) * r);
    dummy.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
    const s = 0.5 + Math.random() * 0.6;
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    saltMesh.setMatrixAt(i, dummy.matrix);
  }
  saltMesh.instanceMatrix.needsUpdate = true;
  group.add(saltMesh);

  return group;
}

/**
 * Cutlery
 */
function createCutlery() {
  const group = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0xE8E8E8,
    metalness: 0.92,
    roughness: 0.18
  });
  const handleMat = new THREE.MeshStandardMaterial({
    color: 0x1E1B18,
    roughness: 0.4
  });

  // Knife
  const knife = new THREE.Group();
  const bladeGeo = new THREE.BoxGeometry(0.08, 0.02, 1.6);
  const blade = new THREE.Mesh(bladeGeo, steelMat);
  blade.position.z = 0.8;
  knife.add(blade);

  const kHandleGeo = new THREE.BoxGeometry(0.11, 0.05, 1.1);
  const kHandle = new THREE.Mesh(kHandleGeo, handleMat);
  kHandle.position.z = -0.55;
  knife.add(kHandle);

  knife.position.set(2.0, -0.12, 0);
  knife.rotation.set(0, 0.1, 0.05);
  group.add(knife);

  // Fork
  const fork = new THREE.Group();
  const tinesGeo = new THREE.BoxGeometry(0.16, 0.02, 1.4);
  const tines = new THREE.Mesh(tinesGeo, steelMat);
  tines.position.z = 0.7;
  fork.add(tines);

  const fHandleGeo = new THREE.BoxGeometry(0.10, 0.05, 1.1);
  const fHandle = new THREE.Mesh(fHandleGeo, handleMat);
  fHandle.position.z = -0.55;
  fork.add(fHandle);

  fork.position.set(-2.0, -0.12, 0);
  fork.rotation.set(0, -0.1, -0.05);
  group.add(fork);

  return group;
}

/**
 * Steam
 */
function createSteamSystem() {
  const group = new THREE.Group();
  const particleCount = 16;

  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255, 255, 255, 0.16)');
  g.addColorStop(0.5, 'rgba(255, 255, 255, 0.06)');
  g.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const steamTex = new THREE.CanvasTexture(canvas);

  const mat = new THREE.SpriteMaterial({
    map: steamTex,
    transparent: true,
    opacity: 0.25,
    depthWrite: false
  });

  const particles = [];
  for (let i = 0; i < particleCount; i++) {
    const sprite = new THREE.Sprite(mat.clone());
    sprite.position.set(
      (Math.random() - 0.5) * 0.9,
      0.35 + Math.random() * 1.1,
      (Math.random() - 0.5) * 0.8
    );
    const scale = 0.3 + Math.random() * 0.5;
    sprite.scale.set(scale, scale, scale);
    sprite.userData = {
      baseY: 0.35,
      speed: 0.005 + Math.random() * 0.008,
      maxHeight: 1.8 + Math.random() * 0.5,
      wobbleSpeed: 1 + Math.random() * 2,
      seed: Math.random() * 10
    };
    group.add(sprite);
    particles.push(sprite);
  }

  group.userData.particles = particles;
  return group;
}
