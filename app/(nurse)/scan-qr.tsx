import { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Alert,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { CameraView, useCameraPermissions, BarcodeScanningResult } from 'expo-camera';
import { Icon } from '../../components/ui/Icon';
import { Colors } from '../../constants/colors';
import { Fonts } from '../../constants/fonts';
import { babyService } from '../../services/baby.service';

const { width } = Dimensions.get('window');
const FRAME = width * 0.65;

type ScanState = 'idle' | 'scanning' | 'success' | 'pairing' | 'error';

export default function ScanQRScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ babyId?: string }>();
  const [permission, requestPermission] = useCameraPermissions();
  const [scanState, setScanState] = useState<ScanState>('idle');
  const [scannedData, setScannedData] = useState<string | null>(null);
  const [selectedBabyId, setSelectedBabyId] = useState<string | null>(
    params.babyId || null
  );
  const [isTorchOn, setIsTorchOn] = useState(false);
  const isProcessing = useRef(false);

  // Request permission otomatis saat masuk halaman
  useEffect(() => {
    if (!permission?.granted) {
      requestPermission();
    }
  }, []);

  const handleBarCodeScanned = async (result: BarcodeScanningResult) => {
    // Guard: jangan proses kalau sedang proses atau sudah sukses
    if (isProcessing.current || scanState === 'success') return;
    isProcessing.current = true;

    const { data } = result;
    console.log('[QR] Scanned:', data);

    // Validasi format QR Smart Vision
    // Format yang diharapkan dari ESP32: {"deviceId":"xxx","macAddress":"AA:BB:CC:DD:EE:FF"}
    try {
      let deviceId: string;
      let macAddress: string;

      // Coba parse sebagai JSON
      try {
        const parsed = JSON.parse(data);
        deviceId = parsed.deviceId || parsed.device_id;
        macAddress = parsed.macAddress || parsed.mac_address;
      } catch {
        // Kalau bukan JSON, anggap data langsung sebagai deviceId
        deviceId = data;
        macAddress = data;
      }

      if (!deviceId) {
        throw new Error('Format QR tidak valid');
      }

      setScannedData(deviceId);
      setScanState('success');
    } catch {
      setScanState('error');
      Alert.alert(
        'QR Tidak Valid',
        'QR code ini bukan dari perangkat Smart Vision.',
        [{ text: 'Scan Ulang', onPress: () => {
          setScanState('idle');
          isProcessing.current = false;
        }}]
      );
      isProcessing.current = false;
    }
  };

  const handleConfirmPairing = async () => {
    if (!scannedData || !selectedBabyId) {
      Alert.alert(
        'Pilih Bayi',
        'Pilih bayi yang akan dihubungkan ke perangkat ini.'
      );
      return;
    }

    setScanState('pairing');
    try {
      await babyService.pairDevice(selectedBabyId, scannedData);
      Alert.alert(
        'Berhasil!',
        'Perangkat berhasil dihubungkan ke data bayi.',
        [{
          text: 'OK',
          onPress: () => router.replace('/(nurse)/dashboard'),
        }]
      );
    } catch (err: any) {
      Alert.alert(
        'Gagal Pairing',
        err.response?.data?.error || err.message || 'Terjadi kesalahan'
      );
      setScanState('success');
    }
  };

  const handleReset = () => {
    setScanState('idle');
    setScannedData(null);
    isProcessing.current = false;
  };

  // ── Belum ada permission ──────────────────────────────────────────
  if (!permission) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.centerBox}>
          <ActivityIndicator color={Colors.secondary} size="large" />
        </View>
      </SafeAreaView>
    );
  }

  if (!permission.granted) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.headerBack}>
            <Icon name="arrow-back" library="ionicons" size={22} color={Colors.white} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Scan QR Perangkat</Text>
          <View style={{ width: 32 }} />
        </View>
        <View style={styles.centerBox}>
          <Icon name="camera-off-outline" library="ionicons" size={64} color={Colors.textDisabled} />
          <Text style={styles.permissionTitle}>Izin Kamera Diperlukan</Text>
          <Text style={styles.permissionText}>
            Smart Vision membutuhkan akses kamera untuk memindai QR code perangkat.
          </Text>
          <TouchableOpacity
            style={styles.permissionBtn}
            onPress={requestPermission}
          >
            <Text style={styles.permissionBtnText}>Izinkan Akses Kamera</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => router.back()}
          >
            <Text style={styles.backBtnText}>Kembali</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // ── Main scanner UI ───────────────────────────────────────────────
  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.headerBack}>
          <Icon name="arrow-back" library="ionicons" size={22} color={Colors.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Scan QR Perangkat</Text>
        <TouchableOpacity
          onPress={() => setIsTorchOn(!isTorchOn)}
          style={styles.torchBtn}
        >
          <Icon
            name={isTorchOn ? 'flashlight' : 'flashlight-outline'}
            library="ionicons"
            size={22}
            color={isTorchOn ? '#FCD34D' : Colors.white}
          />
        </TouchableOpacity>
      </View>

      {/* Kamera */}
      <View style={styles.cameraWrapper}>
        {scanState !== 'success' && scanState !== 'pairing' ? (
          <CameraView
            style={StyleSheet.absoluteFillObject}
            facing="back"
            enableTorch={isTorchOn}
            barcodeScannerSettings={{
              barcodeTypes: ['qr'],
            }}
            onBarcodeScanned={
              scanState === 'idle' ? handleBarCodeScanned : undefined
            }
          />
        ) : (
          <View style={[StyleSheet.absoluteFillObject, { backgroundColor: '#000' }]} />
        )}

        {/* Overlay gelap di luar frame */}
        <View style={styles.overlayTop} />
        <View style={styles.overlayMiddle}>
          <View style={styles.overlaySide} />

          {/* Frame scan */}
          <View
            style={[
              styles.frame,
              scanState === 'success' && styles.frameSuccess,
              scanState === 'error' && styles.frameError,
            ]}
          >
            {/* Sudut frame */}
            <View style={[styles.corner, styles.cornerTL,
              scanState === 'success' ? styles.cornerSuccess : null]} />
            <View style={[styles.corner, styles.cornerTR,
              scanState === 'success' ? styles.cornerSuccess : null]} />
            <View style={[styles.corner, styles.cornerBL,
              scanState === 'success' ? styles.cornerSuccess : null]} />
            <View style={[styles.corner, styles.cornerBR,
              scanState === 'success' ? styles.cornerSuccess : null]} />

            {/* Konten tengah frame */}
            <View style={styles.frameCenter}>
              {scanState === 'idle' && (
                <Text style={styles.frameCenterText}>
                  Arahkan ke QR code{'\n'}pada perangkat Smart Vision
                </Text>
              )}
              {scanState === 'success' && (
                <>
                  <Icon
                    name="checkmark-circle"
                    library="ionicons"
                    size={56}
                    color={Colors.primary}
                  />
                  <Text style={[styles.frameCenterText, { color: Colors.primary }]}>
                    QR Terdeteksi!
                  </Text>
                </>
              )}
              {scanState === 'pairing' && (
                <>
                  <ActivityIndicator color={Colors.secondary} size="large" />
                  <Text style={[styles.frameCenterText, { color: Colors.secondary }]}>
                    Menghubungkan...
                  </Text>
                </>
              )}
            </View>
          </View>

          <View style={styles.overlaySide} />
        </View>
        <View style={styles.overlayBottom} />
      </View>

      {/* Panel bawah */}
      <View style={styles.panel}>
        {scanState === 'idle' && (
          <>
            <Text style={styles.panelTitle}>Cara Penggunaan</Text>
            <View style={styles.stepList}>
              {[
                'Pastikan stiker QR pada perangkat Smart Vision terlihat jelas',
                'Arahkan kamera ke QR code hingga terbaca otomatis',
                'Konfirmasi untuk menghubungkan ke data bayi',
              ].map((step, i) => (
                <View key={i} style={styles.stepItem}>
                  <View style={styles.stepNum}>
                    <Text style={styles.stepNumText}>{i + 1}</Text>
                  </View>
                  <Text style={styles.stepText}>{step}</Text>
                </View>
              ))}
            </View>
          </>
        )}

        {scanState === 'success' && scannedData && (
          <>
            {/* Info device */}
            <View style={styles.deviceBox}>
              <Icon
                name="cctv"
                library="material"
                size={28}
                color={Colors.secondary}
              />
              <View style={styles.deviceInfo}>
                <Text style={styles.deviceId} numberOfLines={1}>
                  {scannedData}
                </Text>
                <Text style={styles.deviceLabel}>ID Perangkat Smart Vision</Text>
              </View>
            </View>

            {/* Pilih bayi jika belum dipilih */}
            {!selectedBabyId && (
              <View style={styles.warningBox}>
                <Icon
                  name="information-circle-outline"
                  library="ionicons"
                  size={16}
                  color={Colors.warning}
                />
                <Text style={styles.warningText}>
                  Kembali ke dashboard dan buka scan QR dari halaman detail bayi,
                  atau daftarkan bayi baru terlebih dahulu.
                </Text>
              </View>
            )}

            {/* Tombol pairing */}
            <TouchableOpacity
              style={[
                styles.pairBtn,
                !selectedBabyId && styles.pairBtnDisabled,
              ]}
              onPress={handleConfirmPairing}
              disabled={!selectedBabyId}
            >
              <Icon name="link" library="ionicons" size={20} color={Colors.white} />
              <Text style={styles.pairBtnText}>
                {selectedBabyId ? 'Hubungkan ke Bayi' : 'Pilih Bayi Dulu'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.retryBtn} onPress={handleReset}>
              <Text style={styles.retryBtnText}>Scan Ulang</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#000' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: 'rgba(0,0,0,0.85)',
    zIndex: 10,
  },
  headerBack: { padding: 4 },
  headerTitle: {
    fontFamily: Fonts.nunitoBold,
    fontSize: 18,
    color: Colors.white,
  },
  torchBtn: { padding: 4 },
  cameraWrapper: {
    flex: 1,
    position: 'relative',
  },
  overlayTop: {
    position: 'absolute',
    top: 0, left: 0, right: 0,
    height: '15%',
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  overlayMiddle: {
    position: 'absolute',
    top: '15%',
    left: 0, right: 0,
    height: FRAME,
    flexDirection: 'row',
  },
  overlaySide: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  overlayBottom: {
    position: 'absolute',
    bottom: 0, left: 0, right: 0,
    top: `calc(15% + ${FRAME}px)` as any,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  frame: {
    width: FRAME,
    height: FRAME,
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  frameSuccess: {},
  frameError: {},
  corner: {
    position: 'absolute',
    width: 28,
    height: 28,
    borderColor: Colors.white,
  },
  cornerTL: {
    top: 0, left: 0,
    borderTopWidth: 3, borderLeftWidth: 3,
    borderTopLeftRadius: 4,
  },
  cornerTR: {
    top: 0, right: 0,
    borderTopWidth: 3, borderRightWidth: 3,
    borderTopRightRadius: 4,
  },
  cornerBL: {
    bottom: 0, left: 0,
    borderBottomWidth: 3, borderLeftWidth: 3,
    borderBottomLeftRadius: 4,
  },
  cornerBR: {
    bottom: 0, right: 0,
    borderBottomWidth: 3, borderRightWidth: 3,
    borderBottomRightRadius: 4,
  },
  cornerSuccess: { borderColor: Colors.primary },
  frameCenter: { alignItems: 'center', gap: 12, paddingHorizontal: 16 },
  frameCenterText: {
    fontFamily: Fonts.interMedium,
    fontSize: 13,
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
    lineHeight: 20,
  },
  panel: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
    gap: 16,
    minHeight: 240,
  },
  panelTitle: {
    fontFamily: Fonts.nunitoBold,
    fontSize: 16,
    color: Colors.textPrimary,
  },
  stepList: { gap: 12 },
  stepItem: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  stepNum: {
    width: 22, height: 22, borderRadius: 11,
    backgroundColor: Colors.secondaryLight,
    justifyContent: 'center', alignItems: 'center',
  },
  stepNumText: {
    fontFamily: Fonts.nunitoBold,
    fontSize: 12,
    color: Colors.secondary,
  },
  stepText: {
    flex: 1,
    fontFamily: Fonts.interRegular,
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  deviceBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: Colors.secondaryLight,
    borderRadius: 12,
    padding: 16,
  },
  deviceInfo: { flex: 1 },
  deviceId: {
    fontFamily: Fonts.nunitoBold,
    fontSize: 16,
    color: Colors.secondaryDark,
    letterSpacing: 0.5,
  },
  deviceLabel: {
    fontFamily: Fonts.interRegular,
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 2,
  },
  warningBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: Colors.warningLight,
    borderRadius: 10,
    padding: 12,
  },
  warningText: {
    flex: 1,
    fontFamily: Fonts.interRegular,
    fontSize: 12,
    color: Colors.warning,
    lineHeight: 18,
  },
  pairBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: Colors.secondary,
    borderRadius: 12,
    paddingVertical: 14,
  },
  pairBtnDisabled: { backgroundColor: '#B5D4F4' },
  pairBtnText: {
    fontFamily: Fonts.nunitoBold,
    fontSize: 15,
    color: Colors.white,
  },
  retryBtn: { alignItems: 'center', paddingVertical: 8 },
  retryBtnText: {
    fontFamily: Fonts.interMedium,
    fontSize: 14,
    color: Colors.textMuted,
    textDecorationLine: 'underline',
  },
  centerBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
    padding: 32,
    backgroundColor: Colors.backgroundNurse,
  },
  permissionTitle: {
    fontFamily: Fonts.nunitoBold,
    fontSize: 20,
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  permissionText: {
    fontFamily: Fonts.interRegular,
    fontSize: 14,
    color: Colors.textMuted,
    textAlign: 'center',
    lineHeight: 22,
  },
  permissionBtn: {
    backgroundColor: Colors.secondary,
    borderRadius: 12,
    paddingHorizontal: 24,
    paddingVertical: 12,
    marginTop: 8,
  },
  permissionBtnText: {
    fontFamily: Fonts.nunitoBold,
    fontSize: 15,
    color: Colors.white,
  },
  backBtn: { paddingVertical: 8 },
  backBtnText: {
    fontFamily: Fonts.interMedium,
    fontSize: 14,
    color: Colors.textMuted,
    textDecorationLine: 'underline',
  },
});