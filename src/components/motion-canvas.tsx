"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import { gsap } from "gsap";
import * as THREE from "three";
import { BirthdayCake3D, Envelope3D, GardenEnvironment } from "@/components/scene-objects";

type MotionCanvasProps = { scene: number; onReady?: () => void };

function makeMoonTextures() {
  const width = 1024;
  const height = 512;
  const color = new Uint8Array(width * height * 4);
  const relief = new Uint8Array(width * height * 4);
  const maria = [
    { u: .19, v: .36, rx: .055, ry: .072, shade: 27 }, // Imbrium
    { u: .28, v: .37, rx: .033, ry: .038, shade: 23 }, // Serenitatis
    { u: .32, v: .45, rx: .044, ry: .052, shade: 25 }, // Tranquillitatis
    { u: .37, v: .43, rx: .021, ry: .031, shade: 22 }, // Crisium
    { u: .38, v: .53, rx: .050, ry: .062, shade: 26 }, // Fecunditatis
    { u: .28, v: .59, rx: .033, ry: .039, shade: 24 }, // Nectaris
    { u: .19, v: .58, rx: .052, ry: .050, shade: 24 }, // Nubium
    { u: .14, v: .61, rx: .038, ry: .035, shade: 26 }, // Humorum
    { u: .09, v: .48, rx: .082, ry: .17, shade: 23 }, // Oceanus Procellarum
    { u: .48, v: .29, rx: .067, ry: .083, shade: 21 }, // Frigoris
  ];
  const putRelief = (x: number, y: number, value: number) => {
    const p = (y * width + x) * 4;
    const b = Math.max(0, Math.min(255, Math.round(value)));
    relief[p] = relief[p + 1] = relief[p + 2] = b;
    relief[p + 3] = 255;
  };
  for (let y = 0; y < height; y += 1) {
    const v = y / height;
    for (let x = 0; x < width; x += 1) {
      const u = x / width;
      const noise = Math.sin(x * .076 + Math.sin(y * .039)) * 4 + Math.sin(x * .019 + y * .061) * 5;
      let tone = 183 + noise;
      for (const basin of maria) {
        const du = Math.min(Math.abs(u - basin.u), 1 - Math.abs(u - basin.u)) * Math.cos((v - basin.v) * Math.PI);
        const d = Math.hypot(du / basin.rx, (v - basin.v) / basin.ry);
        if (d < 1.18) {
          const edge = Math.max(0, Math.min(1, (1.08 - d) / .22));
          tone -= basin.shade * edge * edge * (3 - 2 * edge);
        }
      }
      const p = (y * width + x) * 4;
      color[p] = Math.max(0, Math.min(255, Math.round(tone * 1.015)));
      color[p + 1] = Math.max(0, Math.min(255, Math.round(tone * .995)));
      color[p + 2] = Math.max(0, Math.min(255, Math.round(tone * .96)));
      color[p + 3] = 255;
      putRelief(x, y, 137 + noise * 1.5);
    }
  }

  let seed = 407;
  const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const craters = [
    { u: .25, v: .72, r: .026, strength: 48 }, // Tycho
    { u: .18, v: .43, r: .018, strength: 38 }, // Copernicus
    { u: .285, v: .50, r: .014, strength: 31 },
    { u: .16, v: .33, r: .012, strength: 28 },
    ...Array.from({ length: 190 }, () => ({ u: random(), v: .12 + random() * .76, r: .0028 + random() ** 2 * .012, strength: 16 + random() * 25 })),
  ];
  for (const crater of craters) {
    const cx = Math.round(crater.u * width);
    const cy = Math.round(crater.v * height);
    const rx = Math.max(3, Math.round(crater.r * width));
    const ry = Math.max(2, Math.round(crater.r * height * .68));
    for (let py = Math.max(0, cy - ry * 2); py < Math.min(height, cy + ry * 2); py += 1) {
      for (let px = Math.max(0, cx - rx * 2); px < Math.min(width, cx + rx * 2); px += 1) {
        const dx = (px - cx) / rx;
        const dy = (py - cy) / ry;
        const d = Math.hypot(dx, dy);
        if (d >= 1.7) continue;
        const bowl = Math.max(0, 1 - d);
        const rim = Math.exp(-(((d - 1.02) * 9) ** 2));
        const rays = crater.strength > 40 ? Math.max(0, Math.cos(Math.atan2(dy, dx) * 7)) * Math.max(0, 1 - d / 1.8) : 0;
        const p = (py * width + px) * 4;
        const delta = -bowl * crater.strength * .28 + rim * crater.strength * .55 + rays * crater.strength * .16;
        for (let channel = 0; channel < 3; channel += 1) color[p + channel] = Math.max(0, Math.min(255, color[p + channel] + delta));
        putRelief(px, py, relief[p] - bowl * crater.strength + rim * crater.strength * .72);
      }
    }
  }
  const makeTexture = (data: Uint8Array, colorSpace: THREE.ColorSpace) => {
    const texture = new THREE.DataTexture(data, width, height, THREE.RGBAFormat);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    texture.generateMipmaps = true;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.colorSpace = colorSpace;
    texture.anisotropy = 4;
    texture.needsUpdate = true;
    return texture;
  };
  return { color: makeTexture(color, THREE.SRGBColorSpace), relief: makeTexture(relief, THREE.NoColorSpace) };
}

