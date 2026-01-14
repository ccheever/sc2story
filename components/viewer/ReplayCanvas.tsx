import { Canvas } from '@react-three/fiber';
import { OrbitControls, Grid, Environment } from '@react-three/drei';
import { Suspense } from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { MapGround } from './MapGround';
import { UnitManager } from './UnitManager';

interface ReplayCanvasProps {
  gameTime?: number;
}

export function ReplayCanvas({ gameTime = 0 }: ReplayCanvasProps) {
  if (Platform.OS !== 'web') {
    // For now, THREE.js viewer only works on web
    return (
      <View style={styles.fallback}>
        {/* Could render a 2D fallback here */}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Canvas
        camera={{ position: [0, 50, 50], fov: 60 }}
        style={{ background: '#0a0a14' }}
      >
        <Suspense fallback={null}>
          <ambientLight intensity={0.4} />
          <directionalLight position={[10, 20, 10]} intensity={0.8} />

          {/* Map ground plane */}
          <MapGround />

          {/* Grid for reference */}
          <Grid
            args={[100, 100]}
            cellSize={1}
            cellThickness={0.5}
            cellColor="#1a1a2e"
            sectionSize={10}
            sectionThickness={1}
            sectionColor="#2a2a4e"
            fadeDistance={100}
            fadeStrength={1}
            position={[0, 0.01, 0]}
          />

          {/* Units */}
          <UnitManager gameTime={gameTime} />

          {/* Camera controls */}
          <OrbitControls
            makeDefault
            minDistance={10}
            maxDistance={150}
            maxPolarAngle={Math.PI / 2.2}
            target={[0, 0, 0]}
          />
        </Suspense>
      </Canvas>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: 'hidden',
  },
  fallback: {
    flex: 1,
    backgroundColor: '#0a0a14',
  },
});
