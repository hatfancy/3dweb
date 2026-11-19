import * as THREE from 'three';
import {
  createSteakTextures,
  createSteakCutInteriorTexture,
  createOrangePeelTextures,
  createOrangeSliceTexture,
  createCeramicTexture
} from './textures.js';

/**
 * Builds realistic 3D food assets:
 * 1. Realistic Seared Ribeye Steak (organic contoured geometry, Maillard crust, cross-hatch grill sear)
 * 2. Cut Steak slice revealing juicy medium-rare interior
 * 3. Transparent Orange Juice Glass with refractions, liquid volume & bubbles
 * 4. Realistic Orange Slices with translucent pulp & pith
 * 5. Whole Navel Orange with textured rind
 * 6. Rosemary Sprig with needle clusters
 * 7. Salt crystals & Black Peppercorns particles
 * 8. Premium Artisanal Ceramic Plate & Brushed Cutlery
 * 9. Rising Steam particle system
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
  // 1. REALISTIC SEARED STEAK
  // =========================================================================
  const steakGroup = new THREE.Group();
  steakGroup.name = 'steakMain';

  // Construct organic ribeye steak geometry using sculpted cylinder / extruded shape
  const steakShape = new THREE.Shape();
  // Sculpt the organic perimeter of a classic ribeye cut
  steakShape.moveTo(-1.8, -0.2);
  steakShape.bezierCurveTo(-2.1, 0.7, -1.5, 1.6, -0.6, 1.8);
  steakShape.bezierCurveTo(0.4, 2.0, 1.5, 1.6, 2.0, 0.8);
  steakShape.bezierCurveTo(2.4, 0.1, 2.2, -0.9, 1.5, -1.4);
  steakShape.bezierCurveTo(0.6, -1.8, -0.5, -1.6, -1.3, -1.2);
  steakShape.bezierCurveTo(-1.7, -0.9, -1.8, -0.5, -1.8, -0.2);

  const extrudeSettings = {
    steps: 6,
    depth: 0.65,
    bevelEnabled: true,
    bevelThickness: 0.22,
    bevelSize: 0.22,
    bevelOffset: -0.02,
    bevelSegments: 8
  };

  const steakGeometry = new THREE.ExtrudeGeometry(steakShape, extrudeSettings);
  steakGeometry.center();

  // Add organic surface perturbation to vertices so it doesn't look machine-flat
  const posAttr = steakGeometry.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const y = posAttr.getY(i);
    const z = posAttr.getZ(i);

    // Natural undulating meat surface variance
    const noise = Math.sin(x * 3.5) * Math.cos(y * 3.2) * 0.05 + Math.sin(z * 8.0) * 0.025;
    posAttr.setZ(i, z + noise);
  }
  steakGeometry.computeVertexNormals();

  const steakMaterial = new THREE.MeshStandardMaterial({
    map: steakTex.albedo,
    bumpMap: steakTex.bump,
    bumpScale: 0.07,
    roughnessMap: steakTex.roughness,
    roughness: 0.45,
    metalness: 0.08,
    color: 0xE8D5C8 // Tint multiplier
  });

  const steakMesh = new THREE.Mesh(steakGeometry, steakMaterial);
  steakMesh.castShadow = true;
  steakMesh.receiveShadow = true;
  steakGroup.add(steakMesh);

  // Add a cut slice revealing the rosy medium-rare interior
  const cutGeometry = new THREE.BoxGeometry(0.75, 1.2, 0.68);
  const cutMaterials = [
    steakMaterial, // right
    new THREE.MeshStandardMaterial({
      map: cutTex,
      roughness: 0.28, // wet juicy sheen
      metalness: 0.02,
      bumpScale: 0.02
    }), // left (exposed cut face)
    steakMaterial, // top
    steakMaterial, // bottom
    steakMaterial, // front
    steakMaterial  // back
  ];
  const cutSlice = new THREE.Mesh(cutGeometry, cutMaterials);
  cutSlice.position.set(1.65, 0.35, 0.15);
  cutSlice.rotation.set(0.1, 0.45, -0.15);
  cutSlice.castShadow = true;
  steakGroup.add(cutSlice);

  // Glistening butter / herb basting pool on top of the steak
  const glazeGeo = new THREE.CircleGeometry(0.42, 16);
  const glazeMat = new THREE.MeshPhysicalMaterial({
    color: 0xD89528,
    transmission: 0.85,
    opacity: 0.85,
    transparent: true,
    roughness: 0.05,
    ior: 1.48
  });
  const glazeMesh = new THREE.Mesh(glazeGeo, glazeMat);
  glazeMesh.position.set(-0.3, 0.1, 0.46);
  glazeMesh.rotation.x = -0.1;
  steakGroup.add(glazeMesh);

  assetsGroup.add(steakGroup);

  // =========================================================================
  // 2. TRANSPARENT ORANGE JUICE GLASS WITH REFRACTION
  // =========================================================================
  const juiceGlassGroup = new THREE.Group();
  juiceGlassGroup.name = 'juiceGlass';

  // Glass profile (elegant highball / luxury tumbler)
  const glassPoints = [];
  glassPoints.push(new THREE.Vector2(0, 0));
  glassPoints.push(new THREE.Vector2(0.95, 0.05)); // thick base
  glassPoints.push(new THREE.Vector2(0.98, 0.35));
  glassPoints.push(new THREE.Vector2(1.15, 2.6));  // gentle flare
  glassPoints.push(new THREE.Vector2(1.18, 3.2));  // rim
  glassPoints.push(new THREE.Vector2(1.12, 3.2));  // inner rim
  glassPoints.push(new THREE.Vector2(1.06, 2.5));
  glassPoints.push(new THREE.Vector2(0.90, 0.35)); // inner wall
  glassPoints.push(new THREE.Vector2(0, 0.3));     // inner bottom

  const glassGeo = new THREE.LatheGeometry(glassPoints, 64);
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xFFFFFF,
    metalness: 0.05,
    roughness: 0.02,
    transmission: 0.98, // Crystal clear luxury glass
    ior: 1.54,          // High refraction luxury crystal
    thickness: 0.75,
    specularIntensity: 1.5,
    specularColor: 0xffffff,
    transparent: true,
    opacity: 0.95
  });

  const glassMesh = new THREE.Mesh(glassGeo, glassMat);
  glassMesh.castShadow = true;
  juiceGlassGroup.add(glassMesh);

  // Liquid Column (Fresh vibrant orange juice volume)
  const liquidPoints = [];
  liquidPoints.push(new THREE.Vector2(0, 0.32));
  liquidPoints.push(new THREE.Vector2(0.88, 0.36));
  liquidPoints.push(new THREE.Vector2(1.04, 2.45));
  liquidPoints.push(new THREE.Vector2(0, 2.45)); // meniscus surface

  const liquidGeo = new THREE.LatheGeometry(liquidPoints, 64);
  const liquidMat = new THREE.MeshPhysicalMaterial({
    color: 0xFA6F08,       // Rich Valencia orange juice tone
    emissive: 0x481800,    // Luminous citrus glow
    roughness: 0.15,
    transmission: 0.65,    // Cloudy fresh cold-pressed pulp dispersion
    thickness: 1.8,
    ior: 1.35,             // Fruit juice index of refraction
    transparent: true,
    opacity: 0.98
  });

  const liquidMesh = new THREE.Mesh(liquidGeo, liquidMat);
  juiceGlassGroup.add(liquidMesh);

  // Tiny effervescent / pulp micro-bubbles suspended in the juice
  const bubbleGeo = new THREE.SphereGeometry(0.024, 8, 8);
  const bubbleMat = new THREE.MeshStandardMaterial({
    color: 0xFFDDAA,
    roughness: 0.1,
    metalness: 0.1,
    transparent: true,
    opacity: 0.85
  });

  const bubbleGroup = new THREE.Group();
  for (let i = 0; i < 45; i++) {
    const bubble = new THREE.Mesh(bubbleGeo, bubbleMat);
    const angle = Math.random() * Math.PI * 2;
    const rad = Math.random() * 0.75;
    const h = 0.5 + Math.random() * 1.8;
    bubble.position.set(Math.cos(angle) * rad, h, Math.sin(angle) * rad);
    const s = 0.5 + Math.random() * 1.2;
    bubble.scale.set(s, s, s);
    bubbleGroup.add(bubble);
  }
  juiceGlassGroup.add(bubbleGroup);

  // Glass rim garnish: fresh orange wheel slice slotted onto the glass rim
  const rimSliceGroup = createOrangeSliceMesh(sliceTex, orangeTex);
  rimSliceGroup.scale.set(0.68, 0.68, 0.68);
  rimSliceGroup.position.set(1.15, 3.1, 0);
  rimSliceGroup.rotation.set(0.3, 0.2, 0.8);
  juiceGlassGroup.add(rimSliceGroup);

  // Ice cubes inside the glass
  const iceGeo = new THREE.BoxGeometry(0.48, 0.48, 0.48);
  const iceMat = new THREE.MeshPhysicalMaterial({
    color: 0xFFFFFF,
    roughness: 0.08,
    transmission: 0.92,
    ior: 1.31,
    transparent: true,
    opacity: 0.85
  });
  const ice1 = new THREE.Mesh(iceGeo, iceMat);
  ice1.position.set(0.2, 1.4, 0.1);
  ice1.rotation.set(0.4, 0.5, 0.3);
  juiceGlassGroup.add(ice1);

  const ice2 = new THREE.Mesh(iceGeo, iceMat);
  ice2.position.set(-0.25, 2.0, -0.15);
  ice2.rotation.set(0.2, 0.9, -0.4);
  juiceGlassGroup.add(ice2);

  // Position glass front and center as the hero protagonist!
  juiceGlassGroup.position.set(0, -0.6, 0.4);
  juiceGlassGroup.rotation.set(0.12, -0.2, 0.05);
  juiceGlassGroup.scale.set(1.28, 1.28, 1.28); // Enlarged, heroic presence
  assetsGroup.add(juiceGlassGroup);

  // Position steak as a complementary backdrop element in hero, floating elegantly to the left
  steakGroup.position.set(-3.2, 0.8, -1.8);
  steakGroup.rotation.set(0.45, -0.3, 0.25);
  steakGroup.scale.set(0.9, 0.9, 0.9);

  // =========================================================================
  // 3. FLOATING ORANGE SLICES (Hero & Section Two)
  // =========================================================================
  const orangeSlicesGroup = new THREE.Group();
  orangeSlicesGroup.name = 'orangeSlices';

  const slicePositions = [
    { pos: [0.1, -1.8, 1.4], rot: [1.2, 0.1, -0.4], scale: 1.1 }, // Bottom-center floating slice facing camera
    { pos: [3.4, -0.5, 0.2], rot: [-0.6, 0.8, -0.4], scale: 0.95 }, // Right wedge
    { pos: [-3.2, 2.2, -0.8], rot: [0.4, -0.5, 0.3], scale: 0.85 }, // Upper left accent
    { pos: [2.8, 2.6, -1.2], rot: [-0.3, -0.9, 0.2], scale: 1.0 }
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
      floatSpeed: 0.6 + idx * 0.2
    };
    orangeSlicesGroup.add(slice);
  });
  assetsGroup.add(orangeSlicesGroup);

  // =========================================================================
  // 4. WHOLE NAVEL ORANGE WITH REALISTIC RIND
  // =========================================================================
  const wholeOrangeGeo = new THREE.SphereGeometry(1.2, 48, 48);
  // Flatten slightly at poles for natural fruit shape
  wholeOrangeGeo.scale(1.0, 0.95, 1.0);
  const wholeOrangeMat = new THREE.MeshStandardMaterial({
    map: orangeTex.albedo,
    bumpMap: orangeTex.bump,
    bumpScale: 0.04,
    roughness: 0.42,
    metalness: 0.02
  });
  const wholeOrange = new THREE.Mesh(wholeOrangeGeo, wholeOrangeMat);
  wholeOrange.name = 'wholeOrange';
  wholeOrange.position.set(-3.5, -1.2, -0.5);
  wholeOrange.rotation.set(0.3, 0.6, 0.2);
  wholeOrange.castShadow = true;

  // Add small green calyx stem
  const stemGeo = new THREE.CylinderGeometry(0.04, 0.03, 0.25, 8);
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x48582C, roughness: 0.8 });
  const stem = new THREE.Mesh(stemGeo, stemMat);
  stem.position.set(0, 1.15, 0);
  stem.rotation.z = 0.2;
  wholeOrange.add(stem);

  assetsGroup.add(wholeOrange);

  // =========================================================================
  // 5. FRESH ROSEMARY SPRIG
  // =========================================================================
  const rosemaryGroup = createRosemarySprig();
  rosemaryGroup.name = 'rosemary';
  rosemaryGroup.position.set(-0.8, 0.45, 0.8);
  rosemaryGroup.rotation.set(0.2, -0.6, 0.3);
  rosemaryGroup.scale.set(1.1, 1.1, 1.1);
  assetsGroup.add(rosemaryGroup);

  // Second ambient floating rosemary sprig
  const rosemary2 = createRosemarySprig();
  rosemary2.name = 'rosemaryAmbient';
  rosemary2.position.set(3.8, -1.8, 0.5);
  rosemary2.rotation.set(-0.4, 0.8, -0.5);
  rosemary2.scale.set(0.8, 0.8, 0.8);
  assetsGroup.add(rosemary2);

  // =========================================================================
  // 6. FLOATING PARTICLES (Sea Salt Crystals & Black Peppercorns)
  // =========================================================================
  const seasoningGroup = createSeasoningParticles();
  seasoningGroup.name = 'seasoningParticles';
  assetsGroup.add(seasoningGroup);

  // =========================================================================
  // 7. CITRUS SPLASH & AIR DROPLETS (For Section Two)
  // =========================================================================
  const dropletsGroup = createJuiceDroplets();
  dropletsGroup.name = 'juiceDroplets';
  juiceGlassGroup.add(dropletsGroup);

  // =========================================================================
  // 8. ARTISAN CERAMIC PLATE & LUXURY CUTLERY
  // =========================================================================
  const tablewareGroup = new THREE.Group();
  tablewareGroup.name = 'tableware';

  // Ceramic Plate (Shallow, wide rim coupe plate)
  const platePoints = [];
  platePoints.push(new THREE.Vector2(0, 0));
  platePoints.push(new THREE.Vector2(2.6, 0.05));
  platePoints.push(new THREE.Vector2(3.6, 0.45)); // sloping rim
  platePoints.push(new THREE.Vector2(3.8, 0.52)); // rounded lip
  platePoints.push(new THREE.Vector2(3.6, 0.40));
  platePoints.push(new THREE.Vector2(2.5, 0.0));
  platePoints.push(new THREE.Vector2(0, -0.05));

  const plateGeo = new THREE.LatheGeometry(platePoints, 64);
  const plateMat = new THREE.MeshStandardMaterial({
    map: ceramicTex,
    roughness: 0.38,
    metalness: 0.05,
    color: 0xFAF6F0
  });
  const plateMesh = new THREE.Mesh(plateGeo, plateMat);
  plateMesh.position.set(0, -0.7, 0);
  plateMesh.receiveShadow = true;
  tablewareGroup.add(plateMesh);

  // Steak Knife & Fork
  const cutleryGroup = createCutlery();
  cutleryGroup.position.set(0, -0.4, 0);
  tablewareGroup.add(cutleryGroup);

  assetsGroup.add(tablewareGroup);

  // =========================================================================
  // 9. SUBTLE RISING STEAM (From hot seared steak)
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
    dropletsGroup,
    steamGroup
  };
}

/**
 * Creates a 3D Orange Slice Mesh with rind rim and cross-section faces
 */
