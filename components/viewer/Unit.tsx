import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import type { UnitData } from '@/lib/game-state/types';
import { UNIT_VISUALS, RACE_COLORS } from '@/lib/game-state/constants';

interface UnitProps {
  unit: UnitData;
  isSelected: boolean;
  onClick: () => void;
}

export function Unit({ unit, isSelected, onClick }: UnitProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  // Get visual properties for this unit type
  const visual = UNIT_VISUALS[unit.type] || UNIT_VISUALS.default;
  const playerColor = RACE_COLORS[unit.race] || '#888888';

  // Animation for selected units
  useFrame((state) => {
    if (meshRef.current && isSelected) {
      meshRef.current.position.y =
        visual.height / 2 + Math.sin(state.clock.elapsedTime * 3) * 0.1;
    }
  });

  const healthPercent = unit.currentHealth / unit.maxHealth;
  const shieldPercent = unit.currentShields ? unit.currentShields / unit.maxShields! : 0;

  return (
    <group position={[unit.x, 0, unit.y]}>
      {/* Main unit mesh */}
      <mesh
        ref={meshRef}
        position={[0, visual.height / 2, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onClick();
        }}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        {visual.geometry === 'box' && (
          <boxGeometry args={[visual.width, visual.height, visual.depth]} />
        )}
        {visual.geometry === 'sphere' && (
          <sphereGeometry args={[visual.width / 2, 16, 16]} />
        )}
        {visual.geometry === 'cylinder' && (
          <cylinderGeometry args={[visual.width / 2, visual.width / 2, visual.height, 16]} />
        )}
        <meshStandardMaterial
          color={playerColor}
          emissive={isSelected || hovered ? playerColor : '#000000'}
          emissiveIntensity={isSelected ? 0.5 : hovered ? 0.3 : 0}
        />
      </mesh>

      {/* Selection ring */}
      {isSelected && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
          <ringGeometry args={[visual.width * 0.6, visual.width * 0.7, 32]} />
          <meshBasicMaterial color="#ffffff" side={THREE.DoubleSide} />
        </mesh>
      )}

      {/* Health bar (shown when selected or hovered) */}
      {(isSelected || hovered) && (
        <Html
          position={[0, visual.height + 0.5, 0]}
          center
          style={{ pointerEvents: 'none' }}
        >
          <div style={styles.healthBarContainer}>
            {/* Shield bar (Protoss) */}
            {unit.maxShields && unit.maxShields > 0 && (
              <div style={styles.shieldBar}>
                <div
                  style={{
                    ...styles.shieldBarFill,
                    width: `${shieldPercent * 100}%`,
                  }}
                />
              </div>
            )}
            {/* Health bar */}
            <div style={styles.healthBar}>
              <div
                style={{
                  ...styles.healthBarFill,
                  width: `${healthPercent * 100}%`,
                  backgroundColor:
                    healthPercent > 0.5
                      ? '#00ff00'
                      : healthPercent > 0.25
                      ? '#ffff00'
                      : '#ff0000',
                }}
              />
            </div>
            {/* Unit name */}
            <div style={styles.unitName}>{unit.type}</div>
          </div>
        </Html>
      )}
    </group>
  );
}

const styles: Record<string, React.CSSProperties> = {
  healthBarContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 2,
  },
  healthBar: {
    width: 40,
    height: 4,
    backgroundColor: '#333',
    borderRadius: 2,
    overflow: 'hidden',
  },
  healthBarFill: {
    height: '100%',
    transition: 'width 0.1s ease',
  },
  shieldBar: {
    width: 40,
    height: 3,
    backgroundColor: '#333',
    borderRadius: 2,
    overflow: 'hidden',
  },
  shieldBarFill: {
    height: '100%',
    backgroundColor: '#00aaff',
  },
  unitName: {
    color: '#fff',
    fontSize: 10,
    textShadow: '0 0 3px #000',
    whiteSpace: 'nowrap',
  },
};
