import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Pressable, Platform } from 'react-native';
import { useGameStore } from '@/lib/game-state/store';
import { DEMO_PLAYERS, generateDemoUnits, DEMO_ECONOMY_SNAPSHOTS } from '@/lib/game-state/demo-data';

// Dynamically import ReplayCanvas only on web
let ReplayCanvas: React.ComponentType<{ gameTime: number }> | null = null;
if (Platform.OS === 'web') {
  ReplayCanvas = require('@/components/viewer/ReplayCanvas').ReplayCanvas;
}

export default function ViewerScreen() {
  const {
    isLoaded,
    isPlaying,
    currentTime,
    duration,
    playbackSpeed,
    selectedUnitId,
    units,
    loadReplay,
    setCurrentTime,
    play,
    pause,
    setPlaybackSpeed,
  } = useGameStore();

  // Load demo data on mount
  useEffect(() => {
    loadReplay({
      mapName: 'Demo Map',
      duration: 600, // 10 minutes
      players: DEMO_PLAYERS,
      units: generateDemoUnits(),
      events: [],
      battles: [],
      economySnapshots: DEMO_ECONOMY_SNAPSHOTS,
    });
  }, []);

  // Playback timer
  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      setCurrentTime(currentTime + 0.1 * playbackSpeed);
    }, 100);

    return () => clearInterval(interval);
  }, [isPlaying, currentTime, playbackSpeed]);

  const selectedUnit = units.find((u) => u.id === selectedUnitId);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>3D Replay Viewer</Text>
        <Text style={styles.subtitle}>
          {isLoaded ? 'Demo Mode - Sample Units' : 'Loading...'}
        </Text>
      </View>

      {/* Main viewer area */}
      <View style={styles.viewerContainer}>
        {Platform.OS === 'web' && ReplayCanvas ? (
          <ReplayCanvas gameTime={currentTime} />
        ) : (
          <View style={styles.placeholder}>
            <Text style={styles.placeholderText}>
              3D Viewer (Web Only)
            </Text>
          </View>
        )}

        {/* Unit info panel (when unit selected) */}
        {selectedUnit && (
          <View style={styles.unitPanel}>
            <Text style={styles.unitName}>{selectedUnit.type}</Text>
            <Text style={styles.unitOwner}>
              Owner: Player {selectedUnit.owner} ({selectedUnit.race})
            </Text>
            <View style={styles.statRow}>
              <Text style={styles.statLabel}>Health:</Text>
              <Text style={styles.statValue}>
                {selectedUnit.currentHealth}/{selectedUnit.maxHealth}
              </Text>
            </View>
            {selectedUnit.maxShields && (
              <View style={styles.statRow}>
                <Text style={styles.statLabel}>Shields:</Text>
                <Text style={styles.statValue}>
                  {selectedUnit.currentShields}/{selectedUnit.maxShields}
                </Text>
              </View>
            )}
            <View style={styles.statRow}>
              <Text style={styles.statLabel}>Damage Dealt:</Text>
              <Text style={styles.statValue}>{selectedUnit.damageDealt}</Text>
            </View>
            <View style={styles.statRow}>
              <Text style={styles.statLabel}>Kills:</Text>
              <Text style={styles.statValue}>{selectedUnit.kills}</Text>
            </View>
            <View style={styles.statRow}>
              <Text style={styles.statLabel}>Idle Time:</Text>
              <Text style={styles.statValue}>{selectedUnit.idleTime}s</Text>
            </View>
          </View>
        )}
      </View>

      {/* Playback controls */}
      <View style={styles.controls}>
        <View style={styles.controlsRow}>
          {/* Play/Pause button */}
          <Pressable
            style={styles.playButton}
            onPress={() => (isPlaying ? pause() : play())}
          >
            <Text style={styles.playButtonText}>
              {isPlaying ? '⏸' : '▶'}
            </Text>
          </Pressable>

          {/* Timeline */}
          <View style={styles.timeline}>
            <View style={styles.timelineTrack}>
              <View
                style={[
                  styles.timelineProgress,
                  { width: `${(currentTime / duration) * 100}%` },
                ]}
              />
            </View>
            <Text style={styles.timeText}>
              {formatTime(currentTime)} / {formatTime(duration)}
            </Text>
          </View>

          {/* Speed controls */}
          <View style={styles.speedControls}>
            {[0.5, 1, 2, 4].map((speed) => (
              <Pressable
                key={speed}
                style={[
                  styles.speedButton,
                  playbackSpeed === speed && styles.speedButtonActive,
                ]}
                onPress={() => setPlaybackSpeed(speed)}
              >
                <Text
                  style={[
                    styles.speedButtonText,
                    playbackSpeed === speed && styles.speedButtonTextActive,
                  ]}
                >
                  {speed}x
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f0f1a',
  },
  header: {
    padding: 16,
    paddingBottom: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  subtitle: {
    fontSize: 13,
    color: '#666',
    marginTop: 2,
  },
  viewerContainer: {
    flex: 1,
    margin: 16,
    marginTop: 8,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#1a1a2e',
    borderWidth: 1,
    borderColor: '#333',
  },
  placeholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderText: {
    color: '#444',
    fontSize: 18,
  },
  unitPanel: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: 'rgba(26, 26, 46, 0.95)',
    borderRadius: 8,
    padding: 16,
    minWidth: 200,
    borderWidth: 1,
    borderColor: '#444',
  },
  unitName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  unitOwner: {
    fontSize: 12,
    color: '#888',
    marginBottom: 12,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  statLabel: {
    color: '#888',
    fontSize: 13,
  },
  statValue: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '500',
  },
  controls: {
    backgroundColor: '#1a1a2e',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#333',
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  playButton: {
    width: 48,
    height: 48,
    backgroundColor: '#00d4ff',
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playButtonText: {
    fontSize: 20,
    color: '#000',
  },
  timeline: {
    flex: 1,
  },
  timelineTrack: {
    height: 8,
    backgroundColor: '#333',
    borderRadius: 4,
    overflow: 'hidden',
  },
  timelineProgress: {
    height: '100%',
    backgroundColor: '#00d4ff',
  },
  timeText: {
    color: '#888',
    fontSize: 12,
    marginTop: 6,
    textAlign: 'center',
  },
  speedControls: {
    flexDirection: 'row',
    gap: 8,
  },
  speedButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: '#333',
  },
  speedButtonActive: {
    backgroundColor: '#00d4ff',
  },
  speedButtonText: {
    color: '#888',
    fontSize: 13,
    fontWeight: '500',
  },
  speedButtonTextActive: {
    color: '#000',
  },
});
