import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useAuthStore } from '../../stores/auth.store';
import { DailyReport } from '../../types';

// ── Mock data ────────────────────────────────────────────────────────
const MOCK_REPORT: DailyReport = {
  babyId: 'baby-001',
  date: new Date().toISOString().split('T')[0],
  totalProneEvents: 2,
  avgTemperature: 36.8,
  maxTemperature: 37.4,
  minTemperature: 36.5,
  totalCryingEvents: 5,
  hourlyPositions: [
    { hour: 0, supine: 55, prone: 0, lateral: 5 },
    { hour: 1, supine: 60, prone: 0, lateral: 0 },
    { hour: 2, supine: 50, prone: 5, lateral: 5 },
    { hour: 3, supine: 60, prone: 0, lateral: 0 },
    { hour: 4, supine: 45, prone: 10, lateral: 5 },
    { hour: 5, supine: 60, prone: 0, lateral: 0 },
    { hour: 6, supine: 55, prone: 0, lateral: 5 },
    { hour: 7, supine: 60, prone: 0, lateral: 0 },
    { hour: 8, supine: 50, prone: 0, lateral: 10 },
    { hour: 9, supine: 60, prone: 0, lateral: 0 },
  ],
  temperatureTimeline: [],
};
// ─────────────────────────────────────────────────────────────────────

