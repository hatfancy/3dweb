import * as THREE from 'three';

/**
 * Procedural texture generator for high-end realistic 3D food assets
 * Generates custom canvas textures for:
 * - Steak seared grilled crust & internal medium-rare marbling
 * - Steak normal / bump map for charred ridges and grill marks
 * - Orange rind bump & albedo (dimples, pores, oil glands)
 * - Orange internal segment pulp texture (translucent juice sacs, star membranes)
 * - Ceramic fine speckle texture for artisan tableware
 * - Damascus cutlery brushed steel texture
 */

export function createSteakTextures() {
  // 1. Steak Diffuse / Albedo Texture
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  // Base roasted deep brown / mahogany
  const grad = ctx.createRadialGradient(512, 512, 100, 512, 512, 500);
  grad.addColorStop(0, '#532818');
  grad.addColorStop(0.4, '#3A1E14');
  grad.addColorStop(0.8, '#27140D');
  grad.addColorStop(1, '#180B07');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 1024);

  // Add rich grill marks (cross-hatch diamond sear pattern)
  ctx.save();
  ctx.strokeStyle = 'rgba(20, 9, 5, 0.88)';
  ctx.lineWidth = 36;
  ctx.lineCap = 'round';
  ctx.shadowColor = 'rgba(10, 4, 2, 0.9)';
  ctx.shadowBlur = 18;

  // Diagonal set 1
  for (let i = -1024; i < 2048; i += 110) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 1024, 1024);
    ctx.stroke();
  }
  // Diagonal set 2 (cross-hatch)
  for (let i = -1024; i < 2048; i += 110) {
    ctx.beginPath();
    ctx.moveTo(i + 1024, 0);
    ctx.lineTo(i, 1024);
    ctx.stroke();
  }
  ctx.restore();

  // Add seared Maillard golden crust specks & fat caramelisation
  for (let i = 0; i < 3500; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 1024;
    const r = Math.random() * 3.5 + 0.5;
    const isFat = Math.random() > 0.88;
    ctx.fillStyle = isFat ? 'rgba(235, 190, 130, 0.45)' : 'rgba(180, 80, 30, 0.25)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Add cracked black pepper flecks
  for (let i = 0; i < 450; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 1024;
    const r = Math.random() * 3 + 1;
    ctx.fillStyle = 'rgba(15, 12, 10, 0.92)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Add glistening sea salt crystal dots
  for (let i = 0; i < 300; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 1024;
    const r = Math.random() * 2.2 + 0.8;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.shadowColor = 'rgba(255, 255, 255, 0.8)';
    ctx.shadowBlur = 4;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const steakAlbedo = new THREE.CanvasTexture(canvas);
  steakAlbedo.wrapS = THREE.RepeatWrapping;
  steakAlbedo.wrapT = THREE.RepeatWrapping;

  // 2. Steak Roughness / Specular Map (wet juice gloss vs dry charred crust)
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = 512;
  roughCanvas.height = 512;
  const rCtx = roughCanvas.getContext('2d');
  rCtx.fillStyle = '#666666';
  rCtx.fillRect(0, 0, 512, 512);

  // Shiny wet juice spots (darker in roughness map)
  for (let i = 0; i < 150; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const rad = Math.random() * 40 + 10;
    const g = rCtx.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, '#111111');
    g.addColorStop(1, '#666666');
    rCtx.fillStyle = g;
    rCtx.beginPath();
    rCtx.arc(x, y, rad, 0, Math.PI * 2);
    rCtx.fill();
  }

  const steakRoughness = new THREE.CanvasTexture(roughCanvas);

  // 3. Steak Normal / Bump Map (for realistic relief, seared ridges)
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 512;
  bumpCanvas.height = 512;
  const bCtx = bumpCanvas.getContext('2d');
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, 512, 512);

  bCtx.strokeStyle = '#202020';
  bCtx.lineWidth = 18;
  for (let i = -512; i < 1024; i += 60) {
    bCtx.beginPath();
    bCtx.moveTo(i, 0);
    bCtx.lineTo(i + 512, 512);
    bCtx.stroke();
  }
  for (let i = -512; i < 1024; i += 60) {
    bCtx.beginPath();
    bCtx.moveTo(i + 512, 0);
    bCtx.lineTo(i, 512);
    bCtx.stroke();
  }

  const steakBump = new THREE.CanvasTexture(bumpCanvas);
  steakBump.wrapS = THREE.RepeatWrapping;
  steakBump.wrapT = THREE.RepeatWrapping;

  return { albedo: steakAlbedo, roughness: steakRoughness, bump: steakBump };
}

/**
 * Cut Steak Interior Texture (Medium-Rare juicy rosy pink interior with intramuscular marbling)
 */
