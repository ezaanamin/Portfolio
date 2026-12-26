import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import PortraitCutout from "../images/ezaan-cutout.png";
import { neuralState } from "../neuralState";

// 4 hero node coordinates per hidden layer (cleanly in middle band, away from top HUD & bottom title)
const HERO_OFFSETS = [
  [-2.2, 0.92],
  [2.2, 0.92],
  [-2.2, -0.78],
  [2.2, -0.78],
];

const INPUT_Z = -10.5;
const LAYER_SPACING = 15.0;
const TOTAL_PLANES = 6; // 0 = input, 1..4 = hidden layers, 5 = 4 output project neurons

// Exact perspective helper: world-space radius that equals `maxPx` screen radius at depth `dz`
// For FOV = 48 deg: tan(24 deg) = 0.4452287 => pxPerUnit = (h * 0.5) / (dz * 0.4452287) = (1.12302 * h) / dz
const FOV_FACTOR = 1.12302;
function capScaleToPx(desiredScale, baseRadius, maxRadiusPx, dz, viewportH) {
  if (dz <= 0.1) return 0.001;
  const maxWorldRadius = (maxRadiusPx * dz) / (FOV_FACTOR * Math.max(viewportH, 320));
  const maxScale = maxWorldRadius / baseRadius;
  return Math.min(desiredScale, maxScale);
}

