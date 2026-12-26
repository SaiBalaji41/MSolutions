import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

interface SolarScene3DProps {
  sunHour: number;
}

function createSolarCellTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  ctx.fillStyle = '#091a14';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const cols = 6;
  const rows = 12;
  const padX = 14;
  const padY = 18;
  const gap = 5;
  const cellW = (canvas.width - padX * 2 - gap * (cols - 1)) / cols;
  const cellH = (canvas.height - padY * 2 - gap * (rows - 1)) / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = padX + c * (cellW + gap);
      const y = padY + r * (cellH + gap);

      const grad = ctx.createLinearGradient(x, y, x + cellW, y + cellH);
      const s = ((r * 5 + c * 3) % 5) * 2;
      grad.addColorStop(0, `rgb(${10 + s}, ${34 + s}, ${48 + s})`);
      grad.addColorStop(0.5, `rgb(${15 + s}, ${48 + s}, ${66 + s})`);
      grad.addColorStop(1, `rgb(${8 + s}, ${26 + s}, ${38 + s})`);
      ctx.fillStyle = grad;

      const ch = 6;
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
      ctx.fill();

      ctx.strokeStyle = 'rgba(200, 241, 105, 0.14)';
      ctx.lineWidth = 0.8;
      for (let fy = y + 8; fy < y + cellH - 4; fy += 9) {
        ctx.beginPath();
        ctx.moveTo(x + 2, fy);
        ctx.lineTo(x + cellW - 2, fy);
        ctx.stroke();
      }

      ctx.strokeStyle = 'rgba(232, 245, 238, 0.36)';
      ctx.lineWidth = 1.05;
      for (let b = 1; b <= 3; b++) {
        const bx = x + (cellW * b) / 4;
        ctx.beginPath();
        ctx.moveTo(bx, y + 1);
        ctx.lineTo(bx, y + cellH - 1);
        ctx.stroke();
      }
    }
  }

  ctx.strokeStyle = 'rgba(200, 241, 105, 0.3)';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, canvas.width - 8, canvas.height - 8);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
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
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(3.8, 5.1, 6.9);
    camera.lookAt(0, 0.15, 0);

    // Natural forest-atmosphere daylight lighting
    const hemiLight = new THREE.HemisphereLight('#e6f4ea', '#0e2d22', 0.95);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight('#fff2cc', 3.4);
    sunLight.position.set(6, 7, 5);
    scene.add(sunLight);

    const fillLight = new THREE.DirectionalLight('#c8f169', 0.9);
    fillLight.position.set(-7, 2.5, -5);
    scene.add(fillLight);

    const sunOrbGeo = new THREE.SphereGeometry(0.3, 32, 32);
    const sunOrbMat = new THREE.MeshBasicMaterial({ color: '#fef9c3' });
    const sunOrb = new THREE.Mesh(sunOrbGeo, sunOrbMat);
    scene.add(sunOrb);

    const sunGlowGeo = new THREE.SphereGeometry(0.72, 24, 24);
    const sunGlowMat = new THREE.MeshBasicMaterial({
      color: '#c8f169',
      transparent: true,
      opacity: 0.2,
      depthWrite: false,
    });
    sunOrb.add(new THREE.Mesh(sunGlowGeo, sunGlowMat));

    const arcPoints: THREE.Vector3[] = [];
    for (let i = 0; i <= 48; i++) {
      const t = i / 48;
      const angle = Math.PI * (0.12 + 0.76 * t);
      arcPoints.push(
        new THREE.Vector3(Math.cos(angle) * 5.2, Math.sin(angle) * 3.3 + 0.6, -2.5)
      );
    }
    const arcGeo = new THREE.BufferGeometry().setFromPoints(arcPoints);
    const arcMat = new THREE.LineDashedMaterial({
      color: '#c8f169',
      transparent: true,
      opacity: 0.28,
      dashSize: 0.18,
      gapSize: 0.16,
    });
    const sunArc = new THREE.Line(arcGeo, arcMat);
    sunArc.computeLineDistances();
    scene.add(sunArc);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const ringGeo = new THREE.RingGeometry(3.25, 3.3, 96);
    const ringMat = new THREE.MeshBasicMaterial({
      color: '#c8f169',
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
    });
    const baseRing = new THREE.Mesh(ringGeo, ringMat);
    baseRing.rotation.x = -Math.PI / 2;
    baseRing.position.y = -0.82;
    rootGroup.add(baseRing);

    const innerRingGeo = new THREE.RingGeometry(2.3, 2.33, 80);
    const innerRingMat = new THREE.MeshBasicMaterial({
      color: '#2fa16b',
      transparent: true,
      opacity: 0.28,
      side: THREE.DoubleSide,
    });
    const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat);
    innerRing.rotation.x = -Math.PI / 2;
    innerRing.position.y = -0.82;
    rootGroup.add(innerRing);

    const cellTexture = createSolarCellTexture();
    const cellMat = new THREE.MeshPhysicalMaterial({
      map: cellTexture,
      roughness: 0.17,
      metalness: 0.34,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      reflectivity: 0.9,
    });
    const frameMat = new THREE.MeshStandardMaterial({
      color: '#17221d',
      metalness: 0.85,
      roughness: 0.28,
    });
    const railMat = new THREE.MeshStandardMaterial({
      color: '#a3b3aa',
      metalness: 0.82,
      roughness: 0.3,
    });
    const backMat = new THREE.MeshStandardMaterial({
      color: '#0e221b',
      metalness: 0.35,
      roughness: 0.55,
    });

    const arrayPivot = new THREE.Group();
    arrayPivot.position.set(0, 0.32, 0);
    arrayPivot.rotation.x = 0.44;
    rootGroup.add(arrayPivot);

    const panelW = 1.26;
    const panelH = 2.08;
    const panelThick = 0.06;
    const cols = 3;
    const spacingX = 1.38;

    const frameGeo = new THREE.BoxGeometry(panelW + 0.07, panelThick, panelH + 0.07);
    const faceGeo = new THREE.PlaneGeometry(panelW, panelH);
    const backGeo = new THREE.PlaneGeometry(panelW - 0.04, panelH - 0.04);
    const edgeGeo = new THREE.BoxGeometry(panelW + 0.07, 0.015, 0.015);
    const edgeMat = new THREE.MeshBasicMaterial({
      color: '#c8f169',
      transparent: true,
      opacity: 0.55,
    });

    for (let i = 0; i < cols; i++) {
      const panelGroup = new THREE.Group();
      panelGroup.position.set((i - (cols - 1) / 2) * spacingX, 0.08, 0);
      panelGroup.add(new THREE.Mesh(frameGeo, frameMat));

      const front = new THREE.Mesh(faceGeo, cellMat);
      front.rotation.x = -Math.PI / 2;
      front.position.y = panelThick / 2 + 0.004;
      panelGroup.add(front);

      const back = new THREE.Mesh(backGeo, backMat);
      back.rotation.x = Math.PI / 2;
      back.position.y = -panelThick / 2 - 0.004;
      panelGroup.add(back);

      const edge = new THREE.Mesh(edgeGeo, edgeMat);
      edge.position.set(0, panelThick / 2 + 0.002, panelH / 2 + 0.036);
      panelGroup.add(edge);

      arrayPivot.add(panelGroup);
    }

    const railGeo = new THREE.BoxGeometry(cols * spacingX + 0.15, 0.06, 0.08);
    const railBack = new THREE.Mesh(railGeo, railMat);
    railBack.position.set(0, 0.01, -0.58);
    const railFront = new THREE.Mesh(railGeo, railMat);
    railFront.position.set(0, 0.01, 0.58);
    arrayPivot.add(railBack, railFront);

    const tubeGeo = new THREE.CylinderGeometry(0.065, 0.065, cols * spacingX + 0.25, 20);
    const torqueTube = new THREE.Mesh(tubeGeo, railMat);
    torqueTube.rotation.z = Math.PI / 2;
    torqueTube.position.set(0, -0.09, 0);
    arrayPivot.add(torqueTube);

    const postGeo = new THREE.BoxGeometry(0.11, 1.12, 0.11);
    const footGeo = new THREE.CylinderGeometry(0.24, 0.28, 0.12, 24);
    [-1.4, 1.4].forEach((sx) => {
      const post = new THREE.Mesh(postGeo, railMat);
      post.position.set(sx, -0.26, 0);
      rootGroup.add(post);

      const foot = new THREE.Mesh(footGeo, frameMat);
      foot.position.set(sx, -0.78, 0);
      rootGroup.add(foot);
    });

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
        dragOffsetY += (e.clientX - dragStartX) * 0.006;
        dragOffsetX = Math.max(-0.35, Math.min(0.35, dragOffsetX + (e.clientY - dragStartY) * 0.004));
        dragStartX = e.clientX;
        dragStartY = e.clientY;
        return;
      }
      const rect = container.getBoundingClientRect();
      targetRot.y = ((e.clientX - rect.left) / rect.width - 0.5) * 0.42;
      targetRot.x = ((e.clientY - rect.top) / rect.height - 0.5) * 0.18;
    };
    const handlePointerLeave = () => {
      isDragging = false;
      targetRot.x = 0;
      targetRot.y = 0;
    };
    container.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointerup', handlePointerUp);
    container.addEventListener('pointermove', handlePointerMove);
    container.addEventListener('pointerleave', handlePointerLeave);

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
      // Skip expensive GPU rendering when browser tab is hidden
      if (document.hidden) return;
      const elapsed = clock.getElapsedTime();

      const norm = Math.max(0, Math.min(1, (sunHourRef.current - 6) / 12));
      const angle = Math.PI * (0.12 + 0.76 * (1 - norm));
      const sx = Math.cos(angle) * 5.2;
      const sy = Math.sin(angle) * 3.3 + 0.6;
      sunOrb.position.set(sx, sy, -2.5);
      sunLight.position.set(sx * 1.15, sy + 1.8, 3.2);

      const noon = Math.sin(norm * Math.PI);
      const sunCol = new THREE.Color().setHSL(0.14 + noon * 0.05, 0.78, 0.72 + noon * 0.18);
      sunLight.color.copy(sunCol);
      sunLight.intensity = 2.0 + noon * 2.0;
      sunOrbMat.color.copy(sunCol);

      const trackerTiltZ = (norm - 0.5) * -0.3;
      arrayPivot.rotation.z += (trackerTiltZ - arrayPivot.rotation.z) * 0.06;

      const idleY = reducedMotion ? 0 : Math.sin(elapsed * 0.42) * 0.07;
      rootGroup.rotation.y += (targetRot.y + dragOffsetY + idleY - rootGroup.rotation.y) * 0.06;
      rootGroup.rotation.x += (targetRot.x + dragOffsetX - rootGroup.rotation.x) * 0.06;
      baseRing.rotation.z = elapsed * 0.06;
      innerRing.rotation.z = -elapsed * 0.1;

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
      cellTexture.dispose();
      cellMat.dispose();
      frameMat.dispose();
      railMat.dispose();
      backMat.dispose();
      frameGeo.dispose();
      faceGeo.dispose();
      backGeo.dispose();
      edgeGeo.dispose();
      edgeMat.dispose();
      railGeo.dispose();
      tubeGeo.dispose();
      postGeo.dispose();
      footGeo.dispose();
      sunOrbGeo.dispose();
      sunOrbMat.dispose();
      sunGlowGeo.dispose();
      sunGlowMat.dispose();
      arcGeo.dispose();
      arcMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      innerRingGeo.dispose();
      innerRingMat.dispose();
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
      className="h-full w-full cursor-grab touch-none active:cursor-grabbing"
      role="img"
      aria-label="Interactive 3D solar panel array tracking simulated sunlight"
    />
  );
}
export default SolarScene3D;
