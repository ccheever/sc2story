import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Link } from 'expo-router';

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>SC2Story</Text>
      <Text style={styles.subtitle}>
        StarCraft 2 Replay Viewer & Analysis
      </Text>

      <View style={styles.buttonContainer}>
        <Link href="/viewer" asChild>
          <Pressable style={styles.button}>
            <Text style={styles.buttonText}>Replay Viewer</Text>
            <Text style={styles.buttonSubtext}>Watch replays in 3D</Text>
          </Pressable>
        </Link>

        <Link href="/report" asChild>
          <Pressable style={styles.button}>
            <Text style={styles.buttonText}>Match Report</Text>
            <Text style={styles.buttonSubtext}>AI-powered analysis</Text>
          </Pressable>
        </Link>
      </View>

      <View style={styles.uploadSection}>
        <Text style={styles.uploadText}>
          Drop a .SC2Replay file here or click to upload
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    backgroundColor: '#0f0f1a',
  },
  title: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#00d4ff',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 18,
    color: '#888',
    marginBottom: 40,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 20,
    marginBottom: 40,
  },
  button: {
    backgroundColor: '#1a1a2e',
    paddingVertical: 20,
    paddingHorizontal: 30,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#333',
    alignItems: 'center',
    minWidth: 180,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  buttonSubtext: {
    color: '#666',
    fontSize: 14,
  },
  uploadSection: {
    borderWidth: 2,
    borderColor: '#333',
    borderStyle: 'dashed',
    borderRadius: 12,
    padding: 40,
    width: '100%',
    maxWidth: 500,
    alignItems: 'center',
  },
  uploadText: {
    color: '#666',
    fontSize: 16,
  },
});