export default function ReportScreen() {
  const { user } = useAuthStore();
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [report] = useState<DailyReport>(MOCK_REPORT);

  const goDay = (dir: -1 | 1) => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + dir);
    const today = new Date().toISOString().split('T')[0];
    if (d.toISOString().split('T')[0] <= today) {
      setSelectedDate(d.toISOString().split('T')[0]);
    }
  };

  if (!user || user.role !== 'parent') return null;

  const maxBar = Math.max(
    ...report.hourlyPositions.map((h) => h.supine + h.prone + h.lateral),
    1
  );

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Laporan Harian</Text>

        {/* Date picker */}
        <View style={styles.datePicker}>
          <TouchableOpacity onPress={() => goDay(-1)} style={styles.dateBtn}>
            <Text style={styles.dateBtnText}>‹</Text>
          </TouchableOpacity>
          <Text style={styles.dateText}>
            {new Date(selectedDate).toLocaleDateString('id-ID', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })}
          </Text>
          <TouchableOpacity onPress={() => goDay(1)} style={styles.dateBtn}>
            <Text style={styles.dateBtnText}>›</Text>
          </TouchableOpacity>
        </View>

        {/* Summary cards */}
        <View style={styles.summaryRow}>
          <View style={styles.summaryCard}>
            <Text style={[styles.summaryValue, { color: '#E24B4A' }]}>
              {report.totalProneEvents}x
            </Text>
            <Text style={styles.summaryLabel}>Telungkup</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={[styles.summaryValue, { color: '#1D9E75' }]}>
              {report.avgTemperature.toFixed(1)}°C
            </Text>
            <Text style={styles.summaryLabel}>Suhu Rata-rata</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={[styles.summaryValue, { color: '#378ADD' }]}>
              {report.totalCryingEvents}x
            </Text>
            <Text style={styles.summaryLabel}>Tangisan</Text>
          </View>
        </View>

        {/* Bar chart posisi tidur */}
        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>Posisi Tidur per Jam</Text>

          {/* Legend */}
          <View style={styles.legend}>
            {[
              { color: '#1D9E75', label: 'Terlentang' },
              { color: '#E24B4A', label: 'Telungkup' },
              { color: '#378ADD', label: 'Miring' },
            ].map((l) => (
              <View key={l.label} style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: l.color }]} />
                <Text style={styles.legendText}>{l.label}</Text>
              </View>
            ))}
          </View>

          {/* Bars */}
          {report.hourlyPositions.map((h) => {
            const total = h.supine + h.prone + h.lateral || 1;
            return (
              <View key={h.hour} style={styles.barRow}>
                <Text style={styles.barHour}>
                  {h.hour.toString().padStart(2, '0')}:00
                </Text>
                <View style={styles.barTrack}>
                  {h.supine > 0 ? (
                    <View
                      style={[
                        styles.barSeg,
                        {
                          flex: h.supine,
                          backgroundColor: '#1D9E75',
                        },
                      ]}
                    />
                  ) : null}
                  {h.prone > 0 ? (
                    <View
                      style={[
                        styles.barSeg,
                        {
                          flex: h.prone,
                          backgroundColor: '#E24B4A',
                        },
                      ]}
                    />
                  ) : null}
                  {h.lateral > 0 ? (
                    <View
                      style={[
                        styles.barSeg,
                        {
                          flex: h.lateral,
                          backgroundColor: '#378ADD',
                        },
                      ]}
                    />
                  ) : null}
                  {/* sisa kosong */}
                  <View style={{ flex: maxBar - total }} />
                </View>
                <Text style={styles.barTotal}>{total}m</Text>
              </View>
            );
          })}
        </View>

        {/* Suhu ringkasan */}
        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>Ringkasan Suhu</Text>
          <View style={styles.tempRow}>
            <View style={styles.tempItem}>
              <Text style={[styles.tempVal, { color: '#378ADD' }]}>
                {report.minTemperature.toFixed(1)}°C
              </Text>
              <Text style={styles.tempLabel}>Minimum</Text>
            </View>
            <View style={[styles.tempItem, styles.tempItemCenter]}>
              <Text style={[styles.tempVal, { color: '#1D9E75', fontSize: 26 }]}>
                {report.avgTemperature.toFixed(1)}°C
              </Text>
              <Text style={styles.tempLabel}>Rata-rata</Text>
            </View>
            <View style={styles.tempItem}>
              <Text style={[styles.tempVal, { color: '#E24B4A' }]}>
                {report.maxTemperature.toFixed(1)}°C
              </Text>
              <Text style={styles.tempLabel}>Maksimum</Text>
            </View>
          </View>

          {/* Normal range indicator */}
          <View style={styles.normalRange}>
            <Text style={styles.normalRangeText}>
              ✅ Rentang normal: 36.5°C – 37.5°C
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F0F9F5' },
  content: { padding: 20, gap: 16, paddingBottom: 40 },
  title: { fontSize: 22, fontWeight: '700', color: '#085041' },
  datePicker: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 4,
  },
  dateBtn: { padding: 10 },
  dateBtnText: { fontSize: 26, color: '#1D9E75', fontWeight: '700' },
  dateText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
    textAlign: 'center',
  },
  summaryRow: { flexDirection: 'row', gap: 10 },
  summaryCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    gap: 4,
  },
  summaryValue: { fontSize: 22, fontWeight: '700' },
  summaryLabel: { fontSize: 11, color: '#6B7280', textAlign: 'center' },
  chartCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    gap: 12,
  },
  chartTitle: { fontSize: 15, fontWeight: '700', color: '#111827' },
  legend: { flexDirection: 'row', gap: 16, flexWrap: 'wrap' },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { fontSize: 11, color: '#6B7280' },
  barRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  barHour: { fontSize: 11, color: '#9CA3AF', width: 40 },
  barTrack: {
    flex: 1,
    height: 14,
    borderRadius: 7,
    flexDirection: 'row',
    overflow: 'hidden',
    backgroundColor: '#F3F4F6',
  },
  barSeg: { height: '100%' },
  barTotal: { fontSize: 10, color: '#9CA3AF', width: 28, textAlign: 'right' },
  tempRow: { flexDirection: 'row', justifyContent: 'space-around' },
  tempItem: { alignItems: 'center', gap: 4 },
  tempItemCenter: {
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: 20,
  },
  tempVal: { fontSize: 20, fontWeight: '700' },
  tempLabel: { fontSize: 11, color: '#6B7280' },
  normalRange: {
    backgroundColor: '#E1F5EE',
    borderRadius: 8,
    padding: 10,
    alignItems: 'center',
  },
  normalRangeText: { fontSize: 12, color: '#085041', fontWeight: '600' },
});