function createOrangeSliceMesh(sliceTex, orangeTex) {
  const group = new THREE.Group();

  // Thin slice cylinder geometry
  const radius = 1.25;
  const thickness = 0.22;
  const cylinderGeo = new THREE.CylinderGeometry(radius, radius, thickness, 36);

  // Material array: 0 = side rind, 1 = top slice, 2 = bottom slice
  const rindMat = new THREE.MeshStandardMaterial({
    map: orangeTex.albedo,
    bumpMap: orangeTex.bump,
    bumpScale: 0.05,
    roughness: 0.45,
    metalness: 0.02
  });

  const sliceFaceMat = new THREE.MeshStandardMaterial({
    map: sliceTex,
    roughness: 0.3,
    metalness: 0.04,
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
 * Creates an organic Rosemary Sprig with central woody stem and needle leaves
 */
function createRosemarySprig() {
  const group = new THREE.Group();

  // Curved stem curve
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.2, 0.6, 0.1),
    new THREE.Vector3(0.15, 1.2, -0.1),
    new THREE.Vector3(0.35, 1.8, 0.05),
    new THREE.Vector3(0.5, 2.4, 0.2)
  ]);

  const stemGeo = new THREE.TubeGeometry(curve, 20, 0.035, 8, false);
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x4B3828, roughness: 0.9 });
  const stemMesh = new THREE.Mesh(stemGeo, stemMat);
  group.add(stemMesh);

  // Rosemary needle clusters
  const needleGeo = new THREE.CylinderGeometry(0.015, 0.02, 0.4, 6);
  needleGeo.translate(0, 0.2, 0); // pivot at base
  const needleMat = new THREE.MeshStandardMaterial({
    color: 0x3E5828, // Deep herbal sage/rosemary green
    roughness: 0.5,
    metalness: 0.05
  });

  // Distribute needles along the stem curve
  const count = 55;
  for (let i = 0; i < count; i++) {
    const t = 0.1 + (i / count) * 0.88;
    const point = curve.getPoint(t);
    const tangent = curve.getTangent(t);

    const needle = new THREE.Mesh(needleGeo, needleMat);
    needle.position.copy(point);

    // Angle outward from stem
    const angle = (i * 137.5 * Math.PI) / 180; // golden spiral distribution
    const outVec = new THREE.Vector3(Math.cos(angle), 0.3, Math.sin(angle)).normalize();
    needle.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), outVec);

    group.add(needle);
  }

  return group;
}

