"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

function panel(points: [number, number][]) {
  const shape = new THREE.Shape();
  points.forEach(([x, y], i) => i === 0 ? shape.moveTo(x, y) : shape.lineTo(x, y));
  shape.closePath();
  return shape;
}

export function Envelope3D({ opened }: { opened: boolean }) {
  const group = useRef<THREE.Group>(null);
  const flap = useRef<THREE.Group>(null);
  const insert = useRef<THREE.Mesh>(null);
  const { top, bottom, left, right } = useMemo(() => ({
    top: panel([[-1.28, 0], [1.28, 0], [0, -0.83]]),
    bottom: panel([[-1.29, -0.8], [1.29, -0.8], [0, 0.12]]),
    left: panel([[-1.28, -0.8], [-1.28, 0.8], [0, 0.03]]),
    right: panel([[1.28, -0.8], [1.28, 0.8], [0, 0.03]]),
  }), []);
  const reducedMotion = useMemo(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);

  useFrame((state, delta) => {
    if (group.current && !reducedMotion) {
      group.current.position.y = -0.82 + Math.sin(state.clock.elapsedTime * 0.45) * 0.035;
      group.current.rotation.y = Math.sin(state.pointer.x * 0.16) * 0.055;
    }
    if (flap.current) {
      const target = opened ? Math.PI * 0.9 : 0;
      flap.current.rotation.x = reducedMotion ? target : THREE.MathUtils.damp(flap.current.rotation.x, target, 3.6, delta);
    }
    if (insert.current) {
      const target = opened ? 0.83 : 0.1;
      insert.current.position.y = reducedMotion ? target : THREE.MathUtils.damp(insert.current.position.y, target, 3.3, delta);
    }
  });

  return <group ref={group} position={[0, -1.55, 0.15]} scale={0.72}>
    <mesh castShadow receiveShadow>
      <boxGeometry args={[2.62, 1.65, 0.13]} />
      <meshPhysicalMaterial color="#77637f" roughness={0.48} metalness={0.11} clearcoat={0.28} clearcoatRoughness={0.38} />
    </mesh>
    <mesh position={[0, 0, 0.071]}>
      <shapeGeometry args={[bottom]} />
      <meshStandardMaterial color="#a78898" roughness={0.58} metalness={0.08} side={THREE.DoubleSide} />
    </mesh>
    <mesh position={[0, 0, 0.079]}>
      <shapeGeometry args={[left]} />
      <meshStandardMaterial color="#8e768d" roughness={0.62} metalness={0.08} side={THREE.DoubleSide} />
    </mesh>
    <mesh position={[0, 0, 0.083]}>
      <shapeGeometry args={[right]} />
      <meshStandardMaterial color="#9b8192" roughness={0.58} metalness={0.1} side={THREE.DoubleSide} />
    </mesh>
    <mesh ref={insert} position={[0, 0.1, 0.092]} castShadow>
      <boxGeometry args={[2.12, 1.16, 0.045]} />
      <meshStandardMaterial color="#eadfc9" roughness={0.9} />
    </mesh>
    <group ref={flap} position={[0, 0.81, 0.09]}>
      <mesh castShadow>
        <shapeGeometry args={[top]} />
        <meshPhysicalMaterial color="#b49aaa" roughness={0.43} metalness={0.18} clearcoat={0.38} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, -0.22, 0.008]}>
        <torusGeometry args={[0.125, 0.012, 8, 32]} />
        <meshStandardMaterial color="#d8bc7f" metalness={0.72} roughness={0.28} />
      </mesh>
    </group>
    <mesh position={[0, -0.06, 0.105]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.145, 0.145, 0.045, 40]} />
      <meshPhysicalMaterial color="#c5a76d" metalness={0.74} roughness={0.29} clearcoat={0.34} />
    </mesh>
    <mesh position={[0, -0.06, 0.134]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.095, 0.008, 8, 40]} />
      <meshStandardMaterial color="#f4dfae" metalness={0.74} roughness={0.24} />
    </mesh>
  </group>;
}

