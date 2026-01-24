import { Canvas, useFrame } from '@react-three/fiber';
import { useRef, useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import * as THREE from 'three';
import type { GameState, UnitData } from '@/lib/game-state/types';
import { RACE_COLORS, getUnitConfig } from '@/lib/game-state/constants';

interface ReplayCanvasProps {
  gameTime?: number;
  gameState?: GameState;
}

// Spinning box to verify THREE.js works
function SpinningBox({ position, color }: { position: [number, number, number]; color: string }) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.x += delta * 0.5;
      meshRef.current.rotation.y += delta * 0.3;
    }
  });

  return (
    <mesh ref={meshRef} position={position}>
      <boxGeometry args={[2, 2, 2]} />
      <meshStandardMaterial color={color} />
    </mesh>
  );
}

// Simple ground plane
function Ground() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1, 0]}>
      <planeGeometry args={[50, 50]} />
      <meshStandardMaterial color="#1a1a2e" />
    </mesh>
  );
}

// Demo units as simple boxes (used when no replay loaded)
function DemoUnits() {
  const units = [
    { pos: [-10, 1, -10] as [number, number, number], color: '#ffcc00', size: 3 },
    { pos: [10, 1, -10] as [number, number, number], color: '#4488ff', size: 3 },
    { pos: [-10, 1, 10] as [number, number, number], color: '#aa44ff', size: 3 },
    { pos: [10, 1, 10] as [number, number, number], color: '#ff4444', size: 3 },
    { pos: [-5, 0.5, -5] as [number, number, number], color: '#ffcc00', size: 1 },
    { pos: [5, 0.5, -5] as [number, number, number], color: '#4488ff', size: 1 },
    { pos: [-5, 0.5, 5] as [number, number, number], color: '#aa44ff', size: 1 },
    { pos: [5, 0.5, 5] as [number, number, number], color: '#ff4444', size: 1 },
  ];

  return (
    <group>
      {units.map((unit, i) => (
        <mesh key={i} position={unit.pos}>
          <boxGeometry args={[unit.size, unit.size, unit.size]} />
          <meshStandardMaterial color={unit.color} />
        </mesh>
      ))}
    </group>
  );
}

// Render a single unit from replay data
function ReplayUnit({ unit, color, gameTime }: { unit: UnitData; color: string; gameTime: number }) {
  const config = getUnitConfig(unit.type);

  // Don't render if unit not yet born or already dead at current time
  if (gameTime < unit.birthTime) return null;
  if (unit.deathTime !== null && unit.deathTime !== undefined && gameTime > unit.deathTime) return null;

  // Get interpolated position from history if available
  let x = unit.x;
  let y = unit.y;

  if (unit.positionHistory && unit.positionHistory.length > 0) {
    // Find the position samples around current time
    const history = unit.positionHistory;
    for (let i = 0; i < history.length - 1; i++) {
      if (history[i].time <= gameTime && history[i + 1].time >= gameTime) {
        const t = (gameTime - history[i].time) / (history[i + 1].time - history[i].time);
        x = history[i].x + t * (history[i + 1].x - history[i].x);
        y = history[i].y + t * (history[i + 1].y - history[i].y);
        break;
      }
    }
    // If past all samples, use last position
    if (gameTime >= history[history.length - 1].time) {
      x = history[history.length - 1].x;
      y = history[history.length - 1].y;
    }
  }

  // Convert SC2 coordinates to 3D scene (SC2 is typically ~200x200 map)
  const mapScale = 0.25;
  const posX = (x - 100) * mapScale;
  const posZ = (y - 100) * mapScale;
  const posY = config.height / 2;

  return (
    <mesh position={[posX, posY, posZ]}>
      <boxGeometry args={[config.size, config.height, config.size]} />
      <meshStandardMaterial color={color} />
    </mesh>
  );
}

// Render all units from replay data
function ReplayUnits({ gameState, gameTime }: { gameState: GameState; gameTime: number }) {
  // Build player color map
  const playerColors = useMemo(() => {
    const colors: Record<number, string> = {};
    gameState.players.forEach(player => {
      colors[player.id] = player.color;
    });
    return colors;
  }, [gameState.players]);

  // Filter to combat/worker units only (skip buildings for now)
  const visibleUnits = useMemo(() => {
    return gameState.units.filter(unit => {
      // Skip worker drones, probes, SCVs less often shown
      const isBuilding = unit.type.includes('Nexus') ||
                         unit.type.includes('Hatchery') ||
                         unit.type.includes('CommandCenter') ||
                         unit.type.includes('Pylon') ||
                         unit.type.includes('Depot') ||
                         unit.type.includes('Spawning');
      return !isBuilding;
    });
  }, [gameState.units]);

  return (
    <group>
      {visibleUnits.map((unit) => (
        <ReplayUnit
          key={unit.id}
          unit={unit}
          color={playerColors[unit.owner] || '#ffffff'}
          gameTime={gameTime}
        />
      ))}
    </group>
  );
}

// Camera controller without drei
function CameraController() {
  useFrame(({ camera, clock }) => {
    // Slowly rotate camera around the scene
    const radius = 40;
    const speed = 0.1;
    camera.position.x = Math.sin(clock.elapsedTime * speed) * radius;
    camera.position.z = Math.cos(clock.elapsedTime * speed) * radius;
    camera.position.y = 30;
    camera.lookAt(0, 0, 0);
  });

  return null;
}

export function ReplayCanvas({ gameTime = 0, gameState }: ReplayCanvasProps) {
  return (
    <View style={styles.container}>
      <Canvas camera={{ position: [30, 30, 30], fov: 60 }}>
        <color attach="background" args={['#0a0a14']} />
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 20, 10]} intensity={1} />

        <Ground />
        {gameState ? (
          <ReplayUnits gameState={gameState} gameTime={gameTime} />
        ) : (
          <>
            <DemoUnits />
            <SpinningBox position={[0, 3, 0]} color="#00d4ff" />
          </>
        )}
        <CameraController />
      </Canvas>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
