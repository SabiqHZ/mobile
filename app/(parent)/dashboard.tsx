import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../stores/auth.store';
import { SleepPositionCard } from '../../components/baby/SleepPositionCard';
import { TempGauge } from '../../components/ui/TempGauge';
import { AlertBanner } from '../../components/ui/AlertBanner';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { BabyStatus } from '../../types';

// ── Mock data — ganti dengan socket real-time nanti ──────────────────
const MOCK_STATUS: BabyStatus = {
  babyId: 'baby-001',
  babyName: 'Bayi Budi',
  bedNumber: 'B-03',
  sleepPosition: 'supine',
  positionConfidence: 0.94,
  temperature: 36.8,
  isCrying: false,
  cryingDurationSec: 0,
  alertLevel: 'normal',
  deviceOnline: true,
  lastUpdated: new Date().toISOString(),
  nightVisionActive: false,
};
// ─────────────────────────────────────────────────────────────────────

export default function ParentDashboard() {
  const { user, logout } = useAuthStore();
  const router = useRouter();

  // Simulasi toggle status untuk demo
  const [status, setStatus] = useState<BabyStatus>(MOCK_STATUS);
  const [alerts, setAlerts] = useState([
    // kosong by default, uncomment untuk test alert:
    // {
    //   id: '1',
    //   message: 'Bayi terdeteksi posisi telungkup!',
    //   severity: 'critical' as const,
    //   time: '09:41',
    // },
  ] as { id: string; message: string; severity: 'warning' | 'critical'; time: string }[]);

  const handleLogout = async () => {
    await logout();
    router.replace('/(auth)/code-entry');
  };

  if (!user || user.role !== 'parent') return null;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Halo, Orang Tua 👋</Text>
            <Text style={styles.babyName}>{user.babyName}</Text>
            <Text style={styles.bedNum}>Tempat Tidur: {status.bedNumber}</Text>
          </View>
          <View style={styles.headerRight}>
            <StatusBadge online={status.deviceOnline} />
            <TouchableOpacity onPress={handleLogout}>
              <Text style={styles.logoutText}>Keluar</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Alert banners */}
        {alerts.map((a) => (
          <AlertBanner
            key={a.id}
            message={a.message}
            severity={a.severity}
            time={a.time}
            onDismiss={() =>
              setAlerts((prev) => prev.filter((x) => x.id !== a.id))
            }
          />
        ))}

        {/* Posisi Tidur */}
        <SleepPositionCard
          position={status.sleepPosition}
          confidence={status.positionConfidence}
          nightVision={status.nightVisionActive}
        />

        {/* Suhu & Tangisan */}
        <View style={styles.row}>
          <TempGauge
            value={status.temperature}
            min={36.5}
            max={37.5}
          />
          <View style={styles.cryCard}>
            <Text style={styles.cryLabel}>Status Tangisan</Text>
            <Text style={styles.cryEmoji}>
              {status.isCrying ? '😭' : '😴'}
            </Text>
            <View
              style={[
                styles.cryBadge,
                status.isCrying ? styles.cryActive : styles.cryNormal,
              ]}
            >
              <Text
                style={[
                  styles.cryText,
                  status.isCrying ? styles.cryTextActive : styles.cryTextNormal,
                ]}
              >
                {status.isCrying ? 'Menangis' : 'Tenang'}
              </Text>
            </View>
            {status.isCrying ? (
              <Text style={styles.cryDuration}>
                {status.cryingDurationSec}s
              </Text>
            ) : null}
          </View>
        </View>

        {/* Demo toggle buttons */}
        <View style={styles.demoBox}>
          <Text style={styles.demoTitle}>🧪 Demo — Simulasi Status</Text>
          <View style={styles.demoRow}>
            <TouchableOpacity
              style={styles.demoBtn}
              onPress={() =>
                setStatus((s) => ({ ...s, sleepPosition: 'supine', alertLevel: 'normal' }))
              }
            >
              <Text style={styles.demoBtnText}>😴 Terlentang</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.demoBtn, styles.demoBtnDanger]}
              onPress={() =>
                setStatus((s) => ({ ...s, sleepPosition: 'prone', alertLevel: 'critical' }))
              }
            >
              <Text style={styles.demoBtnText}>⚠️ Telungkup</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.demoBtn, styles.demoBtnWarn]}
              onPress={() =>
                setStatus((s) => ({ ...s, sleepPosition: 'lateral', alertLevel: 'warning' }))
              }
            >
              <Text style={styles.demoBtnText}>↔️ Miring</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.demoRow}>
            <TouchableOpacity
              style={styles.demoBtn}
              onPress={() =>
                setStatus((s) => ({ ...s, isCrying: !s.isCrying, cryingDurationSec: 15 }))
              }
            >
              <Text style={styles.demoBtnText}>
                {status.isCrying ? '🔇 Stop Tangis' : '😭 Simulasi Tangis'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.demoBtn}
              onPress={() =>
                setStatus((s) => ({ ...s, temperature: s.temperature === 36.8 ? 38.2 : 36.8 }))
              }
            >
              <Text style={styles.demoBtnText}>
                {status.temperature > 37.5 ? '🌡️ Suhu Normal' : '🔥 Suhu Tinggi'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Last updated */}
        <Text style={styles.lastUpdated}>
          Diperbarui: {new Date(status.lastUpdated).toLocaleTimeString('id-ID')}
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F0F9F5' },
  scroll: { flex: 1 },
  content: { padding: 20, gap: 16, paddingBottom: 40 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  greeting: { fontSize: 14, color: '#0F6E56' },
  babyName: { fontSize: 22, fontWeight: '700', color: '#085041', marginTop: 2 },
  bedNum: { fontSize: 12, color: '#6B7280', marginTop: 2 },
  headerRight: { alignItems: 'flex-end', gap: 8 },
  logoutText: { fontSize: 12, color: '#E24B4A', fontWeight: '600' },
  row: { flexDirection: 'row', gap: 12 },
  cryCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    gap: 8,
  },
  cryLabel: { fontSize: 12, color: '#6B7280', fontWeight: '600' },
  cryEmoji: { fontSize: 32 },
  cryBadge: {
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 5,
    width: '100%',
    alignItems: 'center',
  },
  cryActive: { backgroundColor: '#FCEBEB' },
  cryNormal: { backgroundColor: '#E1F5EE' },
  cryText: { fontSize: 13, fontWeight: '700' },
  cryTextActive: { color: '#A32D2D' },
  cryTextNormal: { color: '#085041' },
  cryDuration: { fontSize: 11, color: '#9CA3AF' },
  demoBox: {
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 16,
    gap: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderStyle: 'dashed',
  },
  demoTitle: { fontSize: 12, color: '#6B7280', fontWeight: '600' },
  demoRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  demoBtn: {
    backgroundColor: '#E1F5EE',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  demoBtnDanger: { backgroundColor: '#FCEBEB' },
  demoBtnWarn: { backgroundColor: '#FAEEDA' },
  demoBtnText: { fontSize: 12, fontWeight: '600', color: '#374151' },
  lastUpdated: {
    fontSize: 11,
    color: '#9CA3AF',
    textAlign: 'center',
  },
});