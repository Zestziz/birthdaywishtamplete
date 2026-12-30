"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

type MotionCanvasProps = { scene: number };

const auroraVertex = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const auroraFragment = `
  uniform float uTime;
  uniform float uScene;
  varying vec2 vUv;
  void main() {
    float motion = uTime * 0.045;
    float lineA = 0.40 + sin(vUv.x * 5.0 + motion) * 0.055;
    float lineB = 0.30 + sin(vUv.x * 3.2 - motion * 0.8) * 0.07;
    float bandA = exp(-pow((vUv.y - lineA) / 0.12, 2.0));
    float bandB = exp(-pow((vUv.y - lineB) / 0.17, 2.0));
    float edge = smoothstep(0.0, 0.22, vUv.y) * (1.0 - smoothstep(0.77, 0.96, vUv.y));
    float garden = 1.0 - smoothstep(1.6, 2.5, abs(uScene - 2.0));
    float finale = smoothstep(4.4, 5.0, uScene);
    vec3 lavender = vec3(0.30, 0.24, 0.49);
    vec3 blush = vec3(0.48, 0.26, 0.43);
    vec3 gold = vec3(0.52, 0.39, 0.19);
    float strength = (bandA * 0.27 + bandB * 0.17) * edge;
    strength *= mix(0.48, 1.25, max(garden, finale));
    vec3 color = mix(lavender, blush, 0.34 + 0.20 * sin(vUv.x * 4.0 + motion));
    color = mix(color, gold, finale * 0.58);
    gl_FragColor = vec4(color, strength);
  }
`;

const particleVertex = `
  uniform float uTime;
  uniform float uScene;
  attribute float aSize;
  attribute float aSpeed;
  attribute float aPhase;
  attribute float aTone;
  varying float vAlpha;
  varying float vTone;
  void main() {
    vec3 point = position;
    point.y = mod(point.y + uTime * aSpeed + 1.0, 2.0) - 1.0;
    point.x += sin(uTime * 0.11 + aPhase) * 0.018;
    vec4 viewPosition = modelViewMatrix * vec4(point, 1.0);
    gl_Position = projectionMatrix * viewPosition;
    gl_PointSize = aSize * (0.88 + 0.12 * sin(uTime * 0.8 + aPhase));
    vAlpha = 0.34 + 0.48 * (0.5 + 0.5 * sin(uTime * 0.46 + aPhase));
    vTone = clamp(aTone + smoothstep(4.4, 5.0, uScene) * 0.35, 0.0, 1.0);
  }
`;

const particleFragment = `
  varying float vAlpha;
  varying float vTone;
  void main() {
    float d = length(gl_PointCoord - vec2(0.5)) * 2.0;
    float halo = exp(-d * 4.8) * 0.58;
    float core = 1.0 - smoothstep(0.04, 0.34, d);
    vec3 lavender = vec3(0.70, 0.60, 0.91);
    vec3 gold = vec3(1.0, 0.82, 0.48);
    vec3 color = mix(lavender, gold, vTone);
    gl_FragColor = vec4(color, (halo + core * 0.56) * vAlpha);
  }
`;

export default function MotionCanvas({ scene }: MotionCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef(scene);

  useEffect(() => { sceneRef.current = scene; }, [scene]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: "low-power" });
    } catch {
      return;
    }

    const host = canvas.parentElement;
    if (!host) { renderer.dispose(); return; }

    const scene3d = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 4);
    camera.position.z = 1;
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));

    const aurora = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uScene: { value: sceneRef.current } },
      vertexShader: auroraVertex,
      fragmentShader: auroraFragment,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const auroraPlane = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), aurora);
    auroraPlane.position.z = -0.35;
    scene3d.add(auroraPlane);

    const count = 420;
    const normalizedX = new Float32Array(count);
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const speeds = new Float32Array(count);
    const phases = new Float32Array(count);
    const tones = new Float32Array(count);
    let seed = 1729;
    const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    for (let i = 0; i < count; i += 1) {
      normalizedX[i] = random() * 2 - 1;
      positions[i * 3 + 1] = random() * 2 - 1;
      positions[i * 3 + 2] = random() * 0.16;
      sizes[i] = 1.05 + random() * 3.0;
      speeds[i] = 0.004 + random() * 0.012;
      phases[i] = random() * Math.PI * 2;
      tones[i] = random();
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    geometry.setAttribute("aSpeed", new THREE.BufferAttribute(speeds, 1));
    geometry.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
    geometry.setAttribute("aTone", new THREE.BufferAttribute(tones, 1));
    const particles = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uScene: { value: sceneRef.current } },
      vertexShader: particleVertex,
      fragmentShader: particleFragment,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    scene3d.add(new THREE.Points(geometry, particles));

    const resize = () => {
      const width = Math.max(1, host.clientWidth);
      const height = Math.max(1, host.clientHeight);
      const aspect = width / height;
      camera.left = -aspect;
      camera.right = aspect;
      camera.top = 1;
      camera.bottom = -1;
      camera.updateProjectionMatrix();
      auroraPlane.scale.x = aspect;
      for (let i = 0; i < count; i += 1) positions[i * 3] = normalizedX[i] * aspect;
      geometry.attributes.position.needsUpdate = true;
      renderer.setSize(width, height, false);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    resize();

    let pointerX = 0;
    let pointerY = 0;
    const onPointerMove = (event: PointerEvent) => {
      pointerX = (event.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      pointerY = (event.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let lastRender = 0;
    const render = (now: number) => {
      if (!reducedMotion) frame = window.requestAnimationFrame(render);
      if (!reducedMotion && now - lastRender < 33) return;
      lastRender = now;
      const time = reducedMotion ? 0 : now * 0.001;
      aurora.uniforms.uTime.value = time;
      particles.uniforms.uTime.value = time;
      aurora.uniforms.uScene.value = sceneRef.current;
      particles.uniforms.uScene.value = sceneRef.current;
      if (!reducedMotion) {
        camera.position.x += (pointerX * 0.025 - camera.position.x) * 0.035;
        camera.position.y += (-pointerY * 0.018 - camera.position.y) * 0.035;
      }
      renderer.render(scene3d, camera);
    };
    frame = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      geometry.dispose();
      particles.dispose();
      (auroraPlane.geometry as THREE.BufferGeometry).dispose();
      aurora.dispose();
      renderer.dispose();
    };
  }, []);

  return <canvas ref={canvasRef} className="motion-canvas" aria-hidden="true" />;
}