/**
 * Creates floating salt crystals and black peppercorns
 */
function createSeasoningParticles() {
  const group = new THREE.Group();

  // 1. Black Peppercorns (rough dark spheres)
  const pepperGeo = new THREE.DodecahedronGeometry(0.065, 1);
  const pepperMat = new THREE.MeshStandardMaterial({
    color: 0x1A1412,
    roughness: 0.85,
    metalness: 0.1
  });
  const pepperCount = 35;
  const pepperMesh = new THREE.InstancedMesh(pepperGeo, pepperMat, pepperCount);

  const dummy = new THREE.Object3D();
  for (let i = 0; i < pepperCount; i++) {
    const r = 0.8 + Math.random() * 3.2;
    const theta = Math.random() * Math.PI * 2;
    const y = (Math.random() - 0.5) * 3.5;
    dummy.position.set(Math.cos(theta) * r, y, Math.sin(theta) * r);
    dummy.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
    const s = 0.7 + Math.random() * 0.8;
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    pepperMesh.setMatrixAt(i, dummy.matrix);
  }
  pepperMesh.instanceMatrix.needsUpdate = true;
  group.add(pepperMesh);

  // 2. Maldon Sea Salt Flakes (faceted translucent geometric pyramids/cubes)
  const saltGeo = new THREE.BoxGeometry(0.07, 0.07, 0.07);
  const saltMat = new THREE.MeshPhysicalMaterial({
    color: 0xFFFFFF,
    roughness: 0.15,
    transmission: 0.8,
    ior: 1.54,
    transparent: true,
    opacity: 0.95
  });
  const saltCount = 50;
  const saltMesh = new THREE.InstancedMesh(saltGeo, saltMat, saltCount);

  for (let i = 0; i < saltCount; i++) {
    const r = 0.6 + Math.random() * 3.4;
    const theta = Math.random() * Math.PI * 2;
    const y = (Math.random() - 0.5) * 3.5;
    dummy.position.set(Math.cos(theta) * r, y, Math.sin(theta) * r);
    dummy.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
    const s = 0.6 + Math.random() * 0.9;
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    saltMesh.setMatrixAt(i, dummy.matrix);
  }
  saltMesh.instanceMatrix.needsUpdate = true;
  group.add(saltMesh);

  return group;
}

