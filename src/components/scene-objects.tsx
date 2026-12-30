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

export function BirthdayCake3D({ extinguished }: { extinguished: boolean[] }) {
  const flames = useRef<Array<THREE.Group | null>>([]);
  const group = useRef<THREE.Group>(null);
  const reducedMotion = useMemo(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);
  useFrame((state) => {
    if (group.current && !reducedMotion) group.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.18) * 0.035;
    flames.current.forEach((flame, i) => {
      if (!flame) return;
      flame.visible = !extinguished[i];
      if (!reducedMotion) {
        const pulse = 0.92 + 0.08 * Math.sin(state.clock.elapsedTime * 7 + i * 2.1);
        flame.scale.set(pulse, 0.88 + (pulse - 0.92) * 0.6, pulse);
      }
    });
  });
  return <group ref={group} position={[0, -0.82, 0.4]} scale={0.76}>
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
    {[-0.43, 0, 0.43].map((x, i) => <group key={x} position={[x, 0.5, 0]}>
      <mesh position={[0, -0.12, 0]} castShadow>
        <cylinderGeometry args={[0.043, 0.052, 0.62, 12]} />
        <meshStandardMaterial color={i === 1 ? "#d9c08a" : "#ece1c7"} roughness={0.34} metalness={0.16} />
      </mesh>
      <group ref={(node) => { flames.current[i] = node; }} position={[0, 0.28, 0]}>
        <mesh>
          <sphereGeometry args={[0.075, 14, 12]} />
          <meshBasicMaterial color="#fff0ad" toneMapped={false} />
        </mesh>
        <pointLight color="#f5c67b" intensity={0.7} distance={1.3} decay={2} />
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
    let x = (hash(1) - 0.5) * width * 0.82;
    if (Math.abs(x) < width * 0.17) x += x < 0 ? -width * 0.17 : width * 0.17;
    const depth = (hash(2) - 0.5) * height * 0.28;
    return { x, z: -0.86 + depth, lean: (hash(3) - 0.5) * 0.5, scale: 0.55 + hash(4) * 0.8, tint: hash(5) };
  }), [height, width]);

  useLayoutEffect(() => {
    if (!blades.current) return;
    seeds.forEach((blade, index) => {
      dummy.position.set(blade.x, -0.015, blade.z);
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
    { x: -width * 0.39, y: -0.37, color: "#f2bfd4", scale: 0.72 },
    { x: -width * 0.33, y: -0.48, color: "#f5d994", scale: 0.48 },
    { x: -width * 0.27, y: -0.42, color: "#d6b9ef", scale: 0.6 },
    { x: -width * 0.22, y: -0.5, color: "#f2bfd4", scale: 0.44 },
    { x: width * 0.22, y: -0.49, color: "#f5d994", scale: 0.46 },
    { x: width * 0.27, y: -0.42, color: "#d6b9ef", scale: 0.58 },
    { x: width * 0.33, y: -0.48, color: "#f2bfd4", scale: 0.5 },
    { x: width * 0.39, y: -0.36, color: "#f2bfd4", scale: 0.76 },
  ];
  return <group position={[0, -height * 0.27, -0.7]}>
    <mesh position={[-width * 0.36, -0.2, -1.55]} scale={[width * 0.19, 0.3, 0.4]}>
      <sphereGeometry args={[1, 36, 20]} /><meshStandardMaterial color="#423652" roughness={0.96} emissive="#392a4c" emissiveIntensity={0.22} />
    </mesh>
    <mesh position={[width * 0.36, -0.16, -1.45]} scale={[width * 0.2, 0.34, 0.44]}>
      <sphereGeometry args={[1, 36, 20]} /><meshStandardMaterial color="#30434a" roughness={0.98} emissive="#243c3d" emissiveIntensity={0.24} />
    </mesh>
    <mesh position={[0, -0.1, -0.86]} rotation={[-Math.PI / 2, 0, 0]} scale={[width * 0.42, height * 0.15, 1]}>
      <circleGeometry args={[1, 64]} /><meshStandardMaterial color="#45504a" roughness={0.88} />
    </mesh>
    <mesh position={[0, -0.08, -0.58]} rotation={[-Math.PI / 2, 0, 0]} scale={[width * 0.24, height * 0.052, 1]}>
      <circleGeometry args={[1, 64]} /><meshStandardMaterial color="#755a70" roughness={0.72} emissive="#49314d" emissiveIntensity={0.24} />
    </mesh>
    <GardenGrass width={width} height={height} />
    {[-1, 1].map((side) => <group key={side} position={[side * width * 0.37, -0.2, -0.48]}>
      <mesh position={[0, 0.39, 0]} castShadow>
        <cylinderGeometry args={[0.045, 0.08, 0.9, 12]} /><meshStandardMaterial color="#80685b" roughness={0.82} />
      </mesh>
      {[-0.12, 0.1, 0.31, 0.5].map((y, i) => <mesh key={y} position={[(i % 2 ? 0.16 : -0.16), y, 0.01]} rotation={[0, 0, i % 2 ? -0.32 : 0.32]}>
        <icosahedronGeometry args={[0.27 - (i % 2) * 0.025, 1]} /><meshStandardMaterial color={side < 0 ? "#52725e" : "#4c7069"} roughness={0.9} emissive="#304d41" emissiveIntensity={0.16} />
      </mesh>)}
    </group>)}
    <mesh position={[0, 0.04, -0.4]}>
      <torusGeometry args={[Math.min(height * 0.52, width * 0.29), 0.06, 12, 72, Math.PI]} />
      <meshStandardMaterial color="#d5b779" roughness={0.38} metalness={0.28} emissive="#aa8050" emissiveIntensity={0.2} />
    </mesh>
    {flowers.map((flower, i) => <group key={i} position={[flower.x, flower.y + 0.19, 0.16]} scale={flower.scale}>
      <mesh position={[0, 0.22, 0]} rotation={[0, 0, -0.08]}><cylinderGeometry args={[0.018, 0.026, 0.48, 8]} /><meshStandardMaterial color="#73927a" /></mesh>
      <mesh position={[-0.07, 0.19, 0.01]} rotation={[0, 0, -0.55]}><sphereGeometry args={[0.085, 12, 8]} /><meshStandardMaterial color="#8ba788" /></mesh>
      {[0, 1, 2, 3, 4].map((petal) => <mesh key={petal} position={[Math.cos(petal * Math.PI * 0.4) * 0.105, 0.49 + Math.sin(petal * Math.PI * 0.4) * 0.105, 0]}>
        <sphereGeometry args={[0.085, 12, 10]} /><meshStandardMaterial color={flower.color} emissive={flower.color} emissiveIntensity={0.22} roughness={0.38} />
      </mesh>)}
      <mesh position={[0, 0.49, 0.025]}><sphereGeometry args={[0.055, 12, 10]} /><meshStandardMaterial color="#f5d994" emissive="#f5d994" emissiveIntensity={0.72} /></mesh>
    </group>)}
    {[-1, 1].map((side) => <group key={`lantern-${side}`} position={[side * width * 0.43, -0.38, 0.12]}>
      <mesh><sphereGeometry args={[0.075, 16, 12]} /><meshBasicMaterial color="#ffe7a6" toneMapped={false} /></mesh>
      <pointLight color="#f5d994" intensity={0.48} distance={1.6} decay={2} />
    </group>)}
    <pointLight position={[0, 0.9, 0.3]} color="#f5d994" intensity={1.2} distance={5.2} decay={2} />
    <pointLight position={[-width * 0.33, -0.02, 0.4]} color="#dba9ed" intensity={0.62} distance={2.8} decay={2} />
    <pointLight position={[width * 0.33, -0.02, 0.4]} color="#f2aeca" intensity={0.58} distance={2.8} decay={2} />
  </group>;
}
