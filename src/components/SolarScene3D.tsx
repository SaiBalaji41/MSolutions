import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

interface SolarScene3DProps {
  sunHour: number;
}

function createSolarTextures(): {
  colorMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const w = 512;
  const h = 1024;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = w;
  colorCanvas.height = h;
  const cCtx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bCtx = bumpCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = w;
  roughCanvas.height = h;
  const rCtx = roughCanvas.getContext('2d');

  if (!cCtx || !bCtx || !rCtx) {
    return {
      colorMap: new THREE.CanvasTexture(colorCanvas),
      bumpMap: new THREE.CanvasTexture(bumpCanvas),
      roughnessMap: new THREE.CanvasTexture(roughCanvas),
    };
  }

  // Deep emerald-obsidian backsheet substrate
  cCtx.fillStyle = '#071410';
  cCtx.fillRect(0, 0, w, h);
  bCtx.fillStyle = '#202020';
  bCtx.fillRect(0, 0, w, h);
  rCtx.fillStyle = '#7a7a7a';
  rCtx.fillRect(0, 0, w, h);

  const cols = 6;
  const rows = 12;
  const padX = 14;
  const padY = 18;
  const gap = 5;
  const cellW = (w - padX * 2 - gap * (cols - 1)) / cols;
  const cellH = (h - padY * 2 - gap * (rows - 1)) / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = padX + c * (cellW + gap);
      const y = padY + r * (cellH + gap);

      const grad = cCtx.createLinearGradient(x, y, x + cellW, y + cellH);
      const s = ((r * 7 + c * 3) % 6) * 2;
      grad.addColorStop(0, `rgb(${8 + s}, ${34 + s}, ${54 + s})`);
      grad.addColorStop(0.5, `rgb(${15 + s}, ${58 + s}, ${82 + s})`);
      grad.addColorStop(1, `rgb(${6 + s}, ${24 + s}, ${40 + s})`);
      cCtx.fillStyle = grad;

      const ch = 6;
      const drawCellPath = (ctx: CanvasRenderingContext2D) => {
        ctx.beginPath();
        ctx.moveTo(x + ch, y);
        ctx.lineTo(x + cellW - ch, y);
        ctx.lineTo(x + cellW, y + ch);
        ctx.lineTo(x + cellW, y + cellH - ch);
        ctx.lineTo(x + cellW - ch, y + cellH);
        ctx.lineTo(x + ch, y + cellH);
        ctx.lineTo(x, y + cellH - ch);
        ctx.lineTo(x, y + ch);
        ctx.closePath();
      };

      drawCellPath(cCtx);
      cCtx.fill();

      // Raised silicon wafer on bump map, glossy surface on roughness map
      drawCellPath(bCtx);
      bCtx.fillStyle = '#d4d4d4';
      bCtx.fill();

      drawCellPath(rCtx);
      rCtx.fillStyle = '#242424';
      rCtx.fill();

      // Fine horizontal collector fingers
      cCtx.strokeStyle = 'rgba(200, 241, 105, 0.16)';
      cCtx.lineWidth = 0.8;
      bCtx.strokeStyle = '#ffffff';
      bCtx.lineWidth = 0.6;
      for (let fy = y + 8; fy < y + cellH - 4; fy += 8) {
        cCtx.beginPath();
        cCtx.moveTo(x + 2, fy);
        cCtx.lineTo(x + cellW - 2, fy);
        cCtx.stroke();

        bCtx.beginPath();
        bCtx.moveTo(x + 2, fy);
        bCtx.lineTo(x + cellW - 2, fy);
        bCtx.stroke();
      }

      // Metallic silver vertical busbars (catch crisp specular sun glints)
      cCtx.strokeStyle = 'rgba(232, 248, 240, 0.48)';
      cCtx.lineWidth = 1.25;
      rCtx.strokeStyle = '#080808';
      rCtx.lineWidth = 1.5;
      for (let b = 1; b <= 3; b++) {
        const bx = x + (cellW * b) / 4;
        cCtx.beginPath();
        cCtx.moveTo(bx, y + 1);
        cCtx.lineTo(bx, y + cellH - 1);
        cCtx.stroke();

        rCtx.beginPath();
        rCtx.moveTo(bx, y + 1);
        rCtx.lineTo(bx, y + cellH - 1);
        rCtx.stroke();
      }
    }
  }

  // Subtle perimeter seal
  cCtx.strokeStyle = 'rgba(200, 241, 105, 0.35)';
  cCtx.lineWidth = 3;
  cCtx.strokeRect(3, 3, w - 6, h - 6);

  const colorMap = new THREE.CanvasTexture(colorCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.anisotropy = 8;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = 4;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.anisotropy = 4;

  return { colorMap, bumpMap, roughnessMap };
}