/**
 * Creates subtle orange splash droplets
 */
function createJuiceDroplets() {
  const group = new THREE.Group();
  const dropGeo = new THREE.SphereGeometry(0.045, 12, 12);
  const dropMat = new THREE.MeshPhysicalMaterial({
    color: 0xFF7A18,
    transmission: 0.75,
    roughness: 0.1,
    ior: 1.34,
    transparent: true,
    opacity: 0.9
  });

  const count = 18;
  for (let i = 0; i < count; i++) {
    const mesh = new THREE.Mesh(dropGeo, dropMat);
    const rad = 0.3 + Math.random() * 1.5;
    const angle = Math.random() * Math.PI * 2;
    const y = 2.2 + Math.random() * 1.6;
    mesh.position.set(Math.cos(angle) * rad, y, Math.sin(angle) * rad);
    const s = 0.5 + Math.random() * 1.2;
    mesh.scale.set(s, s * 1.4, s); // tear drop elongation
    group.add(mesh);
  }
  return group;
}

/**
 * Creates cutlery: steak knife & elegant fork
 */
function createCutlery() {
  const group = new THREE.Group();

  const steelMat = new THREE.MeshStandardMaterial({
    color: 0xE8E8E8,
    metalness: 0.92,
    roughness: 0.2
  });

  const handleMat = new THREE.MeshStandardMaterial({
    color: 0x1E1B18, // Matte dark ebony handle
    roughness: 0.4
  });

  // Knife
  const knife = new THREE.Group();
  const bladeGeo = new THREE.BoxGeometry(0.12, 0.02, 2.2);
  const blade = new THREE.Mesh(bladeGeo, steelMat);
  blade.position.z = 1.1;
  knife.add(blade);

  const kHandleGeo = new THREE.BoxGeometry(0.15, 0.08, 1.6);
  const kHandle = new THREE.Mesh(kHandleGeo, handleMat);
  kHandle.position.z = -0.8;
  knife.add(kHandle);

  knife.position.set(2.8, -0.15, 0);
  knife.rotation.set(0, 0.1, 0.05);
  group.add(knife);

  // Fork
  const fork = new THREE.Group();
  const tinesGeo = new THREE.BoxGeometry(0.24, 0.02, 1.8);
  const tines = new THREE.Mesh(tinesGeo, steelMat);
  tines.position.z = 0.9;
  fork.add(tines);

  const fHandleGeo = new THREE.BoxGeometry(0.14, 0.08, 1.6);
  const fHandle = new THREE.Mesh(fHandleGeo, handleMat);
  fHandle.position.z = -0.8;
  fork.add(fHandle);

  fork.position.set(-2.8, -0.15, 0);
  fork.rotation.set(0, -0.1, -0.05);
  group.add(fork);

  return group;
}