function Moon({ scene }: { scene: number }) {
  const group = useRef<THREE.Group>(null);
  const textures = useMemo(() => makeMoonTextures(), []);
  useEffect(() => () => { textures.color.dispose(); textures.relief.dispose(); }, [textures]);
  const { viewport } = useThree();
  const scale = Math.min(0.9, viewport.width * 0.095, viewport.height * 0.1);
  const x = viewport.width * 0.31;
  const y = viewport.height * 0.24;
  const halo = useMemo(() => new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color("#e8bd7c") } },
    vertexShader: `varying vec3 vNormal; varying vec3 vView; void main(){vNormal=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.0);vView=-mv.xyz;gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `uniform vec3 uColor;varying vec3 vNormal;varying vec3 vView;void main(){float rim=pow(1.0-max(dot(normalize(vNormal),normalize(vView)),0.0),2.35);gl_FragColor=vec4(uColor, rim*.30);}`,
    transparent: true,
    side: THREE.BackSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  }), []);
  useEffect(() => () => halo.dispose(), [halo]);
  const dragging = useRef(false);

  useFrame(({ clock }) => {
    if (!group.current || dragging.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    group.current.rotation.y += 0.0007;
    group.current.position.y = y + Math.sin(clock.elapsedTime * 0.16) * 0.045;
  });

  return <group ref={group} position={[x, y, -2.2]} scale={scene === 6 ? scale * 0.88 : scale}
    onPointerDown={(event) => { event.stopPropagation(); dragging.current = true; const canvas = event.nativeEvent.target; if (canvas instanceof Element) canvas.setPointerCapture(event.nativeEvent.pointerId); document.body.style.cursor = "grabbing"; }}
    onPointerMove={(event) => { if (!dragging.current || !group.current) return; event.stopPropagation(); group.current.rotation.y += event.movementX * 0.008; group.current.rotation.x = THREE.MathUtils.clamp(group.current.rotation.x + event.movementY * 0.008, -Math.PI, Math.PI); }}
    onPointerUp={(event) => { dragging.current = false; const canvas = event.nativeEvent.target; if (canvas instanceof Element && canvas.hasPointerCapture(event.nativeEvent.pointerId)) canvas.releasePointerCapture(event.nativeEvent.pointerId); document.body.style.cursor = ""; }}
    onPointerCancel={() => { dragging.current = false; document.body.style.cursor = ""; }}>
    <mesh>
      <sphereGeometry args={[1, 160, 128]} />
      <meshStandardMaterial map={textures.color} color="#f3eee4" roughness={0.98} metalness={0} bumpMap={textures.relief} bumpScale={0.11} displacementMap={textures.relief} displacementScale={0.012} emissive="#504538" emissiveIntensity={0.035} />
    </mesh>
    <mesh scale={1.055} material={halo}>
      <sphereGeometry args={[1, 56, 40]} />
    </mesh>
    <mesh scale={1.085}>
      <sphereGeometry args={[1, 36, 28]} />
      <meshBasicMaterial color="#e7c48d" transparent opacity={0.032} side={THREE.BackSide} depthWrite={false} blending={THREE.AdditiveBlending} />
    </mesh>
  </group>;
}

function StarField({ animated }: { animated: boolean }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const initialized = useRef(false);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const { viewport } = useThree();
  const reducedMotion = useThree((state) => state.frameloop === "demand");
  const stars = useMemo(() => {
    const sample = (index: number, channel: number) => {
      const raw = Math.sin((index + 1) * 12.9898 + channel * 78.233) * 43758.5453;
      return raw - Math.floor(raw);
    };
    return Array.from({ length: 120 }, (_, i) => ({ x: sample(i, 1), y: sample(i, 2), z: sample(i, 3), size: i % 19 === 0 ? 0.024 : 0.004 + sample(i, 4) * 0.009, speed: 0.003 + sample(i, 5) * 0.006, phase: sample(i, 6) * Math.PI * 2 }));
  }, []);

  useFrame(({ clock }) => {
    if (!mesh.current) return;
    if (initialized.current && !animated) return;
    const time = animated && !reducedMotion ? clock.elapsedTime : 0;
    stars.forEach((star, i) => {
      const x = (star.x - 0.5) * viewport.width;
      const y = ((star.y + time * star.speed) % 1 - 0.5) * viewport.height;
      dummy.position.set(x, y, -1.2 - star.z * 5.4);
      const pulse = 0.72 + 0.28 * Math.sin(time * 0.7 + star.phase);
      dummy.scale.setScalar(star.size * pulse);
      dummy.updateMatrix();
      mesh.current!.setMatrixAt(i, dummy.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
    initialized.current = true;
  });

  return <instancedMesh ref={mesh} args={[undefined, undefined, stars.length]} frustumCulled={false}>
    <sphereGeometry args={[1, 5, 4]} />
    <meshBasicMaterial color="#f9e8c7" transparent opacity={0.78} depthWrite={false} toneMapped={false} />
  </instancedMesh>;
}

function Aurora() {
  const material = useRef<THREE.ShaderMaterial>(null);
  const reducedMotion = useThree((state) => state.frameloop === "demand");
  useFrame(({ clock }) => {
    if (material.current && !reducedMotion) {
      material.current.uniforms.uTime.value = clock.elapsedTime;
    }
  });
  const shader = useMemo(() => ({
    uniforms: { uTime: { value: 0 } },
    vertexShader: `varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
    fragmentShader: `uniform float uTime; varying vec2 vUv; void main(){float flow=uTime*.035;float a=.39+sin(vUv.x*4.2+flow)*.07;float b=.29+sin(vUv.x*2.8-flow*.7)*.085;float g=exp(-pow((vUv.y-a)/.14,2.0))*.19+exp(-pow((vUv.y-b)/.18,2.0))*.12;float edge=smoothstep(0.0,.18,vUv.y)*(1.0-smoothstep(.76,.95,vUv.y));vec3 lavender=vec3(.24,.19,.42);vec3 blush=vec3(.40,.22,.36);gl_FragColor=vec4(mix(lavender,blush,.35+.2*sin(vUv.x*3.0+flow)),g*edge);}`,
  }), []);
  return <mesh position={[0, 0, -7]}>
    <planeGeometry args={[26, 16]} />
    <shaderMaterial ref={material} args={[shader]} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
  </mesh>;
}

