import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Icon } from '../../components/ui/Icon';
import { Colors } from '../../constants/colors';
import { Fonts } from '../../constants/fonts';
import { babyService } from '../../services/baby.service';
import { Baby } from '../../types';

interface BabyForm {
  name: string;
  bedNumber: string;
  dateOfBirth: string;
  parentName: string;
}

export default function RegisterBabyScreen() {
  const router = useRouter();
  const [form, setForm] = useState<BabyForm>({
    name: '',
    bedNumber: '',
    dateOfBirth: '',
    parentName: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [registeredBaby, setRegisteredBaby] = useState<Baby | null>(null);

  const update = (key: keyof BabyForm, val: string) =>
    setForm((f) => ({ ...f, [key]: val }));

  const isValid =
    form.name.trim() !== '' &&
    form.bedNumber.trim() !== '' &&
    form.dateOfBirth.trim() !== '' &&
    form.parentName.trim() !== '';

  const handleSubmit = async () => {
    if (!isValid) {
      Alert.alert('Lengkapi Data', 'Semua field wajib diisi.');
      return;
    }

    // Validasi format tanggal DD/MM/YYYY
    const dateRegex = /^\d{2}\/\d{2}\/\d{4}$/;
    if (!dateRegex.test(form.dateOfBirth)) {
      Alert.alert('Format Salah', 'Tanggal lahir harus dalam format DD/MM/YYYY');
      return;
    }

    setIsLoading(true);
    try {
      // Konversi DD/MM/YYYY → YYYY-MM-DD untuk backend
      const [day, month, year] = form.dateOfBirth.split('/');
      const isoDate = `${year}-${month}-${day}`;

      const baby = await babyService.registerBaby({
        name: form.name.trim(),
        bedNumber: form.bedNumber.trim(),
        dateOfBirth: isoDate,
        parentName: form.parentName.trim(),
      });

      setRegisteredBaby(baby);
    } catch (err: any) {
      Alert.alert(
        'Gagal Mendaftarkan',
        err.response?.data?.error || err.message || 'Terjadi kesalahan, coba lagi.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  // ── Tampilan sukses ───────────────────────────────────────────────
  if (registeredBaby) {
    return (
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.successContainer}>
          {/* Icon sukses */}
          <View style={styles.successIconWrapper}>
            <Icon
              name="checkmark-circle"
              library="ionicons"
              size={72}
              color={Colors.primary}
            />
          </View>

          <Text style={styles.successTitle}>Bayi Berhasil Didaftarkan!</Text>
          <Text style={styles.successSub}>
            Berikan kode berikut kepada orang tua
          </Text>

          {/* Kode unik */}
          <View style={styles.codeBox}>
            <Text style={styles.codeLabel}>KODE AKSES ORANG TUA</Text>
            <Text style={styles.codeValue}>{registeredBaby.uniqueCode}</Text>
            <Text style={styles.codeNote}>
              Kode berlaku selama pasien dirawat
            </Text>
          </View>

          {/* Info bayi */}
          <View style={styles.babyInfoBox}>
            <View style={styles.babyInfoRow}>
              <Icon
                name="baby-face-outline"
                library="material"
                size={20}
                color={Colors.textMuted}
              />
              <Text style={styles.babyInfoText}>{registeredBaby.name}</Text>
            </View>
            <View style={styles.babyInfoRow}>
              <Icon
                name="bed"
                library="ionicons"
                size={20}
                color={Colors.textMuted}
              />
              <Text style={styles.babyInfoText}>
                Tempat Tidur {registeredBaby.bedNumber}
              </Text>
            </View>
            <View style={styles.babyInfoRow}>
              <Icon
                name="person-outline"
                library="ionicons"
                size={20}
                color={Colors.textMuted}
              />
              <Text style={styles.babyInfoText}>{registeredBaby.parentName}</Text>
            </View>
          </View>

          {/* Tombol aksi */}
          <TouchableOpacity
            style={styles.scanBtn}
            onPress={() => router.replace('/(nurse)/scan-qr')}
          >
            <Icon
              name="qr-code"
              library="ionicons"
              size={20}
              color={Colors.white}
            />
            <Text style={styles.scanBtnText}>Lanjut Scan QR Perangkat</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.addAnotherBtn}
            onPress={() => {
              setRegisteredBaby(null);
              setForm({ name: '', bedNumber: '', dateOfBirth: '', parentName: '' });
            }}
          >
            <Icon
              name="add-circle-outline"
              library="ionicons"
              size={18}
              color={Colors.secondary}
            />
            <Text style={styles.addAnotherText}>Daftarkan Bayi Lain</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.backToDashBtn}
            onPress={() => router.replace('/(nurse)/dashboard')}
          >
            <Text style={styles.backToDashText}>Kembali ke Dashboard</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ── Form ──────────────────────────────────────────────────────────
  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.headerBack}
        >
          <Icon
            name="arrow-back"
            library="ionicons"
            size={22}
            color={Colors.secondaryDark}
          />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Daftarkan Bayi Baru</Text>
        <View style={{ width: 32 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Info box */}
        <View style={styles.infoBox}>
          <Icon
            name="information-circle-outline"
            library="ionicons"
            size={18}
            color={Colors.secondary}
          />
          <Text style={styles.infoText}>
            Kode unik 8 karakter akan otomatis di-generate setelah data tersimpan.
          </Text>
        </View>

        {/* Form card */}
        <View style={styles.formCard}>
          <Field
            label="Nama Bayi"
            placeholder="contoh: Bayi Budi Santoso"
            value={form.name}
            onChangeText={(v) => update('name', v)}
            icon="baby-face-outline"
            iconLibrary="material"
          />
          <View style={styles.divider} />
          <Field
            label="Nomor Tempat Tidur"
            placeholder="contoh: B-03"
            value={form.bedNumber}
            onChangeText={(v) => update('bedNumber', v)}
            icon="bed"
            iconLibrary="ionicons"
          />
          <View style={styles.divider} />
          <Field
            label="Tanggal Lahir"
            placeholder="DD/MM/YYYY"
            value={form.dateOfBirth}
            onChangeText={(v) => {
              // Auto-format: tambah slash otomatis
              let val = v.replace(/\D/g, '');
              if (val.length >= 3 && val.length <= 4) {
                val = val.slice(0, 2) + '/' + val.slice(2);
              } else if (val.length > 4) {
                val = val.slice(0, 2) + '/' + val.slice(2, 4) + '/' + val.slice(4, 8);
              }
              update('dateOfBirth', val);
            }}
            icon="calendar-outline"
            iconLibrary="ionicons"
            keyboardType="numeric"
            maxLength={10}
          />
          <View style={styles.divider} />
          <Field
            label="Nama Orang Tua"
            placeholder="contoh: Budi Santoso"
            value={form.parentName}
            onChangeText={(v) => update('parentName', v)}
            icon="person-outline"
            iconLibrary="ionicons"
          />
        </View>

        {/* Submit button */}
        <TouchableOpacity
          style={[
            styles.submitBtn,
            !isValid || isLoading ? styles.submitBtnDisabled : null,
          ]}
          onPress={handleSubmit}
          disabled={!isValid || isLoading}
          activeOpacity={0.85}
        >
          {isLoading ? (
            <ActivityIndicator color={Colors.white} />
          ) : (
            <>
              <Icon
                name="save-outline"
                library="ionicons"
                size={20}
                color={Colors.white}
              />
              <Text style={styles.submitBtnText}>Simpan & Generate Kode</Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

// ── Field component ───────────────────────────────────────────────────

interface FieldProps {
  label: string;
  placeholder: string;
  value: string;
  onChangeText: (v: string) => void;
  icon: string;
  iconLibrary?: 'ionicons' | 'material' | 'feather';
  keyboardType?: 'default' | 'numeric';
  maxLength?: number;
}

function Field({
  label,
  placeholder,
  value,
  onChangeText,
  icon,
  iconLibrary = 'material',
  keyboardType = 'default',
  maxLength,
}: FieldProps) {
  return (
    <View style={fieldStyles.wrapper}>
      <Text style={fieldStyles.label}>{label}</Text>
      <View style={fieldStyles.inputRow}>
        <Icon
          name={icon}
          library={iconLibrary}
          size={18}
          color={Colors.textMuted}
        />
        <TextInput
          style={fieldStyles.input}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={Colors.textDisabled}
          keyboardType={keyboardType}
          maxLength={maxLength}
          autoCapitalize="words"
        />
      </View>
    </View>
  );
}

// ── Styles ────────────────────────────────────────────────────────────

const fieldStyles = StyleSheet.create({
  wrapper: { gap: 6, paddingVertical: 4 },
  label: {
    fontFamily: Fonts.interSemiBold,
    fontSize: 12,
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  input: {
    flex: 1,
    fontFamily: Fonts.interRegular,
    fontSize: 15,
    color: Colors.textPrimary,
    paddingVertical: 8,
  },
});

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.backgroundNurse },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerBack: { padding: 4 },
  headerTitle: {
    fontFamily: Fonts.nunitoBold,
    fontSize: 18,
    color: Colors.secondaryDark,
  },

  // Content
  content: { padding: 20, gap: 16, paddingBottom: 40 },

  // Info box
  infoBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: Colors.secondaryLight,
    borderRadius: 10,
    padding: 14,
  },
  infoText: {
    flex: 1,
    fontFamily: Fonts.interRegular,
    fontSize: 13,
    color: Colors.secondaryMid,
    lineHeight: 20,
  },

  // Form
  formCard: {
    backgroundColor: Colors.white,
    borderRadius: 14,
    padding: 20,
    gap: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  divider: { height: 1, backgroundColor: Colors.border },

  // Submit
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: Colors.secondary,
    borderRadius: 12,
    paddingVertical: 15,
  },
  submitBtnDisabled: { backgroundColor: '#B5D4F4' },
  submitBtnText: {
    fontFamily: Fonts.nunitoBold,
    fontSize: 16,
    color: Colors.white,
  },

  // Success state
  successContainer: {
    padding: 24,
    alignItems: 'center',
    gap: 16,
    paddingBottom: 40,
  },
  successIconWrapper: { marginTop: 16, marginBottom: 8 },
  successTitle: {
    fontFamily: Fonts.nunitoExtraBold,
    fontSize: 24,
    color: Colors.primaryDark,
    textAlign: 'center',
  },
  successSub: {
    fontFamily: Fonts.interRegular,
    fontSize: 14,
    color: Colors.textMuted,
    textAlign: 'center',
  },

  // Kode box
  codeBox: {
    backgroundColor: Colors.primaryLight,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    gap: 8,
    width: '100%',
    borderWidth: 2,
    borderColor: Colors.primary,
  },
  codeLabel: {
    fontFamily: Fonts.interSemiBold,
    fontSize: 11,
    color: Colors.primaryMid,
    letterSpacing: 1.5,
  },
  codeValue: {
    fontFamily: Fonts.nunitoExtraBold,
    fontSize: 38,
    color: Colors.primaryDark,
    letterSpacing: 6,
  },
  codeNote: {
    fontFamily: Fonts.interRegular,
    fontSize: 12,
    color: Colors.textMuted,
  },

  // Baby info
  babyInfoBox: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 16,
    gap: 12,
    width: '100%',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  babyInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  babyInfoText: {
    fontFamily: Fonts.interMedium,
    fontSize: 14,
    color: Colors.textSecondary,
  },

  // Action buttons
  scanBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: Colors.secondary,
    borderRadius: 12,
    paddingVertical: 14,
    width: '100%',
  },
  scanBtnText: {
    fontFamily: Fonts.nunitoBold,
    fontSize: 15,
    color: Colors.white,
  },
  addAnotherBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1.5,
    borderColor: Colors.secondary,
    borderRadius: 12,
    paddingVertical: 12,
    width: '100%',
  },
  addAnotherText: {
    fontFamily: Fonts.interSemiBold,
    fontSize: 14,
    color: Colors.secondary,
  },
  backToDashBtn: {
    paddingVertical: 8,
  },
  backToDashText: {
    fontFamily: Fonts.interMedium,
    fontSize: 14,
    color: Colors.textMuted,
    textDecorationLine: 'underline',
  },
});