import { View, Text, StyleSheet } from 'react-native';

interface TempGaugeProps {
  value: number;
  min: number;
  max: number;
}

export function TempGauge({ value, min, max }: TempGaugeProps) {
  const isLow = value < min;
  const isHigh = value > max;
  const isNormal = !isLow && !isHigh;

  const color = isNormal ? '#1D9E75' : isHigh ? '#E24B4A' : '#378ADD';
  const bgColor = isNormal ? '#E1F5EE' : isHigh ? '#FCEBEB' : '#E6F1FB';
  const label = isNormal ? 'Normal' : isHigh ? 'Terlalu Panas' : 'Terlalu Dingin';

  // posisi indikator 0–1
  const range = max - min + 1;
  const ratio = Math.min(Math.max((value - (min - 0.5)) / range, 0), 1);

  return (
    <View style={[styles.card, { backgroundColor: bgColor }]}>
      <Text style={styles.cardLabel}>Suhu Ruangan</Text>
      <Text style={[styles.value, { color }]}>{value.toFixed(1)}°C</Text>
      <View style={[styles.badge, { backgroundColor: color }]}>
        <Text style={styles.badgeText}>{label}</Text>
      </View>
      <View style={styles.rangeRow}>
        <Text style={styles.rangeText}>{min}°C</Text>
        <View style={styles.track}>
          <View
            style={[
              styles.indicator,
              {
                backgroundColor: color,
                // marginLeft sebagai number, bukan string persen
                marginLeft: Math.round(ratio * 60),
              },
            ]}
          />
        </View>
        <Text style={styles.rangeText}>{max}°C</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: 16,
    padding: 16,
    gap: 8,
    alignItems: 'center',
  },
  cardLabel: { fontSize: 12, color: '#6B7280', fontWeight: '600' },
  value: { fontSize: 30, fontWeight: '700' },
  badge: {
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  badgeText: { fontSize: 11, color: '#fff', fontWeight: '600' },
  rangeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    width: '100%',
  },
  rangeText: { fontSize: 10, color: '#9CA3AF' },
  track: {
    flex: 1,
    height: 4,
    backgroundColor: '#D1D5DB',
    borderRadius: 2,
    justifyContent: 'center',
  },
  indicator: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginTop: -3,
  },
});