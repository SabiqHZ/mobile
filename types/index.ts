// types/index.ts — pastikan semua ini ada

export type UserRole = 'nurse' | 'parent';

export interface NurseUser {
  role: 'nurse';
  id: string;
  name: string;
  unitId: string;
  token: string;
}

export interface ParentUser {
  role: 'parent';
  babyId: string;
  babyName: string;
  uniqueCode: string;
  token: string;
}

export type AuthUser = NurseUser | ParentUser;

export type SleepPosition = 'supine' | 'prone' | 'lateral' | 'unknown';
export type AlertLevel = 'normal' | 'warning' | 'critical';

// ← INI yang kurang
export interface Baby {
  id: string;
  name: string;
  bedNumber: string;
  dateOfBirth: string;
  parentName: string;
  uniqueCode: string;
  deviceId: string | null;
  unitId: string;
  createdAt: string;
}

export interface BabyStatus {
  babyId: string;
  babyName: string;
  bedNumber: string;
  sleepPosition: SleepPosition;
  positionConfidence: number;
  temperature: number;
  isCrying: boolean;
  cryingDurationSec: number;
  alertLevel: AlertLevel;
  deviceOnline: boolean;
  lastUpdated: string;
  nightVisionActive: boolean;
}

export interface DeviceConfig {
  deviceId: string;
  tempMin: number;
  tempMax: number;
  yoloConfidenceMin: number;
  cryingMinDurationSec: number;
  notificationCooldownSec: number;
}

export type NotificationType =
  | 'PRONE_POSITION'
  | 'HIGH_TEMPERATURE'
  | 'LOW_TEMPERATURE'
  | 'CRYING_DETECTED'
  | 'DEVICE_OFFLINE';

export interface AlertNotification {
  id: string;
  babyId: string;
  babyName: string;
  type: NotificationType;
  message: string;
  severity: 'warning' | 'critical';
  timestamp: string;
  acknowledged: boolean;
}

export interface HourlyPositionData {
  hour: number;
  supine: number;
  prone: number;
  lateral: number;
}

export interface DailyReport {
  babyId: string;
  date: string;
  totalProneEvents: number;
  avgTemperature: number;
  maxTemperature: number;
  minTemperature: number;
  totalCryingEvents: number;
  hourlyPositions: HourlyPositionData[];
  temperatureTimeline: { time: string; value: number }[];
}

// MQTT types (untuk backend, bisa dihapus dari mobile kalau tidak dipakai)
export type MqttSleepPayload = {
  deviceId: string;
  macAddress: string;
  position: SleepPosition;
  confidence: number;
  nightVision: boolean;
  timestamp: string;
};