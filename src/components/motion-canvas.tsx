"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import { gsap } from "gsap";
import * as THREE from "three";
import { BirthdayCake3D, Envelope3D, GardenEnvironment } from "@/components/scene-objects";

type MotionCanvasProps = { scene: number; onReady?: () => void };

function makeMoonRelief() {
  const size = 256;
  const data = new Uint8Array(size * size * 4);
  let seed = 407;
  const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const craters = Array.from({ length: 58 }, () => ({ u: random(), v: random(), radius: 0.006 + random() * 0.025, depth: 12 + random() * 34 }));
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const u = x / size;
      const v = y / size;
      let relief = 128 + Math.sin(u * 42 + Math.sin(v * 19)) * 5 + Math.cos(v * 51) * 4;
      for (const crater of craters) {
        const dx = Math.min(Math.abs(u - crater.u), 1 - Math.abs(u - crater.u)) * Math.cos((v - crater.v) * Math.PI);
        const dy = v - crater.v;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const radius = crater.radius;
        if (distance < radius * 1.45) {
          const bowl = Math.max(0, 1 - distance / radius);
          const rim = Math.exp(-Math.pow((distance / radius - 1.03) * 11, 2));
          relief -= bowl * crater.depth * 0.46;
          relief += rim * crater.depth * 0.25;
        }
      }
      const index = (y * size + x) * 4;
      data[index] = data[index + 1] = data[index + 2] = Math.max(72, Math.min(206, relief));
      data[index + 3] = 255;
    }
  }
  const texture = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function Moon({ scene }: { scene: number }) {
  const group = useRef<THREE.Group>(null);
  const relief = useMemo(() => makeMoonRelief(), []);
  useEffect(() => () => relief.dispose(), [relief]);
  const { viewport } = useThree();
  const scale = Math.min(0.92, viewport.height * 0.145);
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

  useFrame(({ clock }) => {
    if (!group.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    group.current.rotation.y = Math.sin(clock.elapsedTime * 0.07) * 0.055;
    group.current.position.y = y + Math.sin(clock.elapsedTime * 0.16) * 0.045;
  });

  return <group ref={group} position={[x, y, -2.2]} scale={scene === 5 ? scale * 0.88 : scale}>
    <mesh>
      <sphereGeometry args={[1, 88, 72]} />
      <meshStandardMaterial color="#eee4cf" roughness={0.92} metalness={0.015} bumpMap={relief} bumpScale={0.18} displacementMap={relief} displacementScale={0.025} emissive="#b89a71" emissiveIntensity={0.16} />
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

function StarField() {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const { viewport } = useThree();
  const reducedMotion = useThree((state) => state.frameloop === "demand");
  const stars = useMemo(() => {
    const sample = (index: number, channel: number) => {
      const raw = Math.sin((index + 1) * 12.9898 + channel * 78.233) * 43758.5453;
      return raw - Math.floor(raw);
    };
    return Array.from({ length: 280 }, (_, i) => ({ x: sample(i, 1), y: sample(i, 2), z: sample(i, 3), size: i % 23 === 0 ? 0.024 : 0.0035 + sample(i, 4) * 0.011, speed: 0.003 + sample(i, 5) * 0.006, phase: sample(i, 6) * Math.PI * 2 }));
  }, []);

  useFrame(({ clock }) => {
    if (!mesh.current) return;
    const time = reducedMotion ? 0 : clock.elapsedTime;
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
    const positions = [[0, 0, 8.2], [0.18, -0.12, 7.7], [-0.12, 0.22, 8.8], [0, -0.12, 7.3], [0.1, 0.05, 8.1], [0, 0.18, 8.7]];
    const target = positions[scene] ?? positions[0];
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      camera.position.set(target[0], target[1], target[2]);
      camera.lookAt(0, 0, -0.8);
      invalidate();
      return;
    }
    const tween = gsap.to(camera.position, {
      x: target[0], y: target[1], z: target[2], duration: scene === 5 ? 1.9 : 1.3,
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
    <StarField />
    {(scene === 0 || scene === 5) && <Moon scene={scene} />}
    {scene === 1 && <Envelope3D opened={invitationOpen} />}
    {scene === 3 && <BirthdayCake3D extinguished={extinguished} />}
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
    dpr={[1, 1.4]}
    frameloop={reducedMotion ? "demand" : "always"}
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
