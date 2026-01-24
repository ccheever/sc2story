import { useState, useRef } from 'react';
import { View, Text, StyleSheet, Pressable, Platform } from 'react-native';

interface ReplayUploaderProps {
  onReplayLoaded: (data: unknown) => void;
  onError: (error: string) => void;
}

export function ReplayUploader({ onReplayLoaded, onError }: ReplayUploaderProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (file: File) => {
    if (!file.name.endsWith('.SC2Replay')) {
      onError('Please select a .SC2Replay file');
      return;
    }

    setIsLoading(true);
    setFileName(file.name);

    try {
      const formData = new FormData();
      formData.append('replay', file);

      const response = await fetch('/api/parse-replay', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to parse replay');
      }

      const data = await response.json();
      onReplayLoaded(data);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to parse replay');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClick = () => {
    if (Platform.OS === 'web' && fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  if (Platform.OS !== 'web') {
    return (
      <View style={styles.container}>
        <Text style={styles.text}>Replay upload is only available on web</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <input
        ref={fileInputRef}
        type="file"
        accept=".SC2Replay"
        onChange={handleChange}
        style={{ display: 'none' }}
      />
      <Pressable
        style={[styles.uploadButton, isLoading && styles.uploadButtonDisabled]}
        onPress={handleClick}
        disabled={isLoading}
      >
        <Text style={styles.uploadIcon}>📁</Text>
        <Text style={styles.uploadText}>
          {isLoading ? 'Parsing...' : fileName || 'Upload .SC2Replay'}
        </Text>
      </Pressable>
      <Text style={styles.hint}>
        Drop a StarCraft 2 replay file to view it in 3D
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    padding: 20,
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1a2e',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#00d4ff',
    borderStyle: 'dashed',
    gap: 12,
  },
  uploadButtonDisabled: {
    opacity: 0.6,
  },
  uploadIcon: {
    fontSize: 24,
  },
  uploadText: {
    color: '#00d4ff',
    fontSize: 16,
    fontWeight: '600',
  },
  hint: {
    color: '#666',
    fontSize: 13,
    marginTop: 12,
  },
  text: {
    color: '#666',
    fontSize: 14,
  },
});
