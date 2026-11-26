import * as THREE from 'three';

/**
 * Photorealistic Procedural Texture Generator (2048x2048 HD resolution)
 * Features:
 * - Real ribeye steak crust: charred Maillard diamond sear, glistening rendered beef fat, coarse peppercorns, Maldon salt flakes, meat grain
 * - Juicy medium-rare interior: ruby red core, muscle fibers, Wagyu intramuscular fat marbling ribbons, peri-crust transition
 * - Realistic Valencia orange peel: dimpled oil pores, microscopic epidermal roughness, sun-ripened tonal gradations
 * - Photorealistic citrus wheel cross-section: 10 distinct carpels, individual elongated juice pulp vesicles, pith membrane, radial albedo
 * - Luxury ceramic plate: handcrafted clay gradation with micro-kiln specks
 */

export function createSteakTextures() {
  // 1. Steak Albedo / Diffuse (2048x2048 HD)
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 2048;
  const ctx = canvas.getContext('2d');

  // Multi-layered caramelised roasted beef base
  const grad = ctx.createRadialGradient(1024, 1024, 150, 1024, 1024, 1050);
  grad.addColorStop(0, '#5C2D19');
  grad.addColorStop(0.3, '#462013');
  grad.addColorStop(0.65, '#32150C');
  grad.addColorStop(0.9, '#220D07');
  grad.addColorStop(1, '#150804');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 2048, 2048);

  // Organic meat grain fibers
  ctx.fillStyle = 'rgba(78, 32, 18, 0.35)';
  for (let y = 0; y < 2048; y += 5) {
    const jitter = Math.sin(y * 0.05) * 6;
    ctx.fillRect(0, y + jitter, 2048, 2.5);
  }

  // Cross-hatch diamond artisan grill sear (cast-iron grill grates)
  ctx.save();
  ctx.strokeStyle = 'rgba(22, 9, 5, 0.82)';
  ctx.lineWidth = 42;
  ctx.lineCap = 'round';
  ctx.shadowColor = 'rgba(12, 4, 2, 0.85)';
  ctx.shadowBlur = 18;

  const spacing = 220;
  for (let i = -2048; i < 4096; i += spacing) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 2048, 2048);
    ctx.stroke();
  }
  for (let i = -2048; i < 4096; i += spacing) {
    ctx.beginPath();
    ctx.moveTo(i + 2048, 0);
    ctx.lineTo(i, 2048);
    ctx.stroke();
  }
  ctx.restore();

  // Golden rendered tallow & Maillard browning droplets
  for (let i = 0; i < 4500; i++) {
    const x = Math.random() * 2048;
    const y = Math.random() * 2048;
    const r = Math.random() * 4.5 + 1.0;
    const isFat = Math.random() > 0.8;
    ctx.fillStyle = isFat ? 'rgba(235, 185, 120, 0.5)' : 'rgba(195, 90, 30, 0.3)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Coarse cracked black peppercorn fragments
  for (let i = 0; i < 350; i++) {
    const x = Math.random() * 2048;
    const y = Math.random() * 2048;
    const r = Math.random() * 4.2 + 1.8;
    ctx.fillStyle = 'rgba(16, 12, 9, 0.95)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Maldon flaky sea salt pyramid crystals
  for (let i = 0; i < 260; i++) {
    const x = Math.random() * 2048;
    const y = Math.random() * 2048;
    const s = Math.random() * 6.0 + 2.5;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
    ctx.shadowColor = 'rgba(255, 255, 255, 0.85)';
    ctx.shadowBlur = 5;
    ctx.fillRect(x, y, s, s);
  }

  const steakAlbedo = new THREE.CanvasTexture(canvas);
  steakAlbedo.wrapS = THREE.RepeatWrapping;
  steakAlbedo.wrapT = THREE.RepeatWrapping;

  // 2. High-precision Roughness Map (differentiates moist rendered pan jus vs matte seared crust)
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = 1024;
  roughCanvas.height = 1024;
  const rCtx = roughCanvas.getContext('2d');
  rCtx.fillStyle = '#686868';
  rCtx.fillRect(0, 0, 1024, 1024);

  // Glossy glistening juice basting puddles
  for (let i = 0; i < 90; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 1024;
    const rad = Math.random() * 60 + 20;
    const g = rCtx.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, '#121212'); // very glossy specular
    g.addColorStop(1, '#686868');
    rCtx.fillStyle = g;
    rCtx.beginPath();
    rCtx.arc(x, y, rad, 0, Math.PI * 2);
    rCtx.fill();
  }
  const steakRoughness = new THREE.CanvasTexture(roughCanvas);

  // 3. Normal / Bump Map (deep sear grooves and organic meat grain)
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 1024;
  bumpCanvas.height = 1024;
  const bCtx = bumpCanvas.getContext('2d');
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, 1024, 1024);

  bCtx.strokeStyle = '#282828';
  bCtx.lineWidth = 22;
  const bumpSpacing = 110;
  for (let i = -1024; i < 2048; i += bumpSpacing) {
    bCtx.beginPath();
    bCtx.moveTo(i, 0);
    bCtx.lineTo(i + 1024, 1024);
    bCtx.stroke();
  }
  for (let i = -1024; i < 2048; i += bumpSpacing) {
    bCtx.beginPath();
    bCtx.moveTo(i + 1024, 0);
    bCtx.lineTo(i, 1024);
    bCtx.stroke();
  }
  const steakBump = new THREE.CanvasTexture(bumpCanvas);
  steakBump.wrapS = THREE.RepeatWrapping;
  steakBump.wrapT = THREE.RepeatWrapping;

  return { albedo: steakAlbedo, roughness: steakRoughness, bump: steakBump };
}