function CameraChoreography({ scene }: { scene: number }) {
  const { camera, invalidate } = useThree();
  useEffect(() => {
    const positions = [[0, 0, 8.2], [0.18, -0.12, 7.7], [-0.12, 0.22, 8.8], [0, -0.12, 7.3], [0.1, 0.05, 8.1], [0, 0, 8.2], [0, 0.18, 8.7]];
    const target = positions[scene] ?? positions[0];
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      camera.position.set(target[0], target[1], target[2]);
      camera.lookAt(0, 0, -0.8);
      invalidate();
      return;
    }
    const tween = gsap.to(camera.position, {
      x: target[0], y: target[1], z: target[2], duration: scene === 6 ? 1.9 : 1.3,
      ease: "power3.inOut", onUpdate: () => { camera.lookAt(0, 0, -0.8); invalidate(); },
    });
    return () => { tween.kill(); };
  }, [camera, invalidate, scene]);
  return null;
}

function SceneAtmosphere({ scene, invitationOpen, extinguished }: { scene: number; invitationOpen: boolean; extinguished: boolean[] }) {
  const { viewport, pointer } = useThree();
  const parallax = useRef<THREE.Group>(null);
  const reducedMotion = useThree((state) => state.frameloop === "demand");
  useFrame((_, delta) => {
    if (!parallax.current || reducedMotion) return;
    const factor = Math.min(delta * 0.55, 0.04);
    parallax.current.position.x += (pointer.x * 0.12 - parallax.current.position.x) * factor;
    parallax.current.position.y += (pointer.y * 0.07 - parallax.current.position.y) * factor;
  });
  return <group ref={parallax}>
    <Aurora />
    <StarField animated={scene === 0 || scene === 5 || scene === 6} />
    <Moon scene={scene} />
    {scene === 1 && <Envelope3D opened={invitationOpen} />}
    {scene === 3 && <BirthdayCake3D extinguished={extinguished} scale={Math.max(0.62, Math.min(0.88, viewport.width * 0.09))} />}
    {scene === 2 && <GardenEnvironment width={viewport.width} height={viewport.height} />}
  </group>;
}

export default function MotionCanvas({ scene, invitationOpen, extinguished, onReady }: MotionCanvasProps & { invitationOpen: boolean; extinguished: boolean[] }) {
  const [reducedMotion, setReducedMotion] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return <Canvas
    className="motion-canvas"
    style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
    camera={{ position: [0, 0, 8.2], fov: 38, near: 0.1, far: 50 }}
    dpr={[1, 1.2]}
    frameloop={reducedMotion || scene === 2 || scene === 4 ? "demand" : "always"}
    gl={{ alpha: true, antialias: false, powerPreference: "low-power", stencil: false }}
    fallback={<span aria-hidden="true" />}
    onCreated={onReady ? () => onReady() : undefined}
  >
    <ambientLight intensity={0.72} color="#c7bce2" />
    <hemisphereLight args={["#d1c8df", "#42364c", 0.9]} />
    <directionalLight position={[-3.4, 5.2, 4.5]} color="#f4dfbb" intensity={1.7} />
    <pointLight position={[1.6, 1.4, -0.1]} color="#f5d994" intensity={0.85} distance={7} decay={2} />
    <CameraChoreography scene={scene} />
    <SceneAtmosphere scene={scene} invitationOpen={invitationOpen} extinguished={extinguished} />
  </Canvas>;
}