function createEnvironmentMap(renderer: THREE.WebGLRenderer): THREE.WebGLRenderTarget {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envCanvas = document.createElement('canvas');
  envCanvas.width = 512;
  envCanvas.height = 256;
  const ctx = envCanvas.getContext('2d');
  if (ctx) {
    // Soft forest-emerald horizon + warm sunlit upper dome for glass reflections
    const skyGrad = ctx.createLinearGradient(0, 0, 0, 256);
    skyGrad.addColorStop(0.0, '#d8f3e3');
    skyGrad.addColorStop(0.35, '#86c5a3');
    skyGrad.addColorStop(0.5, '#c8f169');
    skyGrad.addColorStop(0.56, '#174836');
    skyGrad.addColorStop(1.0, '#071a13');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, 512, 256);

    // Bright softbox reflection strips mimicking daylight clouds/sky
    ctx.fillStyle = 'rgba(255, 251, 224, 0.85)';
    ctx.fillRect(60, 24, 150, 26);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.fillRect(280, 46, 170, 18);
  }
  const envTex = new THREE.CanvasTexture(envCanvas);
  envTex.mapping = THREE.EquirectangularReflectionMapping;
  envTex.colorSpace = THREE.SRGBColorSpace;
  const rt = pmrem.fromEquirectangular(envTex);
  envTex.dispose();
  pmrem.dispose();
  return rt;
}

function createDeckTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0b221a';
    ctx.fillRect(0, 0, size, size);

    const cx = size / 2;
    const cy = size / 2;

    // Subtle radial gradient
    const g = ctx.createRadialGradient(cx, cy, 20, cx, cy, 250);
    g.addColorStop(0, 'rgba(30, 117, 77, 0.42)');
    g.addColorStop(0.65, 'rgba(12, 42, 31, 0.25)');
    g.addColorStop(1, 'rgba(7, 22, 16, 0.95)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);

    // Crisp engineering compass rings
    ctx.strokeStyle = 'rgba(200, 241, 105, 0.14)';
    ctx.lineWidth = 1.5;
    [70, 130, 190, 238].forEach((r) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Subtle polar spokes
    ctx.strokeStyle = 'rgba(200, 241, 105, 0.08)';
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 40, cy + Math.sin(a) * 40);
      ctx.lineTo(cx + Math.cos(a) * 240, cy + Math.sin(a) * 240);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function isWebGLAvailable(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

function shouldUseLightweight3D(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    window.matchMedia('(max-width: 639px)').matches
  );
}

export function SolarScene3D({ sunHour }: SolarScene3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const sunHourRef = useRef(sunHour);
  const [fallback, setFallback] = useState(() => !isWebGLAvailable() || shouldUseLightweight3D());

  useEffect(() => {
    sunHourRef.current = sunHour;
  }, [sunHour]);

  useEffect(() => {
    if (fallback) return;
    const container = containerRef.current;
    if (!container) return;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setFallback(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const width = container.clientWidth || 620;
    const height = container.clientHeight || 420;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.24;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const envTarget = createEnvironmentMap(renderer);
    scene.environment = envTarget.texture;

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(3.9, 4.9, 7.1);
    camera.lookAt(0, 0.12, 0);

    // Track disposable resources
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const textures: THREE.Texture[] = [];

    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      geometries.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      materials.push(m);
      return m;
    };

    // Forest-emerald atmospheric lighting rig with soft cast shadows
    const hemiLight = new THREE.HemisphereLight('#e9f7ed', '#0a241b', 0.85);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight('#fff1c7', 3.6);
    sunLight.position.set(6, 7.5, 5);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(1024, 1024);
    sunLight.shadow.camera.near = 1;
    sunLight.shadow.camera.far = 22;
    const d = 5.2;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.0006;
    sunLight.shadow.normalBias = 0.025;
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight('#c8f169', 1.15);
    rimLight.position.set(-7, 2.8, -5);
    scene.add(rimLight);

    const underBounce = new THREE.PointLight('#1e754d', 1.4, 9);
    underBounce.position.set(0, -0.35, 1.5);
    scene.add(underBounce);

    // Radiant sun orb + layered corona halos
    const sunOrb = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.28, 32, 32)),
      trackMat(new THREE.MeshBasicMaterial({ color: '#fffbe6' }))
    );
    scene.add(sunOrb);

    const innerHalo = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.56, 24, 24)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color: '#fef08a',
          transparent: true,
          opacity: 0.28,
          depthWrite: false,
        })
      )
    );
    const outerHalo = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(1.05, 24, 24)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color: '#c8f169',
          transparent: true,
          opacity: 0.14,
          depthWrite: false,
        })
      )
    );
    sunOrb.add(innerHalo, outerHalo);

    // Dashed solar arc track
    const arcPoints: THREE.Vector3[] = [];
    for (let i = 0; i <= 56; i++) {
      const t = i / 56;
      const angle = Math.PI * (0.1 + 0.8 * t);
      arcPoints.push(
        new THREE.Vector3(Math.cos(angle) * 5.2, Math.sin(angle) * 3.3 + 0.65, -2.5)
      );
    }
    const sunArc = new THREE.Line(
      trackGeo(new THREE.BufferGeometry().setFromPoints(arcPoints)),
      trackMat(
        new THREE.LineDashedMaterial({
          color: '#c8f169',
          transparent: true,
          opacity: 0.28,
          dashSize: 0.18,
          gapSize: 0.15,
        })
      )
    );
    sunArc.computeLineDistances();
    scene.add(sunArc);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // Grounded architectural pedestal deck receiving real soft shadows
    const deckTex = createDeckTexture();
    textures.push(deckTex);

    const deck = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(3.15, 3.32, 0.18, 72)),
      trackMat(
        new THREE.MeshStandardMaterial({
          map: deckTex,
          roughness: 0.45,
          metalness: 0.32,
        })
      )
    );
    deck.position.y = -0.92;
    deck.receiveShadow = true;
    rootGroup.add(deck);

    // Glowing recessed energy perimeter ring + counter-rotating outer ticks ring
    const baseRing = new THREE.Mesh(
      trackGeo(new THREE.RingGeometry(3.28, 3.35, 96)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color: '#c8f169',
          transparent: true,
          opacity: 0.45,
          side: THREE.DoubleSide,
        })
      )
    );
    baseRing.rotation.x = -Math.PI / 2;
    baseRing.position.y = -0.82;
    rootGroup.add(baseRing);

    const outerPulseRing = new THREE.Mesh(
      trackGeo(new THREE.RingGeometry(3.52, 3.56, 96)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color: '#34d399',
          transparent: true,
          opacity: 0.22,
          side: THREE.DoubleSide,
        })
      )
    );
    outerPulseRing.rotation.x = -Math.PI / 2;
    outerPulseRing.position.y = -0.84;
    rootGroup.add(outerPulseRing);

    // Orbiting energy node along the outer ring
    const pulseNode = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.065, 16, 16)),
      trackMat(new THREE.MeshBasicMaterial({ color: '#c8f169' }))
    );
    rootGroup.add(pulseNode);

    // PBR Solar Materials (clearcoat glass + bump + roughness + env reflections)
    const { colorMap, bumpMap, roughnessMap } = createSolarTextures();
    textures.push(colorMap, bumpMap, roughnessMap);

    const cellMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        map: colorMap,
        bumpMap,
        bumpScale: 0.012,
        roughnessMap,
        roughness: 0.28,
        metalness: 0.42,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
        reflectivity: 1.0,
        envMapIntensity: 1.35,
      })
    );

    const frameMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#1b2b24',
        metalness: 0.9,
        roughness: 0.22,
        envMapIntensity: 1.1,
      })
    );

    const railMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#b4c4ba',
        metalness: 0.86,
        roughness: 0.25,
        envMapIntensity: 1.2,
      })
    );

    const backMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#0c1f18',
        metalness: 0.3,
        roughness: 0.62,
      })
    );

    const jBoxMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#0f1714',
        metalness: 0.25,
        roughness: 0.7,
      })
    );

    const accentEdgeMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: '#c8f169',
        transparent: true,
        opacity: 0.62,
      })
    );

    // Tilted 3-panel tracker assembly
    const arrayPivot = new THREE.Group();
    arrayPivot.position.set(0, 0.36, 0);
    arrayPivot.rotation.x = 0.44;
    rootGroup.add(arrayPivot);

    const panelW = 1.26;
    const panelH = 2.08;
    const panelThick = 0.065;
    const rimThick = 0.045;
    const rimHeight = 0.088;
    const cols = 3;
    const spacingX = 1.38;

    const coreGeo = trackGeo(new THREE.BoxGeometry(panelW, panelThick, panelH));
    const faceGeo = trackGeo(new THREE.PlaneGeometry(panelW - 0.02, panelH - 0.02));
    const sideBarGeo = trackGeo(new THREE.BoxGeometry(rimThick, rimHeight, panelH + rimThick * 2));
    const endBarGeo = trackGeo(new THREE.BoxGeometry(panelW, rimHeight, rimThick));
    const accentLipGeo = trackGeo(new THREE.BoxGeometry(panelW + rimThick * 2, 0.014, 0.014));
    const jBoxGeo = trackGeo(new THREE.BoxGeometry(0.28, 0.055, 0.18));
    const clampGeo = trackGeo(new THREE.BoxGeometry(0.08, 0.045, 0.1));

    for (let i = 0; i < cols; i++) {
      const panelGroup = new THREE.Group();
      panelGroup.position.set((i - (cols - 1) / 2) * spacingX, 0.08, 0);

      // Core slab + recessed cell glass + backsheet
      const core = new THREE.Mesh(coreGeo, backMat);
      core.castShadow = true;
      core.receiveShadow = true;
      panelGroup.add(core);

      const front = new THREE.Mesh(faceGeo, cellMat);
      front.rotation.x = -Math.PI / 2;
      front.position.y = panelThick / 2 + 0.002;
      front.receiveShadow = true;
      panelGroup.add(front);

      // Raised beveled anodized frame perimeter (4 true edge bars!)
      const leftBar = new THREE.Mesh(sideBarGeo, frameMat);
      leftBar.position.set(-(panelW + rimThick) / 2, 0.008, 0);
      leftBar.castShadow = true;

      const rightBar = new THREE.Mesh(sideBarGeo, frameMat);
      rightBar.position.set((panelW + rimThick) / 2, 0.008, 0);
      rightBar.castShadow = true;

      const topBar = new THREE.Mesh(endBarGeo, frameMat);
      topBar.position.set(0, 0.008, -(panelH + rimThick) / 2);
      topBar.castShadow = true;

      const botBar = new THREE.Mesh(endBarGeo, frameMat);
      botBar.position.set(0, 0.008, (panelH + rimThick) / 2);
      botBar.castShadow = true;

      panelGroup.add(leftBar, rightBar, topBar, botBar);

      // Subtle solar-lime leading edge indicator
      const lip = new THREE.Mesh(accentLipGeo, accentEdgeMat);
      lip.position.set(0, rimHeight / 2 + 0.01, panelH / 2 + rimThick);
      panelGroup.add(lip);

      // Rear junction box detail
      const jBox = new THREE.Mesh(jBoxGeo, jBoxMat);
      jBox.position.set(0, -panelThick / 2 - 0.028, -0.35);
      panelGroup.add(jBox);

      // Mounting clamps on rails
      [-0.58, 0.58].forEach((rz) => {
        const clamp = new THREE.Mesh(clampGeo, railMat);
        clamp.position.set(-0.42, -0.02, rz);
        const clampR = new THREE.Mesh(clampGeo, railMat);
        clampR.position.set(0.42, -0.02, rz);
        panelGroup.add(clamp, clampR);
      });

      arrayPivot.add(panelGroup);
    }

    // Structural mounting rails + central tracker torque tube + bearing housings
    const railGeo = trackGeo(new THREE.BoxGeometry(cols * spacingX + 0.16, 0.06, 0.08));
    const railBack = new THREE.Mesh(railGeo, railMat);
    railBack.position.set(0, 0.01, -0.58);
    railBack.castShadow = true;
    const railFront = new THREE.Mesh(railGeo, railMat);
    railFront.position.set(0, 0.01, 0.58);
    railFront.castShadow = true;
    arrayPivot.add(railBack, railFront);

    const torqueTube = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.068, 0.068, cols * spacingX + 0.34, 24)),
      railMat
    );
    torqueTube.rotation.z = Math.PI / 2;
    torqueTube.position.set(0, -0.095, 0);
    torqueTube.castShadow = true;
    arrayPivot.add(torqueTube);

    // Cross gusset braces connecting pedestal posts
    const postGeo = trackGeo(new THREE.BoxGeometry(0.115, 1.24, 0.115));
    const footGeo = trackGeo(new THREE.CylinderGeometry(0.24, 0.3, 0.12, 24));
    const collarGeo = trackGeo(new THREE.CylinderGeometry(0.12, 0.12, 0.16, 20));
    [-1.4, 1.4].forEach((sx) => {
      const post = new THREE.Mesh(postGeo, railMat);
      post.position.set(sx, -0.25, 0);
      post.castShadow = true;
      post.receiveShadow = true;
      rootGroup.add(post);

      const collar = new THREE.Mesh(collarGeo, frameMat);
      collar.rotation.z = Math.PI / 2;
      collar.position.set(sx, 0.27, 0);
      rootGroup.add(collar);

      const foot = new THREE.Mesh(footGeo, frameMat);
      foot.position.set(sx, -0.78, 0);
      foot.castShadow = true;
      foot.receiveShadow = true;
      rootGroup.add(foot);
    });

    const crossBeam = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.8, 0.055, 0.055)),
      frameMat
    );
    crossBeam.position.set(0, -0.52, 0);
    crossBeam.castShadow = true;
    rootGroup.add(crossBeam);

    // Pedestal anchor bolts (4 per mounting foot) for industrial engineering realism
    const boltGeo = trackGeo(new THREE.CylinderGeometry(0.024, 0.024, 0.035, 8));
    [-1.4, 1.4].forEach((sx) => {
      [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].forEach((a) => {
        const bolt = new THREE.Mesh(boltGeo, railMat);
        bolt.position.set(sx + Math.cos(a) * 0.2, -0.715, Math.sin(a) * 0.2);
        rootGroup.add(bolt);
      });
    });

    // Sleek DC combiner / hybrid inverter unit mounted beside the array + curved conduit cable
    const inverterBox = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.46, 0.62, 0.2)),
      frameMat
    );
    inverterBox.position.set(2.38, -0.44, -0.55);
    inverterBox.rotation.y = -0.35;
    inverterBox.castShadow = true;
    inverterBox.receiveShadow = true;
    rootGroup.add(inverterBox);

    const inverterFace = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.38, 0.52, 0.02)),
      railMat
    );
    inverterFace.position.set(2.345, -0.44, -0.455);
    inverterFace.rotation.y = -0.35;
    rootGroup.add(inverterFace);

    const ledMat = trackMat(new THREE.MeshBasicMaterial({ color: '#c8f169' }));
    const inverterLed = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.022, 12, 12)),
      ledMat
    );
    inverterLed.position.set(2.43, -0.27, -0.42);
    rootGroup.add(inverterLed);

    const invStand = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.06, 0.24, 0.06)),
      frameMat
    );
    invStand.position.set(2.38, -0.78, -0.55);
    rootGroup.add(invStand);

    const conduitCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.4, -0.55, 0),
      new THREE.Vector3(1.72, -0.78, -0.1),
      new THREE.Vector3(2.08, -0.77, -0.38),
      new THREE.Vector3(2.26, -0.56, -0.5),
    ]);
    const conduit = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(conduitCurve, 28, 0.022, 10, false)),
      jBoxMat
    );
    conduit.castShadow = true;
    rootGroup.add(conduit);

    // Subtle azimuth degree tick marks around the circular deck perimeter
    const tickGeo = trackGeo(new THREE.BoxGeometry(0.025, 0.008, 0.12));
    for (let i = 0; i < 24; i++) {
      const a = (i * Math.PI * 2) / 24;
      const major = i % 6 === 0;
      const tick = new THREE.Mesh(tickGeo, accentEdgeMat);
      tick.position.set(Math.sin(a) * 3.06, -0.822, Math.cos(a) * 3.06);
      tick.rotation.y = a;
      tick.scale.set(major ? 1.8 : 1, 1, major ? 1.55 : 0.85);
      rootGroup.add(tick);
    }

    // Floating ambient solar photon motes drifting gently around the array
    const particleCount = 65;
    const positions = new Float32Array(particleCount * 3);
    const speeds = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i++) {
      const radius = 1.6 + ((i * 37) % 100) / 48;
      const theta = (i * 2.39996) % (Math.PI * 2);
      positions[i * 3] = Math.cos(theta) * radius;
      positions[i * 3 + 1] = -0.6 + ((i * 19) % 100) / 30;
      positions[i * 3 + 2] = Math.sin(theta) * radius;
      speeds[i] = 0.08 + ((i * 13) % 10) * 0.015;
    }
    const particleGeo = trackGeo(new THREE.BufferGeometry());
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particleMat = trackMat(
      new THREE.PointsMaterial({
        color: '#c8f169',
        size: 0.045,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
      })
    );
    const motes = new THREE.Points(particleGeo, particleMat);
    rootGroup.add(motes);

    // Interactive orbit / drag / double-click reset
    const targetRot = { x: 0, y: 0 };
    let isDragging = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let dragOffsetX = 0;
    let dragOffsetY = 0;

    const handlePointerDown = (e: PointerEvent) => {
      isDragging = true;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
    };
    const handlePointerUp = () => {
      isDragging = false;
    };
    const handlePointerMove = (e: PointerEvent) => {
      if (isDragging) {
        dragOffsetY += (e.clientX - dragStartX) * 0.008;
        dragOffsetX = Math.max(-0.32, Math.min(0.32, dragOffsetX + (e.clientY - dragStartY) * 0.005));
        dragStartX = e.clientX;
        dragStartY = e.clientY;
        return;
      }
      const rect = container.getBoundingClientRect();
      targetRot.y = ((e.clientX - rect.left) / rect.width - 0.5) * 0.44;
      targetRot.x = ((e.clientY - rect.top) / rect.height - 0.5) * 0.2;
    };
    const handlePointerLeave = () => {
      isDragging = false;
      targetRot.x = 0;
      targetRot.y = 0;
    };
    const handleDoubleClick = () => {
      dragOffsetX = 0;
      dragOffsetY = 0;
    };

    container.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointerup', handlePointerUp);
    container.addEventListener('pointermove', handlePointerMove);
    container.addEventListener('pointerleave', handlePointerLeave);
    container.addEventListener('dblclick', handleDoubleClick);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect.width;
        const h = entry.contentRect.height;
        if (w > 0 && h > 0) {
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        }
      }
    });
    resizeObserver.observe(container);

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frameId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      if (document.hidden) return;
      const elapsed = clock.getElapsedTime();

      const norm = Math.max(0, Math.min(1, (sunHourRef.current - 6) / 12));
      const angle = Math.PI * (0.1 + 0.8 * (1 - norm));
      const sx = Math.cos(angle) * 5.2;
      const sy = Math.sin(angle) * 3.3 + 0.65;
      sunOrb.position.set(sx, sy, -2.5);
      sunLight.position.set(sx * 1.15, sy + 2.0, 3.6);

      const noon = Math.sin(norm * Math.PI);
      const sunCol = new THREE.Color().setHSL(0.13 + noon * 0.05, 0.82, 0.72 + noon * 0.18);
      sunLight.color.copy(sunCol);
      sunLight.intensity = 2.2 + noon * 2.2;
      (sunOrb.material as THREE.MeshBasicMaterial).color.copy(sunCol);
      outerHalo.scale.setScalar(0.95 + Math.sin(elapsed * 1.6) * 0.07);

      // Gentle breathing status LED on the DC combiner / inverter unit
      ledMat.color.setHex(Math.sin(elapsed * 2.4) > 0 ? 0xc8f169 : 0x34d399);

      // Single-axis solar tracker follow
      const trackerTiltZ = (norm - 0.5) * -0.32;
      arrayPivot.rotation.z += (trackerTiltZ - arrayPivot.rotation.z) * 0.06;

      // Damped interactive orbit + gentle idle float
      const idleY = reducedMotion ? 0 : Math.sin(elapsed * 0.42) * 0.08;
      rootGroup.rotation.y += (targetRot.y + dragOffsetY + idleY - rootGroup.rotation.y) * 0.065;
      rootGroup.rotation.x += (targetRot.x + dragOffsetX - rootGroup.rotation.x) * 0.065;

      // Orbiting photon pulse node & subtle base ring drift
      const nodeAngle = elapsed * 0.55;
      pulseNode.position.set(Math.cos(nodeAngle) * 3.54, -0.82, Math.sin(nodeAngle) * 3.54);
      baseRing.rotation.z = elapsed * 0.06;
      outerPulseRing.rotation.z = -elapsed * 0.08;

      // Gentle upward photon mote drift
      if (!reducedMotion) {
        const posAttr = particleGeo.getAttribute('position') as THREE.BufferAttribute;
        for (let i = 0; i < particleCount; i++) {
          let ny = posAttr.getY(i) + speeds[i] * 0.014;
          if (ny > 2.6) ny = -0.65;
          posAttr.setY(i, ny);
        }
        posAttr.needsUpdate = true;
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      container.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      container.removeEventListener('pointermove', handlePointerMove);
      container.removeEventListener('pointerleave', handlePointerLeave);
      container.removeEventListener('dblclick', handleDoubleClick);

      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [fallback]);

  if (fallback) {
    return (
      <div className="relative h-full w-full overflow-hidden rounded-2xl">
        <img
          src="/images/utility-solar-farm.webp"
          alt="Ground-mounted solar panel array positioned toward natural sunlight"
          width={1280}
          height={720}
          fetchPriority="high"
          decoding="async"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-forest-950/65 via-transparent to-transparent" />
        <span className="absolute bottom-3 left-3 rounded-full bg-forest-950/85 px-3 py-1 font-mono text-[10px] text-accent">
          Static Optimized View
        </span>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      title="Drag to orbit · Double-click to reset"
      className="h-full w-full cursor-grab touch-none active:cursor-grabbing"
      role="img"
      aria-label="Interactive 3D solar panel array tracking simulated sunlight with shadows and reflections"
    />
  );
}
export default SolarScene3D;