/**
 * Photorealistic Steak Cut Interior Texture (Medium-Rare succulent rosy red core with Wagyu marbling)
 */
export function createSteakCutInteriorTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  // Medium-rare core gradation: ruby red center -> tender rose -> grey transition -> outer seared rim
  const grad = ctx.createRadialGradient(512, 512, 60, 512, 512, 510);
  grad.addColorStop(0, '#B42032');    // Juicy ruby red core
  grad.addColorStop(0.55, '#991C2B'); // Tender medium-rare pink
  grad.addColorStop(0.82, '#661D19'); // Grey transition heat line
  grad.addColorStop(1, '#261008');    // Seared outer crust ring
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 1024);

  // Muscle bundle fiber striations
  ctx.fillStyle = 'rgba(150, 20, 30, 0.35)';
  for (let i = 0; i < 1024; i += 4) {
    ctx.fillRect(0, i, 1024, 1.8);
  }

  // Wagyu intramuscular fat marbling veins (tender cream fat ribbons)
  ctx.strokeStyle = 'rgba(255, 240, 230, 0.72)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  for (let i = 0; i < 70; i++) {
    let curX = Math.random() * 1024;
    let curY = Math.random() * 1024;
    ctx.beginPath();
    ctx.moveTo(curX, curY);
    for (let s = 0; s < 6; s++) {
      curX += (Math.random() - 0.5) * 60;
      curY += (Math.random() - 0.5) * 60;
      ctx.lineTo(curX, curY);
    }
    ctx.stroke();
  }

  return new THREE.CanvasTexture(canvas);
}

/**
 * Photorealistic Orange Peel / Rind Texture (Vibrant Valencia citrus with micro-dimpled oil pores)
 */
