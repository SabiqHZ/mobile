import { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../stores/auth.store';
import { Icon } from '../../components/ui/Icon';
import { Colors } from '../../constants/colors';
import { Fonts } from '../../constants/fonts';
import { babyService } from '../../services/baby.service';
import { Baby } from '../../types';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 48) / 2;

// ── Tipe data baby dari API (include relasi) ──────────────────────────
interface BabyWithStatus extends Baby {
  baby_statuses?: {
    sleep_position: string;
    position_confidence: number;
    temperature: number;
    is_crying: boolean;
    crying_duration_sec: number;
    alert_level: string;
    night_vision_active: boolean;
    updated_at: string;
  } | null;
  devices?: {
    id: string;
    mac_address: string;
    is_online: boolean;
    last_heartbeat: string | null;
  } | null;
}

const alertConfig = {
  normal: { color: Colors.primary, bg: Colors.primaryLight, label: 'Normal' },
  warning: { color: Colors.warning, bg: Colors.warningLight, label: 'Perhatian' },
  critical: { color: Colors.danger, bg: Colors.dangerLight, label: 'Bahaya' },
};

const positionLabel: Record<string, string> = {
  supine: 'Terlentang',
  prone: 'Telungkup',
  lateral: 'Miring',
  unknown: 'Tidak Terdeteksi',
};