function seeded(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

function createParticleTexture() {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255, 255, 255, 1)");
  grad.addColorStop(0.45, "rgba(255, 255, 255, 0.92)");
  grad.addColorStop(0.75, "rgba(255, 255, 255, 0.25)");
  grad.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createGlowSprite(r, g, b) {
  const size = 64;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.95)`);
  grad.addColorStop(0.38, `rgba(${r}, ${g}, ${b}, 0.45)`);
  grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return c;
}

function buildUnifiedTopology() {
  const layers = [];
  const allNodes = [];
  const heroNodeIndices = [];
  const outputNodeIndices = [];

  for (let l = 0; l < TOTAL_PLANES; l++) {
    const zBase = INPUT_Z - l * LAYER_SPACING;
    const planeNodes = [];

    if (l === 0) {
      const cols = 6;
      const rows = 5;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = (c - (cols - 1) / 2) * 1.25 + (r % 2 === 0 ? 0.12 : -0.12);
          const y = (r - (rows - 1) / 2) * 0.95;
          const z = zBase + Math.sin(r * 1.7 + c * 2.3) * 0.22;
          const node = { layer: 0, pos: new THREE.Vector3(x, y, z), globalIdx: allNodes.length, isHero: false };
          planeNodes.push(node);
          allNodes.push(node);
        }
      }
    } else if (l >= 1 && l <= 4) {
      // 4 labeled hero skill nodes + 12 outer-perimeter context nodes (kept away from center text)
      const layerHeroes = [];
      for (let h = 0; h < 4; h++) {
        const [hx, hy] = HERO_OFFSETS[h];
        const pos = new THREE.Vector3(hx, hy, zBase);
        const node = { layer: l, pos, globalIdx: allNodes.length, isHero: true };
        layerHeroes.push(node.globalIdx);
        planeNodes.push(node);
        allNodes.push(node);
      }
      heroNodeIndices.push(layerHeroes);

      for (let k = 0; k < 12; k++) {
        const angle = (k / 12) * Math.PI * 2 + l * 0.35;
        const rx = 4.2 + seeded(l * 31 + k * 7) * 1.2;
        const ry = 2.35 + seeded(l * 43 + k * 11) * 0.7;
        const pos = new THREE.Vector3(
          Math.cos(angle) * rx,
          Math.sin(angle) * ry,
          zBase + (seeded(l * 17 + k) - 0.5) * 0.8
        );
        const node = { layer: l, pos, globalIdx: allNodes.length, isHero: false };
        planeNodes.push(node);
        allNodes.push(node);
      }
    } else {
      // Output layer (plane 5): 4 project neurons
      for (let i = 0; i < 4; i++) {
        const pos = new THREE.Vector3((i - 1.5) * 2.1, i % 2 === 0 ? 0.55 : -0.35, zBase);
        const node = { layer: l, pos, globalIdx: allNodes.length, isHero: true, isOutput: true };
        outputNodeIndices.push(node.globalIdx);
        planeNodes.push(node);
        allNodes.push(node);
      }
    }
    layers.push(planeNodes);
  }

  // Clear, readable curved connections between adjacent layers
  const connections = [];
  for (let l = 0; l < TOTAL_PLANES - 1; l++) {
    const srcLayer = layers[l];
    const dstLayer = layers[l + 1];

    for (let i = 0; i < srcLayer.length; i++) {
      const src = srcLayer[i];
      if (!src.isHero && seeded(l * 97 + i * 19) > (l === 0 ? 0.55 : 0.6)) continue;

      let best1 = dstLayer[0];
      let best2 = dstLayer[Math.min(1, dstLayer.length - 1)];
      let d1 = Infinity;
      let d2 = Infinity;
      for (let j = 0; j < dstLayer.length; j++) {
        const dst = dstLayer[j];
        const d = Math.hypot(dst.pos.x - src.pos.x, dst.pos.y - src.pos.y);
        if (d < d1) {
          d2 = d1;
          best2 = best1;
          d1 = d;
          best1 = dst;
        } else if (d < d2) {
          d2 = d;
          best2 = dst;
        }
      }

      const targets = src.isHero ? [best1, best2] : [best1];
      for (let k = 0; k < targets.length; k++) {
        const dst = targets[k];
        if (!dst) continue;
        const mid = new THREE.Vector3().addVectors(src.pos, dst.pos).multiplyScalar(0.5);
        mid.x += (seeded(l * 89 + i * 37 + k) - 0.5) * 0.9;
        mid.y += (seeded(l * 67 + i * 41 + k) - 0.5) * 0.7;
        const curve = new THREE.QuadraticBezierCurve3(src.pos, mid, dst.pos);
        connections.push({
          fromLayer: l,
          toLayer: l + 1,
          fromIdx: src.globalIdx,
          toIdx: dst.globalIdx,
          curve,
          phase: seeded(l * 131 + i * 13 + k * 7),
        });
      }
    }
  }

  return { layers, allNodes, connections, heroNodeIndices, outputNodeIndices };
}

function samplePortraitParticles(img, targetCount, inputLayerNodes) {
  const sampleSize = 128;
  const off = document.createElement("canvas");
  off.width = sampleSize;
  off.height = sampleSize;
  const ctx = off.getContext("2d");
  ctx.drawImage(img, 0, 0, sampleSize, sampleSize);
  const { data } = ctx.getImageData(0, 0, sampleSize, sampleSize);

  const candidates = [];
  for (let y = 0; y < sampleSize; y++) {
    for (let x = 0; x < sampleSize; x++) {
      const idx = (y * sampleSize + x) * 4;
      if (data[idx + 3] > 75) {
        candidates.push({
          x: (x / sampleSize - 0.5) * 3.8,
          y: (0.5 - y / sampleSize) * 3.8,
          r: data[idx] / 255,
          g: data[idx + 1] / 255,
          b: data[idx + 2] / 255,
        });
      }
    }
  }

  const count = Math.min(targetCount, candidates.length);
  const startPos = new Float32Array(count * 3);
  const midOffset = new Float32Array(count * 3);
  const targetPos = new Float32Array(count * 3);
  const startColors = new Float32Array(count * 3);
  const phases = new Float32Array(count);

  const step = candidates.length / count;
  for (let i = 0; i < count; i++) {
    const p = candidates[Math.min(candidates.length - 1, Math.floor(i * step))];
    const i3 = i * 3;
    startPos[i3] = p.x;
    startPos[i3 + 1] = p.y;
    startPos[i3 + 2] = (seeded(i * 11) - 0.5) * 0.16;

    const angle = (i * 2.39996) % (Math.PI * 2);
    const radius = 0.5 + (i % 15) * 0.11;
    midOffset[i3] = Math.cos(angle) * radius;
    midOffset[i3 + 1] = Math.sin(angle) * radius * 0.78;
    midOffset[i3 + 2] = -2.8 - (i % 11) * 0.36;

    const node = inputLayerNodes[i % inputLayerNodes.length];
    targetPos[i3] = node.pos.x + (seeded(i * 17) - 0.5) * 0.14;
    targetPos[i3 + 1] = node.pos.y + (seeded(i * 23) - 0.5) * 0.14;
    targetPos[i3 + 2] = node.pos.z + (seeded(i * 29) - 0.5) * 0.14;

    startColors[i3] = p.r;
    startColors[i3 + 1] = p.g;
    startColors[i3 + 2] = p.b;
    phases[i] = (i % 100) / 100;
  }

  return { count, startPos, midOffset, targetPos, startColors, phases };
}

// Smooth camera Z curve through Hidden Layers 1..4 with generous hold plateaus to read labels
function getHiddenCameraZ(progress) {
  const scaled = progress * 4;
  const seg = Math.min(3, Math.floor(scaled));
  const local = scaled - seg;
  // Stronger plateau in the middle of each layer segment
  const easedLocal = local - 0.22 * Math.sin(local * Math.PI * 2);
  const continuous = seg + THREE.MathUtils.clamp(easedLocal, 0, 1);
  return THREE.MathUtils.lerp(-3.4, -76.5, continuous / 4);
}

// Active layer index (0..3) and wide full-opacity hold window (~68% of each layer slice)
export function getActiveLayerState(progress) {
  const centers = [0.125, 0.375, 0.625, 0.875];
  let bestIdx = 0;
  let bestDist = Infinity;
  for (let i = 0; i < centers.length; i++) {
    const d = Math.abs(progress - centers[i]);
    if (d < bestDist) {
      bestDist = d;
      bestIdx = i;
    }
  }
  const opacity = THREE.MathUtils.clamp(1 - (bestDist - 0.085) / 0.035, 0, 1);
  return { idx: bestIdx, opacity };
}

function NeuralCanvas() {
  const hostRef = useRef(null);
  const [disabled, setDisabled] = useState(
    typeof window !== "undefined" ? window.innerWidth < 768 : false
  );

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const check = () => setDisabled(mq.matches || window.innerWidth < 768);
    check();
    mq.addEventListener("change", check);
    window.addEventListener("resize", check);
    return () => {
      mq.removeEventListener("change", check);
      window.removeEventListener("resize", check);
    };
  }, []);

  useEffect(() => {
    if (disabled) return undefined;
    const host = hostRef.current;
    if (!host) return undefined;

    const topology = buildUnifiedTopology();
    const { layers, allNodes, connections, heroNodeIndices, outputNodeIndices } = topology;
    const inputLayerNodes = layers[0];

    // 4 Output neuron coordinates tucked cleanly above the active project card
    const projOutPositions = [
      new THREE.Vector3(-4.1, 2.45, -88.0),
      new THREE.Vector3(-1.38, 2.58, -88.2),
      new THREE.Vector3(1.38, 2.58, -88.2),
      new THREE.Vector3(4.1, 2.45, -88.0),
    ];

    // Subtle side-margin neural thread for Post-Projects -> Contact (stays away from center content)
    const threadNodes = [];
    for (let i = 0; i < 14; i++) {
      threadNodes.push({
        xOffset: Math.sin(i * 1.15) * 16,
        y: (i / 13) * 1.2 - 0.1,
      });
    }

    let renderer = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
      });
    } catch (_err) {
      renderer = null;
    }

    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    const onPointerMove = (e) => {
      mouse.tx = (e.clientX / window.innerWidth - 0.5) * 0.7;
      mouse.ty = (0.5 - e.clientY / window.innerHeight) * 0.4;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    let particleData = null;
    let onParticlesReady = null;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = PortraitCutout;
    img.onload = () => {
      particleData = samplePortraitParticles(img, renderer ? 2000 : 1100, inputLayerNodes);
      if (onParticlesReady) onParticlesReady(particleData);
    };

    let smoothEncP = neuralState.encodingProgress;
    let smoothHidP = neuralState.hiddenProgress;
    let smoothProjIdx = neuralState.projectsFloatIdx;
    let smoothPostP = neuralState.postProgress;
    let lastEncodedP = -1;
    let isTabHidden = document.hidden;
    let rafId = null;

    const onVisChange = () => {
      isTabHidden = document.hidden;
      if (!isTabHidden && rafId === null) {
        rafId = requestAnimationFrame(tick);
      }
    };
    document.addEventListener("visibilitychange", onVisChange);

    // =========================================================================
    // PATH A: ZERO-ALLOCATION 2D CANVAS FALLBACK (strict 40px node+halo cap)
    // =========================================================================
    if (!renderer) {
      const canvas = document.createElement("canvas");
      canvas.style.display = "block";
      canvas.style.width = "100%";
      canvas.style.height = "100%";
      const ctx = canvas.getContext("2d", { alpha: false });
      const glowGreen = createGlowSprite(34, 197, 94);
      const glowMint = createGlowSprite(220, 252, 231);

      let w = window.innerWidth;
      let h = window.innerHeight;
      let dpr = Math.min(window.devicePixelRatio || 1, 2);

      const resize2d = () => {
        w = window.innerWidth;
        h = window.innerHeight;
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
      };
      resize2d();
      host.appendChild(canvas);
      window.addEventListener("resize", resize2d);

      const p0 = { sx: 0, sy: 0, scale: 0, dz: 0 };
      const pm = { sx: 0, sy: 0, scale: 0, dz: 0 };
      const p2 = { sx: 0, sy: 0, scale: 0, dz: 0 };
      const ptScratch = new THREE.Vector3();
      const prScratch = { sx: 0, sy: 0, scale: 0, dz: 0 };
      const nodeEnergies = new Float32Array(allNodes.length);

      const projectInto = (x, y, z, camX, camY, camZ, out) => {
        const dz = camZ - z;
        if (dz <= 0.9) return false;
        const focal = Math.min(w, h) * 0.92;
        out.sx = w * 0.5 + ((x - camX) * focal) / dz;
        out.sy = h * 0.5 - ((y - camY) * focal) / dz;
        out.scale = focal / dz;
        out.dz = dz;
        return true;
      };

      const labelProjector = (pos) => {
        const ok = projectInto(pos.x, pos.y, pos.z, curCamX, curCamY, curCamZ, prScratch);
        return ok ? prScratch : null;
      };

      let curCamX = 0;
      let curCamY = 0;
      let curCamZ = 6.2;

      function tick(time) {
        if (isTabHidden) {
          rafId = null;
          return;
        }
        rafId = requestAnimationFrame(tick);

        const stage = neuralState.stage;
        smoothEncP += (neuralState.encodingProgress - smoothEncP) * 0.18;
        smoothHidP += (neuralState.hiddenProgress - smoothHidP) * 0.18;
        smoothProjIdx += (neuralState.projectsFloatIdx - smoothProjIdx) * 0.18;
        smoothPostP += (neuralState.postProgress - smoothPostP) * 0.14;
        mouse.x += (mouse.tx - mouse.x) * 0.06;
        mouse.y += (mouse.ty - mouse.y) * 0.06;
        const tSec = time * 0.001;

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.fillStyle = "#060708";
        ctx.fillRect(0, 0, w, h);

        if (stage !== "hidden" && neuralState.onHiddenProject) {
          neuralState.onHiddenProject(0, 0, null, w, h);
        }

        if (stage === "hero") {
          // Subtle perimeter-only dots (stay well away from centered hero portrait & text)
          ctx.fillStyle = "rgba(34, 197, 94, 0.14)";
          for (let i = 0; i < 12; i++) {
            const angle = (i / 12) * Math.PI * 2;
            const px = Math.cos(angle) * 5.2;
            const py = Math.sin(angle) * 3.1;
            if (projectInto(px, py, INPUT_Z, mouse.x * 0.3, mouse.y * 0.3, 6.2, prScratch)) {
              ctx.beginPath();
              ctx.arc(prScratch.sx, prScratch.sy, 2, 0, Math.PI * 2);
              ctx.fill();
            }
          }
          return;
        }

        if (stage === "encoding") {
          const p = smoothEncP;
          curCamX = mouse.x;
          curCamY = mouse.y;
          curCamZ = THREE.MathUtils.lerp(6.2, -3.4, Math.pow(p, 1.12));
          const arrival = THREE.MathUtils.clamp((p - 0.55) / 0.4, 0, 1);

          ctx.strokeStyle = `rgba(74, 222, 128, ${0.14 + arrival * 0.32})`;
          ctx.lineWidth = 1.2;
          for (let i = 0; i < connections.length; i++) {
            const c = connections[i];
            if (c.fromLayer !== 0) continue;
            if (
              projectInto(c.curve.v0.x, c.curve.v0.y, c.curve.v0.z, curCamX, curCamY, curCamZ, p0) &&
              projectInto(c.curve.v1.x, c.curve.v1.y, c.curve.v1.z, curCamX, curCamY, curCamZ, pm) &&
              projectInto(c.curve.v2.x, c.curve.v2.y, c.curve.v2.z, curCamX, curCamY, curCamZ, p2)
            ) {
              ctx.beginPath();
              ctx.moveTo(p0.sx, p0.sy);
              ctx.quadraticCurveTo(pm.sx, pm.sy, p2.sx, p2.sy);
              ctx.stroke();
            }
          }

          for (let i = 0; i < inputLayerNodes.length; i++) {
            const n = inputLayerNodes[i].pos;
            if (!projectInto(n.x, n.y, n.z, curCamX, curCamY, curCamZ, prScratch)) continue;
            const nodePulse = THREE.MathUtils.clamp(arrival * 1.25 - (i % 7) * 0.04, 0, 1);
            const r = Math.min(7, Math.max(2, prScratch.scale * 0.05 * (0.75 + nodePulse * 0.35)));
            const fog = Math.exp(-0.04 * prScratch.dz);
            if (nodePulse > 0.05) {
              const gs = Math.min(38, r * 4.8);
              ctx.globalAlpha = 0.65 * nodePulse * fog;
              ctx.drawImage(glowGreen, prScratch.sx - gs * 0.5, prScratch.sy - gs * 0.5, gs, gs);
              ctx.globalAlpha = 1;
            }
            const cr = Math.round(THREE.MathUtils.lerp(56, 74, nodePulse));
            const cg = Math.round(THREE.MathUtils.lerp(66, 222, nodePulse));
            const cb = Math.round(THREE.MathUtils.lerp(74, 128, nodePulse));
            ctx.fillStyle = `rgba(${cr}, ${cg}, ${cb}, ${0.92 * fog})`;
            ctx.beginPath();
            ctx.arc(prScratch.sx, prScratch.sy, r, 0, Math.PI * 2);
            ctx.fill();
          }

          if (particleData) {
            const { count, startPos, midOffset, targetPos, startColors, phases } = particleData;
            const pAlpha = p > 0.88 ? THREE.MathUtils.lerp(0.95, 0.2, (p - 0.88) / 0.12) : 0.95;
            for (let i = 0; i < count; i++) {
              const i3 = i * 3;
              const localP = THREE.MathUtils.clamp((p - phases[i] * 0.18) / 0.82, 0, 1);
              const ease = localP * localP * (3 - 2 * localP);
              const arc = Math.sin(ease * Math.PI);
              const px = startPos[i3] + (targetPos[i3] - startPos[i3]) * ease + midOffset[i3] * arc;
              const py = startPos[i3 + 1] + (targetPos[i3 + 1] - startPos[i3 + 1]) * ease + midOffset[i3 + 1] * arc;
              const pz = startPos[i3 + 2] + (targetPos[i3 + 2] - startPos[i3 + 2]) * ease + midOffset[i3 + 2] * arc * 0.35;
              if (!projectInto(px, py, pz, curCamX, curCamY, curCamZ, prScratch)) continue;
              const colorMix = THREE.MathUtils.clamp((localP - 0.15) / 0.65, 0, 1);
              const cr = Math.round(startColors[i3] * 255 + (34 - startColors[i3] * 255) * colorMix);
              const cg = Math.round(startColors[i3 + 1] * 255 + (197 - startColors[i3 + 1] * 255) * colorMix);
              const cb = Math.round(startColors[i3 + 2] * 255 + (94 - startColors[i3 + 2] * 255) * colorMix);
              const rad = Math.min(3.0, Math.max(1.1, prScratch.scale * 0.02));
              ctx.fillStyle = `rgba(${cr}, ${cg}, ${cb}, ${pAlpha * Math.exp(-0.04 * prScratch.dz)})`;
              ctx.fillRect(prScratch.sx - rad, prScratch.sy - rad, rad * 2, rad * 2);
            }
          }
          return;
        }

        if (stage === "hidden") {
          const p = smoothHidP;
          curCamZ = getHiddenCameraZ(p);
          curCamX = mouse.x + Math.sin(p * Math.PI * 2) * 0.16;
          curCamY = mouse.y + Math.cos(p * Math.PI * 1.5) * 0.09;

          nodeEnergies.fill(0);
          const waveLayer = p * 4.4;

          // Bright curved connections + unmistakably clear traveling light pulses
          for (let i = 0; i < connections.length; i++) {
            const c = connections[i];
            if (
              !projectInto(c.curve.v0.x, c.curve.v0.y, c.curve.v0.z, curCamX, curCamY, curCamZ, p0) ||
              !projectInto(c.curve.v1.x, c.curve.v1.y, c.curve.v1.z, curCamX, curCamY, curCamZ, pm) ||
              !projectInto(c.curve.v2.x, c.curve.v2.y, c.curve.v2.z, curCamX, curCamY, curCamZ, p2)
            ) {
              continue;
            }
            const fog = Math.exp(-0.032 * ((p0.dz + p2.dz) * 0.5));
            if (fog < 0.05) continue;

            const edgeProgress = waveLayer - c.fromLayer;
            const isFiring = edgeProgress > -0.35 && edgeProgress < 1.45;

            ctx.strokeStyle = isFiring
              ? `rgba(74, 222, 128, ${(0.42 + 0.44 * Math.max(0, 1 - Math.abs(edgeProgress - 0.5))) * fog})`
              : `rgba(148, 163, 184, ${0.26 * fog})`;
            ctx.lineWidth = isFiring ? 1.85 : 1.05;
            ctx.beginPath();
            ctx.moveTo(p0.sx, p0.sy);
            ctx.quadraticCurveTo(pm.sx, pm.sy, p2.sx, p2.sy);
            ctx.stroke();

            if (isFiring) {
              const pulseT = THREE.MathUtils.clamp(edgeProgress * 1.05 - c.phase * 0.15, 0, 1);
              if (pulseT > 0.02 && pulseT < 0.99) {
                c.curve.getPoint(pulseT, ptScratch);
                if (projectInto(ptScratch.x, ptScratch.y, ptScratch.z, curCamX, curCamY, curCamZ, prScratch)) {
                  const pFog = Math.exp(-0.028 * prScratch.dz);
                  const coreR = Math.min(4.2, Math.max(2.2, prScratch.scale * 0.028));
                  const gs = Math.min(28, coreR * 6.0);
                  ctx.globalAlpha = 0.95 * pFog;
                  ctx.drawImage(glowMint, prScratch.sx - gs * 0.5, prScratch.sy - gs * 0.5, gs, gs);
                  ctx.globalAlpha = 1;
                  ctx.fillStyle = `rgba(236, 253, 245, ${0.98 * pFog})`;
                  ctx.beginPath();
                  ctx.arc(prScratch.sx, prScratch.sy, coreR, 0, Math.PI * 2);
                  ctx.fill();
                }
              }
              if (pulseT > 0.65) {
                const arrEnergy = THREE.MathUtils.clamp((pulseT - 0.65) / 0.35, 0, 1);
                if (arrEnergy > nodeEnergies[c.toIdx]) nodeEnergies[c.toIdx] = arrEnergy;
              }
            }
          }

          // Nodes strictly capped at <= 40px total diameter (including halo)
          for (let l = TOTAL_PLANES - 1; l >= 0; l--) {
            const plane = layers[l];
            for (let j = 0; j < plane.length; j++) {
              const n = plane[j];
              if (!projectInto(n.pos.x, n.pos.y, n.pos.z, curCamX, curCamY, curCamZ, prScratch)) continue;
              const fog = Math.exp(-0.038 * prScratch.dz);
              if (fog < 0.04) continue;
              const nearFade = THREE.MathUtils.clamp((prScratch.dz - 1.8) / 3.0, 0, 1);
              const alpha = fog * nearFade;
              if (alpha < 0.03) continue;

              const layerDist = Math.abs(waveLayer - n.layer);
              const layerGlow = THREE.MathUtils.clamp(1 - layerDist / 0.85, 0, 1);
              const energy = Math.max(nodeEnergies[n.globalIdx], layerGlow * (n.isHero ? 1.0 : 0.72));
              const maxR = n.isHero ? 7.5 : 5.0;
              const r = Math.min(maxR, Math.max(2, prScratch.scale * (n.isHero ? 0.048 : 0.034) * (1 + energy * 0.25)));

              if (energy > 0.08) {
                // Halo diameter strictly <= 40px
                const gs = Math.min(40, r * (n.isHero ? 5.2 : 4.2));
                ctx.globalAlpha = 0.72 * energy * alpha;
                ctx.drawImage(glowGreen, prScratch.sx - gs * 0.5, prScratch.sy - gs * 0.5, gs, gs);
                ctx.globalAlpha = 1;
              }

              const cr = Math.round(THREE.MathUtils.lerp(66, n.isHero ? 187 : 74, energy));
              const cg = Math.round(THREE.MathUtils.lerp(78, n.isHero ? 247 : 222, energy));
              const cb = Math.round(THREE.MathUtils.lerp(88, n.isHero ? 208 : 128, energy));
              ctx.fillStyle = `rgba(${cr}, ${cg}, ${cb}, ${0.95 * alpha})`;
              ctx.beginPath();
              ctx.arc(prScratch.sx, prScratch.sy, r, 0, Math.PI * 2);
              ctx.fill();
            }
          }

          if (neuralState.onHiddenProject) {
            const st = getActiveLayerState(p);
            neuralState.onHiddenProject(st.idx, st.opacity, labelProjector, w, h, heroNodeIndices, allNodes);
          }
          return;
        }

        if (stage === "projects") {
          const fIdx = smoothProjIdx;
          curCamX = mouse.x * 0.3;
          curCamY = mouse.y * 0.2;
          curCamZ = -78.2 - fIdx * 0.75;

          for (let i = 0; i < 4; i++) {
            const dst = projOutPositions[i];
            const active = Math.max(0, 1 - Math.abs(fIdx - i));
            for (let k = -1; k <= 1; k += 2) {
              const sx = dst.x + k * 2.0;
              const sy = dst.y + 1.3;
              const sz = dst.z - 9.5;
              if (
                projectInto(sx, sy, sz, curCamX, curCamY, curCamZ, p0) &&
                projectInto((sx + dst.x) * 0.5, (sy + dst.y) * 0.5 - 0.35, dst.z - 4.8, curCamX, curCamY, curCamZ, pm) &&
                projectInto(dst.x, dst.y, dst.z, curCamX, curCamY, curCamZ, p2)
              ) {
                ctx.strokeStyle = active > 0.15
                  ? `rgba(74, 222, 128, ${0.24 + active * 0.44})`
                  : "rgba(148, 163, 184, 0.16)";
                ctx.lineWidth = active > 0.15 ? 1.55 : 0.9;
                ctx.beginPath();
                ctx.moveTo(p0.sx, p0.sy);
                ctx.quadraticCurveTo(pm.sx, pm.sy, p2.sx, p2.sy);
                ctx.stroke();
              }
            }

            if (projectInto(dst.x, dst.y, dst.z, curCamX, curCamY, curCamZ, prScratch)) {
              const r = Math.min(7.5, Math.max(3, prScratch.scale * (0.065 + active * 0.045)));
              if (active > 0.05) {
                const gs = Math.min(40, r * 5.2);
                ctx.globalAlpha = 0.78 * active;
                ctx.drawImage(glowGreen, prScratch.sx - gs * 0.5, prScratch.sy - gs * 0.5, gs, gs);
                ctx.globalAlpha = 1;
              }
              ctx.fillStyle = active > 0.2
                ? `rgba(187, 247, 208, ${0.7 + active * 0.3})`
                : "rgba(66, 78, 88, 0.72)";
              ctx.beginPath();
              ctx.arc(prScratch.sx, prScratch.sy, r, 0, Math.PI * 2);
              ctx.fill();
            }
          }
          return;
        }

        // Subtle side-margin vertical neural thread (right margin, away from all content/text)
        const isContact = stage === "contact";
        const marginX = Math.max(w - 36, w * 0.96);
        ctx.strokeStyle = isContact ? "rgba(74, 222, 128, 0.32)" : "rgba(34, 197, 94, 0.2)";
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        for (let i = 0; i < threadNodes.length; i++) {
          const tx = marginX + threadNodes[i].xOffset * 0.5;
          const ty = ((threadNodes[i].y - smoothPostP * 0.45) % 1.2 + 1.2) % 1.2 * h - h * 0.1;
          if (i === 0) ctx.moveTo(tx, ty);
          else ctx.lineTo(tx, ty);
        }
        ctx.stroke();

        const pulseY = ((tSec * 0.16 + smoothPostP) % 1) * h;
        ctx.globalAlpha = isContact ? 0.72 : 0.48;
        ctx.drawImage(glowMint, marginX - 15, pulseY - 15, 30, 30);
        ctx.globalAlpha = 1;

        for (let i = 0; i < threadNodes.length; i++) {
          const tx = marginX + threadNodes[i].xOffset * 0.5;
          const ty = ((threadNodes[i].y - smoothPostP * 0.45) % 1.2 + 1.2) % 1.2 * h - h * 0.1;
          ctx.fillStyle = "rgba(74, 222, 128, 0.38)";
          ctx.beginPath();
          ctx.arc(tx, ty, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      rafId = requestAnimationFrame(tick);

      return () => {
        document.removeEventListener("visibilitychange", onVisChange);
        if (rafId !== null) cancelAnimationFrame(rafId);
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("resize", resize2d);
        if (canvas.parentNode === host) host.removeChild(canvas);
      };
    }

    // =========================================================================
    // PATH B: SINGLE UNIFIED THREE.JS WEBGL RENDERER (strict <= 40px cap)
    // =========================================================================
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x060708);
    scene.fog = new THREE.FogExp2(0x060708, 0.038);

    let w = window.innerWidth;
    let h = window.innerHeight;
    const camera = new THREE.PerspectiveCamera(48, w / h, 0.3, 95);
    camera.position.set(0, 0, 6.2);

    const syncWebGLSize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(1);
      renderer.setSize(w, h, false);
      const gl = renderer.getContext();
      if (gl) {
        renderer.setViewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      }
    };

    renderer.domElement.style.display = "block";
    renderer.domElement.style.position = "absolute";
    renderer.domElement.style.top = "0";
    renderer.domElement.style.left = "0";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    host.appendChild(renderer.domElement);
    syncWebGLSize();
    window.addEventListener("resize", syncWebGLSize);

    // 1. Unified Network Neurons (core radius 0.08, halo radius 0.20, dynamically capped to <= 40px)
    const NEURON_BASE_R = 0.08;
    const HALO_BASE_R = 0.20;
    const neuronGeo = new THREE.SphereGeometry(NEURON_BASE_R, 14, 14);
    const neuronMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.96 });
    const neuronMesh = new THREE.InstancedMesh(neuronGeo, neuronMat, allNodes.length);
    scene.add(neuronMesh);

    const haloGeo = new THREE.SphereGeometry(HALO_BASE_R, 12, 12);
    const haloMat = new THREE.MeshBasicMaterial({
      color: 0x22c55e,
      transparent: true,
      opacity: 0.26,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const haloMesh = new THREE.InstancedMesh(haloGeo, haloMat, allNodes.length);
    scene.add(haloMesh);

    // 2. Brighter Curved Connections
    const segs = 12;
    const linePos = new Float32Array(connections.length * segs * 2 * 3);
    let ptr = 0;
    for (let i = 0; i < connections.length; i++) {
      const pts = connections[i].curve.getPoints(segs);
      for (let s = 0; s < segs; s++) {
        linePos[ptr++] = pts[s].x;
        linePos[ptr++] = pts[s].y;
        linePos[ptr++] = pts[s].z;
        linePos[ptr++] = pts[s + 1].x;
        linePos[ptr++] = pts[s + 1].y;
        linePos[ptr++] = pts[s + 1].z;
      }
    }
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute("position", new THREE.BufferAttribute(linePos, 3));
    const lineMat = new THREE.LineBasicMaterial({
      color: 0x4ade80,
      transparent: true,
      opacity: 0.44,
    });
    const networkLines = new THREE.LineSegments(lineGeo, lineMat);
    scene.add(networkLines);

    // 3. Clearly Visible Traveling Light Pulses (bright core + soft glow halo, capped <= 28px)
    const PULSE_BASE_R = 0.068;
    const PULSE_HALO_R = 0.16;
    const pulseGeo = new THREE.SphereGeometry(PULSE_BASE_R, 10, 10);
    const pulseMat = new THREE.MeshBasicMaterial({ color: 0xecfdf5 });
    const pulseMesh = new THREE.InstancedMesh(pulseGeo, pulseMat, connections.length);
    scene.add(pulseMesh);

    const pulseHaloGeo = new THREE.SphereGeometry(PULSE_HALO_R, 10, 10);
    const pulseHaloMat = new THREE.MeshBasicMaterial({
      color: 0x22c55e,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const pulseHaloMesh = new THREE.InstancedMesh(pulseHaloGeo, pulseHaloMat, connections.length);
    scene.add(pulseHaloMesh);

    // 4. Portrait Particles for Encoding
    const particleTexture = createParticleTexture();
    let particlePoints = null;
    let particleGeo = null;
    let particleMat = null;

    const attachParticles = (data) => {
      if (!data || particlePoints) return;
      const positions = new Float32Array(data.startPos);
      const colors = new Float32Array(data.startColors);
      particleGeo = new THREE.BufferGeometry();
      particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      particleGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

      particleMat = new THREE.PointsMaterial({
        size: 0.055,
        map: particleTexture,
        vertexColors: true,
        transparent: true,
        opacity: 0.96,
        depthWrite: false,
        sizeAttenuation: true,
      });

      particlePoints = new THREE.Points(particleGeo, particleMat);
      particlePoints.frustumCulled = false;
      scene.add(particlePoints);
      lastEncodedP = -1;
    };

    if (particleData) attachParticles(particleData);
    else onParticlesReady = attachParticles;

    // 5. Subtle Side-Margin Neural Thread for Post-Projects -> Contact (kept away from center text)
    const threadGroup = new THREE.Group();
    const threadPts = [];
    for (let i = 0; i < 16; i++) {
      threadPts.push(new THREE.Vector3(4.3 + Math.sin(i * 1.1) * 0.25, 4.4 - i * 0.62, -2.5));
    }
    const threadCurve = new THREE.CatmullRomCurve3(threadPts);
    const threadLineGeo = new THREE.BufferGeometry().setFromPoints(threadCurve.getPoints(48));
    const threadLineMat = new THREE.LineBasicMaterial({
      color: 0x4ade80,
      transparent: true,
      opacity: 0.24,
    });
    threadGroup.add(new THREE.Line(threadLineGeo, threadLineMat));

    const threadNodeGeo = new THREE.SphereGeometry(0.045, 10, 10);
    const threadNodeMat = new THREE.MeshBasicMaterial({ color: 0x4ade80, transparent: true, opacity: 0.5 });
    const threadNodeMesh = new THREE.InstancedMesh(threadNodeGeo, threadNodeMat, threadPts.length);
    const dummy = new THREE.Object3D();
    threadPts.forEach((pt, idx) => {
      dummy.position.copy(pt);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      threadNodeMesh.setMatrixAt(idx, dummy.matrix);
    });
    threadNodeMesh.instanceMatrix.needsUpdate = true;
    threadGroup.add(threadNodeMesh);

    const threadPulseGeo = new THREE.SphereGeometry(0.075, 12, 12);
    const threadPulseMat = new THREE.MeshBasicMaterial({ color: 0xdcfce7 });
    const threadPulseMesh = new THREE.Mesh(threadPulseGeo, threadPulseMat);
    threadGroup.add(threadPulseMesh);
    threadGroup.visible = false;
    scene.add(threadGroup);

    const dimColor = new THREE.Color(0x3a4650);
    const activeColor = new THREE.Color(0x22c55e);
    const heroColor = new THREE.Color(0xbbf7d0);
    const tempColor = new THREE.Color();
    const tempVec = new THREE.Vector3();
    const projVec = new THREE.Vector3();
    const prOut = { sx: 0, sy: 0 };
    const nodeEnergies = new Float32Array(allNodes.length);

    const projectWebGL = (pos) => {
      projVec.copy(pos).project(camera);
      if (projVec.z > 1 || projVec.z < -1) return null;
      prOut.sx = (projVec.x * 0.5 + 0.5) * w;
      prOut.sy = (-projVec.y * 0.5 + 0.5) * h;
      return prOut;
    };

    function tick(time) {
      if (isTabHidden) {
        rafId = null;
        return;
      }
      rafId = requestAnimationFrame(tick);

      const stage = neuralState.stage;
      smoothEncP += (neuralState.encodingProgress - smoothEncP) * 0.18;
      smoothHidP += (neuralState.hiddenProgress - smoothHidP) * 0.18;
      smoothProjIdx += (neuralState.projectsFloatIdx - smoothProjIdx) * 0.18;
      smoothPostP += (neuralState.postProgress - smoothPostP) * 0.14;
      mouse.x += (mouse.tx - mouse.x) * 0.06;
      mouse.y += (mouse.ty - mouse.y) * 0.06;
      const tSec = time * 0.001;

      if (stage !== "hidden" && neuralState.onHiddenProject) {
        neuralState.onHiddenProject(0, 0, null, w, h);
      }

      const isPost = stage === "post" || stage === "contact";
      threadGroup.visible = isPost;
      neuronMesh.visible = !isPost && stage !== "hero";
      haloMesh.visible = !isPost && stage !== "hero";
      networkLines.visible = !isPost && stage !== "hero";
      pulseMesh.visible = stage === "hidden" || stage === "projects";
      pulseHaloMesh.visible = stage === "hidden" || stage === "projects";
      if (particlePoints) particlePoints.visible = stage === "encoding";

      if (isPost) {
        camera.position.set(mouse.x * 0.2, mouse.y * 0.15, 4.5);
        camera.lookAt(0, 0, -2.5);
        threadLineMat.opacity = stage === "contact" ? 0.34 : 0.22;
        const pulseT = (tSec * 0.18 + smoothPostP * 0.5) % 1;
        threadCurve.getPoint(pulseT, tempVec);
        threadPulseMesh.position.copy(tempVec);
        renderer.render(scene, camera);
        return;
      }

      if (stage === "hero") {
        // Keep hero completely clean behind portrait & intro text
        renderer.render(scene, camera);
        return;
      }

      if (stage === "encoding") {
        const p = smoothEncP;
        const camZ = THREE.MathUtils.lerp(6.2, -3.4, Math.pow(p, 1.12));
        camera.position.set(mouse.x, mouse.y, camZ);
        camera.lookAt(0, 0, INPUT_Z);

        if (particleData && particleGeo && particleMat && Math.abs(p - lastEncodedP) > 0.0004) {
          lastEncodedP = p;
          const posAttr = particleGeo.getAttribute("position");
          const colAttr = particleGeo.getAttribute("color");
          const { count, startPos, midOffset, targetPos, startColors, phases } = particleData;

          for (let i = 0; i < count; i++) {
            const i3 = i * 3;
            const localP = THREE.MathUtils.clamp((p - phases[i] * 0.18) / 0.82, 0, 1);
            const ease = localP * localP * (3 - 2 * localP);
            const arc = Math.sin(ease * Math.PI);

            posAttr.array[i3] = startPos[i3] + (targetPos[i3] - startPos[i3]) * ease + midOffset[i3] * arc;
            posAttr.array[i3 + 1] = startPos[i3 + 1] + (targetPos[i3 + 1] - startPos[i3 + 1]) * ease + midOffset[i3 + 1] * arc;
            posAttr.array[i3 + 2] = startPos[i3 + 2] + (targetPos[i3 + 2] - startPos[i3 + 2]) * ease + midOffset[i3 + 2] * arc * 0.35;

            const colorMix = THREE.MathUtils.clamp((localP - 0.15) / 0.65, 0, 1);
            colAttr.array[i3] = startColors[i3] + (0.133 - startColors[i3]) * colorMix;
            colAttr.array[i3 + 1] = startColors[i3 + 1] + (0.773 - startColors[i3 + 1]) * colorMix;
            colAttr.array[i3 + 2] = startColors[i3 + 2] + (0.369 - startColors[i3 + 2]) * colorMix;
          }
          posAttr.needsUpdate = true;
          colAttr.needsUpdate = true;
          particleMat.opacity = p > 0.88 ? THREE.MathUtils.lerp(0.96, 0.22, (p - 0.88) / 0.12) : 0.96;
        }

        const arrival = THREE.MathUtils.clamp((p - 0.55) / 0.4, 0, 1);
        lineMat.opacity = 0.16 + arrival * 0.28;

        for (let i = 0; i < allNodes.length; i++) {
          const n = allNodes[i];
          const isInput = n.layer === 0;
          const dz = camZ - n.pos.z;
          const nodePulse = isInput ? THREE.MathUtils.clamp(arrival * 1.25 - (i % 7) * 0.04, 0, 1) : 0;
          const coreScale = capScaleToPx(isInput ? 0.7 + nodePulse * 0.4 : 0.6, NEURON_BASE_R, 7.5, dz, h);
          const haloScale = nodePulse > 0.1
            ? capScaleToPx(coreScale * 1.8 * nodePulse, HALO_BASE_R, 19, dz, h)
            : 0.001;

          dummy.position.copy(n.pos);
          dummy.scale.setScalar(coreScale);
          dummy.updateMatrix();
          neuronMesh.setMatrixAt(i, dummy.matrix);
          tempColor.copy(dimColor).lerp(activeColor, nodePulse);
          neuronMesh.setColorAt(i, tempColor);

          dummy.scale.setScalar(haloScale);
          dummy.updateMatrix();
          haloMesh.setMatrixAt(i, dummy.matrix);
        }
        neuronMesh.instanceMatrix.needsUpdate = true;
        if (neuronMesh.instanceColor) neuronMesh.instanceColor.needsUpdate = true;
        haloMesh.instanceMatrix.needsUpdate = true;

        renderer.render(scene, camera);
        return;
      }

      if (stage === "hidden") {
        const p = smoothHidP;
        const camZ = getHiddenCameraZ(p);
        camera.position.set(
          mouse.x + Math.sin(p * Math.PI * 2) * 0.16,
          mouse.y + Math.cos(p * Math.PI * 1.5) * 0.09,
          camZ
        );
        camera.lookAt(mouse.x * 0.22, mouse.y * 0.22, camZ - 15);
        camera.updateMatrixWorld();

        lineMat.opacity = 0.46;
        nodeEnergies.fill(0);
        const waveLayer = p * 4.4;

        for (let i = 0; i < connections.length; i++) {
          const c = connections[i];
          const edgeProgress = waveLayer - c.fromLayer;
          const pulseT = THREE.MathUtils.clamp(edgeProgress * 1.05 - c.phase * 0.15, 0, 1);

          if (edgeProgress > -0.35 && edgeProgress < 1.45 && pulseT > 0.02 && pulseT < 0.99) {
            c.curve.getPoint(pulseT, tempVec);
            const pDz = camZ - tempVec.z;
            const pFade = pDz < 3.0 ? THREE.MathUtils.clamp((pDz - 1.2) / 1.8, 0.001, 1) : 1;
            const pCoreS = capScaleToPx(1.15 * pFade, PULSE_BASE_R, 4.5, pDz, h);
            const pHaloS = capScaleToPx(1.35 * pFade, PULSE_HALO_R, 14, pDz, h);

            dummy.position.copy(tempVec);
            dummy.scale.setScalar(pCoreS);
            dummy.updateMatrix();
            pulseMesh.setMatrixAt(i, dummy.matrix);

            dummy.scale.setScalar(pHaloS);
            dummy.updateMatrix();
            pulseHaloMesh.setMatrixAt(i, dummy.matrix);
          } else {
            dummy.position.set(0, 0, 999);
            dummy.scale.setScalar(0.001);
            dummy.updateMatrix();
            pulseMesh.setMatrixAt(i, dummy.matrix);
            pulseHaloMesh.setMatrixAt(i, dummy.matrix);
          }

          if (edgeProgress > -0.35 && pulseT > 0.65) {
            const arrEnergy = THREE.MathUtils.clamp((pulseT - 0.65) / 0.35, 0, 1);
            if (arrEnergy > nodeEnergies[c.toIdx]) nodeEnergies[c.toIdx] = arrEnergy;
          }
        }
        pulseMesh.instanceMatrix.needsUpdate = true;
        pulseHaloMesh.instanceMatrix.needsUpdate = true;

        for (let i = 0; i < allNodes.length; i++) {
          const n = allNodes[i];
          const dz = camZ - n.pos.z;
          // Dissolve cleanly before reaching camera so zero giant circles appear during transitions
          const nearFade = dz < 4.5 ? THREE.MathUtils.clamp((dz - 1.8) / 2.7, 0.001, 1) : 1;
          const layerDist = Math.abs(waveLayer - n.layer);
          const layerGlow = THREE.MathUtils.clamp(1 - layerDist / 0.85, 0, 1);
          const energy = Math.max(nodeEnergies[i], layerGlow * (n.isHero ? 1.0 : 0.72));
          const desiredCore = ((n.isHero ? 0.95 : 0.68) + energy * 0.28 + Math.sin(tSec * 2.4 + i) * 0.03 * energy) * nearFade;
          // Strict on-screen caps: core radius <= 7.5px (15px dia), halo radius <= 20px (40px total dia!)
          const coreScale = capScaleToPx(desiredCore, NEURON_BASE_R, n.isHero ? 7.5 : 5.0, dz, h);
          const haloScale = energy > 0.12 && nearFade > 0.05
            ? capScaleToPx(desiredCore * (n.isHero ? 2.1 : 1.5) * energy, HALO_BASE_R, 20, dz, h)
            : 0.001;

          dummy.position.copy(n.pos);
          dummy.scale.setScalar(coreScale);
          dummy.updateMatrix();
          neuronMesh.setMatrixAt(i, dummy.matrix);

          tempColor.copy(dimColor).lerp(n.isHero ? heroColor : activeColor, energy);
          neuronMesh.setColorAt(i, tempColor);

          dummy.scale.setScalar(haloScale);
          dummy.updateMatrix();
          haloMesh.setMatrixAt(i, dummy.matrix);
        }
        neuronMesh.instanceMatrix.needsUpdate = true;
        if (neuronMesh.instanceColor) neuronMesh.instanceColor.needsUpdate = true;
        haloMesh.instanceMatrix.needsUpdate = true;

        renderer.render(scene, camera);

        if (neuralState.onHiddenProject) {
          const st = getActiveLayerState(p);
          neuralState.onHiddenProject(st.idx, st.opacity, projectWebGL, w, h, heroNodeIndices, allNodes);
        }
        return;
      }

      if (stage === "projects") {
        const fIdx = smoothProjIdx;
        const camZ = -75.5 - fIdx * 0.75;
        camera.position.set(mouse.x * 0.25, mouse.y * 0.18, camZ);
        camera.lookAt(0, 0.5, -85.5);

        lineMat.opacity = 0.34;

        for (let i = 0; i < allNodes.length; i++) {
          const n = allNodes[i];
          if (n.isOutput) {
            const outSlot = outputNodeIndices.indexOf(i);
            const active = Math.max(0, 1 - Math.abs(fIdx - outSlot));
            const pos = projOutPositions[outSlot];
            const dz = camZ - pos.z;
            const coreScale = capScaleToPx(0.8 + active * 0.5, NEURON_BASE_R, 7.5, dz, h);
            const haloScale = active > 0.08
              ? capScaleToPx((1.4 + active * 1.1), HALO_BASE_R, 20, dz, h)
              : 0.001;

            dummy.position.copy(pos);
            dummy.scale.setScalar(coreScale);
            dummy.updateMatrix();
            neuronMesh.setMatrixAt(i, dummy.matrix);
            tempColor.copy(dimColor).lerp(heroColor, active);
            neuronMesh.setColorAt(i, tempColor);

            dummy.scale.setScalar(haloScale);
            dummy.updateMatrix();
            haloMesh.setMatrixAt(i, dummy.matrix);
          } else {
            dummy.position.copy(n.pos);
            dummy.scale.setScalar(0.001);
            dummy.updateMatrix();
            neuronMesh.setMatrixAt(i, dummy.matrix);
            haloMesh.setMatrixAt(i, dummy.matrix);
          }
        }
        neuronMesh.instanceMatrix.needsUpdate = true;
        if (neuronMesh.instanceColor) neuronMesh.instanceColor.needsUpdate = true;
        haloMesh.instanceMatrix.needsUpdate = true;

        for (let i = 0; i < connections.length; i++) {
          const c = connections[i];
          if (c.toLayer === 5) {
            const outSlot = outputNodeIndices.indexOf(c.toIdx);
            const active = Math.max(0, 1 - Math.abs(fIdx - outSlot));
            if (active > 0.2) {
              const pulseT = (tSec * 0.45 + c.phase) % 1;
              c.curve.getPoint(pulseT, tempVec);
              const pDz = camZ - tempVec.z;
              dummy.position.copy(tempVec);
              dummy.scale.setScalar(capScaleToPx(active, PULSE_BASE_R, 4.5, pDz, h));
              dummy.updateMatrix();
              pulseMesh.setMatrixAt(i, dummy.matrix);
              dummy.scale.setScalar(capScaleToPx(active * 1.2, PULSE_HALO_R, 14, pDz, h));
              dummy.updateMatrix();
              pulseHaloMesh.setMatrixAt(i, dummy.matrix);
            } else {
              dummy.position.set(0, 0, 999);
              dummy.scale.setScalar(0.001);
              dummy.updateMatrix();
              pulseMesh.setMatrixAt(i, dummy.matrix);
              pulseHaloMesh.setMatrixAt(i, dummy.matrix);
            }
          } else {
            dummy.position.set(0, 0, 999);
            dummy.scale.setScalar(0.001);
            dummy.updateMatrix();
            pulseMesh.setMatrixAt(i, dummy.matrix);
            pulseHaloMesh.setMatrixAt(i, dummy.matrix);
          }
        }
        pulseMesh.instanceMatrix.needsUpdate = true;
        pulseHaloMesh.instanceMatrix.needsUpdate = true;

        renderer.render(scene, camera);
      }
    }

    rafId = requestAnimationFrame(tick);

    return () => {
      document.removeEventListener("visibilitychange", onVisChange);
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", syncWebGLSize);
      neuronGeo.dispose();
      neuronMat.dispose();
      haloGeo.dispose();
      haloMat.dispose();
      lineGeo.dispose();
      lineMat.dispose();
      pulseGeo.dispose();
      pulseMat.dispose();
      pulseHaloGeo.dispose();
      pulseHaloMat.dispose();
      threadLineGeo.dispose();
      threadLineMat.dispose();
      threadNodeGeo.dispose();
      threadNodeMat.dispose();
      threadPulseGeo.dispose();
      threadPulseMat.dispose();
      particleTexture.dispose();
      if (particleGeo) particleGeo.dispose();
      if (particleMat) particleMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement);
    };
  }, [disabled]);

  if (disabled) return null;

  return (
    <div
      ref={hostRef}
      className="neural-canvas-fixed"
      aria-hidden="true"
    />
  );
}

export default NeuralCanvas;