export function createOrangePeelTextures() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  // Sun-ripened citrus gradation
  const grad = ctx.createRadialGradient(512, 512, 100, 512, 512, 650);
  grad.addColorStop(0, '#FFA028');
  grad.addColorStop(0.5, '#F37409');
  grad.addColorStop(1, '#D95000');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 1024);

  // Epidermal oil gland dimples
  for (let i = 0; i < 9000; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 1024;
    const r = Math.random() * 2.2 + 0.6;
    ctx.fillStyle = 'rgba(195, 50, 0, 0.35)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Micro normal bump map
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 512;
  bumpCanvas.height = 512;
  const bCtx = bumpCanvas.getContext('2d');
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 4500; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = Math.random() * 1.8 + 0.5;
    bCtx.fillStyle = '#323232';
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
 * Photorealistic Orange Slice Cross-Section Texture (Radiant carpels, translucent juice vesicles, membrane)
 */
export function createOrangeSliceTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 2048;
  const ctx = canvas.getContext('2d');
  const cx = 1024;
  const cy = 1024;

  // Outer orange rind ring
  ctx.fillStyle = '#F4730A';
  ctx.beginPath();
  ctx.arc(cx, cy, 1020, 0, Math.PI * 2);
  ctx.fill();

  // Clean white albedo (pith) layer
  ctx.fillStyle = '#FFF8EE';
  ctx.beginPath();
  ctx.arc(cx, cy, 950, 0, Math.PI * 2);
  ctx.fill();

  // Inner pulp bed
  ctx.fillStyle = '#E86000';
  ctx.beginPath();
  ctx.arc(cx, cy, 880, 0, Math.PI * 2);
  ctx.fill();

  // 10 Segments (carpels)
  const segments = 10;
  const angleStep = (Math.PI * 2) / segments;
  const gap = 0.07;

  for (let i = 0; i < segments; i++) {
    const startA = i * angleStep + gap / 2;
    const endA = (i + 1) * angleStep - gap / 2;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(startA) * 70, cy + Math.sin(startA) * 70);
    ctx.arc(cx, cy, 870, startA, endA);
    ctx.lineTo(cx + Math.cos(endA) * 70, cy + Math.sin(endA) * 70);
    ctx.closePath();

    // Radiant citrus gradient: golden juicy core to vibrant orange edge
    const grad = ctx.createRadialGradient(cx, cy, 160, cx, cy, 870);
    grad.addColorStop(0, '#FFC042');
    grad.addColorStop(0.65, '#FF8518');
    grad.addColorStop(1, '#E65600');
    ctx.fillStyle = grad;
    ctx.fill();

    // Vesicles / Juice sacs (micro tear-drop pulp follicles)
    ctx.clip();
    for (let v = 0; v < 550; v++) {
      const dist = 100 + Math.random() * 740;
      const a = startA + Math.random() * (endA - startA);
      const vx = cx + Math.cos(a) * dist;
      const vy = cy + Math.sin(a) * dist;
      const vr = Math.random() * 6.5 + 2.5;

      ctx.fillStyle = Math.random() > 0.45 ? 'rgba(255, 235, 165, 0.85)' : 'rgba(255, 145, 35, 0.55)';
      ctx.beginPath();
      ctx.ellipse(vx, vy, vr * 2.4, vr, a + Math.PI / 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Central white core pith star
  ctx.fillStyle = '#FFF8EE';
  ctx.beginPath();
  ctx.arc(cx, cy, 76, 0, Math.PI * 2);
  ctx.fill();

  // White membrane radial lines connecting carpels
  ctx.strokeStyle = '#FFF8EE';
  ctx.lineWidth = 26;
  ctx.lineCap = 'round';
  for (let i = 0; i < segments; i++) {
    const a = i * angleStep;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a) * 890, cy + Math.sin(a) * 890);
    ctx.stroke();
  }

  return new THREE.CanvasTexture(canvas);
}

/**
 * Ceramic Fine Speckle Glaze Texture
 */
export function createCeramicTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#FAF7F2';
  ctx.fillRect(0, 0, 1024, 1024);

  // Kiln clay swirls
  for (let i = 0; i < 30; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 1024;
    const r = Math.random() * 250 + 80;
    const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, 'rgba(220, 210, 200, 0.08)');
    grad.addColorStop(1, 'rgba(250, 247, 242, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Micro kiln specks
  for (let i = 0; i < 1500; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 1024;
    const r = Math.random() * 1.2 + 0.3;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(75, 65, 60, 0.3)' : 'rgba(180, 150, 130, 0.22)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}
