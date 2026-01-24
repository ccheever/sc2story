import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Pressable, Platform } from 'react-native';
import { ReplayUploader } from '@/components/ReplayUploader';
import { PlayerPanel } from '@/components/viewer/PlayerPanel';
import type { GameState } from '@/lib/game-state/types';

export default function ViewerScreen() {
  const [canvasError, setCanvasError] = useState<string | null>(null);
  const [ReplayCanvasComponent, setReplayCanvasComponent] = useState<React.ComponentType<{ gameTime: number; gameState?: GameState }> | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [playbackSpeed, setPlaybackSpeedState] = useState(1);
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const duration = gameState?.duration || 600;

  // Dynamically load THREE.js canvas on web only
  useEffect(() => {
    if (Platform.OS === 'web') {
      import('@/components/viewer/ReplayCanvas')
        .then((module) => {
          console.log('ReplayCanvas loaded successfully');
          setReplayCanvasComponent(() => module.ReplayCanvas);
        })
        .catch((err) => {
          console.error('Failed to load ReplayCanvas:', err);
          setCanvasError(err.message || String(err));
        });
    }
  }, []);

  // Playback timer
  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      setCurrentTime((t) => Math.min(t + 0.1 * playbackSpeed, duration));
    }, 100);

    return () => clearInterval(interval);
  }, [isPlaying, playbackSpeed]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleReplayLoaded = (data: unknown) => {
    setGameState(data as GameState);
    setUploadError(null);
    setCurrentTime(0);
    setIsPlaying(true);
  };

  const handleUploadError = (error: string) => {
    setUploadError(error);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.title}>3D Replay Viewer</Text>
            <Text style={styles.subtitle}>
              {gameState ? `${gameState.mapName} - ${gameState.players.map(p => p.name).join(' vs ')}` : 'Upload a replay to begin'}
            </Text>
          </View>
          {gameState && (
            <ReplayUploader onReplayLoaded={handleReplayLoaded} onError={handleUploadError} />
          )}
        </View>
        {uploadError && (
          <Text style={styles.uploadErrorText}>{uploadError}</Text>
        )}
      </View>

      {/* Main viewer area */}
      <View style={styles.viewerContainer}>
        {!gameState ? (
          <View style={styles.uploadContainer}>
            <Text style={styles.welcomeTitle}>Welcome to SC2Story</Text>
            <Text style={styles.welcomeText}>
              Upload a StarCraft 2 replay file to visualize the game in 3D
            </Text>
            <ReplayUploader onReplayLoaded={handleReplayLoaded} onError={handleUploadError} />
          </View>
        ) : canvasError ? (
          <View style={styles.placeholder}>
            <Text style={styles.errorText}>Error loading 3D viewer:</Text>
            <Text style={styles.errorDetail}>{canvasError}</Text>
          </View>
        ) : ReplayCanvasComponent ? (
          <>
            <ReplayCanvasComponent gameTime={currentTime} gameState={gameState} />
            {gameState.economySnapshots.length > 0 && (
              <PlayerPanel gameState={gameState} gameTime={currentTime} />
            )}
          </>
        ) : (
          <View style={styles.placeholder}>
            <Text style={styles.placeholderText}>
              {Platform.OS === 'web' ? 'Loading 3D Viewer...' : '3D Viewer (Web Only)'}
            </Text>
          </View>
        )}
      </View>

      {/* Playback controls */}
      <View style={styles.controls}>
        <View style={styles.controlsRow}>
          {/* Play/Pause button */}
          <Pressable
            style={styles.playButton}
            onPress={() => setIsPlaying(!isPlaying)}
          >
            <Text style={styles.playButtonText}>
              {isPlaying ? '||' : '>'}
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
                onPress={() => setPlaybackSpeedState(speed)}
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
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  uploadErrorText: {
    color: '#ff4444',
    fontSize: 13,
    marginTop: 8,
  },
  uploadContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  welcomeTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 12,
  },
  welcomeText: {
    fontSize: 16,
    color: '#888',
    textAlign: 'center',
    marginBottom: 32,
    maxWidth: 400,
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
    padding: 20,
  },
  placeholderText: {
    color: '#444',
    fontSize: 18,
  },
  errorText: {
    color: '#ff4444',
    fontSize: 16,
    marginBottom: 8,
  },
  errorDetail: {
    color: '#888',
    fontSize: 12,
    textAlign: 'center',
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
    fontSize: 18,
    color: '#000',
    fontWeight: 'bold',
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