/**
 * Creates soft rising steam particles above the seared steak
 */
function createSteamSystem() {
  const group = new THREE.Group();
  const particleCount = 28;

  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255, 255, 255, 0.25)');
  g.addColorStop(0.5, 'rgba(255, 255, 255, 0.1)');
  g.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const steamTex = new THREE.CanvasTexture(canvas);

  const mat = new THREE.SpriteMaterial({
    map: steamTex,
    transparent: true,
    opacity: 0.35,
    depthWrite: false,
    blending: THREE.NormalBlending
  });

  const particles = [];
  for (let i = 0; i < particleCount; i++) {
    const sprite = new THREE.Sprite(mat.clone());
    sprite.position.set(
      (Math.random() - 0.5) * 1.5,
      0.4 + Math.random() * 1.5,
      (Math.random() - 0.5) * 1.2
    );
    const scale = 0.5 + Math.random() * 0.8;
    sprite.scale.set(scale, scale, scale);
    sprite.userData = {
      baseY: 0.4,
      speed: 0.008 + Math.random() * 0.012,
      maxHeight: 2.4 + Math.random() * 0.8,
      wobbleSpeed: 1 + Math.random() * 2,
      seed: Math.random() * 10
    };
    group.add(sprite);
    particles.push(sprite);
  }

  group.userData.particles = particles;
  return group;
}
