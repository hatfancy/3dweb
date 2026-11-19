import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { buildSceneAssets } from './assets.js';

gsap.registerPlugin(ScrollTrigger);

/**
 * Main WebGL Application & Orchestrator
 */
class Experience {
  constructor() {
    this.canvas = document.getElementById('webgl');
    this.width = window.innerWidth;
    this.height = window.innerHeight;

    // Mouse Parallax Targets
    this.mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
    this.isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Clock for idle floating oscillations
    this.clock = new THREE.Clock();

    this.initThree();
    this.setupLighting();
    this.loadAssets();
    this.initScrollAnimations();
    this.initUI();
    this.initAudioAtmosphere();

    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);

    window.addEventListener('resize', this.onResize.bind(this));
    window.addEventListener('mousemove', this.onMouseMove.bind(this));
  }

  initThree() {
    // 1. Scene
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xF7F4EF); // Warm ivory studio background
    this.scene.fog = new THREE.FogExp2(0xF7F4EF, 0.038);

    // 2. Camera
    this.camera = new THREE.PerspectiveCamera(40, this.width / this.height, 0.1, 100);
    // Initial Hero camera position: elegant angled overview
    this.camera.position.set(0, 1.4, 7.8);
    this.cameraTarget = new THREE.Vector3(0, 0, 0);
    this.camera.lookAt(this.cameraTarget);

    // 3. Renderer
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(this.width, this.height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // Raycaster for 3D interactions
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
  }

  setupLighting() {
    // Key studio lights for food advertising look
    // 1. Soft Ambient Fill
    const ambientLight = new THREE.AmbientLight(0xFFF9F0, 1.4);
    this.scene.add(ambientLight);

    // 2. Warm Key Directional Light (creates crisp highlights on seared crust and glass rim)
    this.dirLight = new THREE.DirectionalLight(0xFFF0DD, 2.8);
    this.dirLight.position.set(5, 8, 6);
    this.dirLight.castShadow = true;
    this.dirLight.shadow.mapSize.width = 2048;
    this.dirLight.shadow.mapSize.height = 2048;
    this.dirLight.shadow.bias = -0.0001;
    this.scene.add(this.dirLight);

    // 3. Citrus Accent Rim Light (deep vibrant orange glow behind glass & steak rim)
    this.rimLight = new THREE.DirectionalLight(0xEF752B, 2.4);
    this.rimLight.position.set(-5, 4, -4);
    this.scene.add(this.rimLight);

    // 4. Studio Glass Reflection Light (creates tall specular vertical reflection streak on glass cylinder)
    const glassReflectLight = new THREE.DirectionalLight(0xFFFFFF, 2.2);
    glassReflectLight.position.set(0.5, 3, 5);
    this.scene.add(glassReflectLight);

    // 5. Luminous internal citrus dispersion point light inside the juice cup
    this.juiceGlowLight = new THREE.PointLight(0xFF7A18, 2.0, 6);
    this.juiceGlowLight.position.set(0, 0.8, 0.4);
    this.scene.add(this.juiceGlowLight);
  }

  loadAssets() {
    const loadingStatus = document.getElementById('loadingStatus');
    const loadingBar = document.getElementById('loadingBar');
    const loadingScreen = document.getElementById('loadingScreen');

    loadingStatus.innerText = 'CRAFTING ARTISANAL FOOD TEXTURES...';
    loadingBar.style.width = '45%';

    setTimeout(() => {
      loadingStatus.innerText = 'SCULPTING 3D RIBEYE & CITRUS VOLUMES...';
      loadingBar.style.width = '75%';

      try {
        const assets = buildSceneAssets();
        this.assets = assets;
        this.scene.add(assets.assetsGroup);

        loadingBar.style.width = '100%';
        loadingStatus.innerText = 'EXPERIENCE PREPARED.';

        setTimeout(() => {
          loadingScreen.classList.add('loaded');
          this.playHeroEntranceAnimation();
        }, 500);
      } catch (err) {
        console.error('Asset creation error:', err);
        // Fallback dismissal so user is never stuck
        loadingScreen.classList.add('loaded');
      }
    }, 400);
  }

  playHeroEntranceAnimation() {
    // Reveal hero text elements
    gsap.fromTo('.section-hero .reveal-item',
      { y: 35, opacity: 0 },
      { y: 0, opacity: 1, duration: 1.2, stagger: 0.18, ease: 'power3.out' }
    );

    // Initial cinematic camera sweep
    gsap.from(this.camera.position, {
      x: 0,
      y: -2.5,
      z: 11,
      duration: 2.8,
      ease: 'expo.out'
    });

    if (this.assets) {
      // 3D STEAK: Emerges and rises upwards from below into view
      gsap.from(this.assets.steakGroup.position, {
        y: -6.0,
        z: -2.0,
        duration: 2.5,
        ease: 'power3.out'
      });
      gsap.from(this.assets.steakGroup.rotation, {
        x: 1.8,
        y: -1.4,
        z: 0.8,
        duration: 2.8,
        ease: 'power2.out'
      });

      // 3D DRINK / JUICE GLASS: Rises gracefully up from below with floating spin
      gsap.from(this.assets.juiceGlassGroup.position, {
        y: -7.0,
        x: 3.5,
        duration: 2.6,
        delay: 0.15,
        ease: 'power3.out'
      });
      gsap.from(this.assets.juiceGlassGroup.rotation, {
        y: -Math.PI * 1.5,
        x: 0.6,
        duration: 2.8,
        ease: 'power2.out'
      });

      // Floating orange slices & whole orange rise together
      if (this.assets.orangeSlicesGroup) {
        this.assets.orangeSlicesGroup.children.forEach((slice, idx) => {
          gsap.from(slice.position, {
            y: -5.0 - idx,
            duration: 2.4 + idx * 0.2,
            delay: 0.1 * idx,
            ease: 'power3.out'
          });
        });
      }

      if (this.assets.wholeOrange) {
        gsap.from(this.assets.wholeOrange.position, {
          y: -5.5,
          duration: 2.6,
          delay: 0.2,
          ease: 'power3.out'
        });
      }
    }
  }

  initScrollAnimations() {
    if (this.isReducedMotion) return;

    // Global Scroll Progress Line & Counter Pill
    ScrollTrigger.create({
      trigger: '.story-wrapper',
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        const progressEl = document.getElementById('scrollProgress');
        const counterEl = document.getElementById('scrollCounter');
        if (progressEl) progressEl.style.width = `${self.progress * 100}%`;

        // Calculate current section index 1..6
        const secIndex = Math.min(6, Math.max(1, Math.floor(self.progress * 5) + 1));
        if (counterEl) counterEl.innerText = `0${secIndex} / 06`;
      }
    });

    // Header styling on scroll
    ScrollTrigger.create({
      start: 'top -50',
      onEnter: () => document.querySelector('.site-header')?.classList.add('scrolled'),
      onLeaveBack: () => document.querySelector('.site-header')?.classList.remove('scrolled')
    });

    // -----------------------------------------------------------------------
    // HERO SCROLL: CINEMATIC 3D ROTATION & DYNAMIC GLAMOUR MOVEMENT
    // When scrolling from Hero into Section 2, the glass cup does a cinematic
    // multi-axis rotation, camera dolly, and orbital slice drift!
    // -----------------------------------------------------------------------
    const tlHeroScroll = gsap.timeline({
      scrollTrigger: {
        trigger: '#hero',
        start: 'top top',
        end: 'bottom top',
        scrub: 1.2
      }
    });

    tlHeroScroll
      // Camera dollies in closer with dynamic perspective
      .to(this.camera.position, {
        x: 0.6,
        y: 1.2,
        z: 5.5,
        ease: 'none'
      }, 0)
      .to(this.cameraTarget, {
        x: 0.2,
        y: 0.5,
        z: 0.2,
        ease: 'none'
      }, 0)
      // ORANGE JUICE GLASS: Dramatic cinematic rotation revealing crystal refractions & liquid depths
      .to(this.assets.juiceGlassGroup.rotation, {
        y: Math.PI * 1.6, // Rich 290° full rotation
        x: 0.35,          // Tilted top-down reveal of vibrant orange liquid surface & ice
        z: -0.15,
        ease: 'none'
      }, 0)
      .to(this.assets.juiceGlassGroup.position, {
        x: 1.2,
        y: -0.2,
        z: 0.6,
        ease: 'none'
      }, 0)
      // Steak gently drifts back into artistic depth
      .to(this.assets.steakGroup.position, {
        x: -4.2,
        y: 0.2,
        z: -2.8,
        ease: 'none'
      }, 0)
      .to(this.assets.steakGroup.rotation, {
        x: 0.8,
        y: 0.4,
        z: 0.1,
        ease: 'none'
      }, 0)
      // Floating orange slices swoop around the rotating glass cup
      .to(this.assets.orangeSlicesGroup.children[0].position, {
        x: -1.4,
        y: 0.8,
        z: 2.2,
        ease: 'none'
      }, 0)
      .to(this.assets.orangeSlicesGroup.children[0].rotation, {
        x: 2.1,
        y: 0.8,
        z: 1.2,
        ease: 'none'
      }, 0)
      .to('#heroCenterBrand', {
        opacity: 0,
        y: -30,
        ease: 'none'
      }, 0);

    // -----------------------------------------------------------------------
    // SECTION 2: THE ORANGE JUICE CLOSE-UP & SPLASH
    // Camera moves close to the glass, steak moves into subtle blurred background
    // -----------------------------------------------------------------------
    const tlCitrus = gsap.timeline({
      scrollTrigger: {
        trigger: '#citrus',
        start: 'top 80%',
        end: 'bottom 40%',
        scrub: 1.2
      }
    });

    tlCitrus
      // Move camera towards glass
      .to(this.camera.position, { x: 2.2, y: 1.6, z: 4.8, ease: 'none' }, 0)
      .to(this.cameraTarget, { x: 3.0, y: 1.4, z: 0, ease: 'none' }, 0)
      // Steak recedes into depth
      .to(this.assets.steakGroup.position, { x: -3.8, y: -0.6, z: -3.5, ease: 'none' }, 0)
      .to(this.assets.steakGroup.rotation, { y: 0.6, z: 0.2, ease: 'none' }, 0)
      // Glass rotates smoothly to show refraction & floating droplets expand
      .to(this.assets.juiceGlassGroup.rotation, { y: Math.PI * 1.3, ease: 'none' }, 0)
      .to(this.assets.juiceGlassGroup.position, { x: 2.5, y: -0.2, z: 0.8, ease: 'none' }, 0)
      // Orange slices sweep across scene
      .to(this.assets.orangeSlicesGroup.children[0].position, { x: -1.2, y: 1.2, z: 3.0, ease: 'none' }, 0)
      .to(this.assets.orangeSlicesGroup.children[1].position, { x: 1.8, y: -1.0, z: 2.5, ease: 'none' }, 0);

    // Staggered reveal for Citrus Fact Cards
    gsap.utils.toArray('.fact-card').forEach((card, i) => {
      gsap.from(card, {
        scrollTrigger: {
          trigger: card,
          start: 'top 85%',
          toggleActions: 'play none none reverse'
        },
        y: 40,
        opacity: 0,
        duration: 0.8,
        delay: i * 0.15,
        ease: 'power3.out'
      });
    });

    // -----------------------------------------------------------------------
    // SECTION 3: THE PERFECT STEAK (ENLARGED SEAR & MACRONUTRIENT HOTSPOTS)
    // Camera swings dramatically to steak, rotating to show sear & cut interior
    // -----------------------------------------------------------------------
    const tlSteak = gsap.timeline({
      scrollTrigger: {
        trigger: '#steak',
        start: 'top 80%',
        end: 'bottom 40%',
        scrub: 1.2
      }
    });

    tlSteak
      // Center camera right in front of the sizzling steak
      .to(this.camera.position, { x: 0, y: 0.6, z: 3.8, ease: 'none' }, 0)
      .to(this.cameraTarget, { x: 0, y: 0.1, z: 0, ease: 'none' }, 0)
      // Steak enlarges & tilts to show grilled cross-hatch crust and juicy medium-rare cut
      .to(this.assets.steakGroup.position, { x: 0, y: 0.1, z: 0.5, ease: 'none' }, 0)
      .to(this.assets.steakGroup.rotation, { x: 0.45, y: -0.3, z: -0.05, ease: 'none' }, 0)
      .to(this.assets.steakGroup.scale, { x: 1.35, y: 1.35, z: 1.35, ease: 'none' }, 0)
      // Glass moves comfortably into background
      .to(this.assets.juiceGlassGroup.position, { x: 5.2, y: 1.0, z: -3.0, ease: 'none' }, 0)
      // Rosemary sprig snuggles onto the steak
      .to(this.assets.rosemaryGroup.position, { x: -0.5, y: 0.65, z: 0.9, ease: 'none' }, 0)
      .to(this.assets.rosemaryGroup.rotation, { x: 0.2, y: -0.3, z: 0.4, ease: 'none' }, 0);

    // Orbital Nutrient tags reveal as steak rotates
    const tags = ['#tagProtein', '#tagIron', '#tagB12', '#tagZinc'];
    tags.forEach((sel, i) => {
      gsap.fromTo(sel,
        { scale: 0.5, opacity: 0 },
        {
          scrollTrigger: {
            trigger: '#steak',
            start: `top+=${100 + i * 80} center`,
            toggleActions: 'play reverse play reverse'
          },
          scale: 1,
          opacity: 1,
          duration: 0.6,
          ease: 'back.out(1.7)'
        }
      );
    });

    // Steak fact cards entrance
    gsap.utils.toArray('.steak-fact-card').forEach((card, i) => {
      gsap.from(card, {
        scrollTrigger: {
          trigger: card,
          start: 'top 90%',
          toggleActions: 'play none none reverse'
        },
        y: 30,
        opacity: 0,
        duration: 0.7,
        delay: i * 0.1,
        ease: 'power3.out'
      });
    });

    // -----------------------------------------------------------------------
    // SECTION 4: THE PERFECT PAIRING (CLIMAX - HARMONY & REVELATION)
    // Pull back to reveal full dining setup: Steak on plate, Glass, Oranges, Cutlery
    // -----------------------------------------------------------------------
    const tlPairing = gsap.timeline({
      scrollTrigger: {
        trigger: '#pairing',
        start: 'top 80%',
        end: 'bottom 40%',
        scrub: 1.4
      }
    });

    tlPairing
      // Camera moves back for full cinematic table overview
      .to(this.camera.position, { x: 0, y: 2.2, z: 6.8, ease: 'none' }, 0)
      .to(this.cameraTarget, { x: 0, y: 0.2, z: 0, ease: 'none' }, 0)
      // Plate & Cutlery slide into position under steak
      .to(this.assets.tablewareGroup.position, { x: -0.6, y: -0.4, z: 0, ease: 'none' }, 0)
      // Steak rests elegantly upon the ceramic plate
      .to(this.assets.steakGroup.scale, { x: 1.0, y: 1.0, z: 1.0, ease: 'none' }, 0)
      .to(this.assets.steakGroup.position, { x: -0.6, y: -0.05, z: 0, ease: 'none' }, 0)
      .to(this.assets.steakGroup.rotation, { x: 0.2, y: 0.1, z: 0, ease: 'none' }, 0)
      // Glass slides into place beside plate
      .to(this.assets.juiceGlassGroup.position, { x: 2.6, y: -0.5, z: 0.3, ease: 'none' }, 0)
      .to(this.assets.juiceGlassGroup.rotation, { y: Math.PI * 2.2, ease: 'none' }, 0)
      // Slices and whole orange orbit gracefully into framing composition
      .to(this.assets.wholeOrange.position, { x: -3.2, y: -0.4, z: 0.8, ease: 'none' }, 0)
      .to(this.assets.orangeSlicesGroup.children[0].position, { x: 1.4, y: -0.6, z: 1.4, ease: 'none' }, 0)
      .to(this.assets.orangeSlicesGroup.children[0].rotation, { x: 1.2, y: 0.2, z: 0.5, ease: 'none' }, 0);

    // Triad columns reveal
    gsap.from('.pairing-triad .triad-col', {
      scrollTrigger: {
        trigger: '.pairing-triad',
        start: 'top 80%'
      },
      y: 40,
      opacity: 0,
      stagger: 0.2,
      duration: 0.9,
      ease: 'power3.out'
    });

    // -----------------------------------------------------------------------
    // SECTION 5: THE MEAL, BROKEN DOWN (TOP-DOWN 3D INSPECTION VIEW)
    // -----------------------------------------------------------------------
    const tlBreakdown = gsap.timeline({
      scrollTrigger: {
        trigger: '#breakdown',
        start: 'top 80%',
        end: 'bottom 40%',
        scrub: 1.2
      }
    });

    tlBreakdown
      // Dramatic top-down 45-degree angle for interactive inspection
      .to(this.camera.position, { x: 0, y: 4.5, z: 4.8, ease: 'none' }, 0)
      .to(this.cameraTarget, { x: 0, y: -0.2, z: 0, ease: 'none' }, 0)
      // Separate components slightly for clear exploded/deconstructed view
      .to(this.assets.steakGroup.position, { x: -1.5, y: 0, z: 0 }, 0)
      .to(this.assets.juiceGlassGroup.position, { x: 1.8, y: -0.2, z: 0 }, 0)
      .to(this.assets.wholeOrange.position, { x: 0, y: -0.4, z: 1.8 }, 0);

    // -----------------------------------------------------------------------
    // SECTION 6: FINAL SECTION (PULL-BACK TO SUBLIME ARRANGEMENT)
    // -----------------------------------------------------------------------
    const tlFinal = gsap.timeline({
      scrollTrigger: {
        trigger: '#final',
        start: 'top 80%',
        end: 'bottom bottom',
        scrub: 1.5
      }
    });

    tlFinal
      .to(this.camera.position, { x: 0, y: 1.8, z: 9.5, ease: 'none' }, 0)
      .to(this.cameraTarget, { x: 0, y: 0.2, z: 0, ease: 'none' }, 0)
      .to(this.assets.steakGroup.position, { x: -0.8, y: 0.2, z: 0.5 }, 0)
      .to(this.assets.juiceGlassGroup.position, { x: 2.2, y: 0.4, z: -0.2 }, 0)
      .to(this.assets.steakGroup.rotation, { y: Math.PI * 2 + 0.3 }, 0);
  }

  initUI() {
    // 1. Custom Cursor
    const cursor = document.getElementById('customCursor');
    const follower = document.getElementById('customCursorFollower');

    if (cursor && follower) {
      window.addEventListener('mousemove', (e) => {
        cursor.style.left = `${e.clientX}px`;
        cursor.style.top = `${e.clientY}px`;
        follower.style.left = `${e.clientX}px`;
        follower.style.top = `${e.clientY}px`;
      });

      const interactiveElements = document.querySelectorAll('a, button, .fact-card, .switcher-pill, .orbital-tag, .steak-fact-card');
      interactiveElements.forEach((el) => {
        el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
        el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
      });
    }

    // 2. Interactive Ingredient Switchers (Section 5 Deconstruction)
    const switchers = document.querySelectorAll('.switcher-pill');
    switchers.forEach((btn) => {
      btn.addEventListener('click', () => {
        switchers.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const target = btn.getAttribute('data-target');
        document.querySelectorAll('.breakdown-sheet').forEach(sheet => sheet.classList.remove('active'));

        if (target === 'steak') {
          document.getElementById('sheetSteak')?.classList.add('active');
          this.focus3DObject('steak');
        } else if (target === 'juice') {
          document.getElementById('sheetJuice')?.classList.add('active');
          this.focus3DObject('juice');
        } else if (target === 'orange') {
          document.getElementById('sheetOrange')?.classList.add('active');
          this.focus3DObject('orange');
        }
      });
    });

    // 3. 360 Interactive Inspect Button
    const inspectBtn = document.getElementById('interactiveInspectBtn');
    if (inspectBtn) {
      inspectBtn.addEventListener('click', () => {
        gsap.to(this.assets.steakGroup.rotation, {
          y: '+=6.28',
          duration: 3,
          ease: 'power2.inOut'
        });
        gsap.to(this.assets.juiceGlassGroup.rotation, {
          y: '-=6.28',
          duration: 3,
          ease: 'power2.inOut'
        });
      });
    }

    // 4. Modal Popover & Orbital Hotspot Interaction
    const modalBackdrop = document.getElementById('modalBackdrop');
    const closeCardBtn = document.getElementById('closeCardBtn');
    if (closeCardBtn && modalBackdrop) {
      closeCardBtn.addEventListener('click', () => modalBackdrop.classList.remove('open'));
      modalBackdrop.addEventListener('click', (e) => {
        if (e.target === modalBackdrop) modalBackdrop.classList.remove('open');
      });
    }

    // Orbital nutrient tags click handlers
    document.getElementById('tagProtein')?.addEventListener('click', () => {
      this.openNutrientModal('PROTEIN', 'Complete Protein (All 9 Essential Amino Acids)', '54g per 200g cooked ribeye/sirloin', 'Beef provides a complete amino acid profile crucial for muscle preservation, cellular tissue repair, enzyme formation, and optimal hormonal balance.', [
        { key: 'SERVING', val: '200g Cooked' },
        { key: 'AMINO ACIDS', val: 'Complete (9/9)' },
        { key: 'BIOAVAILABILITY', val: 'PDCAAS 0.92' },
        { key: 'FUNCTION', val: 'Muscle & Tissue' }
      ]);
    });

    document.getElementById('tagIron')?.addEventListener('click', () => {
      this.openNutrientModal('HAEM IRON', 'Highly Bioavailable Haem Iron', '4.8mg per 200g serving (~34% DV)', 'Unlike non-haem iron found in plants, haem iron from red meat is readily absorbed by the human digestive tract, playing an essential role in haemoglobin synthesis and oxygen delivery.', [
        { key: 'FORM', val: 'Haem Iron' },
        { key: 'ABSORPTION RATE', val: '15 - 35%' },
        { key: 'ROLE', val: 'Oxygen Transport' },
        { key: 'ENERGY SUPPORT', val: 'Fatigue Reduction' }
      ]);
    });

    document.getElementById('tagB12')?.addEventListener('click', () => {
      this.openNutrientModal('VITAMIN B12', 'Cobalamin Essential Micronutrient', '5.6µg (~230% Daily Reference Value)', 'Crucial for neurological health, DNA synthesis, and red blood cell production. Naturally occurring in abundance in quality beef cuts.', [
        { key: 'NRV %', val: '230%' },
        { key: 'NEUROLOGY', val: 'Nerve Sheath Health' },
        { key: 'CELLULAR', val: 'DNA Replication' },
        { key: 'SOURCE', val: 'Natural Ruminant' }
      ]);
    });

    document.getElementById('tagZinc')?.addEventListener('click', () => {
      this.openNutrientModal('ZINC', 'Essential Catalytic Trace Mineral', '9.2mg per 200g serving (~92% DV)', 'Zinc is an indispensable catalyst for over 300 enzymes, regulating immune cell signaling, cutaneous wound healing, and cellular protein synthesis.', [
        { key: 'DAILY VALUE', val: '92%' },
        { key: 'IMMUNITY', val: 'T-Cell Regulation' },
        { key: 'ENZYMES', val: '300+ Dependent' },
        { key: 'REPAIR', val: 'Tissue Healing' }
      ]);
    });

    // Replay Journey Button
    document.getElementById('replayJourneyBtn')?.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // Final Discover Button
    document.getElementById('finalDiscoverBtn')?.addEventListener('click', () => {
      document.querySelector('#breakdown')?.scrollIntoView({ behavior: 'smooth' });
    });
  }

  focus3DObject(type) {
    if (this.isReducedMotion || !this.assets) return;

    if (type === 'steak') {
      gsap.to(this.camera.position, { x: -1.5, y: 3.2, z: 3.8, duration: 1.2, ease: 'power2.out' });
      gsap.to(this.cameraTarget, { x: -1.5, y: 0, z: 0, duration: 1.2, ease: 'power2.out' });
      gsap.to(this.assets.steakGroup.rotation, { y: '+=1.5', duration: 1.2 });
    } else if (type === 'juice') {
      gsap.to(this.camera.position, { x: 1.8, y: 2.8, z: 3.5, duration: 1.2, ease: 'power2.out' });
      gsap.to(this.cameraTarget, { x: 1.8, y: 0.5, z: 0, duration: 1.2, ease: 'power2.out' });
      gsap.to(this.assets.juiceGlassGroup.rotation, { y: '+=1.5', duration: 1.2 });
    } else if (type === 'orange') {
      gsap.to(this.camera.position, { x: 0, y: 2.2, z: 3.2, duration: 1.2, ease: 'power2.out' });
      gsap.to(this.cameraTarget, { x: 0, y: -0.3, z: 1.8, duration: 1.2, ease: 'power2.out' });
      gsap.to(this.assets.wholeOrange.rotation, { y: '+=1.5', duration: 1.2 });
    }
  }

  openNutrientModal(title, subtitle, badge, desc, stats) {
    const backdrop = document.getElementById('modalBackdrop');
    const titleEl = document.getElementById('cardTitle');
    const badgeEl = document.getElementById('cardBadges');
    const bodyEl = document.getElementById('cardBody');
    const statsEl = document.getElementById('cardStats');

    if (!backdrop || !titleEl) return;

    titleEl.innerText = title;
    badgeEl.innerHTML = `<span class="card-badge">${subtitle}</span><span class="card-badge">${badge}</span>`;
    bodyEl.innerText = desc;

    statsEl.innerHTML = stats.map(s => `
      <div class="card-stat-item">
        <span class="stat-key">${s.key}</span>
        <span class="stat-val">${s.val}</span>
      </div>
    `).join('');

    backdrop.classList.add('open');
  }

  initAudioAtmosphere() {
    // Subtle procedural ambient sound generator using Web Audio API (gentle restaurant/kitchen binaural warm sizzle & citrus pour harmonic)
    const soundBtn = document.getElementById('soundToggle');
    let audioCtx = null;
    let isPlaying = false;
    let sizzleGain = null;

    soundBtn?.addEventListener('click', () => {
      if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        
        // Pink noise buffer for soft culinary sizzle
        const bufferSize = audioCtx.sampleRate * 2;
        const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        let b0 = 0, b1 = 0, b2 = 0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + white * 0.0555179;
          b1 = 0.99332 * b1 + white * 0.0750759;
          b2 = 0.96900 * b2 + white * 0.1538520;
          output[i] = (b0 + b1 + b2) * 0.04;
        }

        const whiteNoise = audioCtx.createBufferSource();
        whiteNoise.buffer = noiseBuffer;
        whiteNoise.loop = true;

        const filter = audioCtx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 1200;
        filter.Q.value = 1.0;

        sizzleGain = audioCtx.createGain();
        sizzleGain.gain.setValueAtTime(0.001, audioCtx.currentTime);

        whiteNoise.connect(filter);
        filter.connect(sizzleGain);
        sizzleGain.connect(audioCtx.destination);
        whiteNoise.start();
      }

      if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }

      isPlaying = !isPlaying;
      if (isPlaying) {
        sizzleGain.gain.setTargetAtTime(0.12, audioCtx.currentTime, 0.5);
        soundBtn.style.color = '#EF752B';
        soundBtn.style.borderColor = '#EF752B';
      } else {
        sizzleGain.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.5);
        soundBtn.style.color = '';
        soundBtn.style.borderColor = '';
      }
    });
  }

  onMouseMove(e) {
    // Normalised mouse coordinates (-1 to 1)
    this.mouse.targetX = (e.clientX / this.width) * 2 - 1;
    this.mouse.targetY = -(e.clientY / this.height) * 2 + 1;
  }

  onResize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;

    this.camera.aspect = this.width / this.height;
    this.camera.updateProjectionMatrix();

    this.renderer.setSize(this.width, this.height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  }

  animate() {
    requestAnimationFrame(this.animate);

    const elapsedTime = this.clock.getElapsedTime();

    // Smooth dampening for mouse parallax
    this.mouse.x += (this.mouse.targetX - this.mouse.x) * 0.05;
    this.mouse.y += (this.mouse.targetY - this.mouse.y) * 0.05;

    // Apply gentle mouse parallax without disorienting the scroll position
    if (!this.isReducedMotion && this.assets) {
      this.scene.position.x = this.mouse.x * 0.35;
      this.scene.position.y = this.mouse.y * 0.25;

      // 1. Gentle continuous floating oscillation for food objects
      const floatY = Math.sin(elapsedTime * 1.5) * 0.06;
      this.assets.steakGroup.position.y += floatY * 0.015;
      this.assets.juiceGlassGroup.position.y += Math.cos(elapsedTime * 1.8) * 0.0012;

      // 2. Slow ambient rotation of floating orange slices
      if (this.assets.orangeSlicesGroup) {
        this.assets.orangeSlicesGroup.children.forEach((slice, idx) => {
          slice.rotation.z += 0.003 * (idx % 2 === 0 ? 1 : -1);
          slice.position.y = slice.userData.basePos.y + Math.sin(elapsedTime * slice.userData.floatSpeed) * 0.12;
        });
      }

      // 3. Whole orange gentle roll
      if (this.assets.wholeOrange) {
        this.assets.wholeOrange.rotation.y += 0.002;
      }

      // 4. Animate Rising Steam particles above the hot steak
      if (this.assets.steamGroup && this.assets.steamGroup.userData.particles) {
        this.assets.steamGroup.userData.particles.forEach((p) => {
          p.position.y += p.userData.speed;
          p.position.x += Math.sin(elapsedTime * p.userData.wobbleSpeed + p.userData.seed) * 0.002;

          // Fade out as it climbs
          const progress = (p.position.y - p.userData.baseY) / (p.userData.maxHeight - p.userData.baseY);
          p.material.opacity = Math.max(0, (1 - progress) * 0.35);

          // Reset to bottom once it peaks
          if (p.position.y > p.userData.maxHeight) {
            p.position.y = p.userData.baseY;
            p.material.opacity = 0.35;
          }
        });
      }

      // 5. Subtle bobbing of orange juice droplets
      if (this.assets.dropletsGroup) {
        this.assets.dropletsGroup.children.forEach((drop, i) => {
          drop.position.y += Math.sin(elapsedTime * 3 + i) * 0.0015;
        });
      }
    }

    // Keep camera focused on target
    this.camera.lookAt(this.cameraTarget);

    this.renderer.render(this.scene, this.camera);
  }
}

// Instantiate once DOM is ready
window.addEventListener('DOMContentLoaded', () => {
  new Experience();
});
