import { View, Text, StyleSheet, ScrollView } from 'react-native';

export default function ReportScreen() {
  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Match Report</Text>
        <Text style={styles.subtitle}>AI-Enhanced Analysis</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Game Summary</Text>
        <View style={styles.card}>
          <Text style={styles.cardText}>
            Upload a replay to generate an AI-powered match report with detailed
            analysis, battle breakdowns, and player statistics.
          </Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Features</Text>
        <View style={styles.featureList}>
          <FeatureItem title="Narrative Summary" description="AI-written game story" />
          <FeatureItem title="Battle Reports" description="Detailed engagement analysis" />
          <FeatureItem title="Economy Charts" description="Interactive resource graphs" />
          <FeatureItem title="Player Stats" description="APM, efficiency, and more" />
          <FeatureItem title="MVP Analysis" description="Who carried the game?" />
        </View>
      </View>
    </ScrollView>
  );
}

function FeatureItem({ title, description }: { title: string; description: string }) {
  return (
    <View style={styles.featureItem}>
      <Text style={styles.featureTitle}>{title}</Text>
      <Text style={styles.featureDescription}>{description}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f0f1a',
  },
  header: {
    padding: 20,
    paddingBottom: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
  },
  section: {
    padding: 20,
    paddingTop: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#00d4ff',
    marginBottom: 12,
  },
  card: {
    backgroundColor: '#1a1a2e',
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    borderColor: '#333',
  },
  cardText: {
    color: '#aaa',
    lineHeight: 22,
  },
  featureList: {
    gap: 12,
  },
  featureItem: {
    backgroundColor: '#1a1a2e',
    borderRadius: 8,
    padding: 16,
    borderWidth: 1,
    borderColor: '#333',
  },
  featureTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  featureDescription: {
    color: '#666',
    fontSize: 14,
  },
});