export function BirthdayCake3D({ extinguished, scale }: { extinguished: boolean[]; scale: number }) {
  const flames = useRef<Array<THREE.Group | null>>([]);
  const flameLights = useRef<Array<THREE.PointLight | null>>([]);
  const extinguishedAt = useRef<Array<number | null>>([]);
  const group = useRef<THREE.Group>(null);
  const reducedMotion = useMemo(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);
  useFrame((state) => {
    if (group.current && !reducedMotion) group.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.18) * 0.035;
    flames.current.forEach((flame, i) => {
      if (!flame) return;
      if (extinguished[i]) {
        if (extinguishedAt.current[i] == null) extinguishedAt.current[i] = state.clock.elapsedTime;
        const progress = reducedMotion ? 1 : THREE.MathUtils.clamp((state.clock.elapsedTime - extinguishedAt.current[i]!) / 0.42, 0, 1);
        flame.scale.setScalar(Math.max(0.001, 1 - progress));
        flame.visible = progress < 1;
        if (flameLights.current[i]) flameLights.current[i]!.intensity = 0.7 * (1 - progress);
      } else {
        extinguishedAt.current[i] = null;
        flame.visible = true;
        const pulse = reducedMotion ? 1 : 0.94 + 0.06 * Math.sin(state.clock.elapsedTime * 7 + i * 2.1);
        flame.scale.set(pulse, pulse * 1.08, pulse);
        if (flameLights.current[i]) flameLights.current[i]!.intensity = 0.7;
      }
    });
  });
  return <group ref={group} position={[0, -1.12, 0.4]} scale={scale}>
    <mesh position={[0, -0.84, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[1.03, 1.08, 0.2, 64]} />
      <meshStandardMaterial color="#88768d" metalness={0.56} roughness={0.32} />
    </mesh>
    <mesh position={[0, -0.69, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.88, 0.92, 0.78, 64]} />
      <meshPhysicalMaterial color="#ae7991" roughness={0.4} metalness={0.08} clearcoat={0.5} clearcoatRoughness={0.28} />
    </mesh>
    <mesh position={[0, -0.28, 0]}>
      <cylinderGeometry args={[0.9, 0.9, 0.12, 64]} />
      <meshStandardMaterial color="#f0d9d5" roughness={0.3} />
    </mesh>
    <mesh position={[0, -0.2, 0]}>
      <cylinderGeometry args={[0.72, 0.76, 0.7, 56]} />
      <meshPhysicalMaterial color="#d4afc6" roughness={0.38} clearcoat={0.38} />
    </mesh>
    <mesh position={[0, 0.16, 0]}>
      <cylinderGeometry args={[0.76, 0.76, 0.12, 56]} />
      <meshStandardMaterial color="#fff0dc" roughness={0.32} />
    </mesh>
    <mesh position={[0, 0.17, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.71, 0.035, 8, 56]} /><meshStandardMaterial color="#fff7e8" roughness={0.32} />
    </mesh>
    {Array.from({ length: 9 }, (_, i) => {
      const angle = (i / 9) * Math.PI * 2;
      return <mesh key={`icing-${i}`} position={[Math.cos(angle) * 0.69, i % 2 ? 0.08 : 0.11, Math.sin(angle) * 0.69]}>
        <sphereGeometry args={[0.065, 10, 8]} /><meshStandardMaterial color="#fff0dc" roughness={0.32} />
      </mesh>;
    })}
    {[-0.3, 0.3].map((x) => <mesh key={`cream-${x}`} position={[x, 0.18, 0.28]} scale={[1, 0.72, 1]}>
      <sphereGeometry args={[0.095, 14, 10]} /><meshStandardMaterial color="#fff0dc" roughness={0.3} />
    </mesh>)}
    {Array.from({ length: 12 }, (_, i) => {
      const angle = (i / 12) * Math.PI * 2;
      return <mesh key={`berry-${i}`} position={[Math.cos(angle) * 0.52, 0.235, Math.sin(angle) * 0.52]}>
        <sphereGeometry args={[0.055, 10, 8]} /><meshStandardMaterial color={i % 3 === 0 ? "#f5d994" : "#f2bfd4"} roughness={0.38} />
      </mesh>;
    })}
    {[-0.43, 0, 0.43].map((x, i) => <group key={x} position={[x, 0.5, 0]}>
      <mesh position={[0, -0.12, 0]} castShadow>
        <cylinderGeometry args={[0.043, 0.052, 0.62, 12]} />
        <meshStandardMaterial color={i === 1 ? "#d9c08a" : "#ece1c7"} roughness={0.34} metalness={0.16} />
      </mesh>
      <group ref={(node) => { flames.current[i] = node; }} position={[0, 0.28, 0]}>
        <mesh position={[0, 0.045, 0]}>
          <coneGeometry args={[0.065, 0.17, 12]} />
          <meshBasicMaterial color="#ffb84f" toneMapped={false} />
        </mesh>
        <mesh position={[0, 0.015, 0.008]}>
          <sphereGeometry args={[0.038, 12, 10]} />
          <meshBasicMaterial color="#fff2b5" toneMapped={false} />
        </mesh>
        <pointLight ref={(node) => { flameLights.current[i] = node; }} color="#f5c67b" intensity={0.7} distance={1.3} decay={2} />
      </group>
    </group>)}
  </group>;
}

