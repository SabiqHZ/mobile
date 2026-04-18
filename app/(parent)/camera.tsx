import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Dimensions,
  Image,
} from 'react-native';
import { useAuthStore } from '../../stores/auth.store';
import { StatusBadge } from '../../components/ui/StatusBadge';

const { width } = Dimensions.get('window');
const VIDEO_HEIGHT = width * 0.75;

// ── Mock — ganti dengan WebView MJPEG saat backend tersedia ──────────
const MOCK_DEVICE_ONLINE = true;
const MOCK_NIGHT_VISION = false;
const MOCK_POSITION = 'Terlentang (Aman)';
const MOCK_CONFIDENCE = 94;
// ─────────────────────────────────────────────────────────────────────

export default function CameraScreen() {
  const { user } = useAuthStore();
  const [isFullscreen, setIsFullscreen] = useState(false);

  if (!user || user.role !== 'parent') return null;

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Live Kamera</Text>
        <View style={styles.headerBadges}>
          {MOCK_NIGHT_VISION ? (
            <View style={styles.nvBadge}>
              <Text style={styles.nvText}>🌙 Night Vision</Text>
            </View>
          ) : null}
          <StatusBadge online={MOCK_DEVICE_ONLINE} />
        </View>
      </View>

      {/* Video area */}
      <View
        style={[
          styles.videoWrapper,
          { height: isFullscreen ? width * 1.1 : VIDEO_HEIGHT },
        ]}
      >
        {MOCK_DEVICE_ONLINE ? (
          // Placeholder — ganti <Image> ini dengan <WebView> saat backend siap
          <View style={styles.mockVideo}>
            <Text style={styles.mockEmoji}>🎥</Text>
            <Text style={styles.mockText}>Live Stream</Text>
            <Text style={styles.mockSub}>
              WebView MJPEG aktif saat backend tersedia
            </Text>
          </View>
        ) : (
          <View style={styles.offlineBox}>
            <Text style={styles.offlineEmoji}>📵</Text>
            <Text style={styles.offlineText}>Perangkat Offline</Text>
            <Text style={styles.offlineSub}>
              Pastikan Smart Vision menyala dan terhubung WiFi
            </Text>
          </View>
        )}

        {/* Fullscreen toggle */}
        <TouchableOpacity
          style={styles.fullscreenBtn}
          onPress={() => setIsFullscreen(!isFullscreen)}
        >
          <Text style={styles.fullscreenText}>
            {isFullscreen ? '⊠' : '⊡'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Info panel */}
      <View style={styles.infoPanel}>
        <View style={styles.infoRow}>
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Posisi Terdeteksi</Text>
            <Text style={styles.infoValue}>😴 {MOCK_POSITION}</Text>
          </View>
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Akurasi AI</Text>
            <Text style={[styles.infoValue, { color: '#1D9E75' }]}>
              {MOCK_CONFIDENCE}%
            </Text>
          </View>
        </View>

        <View style={styles.divider} />

        <Text style={styles.infoNote}>
          📌 Kamera menggunakan inframerah otomatis saat kondisi gelap
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0d0d0d' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: '#111',
  },
  title: { fontSize: 18, fontWeight: '700', color: '#fff' },
  headerBadges: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  nvBadge: {
    backgroundColor: '#1a1a2e',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  nvText: { fontSize: 11, color: '#a78bfa' },
  videoWrapper: {
    width,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  mockVideo: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    width: '100%',
    borderWidth: 1,
    borderColor: '#1D9E75',
  },
  mockEmoji: { fontSize: 52 },
  mockText: { fontSize: 18, color: '#fff', fontWeight: '600' },
  mockSub: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
    paddingHorizontal: 24,
  },
  offlineBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    padding: 24,
  },
  offlineEmoji: { fontSize: 48 },
  offlineText: { fontSize: 16, color: '#9CA3AF', fontWeight: '600' },
  offlineSub: {
    fontSize: 12,
    color: '#4B5563',
    textAlign: 'center',
    lineHeight: 18,
  },
  fullscreenBtn: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 8,
    padding: 8,
  },
  fullscreenText: { fontSize: 20, color: '#fff' },
  infoPanel: {
    flex: 1,
    backgroundColor: '#1a1a1a',
    padding: 20,
    gap: 14,
  },
  infoRow: { flexDirection: 'row', gap: 16 },
  infoItem: { flex: 1, gap: 4 },
  infoLabel: { fontSize: 11, color: '#6B7280', fontWeight: '600' },
  infoValue: { fontSize: 16, color: '#fff', fontWeight: '600' },
  divider: { height: 1, backgroundColor: '#2a2a2a' },
  infoNote: { fontSize: 12, color: '#4B5563', lineHeight: 18 },
});