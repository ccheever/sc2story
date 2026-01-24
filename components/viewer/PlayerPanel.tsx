import { View, Text, StyleSheet } from 'react-native';
import type { GameState } from '@/lib/game-state/types';

interface PlayerPanelProps {
  gameState: GameState;
  gameTime: number;
}

export function PlayerPanel({ gameState, gameTime }: PlayerPanelProps) {
  // Find economy snapshot closest to current time
  const currentEconomy = gameState.economySnapshots.reduce((prev, curr) => {
    return Math.abs(curr.time - gameTime) < Math.abs(prev.time - gameTime) ? curr : prev;
  }, gameState.economySnapshots[0]);

  return (
    <View style={styles.container}>
      {gameState.players.map((player) => {
        const economy = currentEconomy?.players.find(p => p.playerId === player.id);
        const isWinner = Array.isArray(gameState.winner)
          ? gameState.winner.includes(player.id)
          : gameState.winner === player.id;

        return (
          <View
            key={player.id}
            style={[
              styles.playerCard,
              { borderLeftColor: player.color },
            ]}
          >
            <View style={styles.playerHeader}>
              <Text style={[styles.playerName, { color: player.color }]}>
                {player.name}
                {isWinner && ' 👑'}
              </Text>
              <Text style={styles.playerRace}>{player.race}</Text>
            </View>

            <View style={styles.statsGrid}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{economy?.minerals ?? 0}</Text>
                <Text style={styles.statLabel}>Minerals</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{economy?.gas ?? 0}</Text>
                <Text style={styles.statLabel}>Gas</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{economy?.supply ?? 0}/{economy?.supplyMax ?? 0}</Text>
                <Text style={styles.statLabel}>Supply</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{economy?.workers ?? 0}</Text>
                <Text style={styles.statLabel}>Workers</Text>
              </View>
            </View>

            <View style={styles.armyValue}>
              <Text style={styles.armyLabel}>Army Value:</Text>
              <Text style={styles.armyText}>
                {economy?.armyValue?.minerals ?? 0} / {economy?.armyValue?.gas ?? 0}
              </Text>
            </View>

            <Text style={styles.apm}>{player.apm} APM</Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 16,
    left: 16,
    gap: 12,
  },
  playerCard: {
    backgroundColor: 'rgba(26, 26, 46, 0.9)',
    borderRadius: 8,
    padding: 12,
    borderLeftWidth: 4,
    minWidth: 200,
  },
  playerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  playerName: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  playerRace: {
    fontSize: 12,
    color: '#888',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  statItem: {
    width: '45%',
  },
  statValue: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  statLabel: {
    color: '#666',
    fontSize: 10,
    textTransform: 'uppercase',
  },
  armyValue: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 8,
  },
  armyLabel: {
    color: '#666',
    fontSize: 11,
  },
  armyText: {
    color: '#00d4ff',
    fontSize: 12,
    fontWeight: '500',
  },
  apm: {
    color: '#888',
    fontSize: 11,
    marginTop: 8,
  },
});