function GardenGrass({ width, height }: { width: number; height: number }) {
  const blades = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const seeds = useMemo(() => Array.from({ length: 420 }, (_, i) => {
    const hash = (n: number) => {
      const value = Math.sin((i + 1) * 127.1 + n * 311.7) * 43758.5453;
      return value - Math.floor(value);
    };
    let x = (hash(1) - 0.5) * width * 0.72;
    if (Math.abs(x) < width * 0.17) x += x < 0 ? -width * 0.17 : width * 0.17;
    const radiusX = width * 0.38;
    const radiusZ = height * 0.16;
    const depth = (hash(2) - 0.5) * 2 * radiusZ * Math.sqrt(Math.max(0.08, 1 - (x / radiusX) ** 2));
    const z = -0.82 + depth;
    const y = -0.42 + 0.32 * Math.sqrt(Math.max(0.08, 1 - (x / radiusX) ** 2 - (depth / radiusZ) ** 2));
    return { x, y, z, lean: (hash(3) - 0.5) * 0.5, scale: 0.5 + hash(4) * 0.75, tint: hash(5) };
  }), [height, width]);

  useLayoutEffect(() => {
    if (!blades.current) return;
    seeds.forEach((blade, index) => {
      dummy.position.set(blade.x, blade.y + 0.055, blade.z);
      dummy.rotation.set(0, 0, blade.lean);
      dummy.scale.set(blade.scale, blade.scale, blade.scale);
      dummy.updateMatrix();
      blades.current!.setMatrixAt(index, dummy.matrix);
      const color = new THREE.Color(blade.tint > 0.82 ? "#b195c4" : blade.tint > 0.56 ? "#8da781" : "#668970");
      blades.current!.setColorAt(index, color);
    });
    blades.current.instanceMatrix.needsUpdate = true;
    if (blades.current.instanceColor) blades.current.instanceColor.needsUpdate = true;
  }, [dummy, seeds]);

  return <instancedMesh ref={blades} args={[undefined, undefined, seeds.length]}>
    <coneGeometry args={[0.025, 0.19, 4]} />
    <meshStandardMaterial color="#fff" roughness={0.82} />
  </instancedMesh>;
}

