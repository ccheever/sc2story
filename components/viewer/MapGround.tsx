import { useRef } from 'react';
import * as THREE from 'three';

interface MapGroundProps {
  width?: number;
  height?: number;
}

export function MapGround({ width = 100, height = 100 }: MapGroundProps) {
  const meshRef = useRef<THREE.Mesh>(null);

  return (
    <mesh
      ref={meshRef}
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, 0, 0]}
      receiveShadow
    >
      <planeGeometry args={[width, height, 32, 32]} />
      <meshStandardMaterial
        color="#0d1117"
        roughness={0.9}
        metalness={0.1}
      />
    </mesh>
  );
}

// Resource node marker (mineral patches, gas)
interface ResourceNodeProps {
  position: [number, number, number];
  type: 'minerals' | 'gas';
}

export function ResourceNode({ position, type }: ResourceNodeProps) {
  const color = type === 'minerals' ? '#00aaff' : '#00ff88';
  const size = type === 'minerals' ? 0.8 : 1.2;

  return (
    <mesh position={position}>
      <boxGeometry args={[size, 0.5, size]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={0.3}
      />
    </mesh>
  );
}

// Base/expansion location marker
interface BaseLocationProps {
  position: [number, number, number];
  isMain?: boolean;
}

export function BaseLocation({ position, isMain = false }: BaseLocationProps) {
  return (
    <mesh position={[position[0], 0.02, position[2]]}>
      <ringGeometry args={[isMain ? 4 : 3, isMain ? 4.5 : 3.3, 32]} />
      <meshBasicMaterial
        color={isMain ? '#444' : '#333'}
        side={THREE.DoubleSide}
        transparent
        opacity={0.5}
      />
    </mesh>
  );
}