function BabyCard({
  baby,
  onPress,
}: {
  baby: BabyWithStatus;
  onPress: () => void;
}) {
  const status = baby.baby_statuses;
  const device = baby.devices;
  const alertLevel = (status?.alert_level || 'normal') as keyof typeof alertConfig;
  const alert = alertConfig[alertLevel] || alertConfig.normal;
  const isOnline = device?.is_online ?? false;

  return (
    <TouchableOpacity
      style={[
        styles.card,
        { borderTopColor: alert.color, borderTopWidth: 3 },
        !isOnline && styles.cardOffline,
      ]}
      onPress={onPress}
      activeOpacity={0.85}
    >
      {/* Thumbnail area */}
      <View style={styles.cardThumb}>
        <Icon
          name="baby-face-outline"
          library="material"
          size={40}
          color={isOnline ? alert.color : Colors.textDisabled}
        />

        {/* Night vision badge */}
        {status?.night_vision_active ? (
          <View style={styles.nvPill}>
            <Icon name="moon" library="ionicons" size={10} color="#a78bfa" />
            <Text style={styles.nvText}>NV</Text>
          </View>
        ) : null}

        {/* Online/offline badge */}
        <View
          style={[
            styles.onlinePill,
            { backgroundColor: isOnline ? '#052e16' : Colors.borderLight },
          ]}
        >
          <View
            style={[
              styles.onlineDot,
              { backgroundColor: isOnline ? '#4ade80' : Colors.textDisabled },
            ]}
          />
          <Text
            style={[
              styles.onlinePillText,
              { color: isOnline ? '#4ade80' : Colors.textDisabled },
            ]}
          >
            {isOnline ? 'Live' : 'Offline'}
          </Text>
        </View>
      </View>

      {/* Info */}
      <View style={styles.cardInfo}>
        <Text style={styles.cardName} numberOfLines={1}>
          {baby.name}
        </Text>
        <Text style={styles.cardBed}>Bed {baby.bedNumber}</Text>

        {/* Alert badge */}
        <View style={[styles.alertBadge, { backgroundColor: alert.bg }]}>
          <Text style={[styles.alertBadgeText, { color: alert.color }]}>
            {alert.label}
          </Text>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          {status?.temperature ? (
            <View style={styles.statItem}>
              <Icon
                name="thermometer"
                library="material"
                size={12}
                color={Colors.textMuted}
              />
              <Text style={styles.statText}>
                {status.temperature.toFixed(1)}°C
              </Text>
            </View>
          ) : null}
          {status?.is_crying ? (
            <View style={styles.statItem}>
              <Icon
                name="emoticon-cry-outline"
                library="material"
                size={12}
                color={Colors.danger}
              />
              <Text style={[styles.statText, { color: Colors.danger }]}>
                {status.crying_duration_sec}s
              </Text>
            </View>
          ) : null}
        </View>

        {/* Posisi */}
        <Text style={styles.cardPosition} numberOfLines={1}>
          {positionLabel[status?.sleep_position || 'unknown'] || 'Tidak Terdeteksi'}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

export default function NurseDashboard() {
  const { user, logout } = useAuthStore();
  const router = useRouter();
  const [babies, setBabies] = useState<BabyWithStatus[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchBabies = useCallback(async () => {
    try {
      setError(null);
      const data = await babyService.getBabies();
      setBabies(data as BabyWithStatus[]);
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || 'Gagal memuat data');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchBabies();
  }, [fetchBabies]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchBabies();
  };

  const handleLogout = async () => {
    await logout();
    router.replace('/(auth)/code-entry');
  };

  if (!user || user.role !== 'nurse') return null;

  const criticalCount = babies.filter(
    (b) => b.baby_statuses?.alert_level === 'critical'
  ).length;

  const onlineCount = babies.filter((b) => b.devices?.is_online).length;

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Dashboard</Text>
          <Text style={styles.headerSub}>
            {user.name}
          </Text>
        </View>
        <View style={styles.headerRight}>
          {criticalCount > 0 ? (
            <View style={styles.criticalBadge}>
              <Icon
                name="alert-circle"
                library="ionicons"
                size={14}
                color={Colors.white}
              />
              <Text style={styles.criticalBadgeText}>{criticalCount}</Text>
            </View>
          ) : null}
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => router.push('/(nurse)/register-baby')}
          >
            <Icon
              name="add-circle"
              library="ionicons"
              size={30}
              color={Colors.secondary}
            />
          </TouchableOpacity>
          <TouchableOpacity onPress={handleLogout}>
            <Icon
              name="log-out-outline"
              library="ionicons"
              size={24}
              color={Colors.textMuted}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Summary bar */}
      <View style={styles.summaryBar}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryNum}>{babies.length}</Text>
          <Text style={styles.summaryLabel}>Total Bayi</Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryNum, { color: Colors.primary }]}>
            {onlineCount}
          </Text>
          <Text style={styles.summaryLabel}>Online</Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryNum, { color: Colors.warning }]}>
            {babies.filter((b) => b.baby_statuses?.alert_level === 'warning').length}
          </Text>
          <Text style={styles.summaryLabel}>Perhatian</Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryNum, { color: Colors.danger }]}>
            {criticalCount}
          </Text>
          <Text style={styles.summaryLabel}>Bahaya</Text>
        </View>
      </View>

      {/* Content */}
      {isLoading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={Colors.secondary} />
          <Text style={styles.loadingText}>Memuat data bayi...</Text>
        </View>
      ) : error ? (
        <View style={styles.centerBox}>
          <Icon
            name="wifi-off"
            library="material"
            size={48}
            color={Colors.textDisabled}
          />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={fetchBabies}>
            <Text style={styles.retryText}>Coba Lagi</Text>
          </TouchableOpacity>
        </View>
      ) : babies.length === 0 ? (
        <View style={styles.centerBox}>
          <Icon
            name="baby-face-outline"
            library="material"
            size={64}
            color={Colors.textDisabled}
          />
          <Text style={styles.emptyTitle}>Belum Ada Bayi</Text>
          <Text style={styles.emptyText}>
            Tap tombol + untuk mendaftarkan bayi baru
          </Text>
          <TouchableOpacity
            style={styles.addFirstBtn}
            onPress={() => router.push('/(nurse)/register-baby')}
          >
            <Icon
              name="add-circle-outline"
              library="ionicons"
              size={18}
              color={Colors.white}
            />
            <Text style={styles.addFirstBtnText}>Daftarkan Bayi Pertama</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.grid}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              colors={[Colors.secondary]}
              tintColor={Colors.secondary}
            />
          }
        >
          {babies.map((baby) => (
            <BabyCard
              key={baby.id}
              baby={baby}
              onPress={() => router.push(`/(nurse)/baby/${baby.id}`)}
            />
          ))}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.backgroundNurse },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerTitle: {
    fontFamily: Fonts.nunitoBold,
    fontSize: 22,
    color: Colors.secondaryDark,
  },
  headerSub: {
    fontFamily: Fonts.interRegular,
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 2,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  criticalBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.danger,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  criticalBadgeText: {
    fontFamily: Fonts.interSemiBold,
    fontSize: 12,
    color: Colors.white,
  },
  addBtn: { padding: 2 },
  summaryBar: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  summaryItem: { flex: 1, alignItems: 'center', gap: 2 },
  summaryNum: {
    fontFamily: Fonts.nunitoBold,
    fontSize: 20,
    color: Colors.textPrimary,
  },
  summaryLabel: {
    fontFamily: Fonts.interRegular,
    fontSize: 10,
    color: Colors.textMuted,
  },
  summaryDivider: {
    width: 1,
    height: '80%',
    backgroundColor: Colors.border,
    alignSelf: 'center',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 16,
    gap: 16,
  },
  card: {
    width: CARD_WIDTH,
    backgroundColor: Colors.white,
    borderRadius: 14,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  cardOffline: { opacity: 0.6 },
  cardThumb: {
    height: 110,
    backgroundColor: Colors.borderLight,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  nvPill: {
    position: 'absolute',
    top: 8,
    left: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#1a1a2e',
    borderRadius: 10,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  nvText: {
    fontFamily: Fonts.interMedium,
    fontSize: 9,
    color: '#a78bfa',
  },
  onlinePill: {
    position: 'absolute',
    top: 8,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 10,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  onlineDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  onlinePillText: {
    fontFamily: Fonts.interMedium,
    fontSize: 9,
  },
  cardInfo: { padding: 12, gap: 6 },
  cardName: {
    fontFamily: Fonts.nunitoBold,
    fontSize: 14,
    color: Colors.textPrimary,
  },
  cardBed: {
    fontFamily: Fonts.interRegular,
    fontSize: 11,
    color: Colors.textMuted,
  },
  alertBadge: {
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    alignSelf: 'flex-start',
  },
  alertBadgeText: {
    fontFamily: Fonts.interSemiBold,
    fontSize: 10,
  },
  statsRow: { flexDirection: 'row', gap: 10 },
  statItem: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  statText: {
    fontFamily: Fonts.interMedium,
    fontSize: 11,
    color: Colors.textMuted,
  },
  cardPosition: {
    fontFamily: Fonts.interRegular,
    fontSize: 11,
    color: Colors.textMuted,
  },
  centerBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    padding: 32,
  },
  loadingText: {
    fontFamily: Fonts.interRegular,
    fontSize: 14,
    color: Colors.textMuted,
  },
  errorText: {
    fontFamily: Fonts.interRegular,
    fontSize: 14,
    color: Colors.textMuted,
    textAlign: 'center',
  },
  retryBtn: {
    backgroundColor: Colors.secondary,
    borderRadius: 10,
    paddingHorizontal: 24,
    paddingVertical: 10,
    marginTop: 8,
  },
  retryText: {
    fontFamily: Fonts.interSemiBold,
    fontSize: 14,
    color: Colors.white,
  },
  emptyTitle: {
    fontFamily: Fonts.nunitoBold,
    fontSize: 18,
    color: Colors.textPrimary,
  },
  emptyText: {
    fontFamily: Fonts.interRegular,
    fontSize: 14,
    color: Colors.textMuted,
    textAlign: 'center',
  },
  addFirstBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.secondary,
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 12,
    marginTop: 8,
  },
  addFirstBtnText: {
    fontFamily: Fonts.nunitoBold,
    fontSize: 14,
    color: Colors.white,
  },
});