export function createSteakCutInteriorTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Tender warm medium-rare center gradient
  const grad = ctx.createRadialGradient(256, 256, 40, 256, 256, 260);
  grad.addColorStop(0, '#B32636');    // Warm ruby red core
  grad.addColorStop(0.6, '#96202E');  // Medium rare rose
  grad.addColorStop(0.85, '#651E1C'); // Transition grey band
  grad.addColorStop(1, '#27120B');    // Seared outer perimeter crust
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Muscle grain fibres
  ctx.strokeStyle = 'rgba(150, 25, 35, 0.4)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 512; i += 5) {
    ctx.beginPath();
    ctx.moveTo(0, i + (Math.random() - 0.5) * 6);
    ctx.lineTo(512, i + (Math.random() - 0.5) * 6);
    ctx.stroke();
  }

  // Intramuscular Wagyu/Prime marbling veins (soft cream fat ribbons)
  ctx.strokeStyle = 'rgba(255, 235, 220, 0.55)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (let i = 0; i < 45; i++) {
    let curX = Math.random() * 512;
    let curY = Math.random() * 512;
    ctx.beginPath();
    ctx.moveTo(curX, curY);
    for (let s = 0; s < 5; s++) {
      curX += (Math.random() - 0.5) * 40;
      curY += (Math.random() - 0.5) * 40;
      ctx.lineTo(curX, curY);
    }
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  return texture;
}

/**
 * Orange Peel / Rind Texture (Vibrant orange with microscopic oil pores)
 */
export function createOrangePeelTextures() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#EF752B';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle tonal citrus variations
  for (let i = 0; i < 120; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = Math.random() * 40 + 10;
    const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, 'rgba(245, 140, 50, 0.35)');
    grad.addColorStop(1, 'rgba(217, 78, 22, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Pores (dimples)
  for (let i = 0; i < 6000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = Math.random() * 1.5 + 0.4;
    ctx.fillStyle = 'rgba(180, 50, 10, 0.4)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Bump map for pores
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 256;
  bumpCanvas.height = 256;
  const bCtx = bumpCanvas.getContext('2d');
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 3000; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const r = Math.random() * 1.5 + 0.5;
    bCtx.fillStyle = '#303030';
    bCtx.beginPath();
    bCtx.arc(x, y, r, 0, Math.PI * 2);
    bCtx.fill();
  }

  const albedo = new THREE.CanvasTexture(canvas);
  const bump = new THREE.CanvasTexture(bumpCanvas);
  albedo.wrapS = THREE.RepeatWrapping;
  albedo.wrapT = THREE.RepeatWrapping;
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.RepeatWrapping;

  return { albedo, bump };
}

/**
 * Orange Slice Cross-Section Texture (Star segments, translucent vesicles, pith)
 */
export function createOrangeSliceTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  const cx = 512;
  const cy = 512;

  // Outer orange rind ring
  ctx.fillStyle = '#EE7228';
  ctx.beginPath();
  ctx.arc(cx, cy, 510, 0, Math.PI * 2);
  ctx.fill();

  // White albedo (pith) layer
  ctx.fillStyle = '#F8F2E4';
  ctx.beginPath();
  ctx.arc(cx, cy, 475, 0, Math.PI * 2);
  ctx.fill();

  // Inner pulp backing
  ctx.fillStyle = '#E65E14';
  ctx.beginPath();
  ctx.arc(cx, cy, 440, 0, Math.PI * 2);
  ctx.fill();

  // Segments (typically 10-11 carpels in an orange)
  const segments = 10;
  const angleStep = (Math.PI * 2) / segments;
  const gap = 0.08; // gap between segments for membrane

  for (let i = 0; i < segments; i++) {
    const startA = i * angleStep + gap / 2;
    const endA = (i + 1) * angleStep - gap / 2;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(startA) * 35, cy + Math.sin(startA) * 35);
    ctx.arc(cx, cy, 435, startA, endA);
    ctx.lineTo(cx + Math.cos(endA) * 35, cy + Math.sin(endA) * 35);
    ctx.closePath();

    // Segment gradient: brighter juice center, translucent edges
    const grad = ctx.createRadialGradient(cx, cy, 100, cx, cy, 430);
    grad.addColorStop(0, '#FFA834');
    grad.addColorStop(0.7, '#FF7A18');
    grad.addColorStop(1, '#E25405');
    ctx.fillStyle = grad;
    ctx.fill();

    // Vesicles / Juice sacs inside each segment
    ctx.clip();
    for (let v = 0; v < 350; v++) {
      const dist = 50 + Math.random() * 370;
      const a = startA + Math.random() * (endA - startA);
      const vx = cx + Math.cos(a) * dist;
      const vy = cy + Math.sin(a) * dist;
      const vr = Math.random() * 4 + 1.5;

      ctx.fillStyle = Math.random() > 0.4 ? 'rgba(255, 210, 120, 0.65)' : 'rgba(255, 120, 20, 0.4)';
      ctx.beginPath();
      ctx.ellipse(vx, vy, vr * 2.2, vr, a + Math.PI / 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Center white star / core pith
  ctx.fillStyle = '#FAF5E9';
  ctx.beginPath();
  ctx.arc(cx, cy, 38, 0, Math.PI * 2);
  ctx.fill();

  // Star points connecting segments to center
  ctx.strokeStyle = '#FAF5E9';
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  for (let i = 0; i < segments; i++) {
    const a = i * angleStep;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a) * 445, cy + Math.sin(a) * 445);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  return texture;
}

/**
 * Ceramic Fine Speckle Glaze Texture for Luxury Plate
 */
export function createCeramicTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#F4EFEA';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle artisanal warm grey clay swirls
  for (let i = 0; i < 40; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = Math.random() * 120 + 40;
    const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, 'rgba(215, 205, 195, 0.12)');
    grad.addColorStop(1, 'rgba(244, 239, 234, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Artisan kiln specks
  for (let i = 0; i < 1800; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = Math.random() * 1.2 + 0.3;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(70, 60, 55, 0.45)' : 'rgba(180, 150, 130, 0.35)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}
