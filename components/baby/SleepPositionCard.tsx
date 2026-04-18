import { View, Text, StyleSheet } from 'react-native';
import { SleepPosition } from '../../types';

interface Props {
  position: SleepPosition;
  confidence: number;
  nightVision: boolean;
}

const CONFIG = {
  supine: {
    emoji: '😴',
    label: 'Terlentang',
    desc: 'Posisi aman untuk bayi',
    color: '#1D9E75',
    bg: '#E1F5EE',
  },
  prone: {
    emoji: '⚠️',
    label: 'Telungkup',
    desc: 'BAHAYA! Risiko SIDS',
    color: '#E24B4A',
    bg: '#FCEBEB',
  },
  lateral: {
    emoji: '↔️',
    label: 'Miring',
    desc: 'Perlu diperhatikan',
    color: '#EF9F27',
    bg: '#FAEEDA',
  },
  unknown: {
    emoji: '❓',
    label: 'Tidak Terdeteksi',
    desc: 'Periksa posisi kamera',
    color: '#9CA3AF',
    bg: '#F3F4F6',
  },
};

export function SleepPositionCard({ position, confidence, nightVision }: Props) {
  const cfg = CONFIG[position];

  return (
    <View style={[styles.card, { backgroundColor: cfg.bg }]}>
      <View style={styles.top}>
        <View style={styles.left}>
          <Text style={styles.cardLabel}>Posisi Tidur</Text>
          <Text style={[styles.posLabel, { color: cfg.color }]}>
            {cfg.emoji}  {cfg.label}
          </Text>
          <Text style={styles.posDesc}>{cfg.desc}</Text>
        </View>
        <View style={styles.right}>
          <View style={[styles.confBox, { borderColor: cfg.color }]}>
            <Text style={[styles.confValue, { color: cfg.color }]}>
              {Math.round(confidence * 100)}%
            </Text>
            <Text style={styles.confLabel}>akurasi</Text>
          </View>
          {nightVision ? (
            <View style={styles.nvBadge}>
              <Text style={styles.nvText}>🌙 NV</Text>
            </View>
          ) : null}
        </View>
      </View>

      {position === 'prone' ? (
        <View style={styles.dangerStrip}>
          <Text style={styles.dangerText}>
            🚨 Segera ubah posisi bayi ke terlentang!
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 16, padding: 20, gap: 12 },
  top: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  left: { gap: 4, flex: 1 },
  right: { alignItems: 'flex-end', gap: 8 },
  cardLabel: { fontSize: 12, color: '#6B7280', fontWeight: '600' },
  posLabel: { fontSize: 22, fontWeight: '700' },
  posDesc: { fontSize: 12, color: '#6B7280' },
  confBox: {
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  confValue: { fontSize: 18, fontWeight: '700' },
  confLabel: { fontSize: 10, color: '#9CA3AF' },
  nvBadge: {
    backgroundColor: '#1a1a2e',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  nvText: { fontSize: 10, color: '#a78bfa' },
  dangerStrip: {
    backgroundColor: '#E24B4A',
    borderRadius: 8,
    padding: 10,
    alignItems: 'center',
  },
  dangerText: { color: '#fff', fontSize: 13, fontWeight: '600' },
});