export function GardenEnvironment({ width, height }: { width: number; height: number }) {
  const flowers = [
    { x: -width * 0.35, color: "#eaa1c4", scale: 0.9, kind: "rose" },
    { x: -width * 0.31, color: "#f3d37d", scale: 0.62, kind: "tulip" },
    { x: -width * 0.27, color: "#d6b9ef", scale: 0.8, kind: "rose" },
    { x: -width * 0.23, color: "#f2bfd4", scale: 0.58, kind: "tulip" },
    { x: -width * 0.19, color: "#e8a4c3", scale: 0.7, kind: "rose" },
    { x: width * 0.19, color: "#f3d37d", scale: 0.6, kind: "tulip" },
    { x: width * 0.23, color: "#e9a5c5", scale: 0.72, kind: "rose" },
    { x: width * 0.27, color: "#d6b9ef", scale: 0.58, kind: "tulip" },
    { x: width * 0.31, color: "#f3d37d", scale: 0.66, kind: "tulip" },
    { x: width * 0.35, color: "#eaa1c4", scale: 0.92, kind: "rose" },
    { x: -width * 0.12, color: "#eaa1c4", scale: 0.72, kind: "rose" },
    { x: -width * 0.075, color: "#f3d37d", scale: 0.55, kind: "tulip" },
    { x: width * 0.075, color: "#d6b9ef", scale: 0.55, kind: "tulip" },
    { x: width * 0.12, color: "#f2bfd4", scale: 0.72, kind: "rose" },
  ];
  const trees = [
    { x: -width * 0.33, scale: 1.12 }, { x: -width * 0.24, scale: 0.72 },
    { x: width * 0.24, scale: 0.72 }, { x: width * 0.33, scale: 1.12 },
  ];
  const steppingStones = [-1.55, -1.28, -1.01, -0.74, -0.47, -0.2].map((z, i) => {
    const x = (i % 2 ? 1 : -1) * (i % 3 === 0 ? 0.16 : 0.08);
    const radiusX = width * 0.38;
    const radiusZ = height * 0.16;
    const y = -0.42 + 0.32 * Math.sqrt(Math.max(0.08, 1 - (x / radiusX) ** 2 - ((z + 0.82) / radiusZ) ** 2));
    return { x, y, z, scale: 0.85 + (i % 3) * 0.12 };
  });
  return <group position={[0, -height * 0.29, -0.7]}>
    <mesh position={[0, -0.42, -0.82]} scale={[width * 0.38, 0.32, height * 0.16]}>
      <sphereGeometry args={[1, 48, 24]} /><meshStandardMaterial color="#465346" roughness={0.94} emissive="#283b32" emissiveIntensity={0.16} />
    </mesh>
    <GardenGrass width={width} height={height} />
    {steppingStones.map((stone, i) => <mesh key={`stone-${i}`} position={[stone.x, stone.y + 0.04, stone.z]} scale={[stone.scale * 0.22, 0.07, stone.scale * 0.14]}>
      <dodecahedronGeometry args={[1, 0]} /><meshStandardMaterial color={i % 2 ? "#b9a9a0" : "#938c91"} roughness={0.86} />
    </mesh>)}
    {trees.map((tree, i) => <group key={`tree-${i}`} position={[tree.x, -0.29, -0.68]} scale={tree.scale}>
      <mesh position={[0, 0.45, 0]}><cylinderGeometry args={[0.055, 0.09, 0.9, 10]} /><meshStandardMaterial color="#806653" roughness={0.85} /></mesh>
      <mesh position={[0, 1.12, 0]}><coneGeometry args={[0.46, 0.92, 9]} /><meshStandardMaterial color="#416653" roughness={0.9} emissive="#284537" emissiveIntensity={0.14} /></mesh>
      <mesh position={[0, 1.48, 0]}><coneGeometry args={[0.36, 0.76, 9]} /><meshStandardMaterial color="#52765d" roughness={0.86} emissive="#2a503d" emissiveIntensity={0.16} /></mesh>
      <mesh position={[0, 1.78, 0]}><coneGeometry args={[0.25, 0.58, 9]} /><meshStandardMaterial color="#6c8a68" roughness={0.84} emissive="#38543d" emissiveIntensity={0.16} /></mesh>
    </group>)}
    <mesh position={[0, -0.22, 0.28]}>
      <torusGeometry args={[Math.min(height * 0.52, width * 0.29), 0.06, 12, 72, Math.PI]} />
      <meshStandardMaterial color="#d5b779" roughness={0.38} metalness={0.28} emissive="#aa8050" emissiveIntensity={0.2} />
    </mesh>
    {flowers.map((flower, i) => <group key={i} position={[flower.x, -0.3, Math.abs(flower.x) < width * 0.15 ? 0.08 : -0.48]} scale={flower.scale}>
      <mesh position={[0, 0.22, 0]} rotation={[0, 0, -0.08]}><cylinderGeometry args={[0.018, 0.026, 0.48, 8]} /><meshStandardMaterial color="#73927a" /></mesh>
      <mesh position={[-0.07, 0.19, 0.01]} rotation={[0, 0, -0.55]}><sphereGeometry args={[0.085, 12, 8]} /><meshStandardMaterial color="#8ba788" /></mesh>
      {flower.kind === "rose" ? <>
        {[0, 1, 2].map((layer) => Array.from({ length: 6 }, (_, petal) => {
          const angle = (petal / 6) * Math.PI * 2 + layer * 0.48;
          const radius = 0.04 + layer * 0.055;
          return <mesh key={`${layer}-${petal}`} position={[Math.cos(angle) * radius, 0.47 + layer * 0.035, Math.sin(angle) * radius]} rotation={[0.15, 0, angle]}>
            <sphereGeometry args={[0.075 - layer * 0.008, 12, 10]} /><meshStandardMaterial color={flower.color} emissive={flower.color} emissiveIntensity={0.18} roughness={0.48} />
          </mesh>;
        }))}
      </> : <>
        {[-1, 0, 1].map((petal) => <mesh key={petal} position={[petal * 0.055, 0.51, Math.abs(petal) * 0.012]} scale={[0.82, 1.55, 0.8]}>
          <sphereGeometry args={[0.065, 12, 10]} /><meshStandardMaterial color={flower.color} emissive={flower.color} emissiveIntensity={0.2} roughness={0.42} />
        </mesh>)}
      </>}
      <mesh position={[0, 0.49, 0.025]}><sphereGeometry args={[flower.kind === "rose" ? 0.045 : 0.035, 12, 10]} /><meshStandardMaterial color="#f5d994" emissive="#f5d994" emissiveIntensity={0.58} /></mesh>
    </group>)}
    {[-0.32, -0.2, 0.2, 0.32].map((position, i) => <group key={`lamp-${i}`} position={[width * position, -0.28, 0.12]}>
      <mesh position={[0, 0.22, 0]}><cylinderGeometry args={[0.025, 0.04, 0.44, 10]} /><meshStandardMaterial color="#ab8862" metalness={0.62} roughness={0.4} /></mesh>
      <mesh position={[0, 0.49, 0]}><sphereGeometry args={[0.095, 14, 12]} /><meshBasicMaterial color="#ffe8ad" toneMapped={false} /></mesh>
      <mesh position={[0, 0.6, 0]}><coneGeometry args={[0.13, 0.12, 8]} /><meshStandardMaterial color="#d5b779" metalness={0.62} roughness={0.42} /></mesh>
      <pointLight position={[0, 0.48, 0]} color="#f5d994" intensity={0.36} distance={1.8} decay={2} />
    </group>)}
    <pointLight position={[0, 0.9, 0.3]} color="#f5d994" intensity={1.2} distance={5.2} decay={2} />
    <pointLight position={[-width * 0.33, -0.02, 0.4]} color="#dba9ed" intensity={0.62} distance={2.8} decay={2} />
    <pointLight position={[width * 0.33, -0.02, 0.4]} color="#f2aeca" intensity={0.58} distance={2.8} decay={2} />
  </group>;
}
