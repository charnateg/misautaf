import React, { useState, useEffect } from 'react';
import {
  View, Text, Switch, TouchableOpacity, StyleSheet,
  ScrollView, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppContext } from '../../context/AppContext';
import { t } from '../../utils/i18n';
import { requestPermissions, setupNotifications, isExpoGo } from '../../utils/notifications';
import * as Notifications from 'expo-notifications';
import { AppSettings } from '../../types';
import { Colors } from '../../constants/Colors';
import TimePickerModal from '../../components/TimePickerModal';

export default function SettingsScreen() {
  const { data, isLoading, updateSettings } = useAppContext();

  const [permissionStatus, setPermissionStatus] = useState<string>('undetermined');
  const [pickerTarget, setPickerTarget] = useState<'morning' | 'evening' | null>(null);

  useEffect(() => {
    checkPermissions();
  }, []);

  async function checkPermissions() {
    if (isExpoGo) { setPermissionStatus('unavailable'); return; }
    const { status } = await Notifications.getPermissionsAsync();
    setPermissionStatus(status === 'granted' ? 'granted' : 'denied');
  }

  async function handleLanguageChange(newLang: 'fr' | 'en') {
    if (!data) return;
    await updateSettings({ ...data.settings, language: newLang });
  }

  async function handleNotificationsToggle(enabled: boolean) {
    if (!data) return;
    const newSettings: AppSettings = { ...data.settings, notificationsEnabled: enabled };
    await updateSettings(newSettings);
    await setupNotifications(newSettings);
    await checkPermissions();
  }

  async function handleRequestPermissions() {
    const granted = await requestPermissions();
    setPermissionStatus(granted ? 'granted' : 'denied');
  }

  async function handleTimeConfirm(timeValue: string) {
    if (!data || !pickerTarget) return;
    const newSettings: AppSettings = {
      ...data.settings,
      ...(pickerTarget === 'morning' ? { morningTime: timeValue } : { eveningTime: timeValue }),
    };
    setPickerTarget(null);
    await updateSettings(newSettings);
    await setupNotifications(newSettings);
  }

  if (isLoading || !data) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  const lang = data.settings.language;
  const { notificationsEnabled, morningTime, eveningTime } = data.settings;

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right', 'bottom']}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <Text style={styles.screenTitle}>{t('settings.title', lang)}</Text>

        {/* Language */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{t('settings.language', lang)}</Text>
          <View style={styles.segmented}>
            <TouchableOpacity
              style={[styles.segBtn, lang === 'fr' && styles.segBtnActive]}
              onPress={() => handleLanguageChange('fr')}
            >
              <Text style={[styles.segText, lang === 'fr' && styles.segTextActive]}>🇫🇷 FR</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.segBtn, lang === 'en' && styles.segBtnActive]}
              onPress={() => handleLanguageChange('en')}
            >
              <Text style={[styles.segText, lang === 'en' && styles.segTextActive]}>🇬🇧 EN</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Notifications */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{t('settings.notifications', lang)}</Text>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>{t('settings.notifications', lang)}</Text>
            <Switch
              value={notificationsEnabled}
              onValueChange={handleNotificationsToggle}
              thumbColor={notificationsEnabled ? Colors.primary : '#cccccc'}
              trackColor={{ false: Colors.border, true: Colors.primaryLight }}
            />
          </View>

          {isExpoGo ? (
            <Text style={styles.expoGoNote}>
              {lang === 'fr'
                ? '⚠️ Notifications non disponibles dans Expo Go (SDK 53+)'
                : '⚠️ Notifications unavailable in Expo Go (SDK 53+)'}
            </Text>
          ) : (
            <>
              <Text style={[styles.permStatus, permissionStatus === 'granted' ? styles.permGranted : styles.permDenied]}>
                {permissionStatus === 'granted'
                  ? t('settings.permissionsGranted', lang)
                  : t('settings.permissionsDenied', lang)}
              </Text>
              {permissionStatus !== 'granted' && (
                <TouchableOpacity style={styles.permBtn} onPress={handleRequestPermissions}>
                  <Text style={styles.permBtnText}>{t('settings.permissionsButton', lang)}</Text>
                </TouchableOpacity>
              )}
            </>
          )}
        </View>

        {/* Notification times */}
        {notificationsEnabled && !isExpoGo && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>
              {lang === 'fr' ? 'Horaires de notification' : 'Notification Times'}
            </Text>

            <TouchableOpacity style={styles.timeRow} onPress={() => setPickerTarget('morning')}>
              <Text style={styles.timeLabel}>{t('settings.morningNotification', lang)}</Text>
              <View style={styles.timeValue}>
                <Text style={styles.timeValueText}>{morningTime}</Text>
                <Text style={styles.timeChevron}>›</Text>
              </View>
            </TouchableOpacity>

            <View style={styles.divider} />

            <TouchableOpacity style={styles.timeRow} onPress={() => setPickerTarget('evening')}>
              <Text style={styles.timeLabel}>{t('settings.eveningNotification', lang)}</Text>
              <View style={styles.timeValue}>
                <Text style={styles.timeValueText}>{eveningTime}</Text>
                <Text style={styles.timeChevron}>›</Text>
              </View>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      <TimePickerModal
        visible={pickerTarget !== null}
        value={pickerTarget === 'morning' ? morningTime : eveningTime}
        label={pickerTarget === 'morning'
          ? t('settings.morningNotification', lang)
          : t('settings.eveningNotification', lang)}
        lang={lang}
        onConfirm={handleTimeConfirm}
        onClose={() => setPickerTarget(null)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.bg },
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.bg },
  scroll: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  screenTitle: { fontSize: 24, fontWeight: 'bold', color: Colors.text, marginBottom: 24 },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cardTitle: { color: Colors.text, fontSize: 16, fontWeight: '700', marginBottom: 14 },
  segmented: {
    flexDirection: 'row',
    backgroundColor: Colors.bg,
    borderRadius: 10,
    padding: 3,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  segBtn: { flex: 1, paddingVertical: 10, borderRadius: 8, alignItems: 'center' },
  segBtnActive: { backgroundColor: Colors.primary },
  segText: { color: Colors.textSecondary, fontWeight: '600', fontSize: 15 },
  segTextActive: { color: '#ffffff' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  rowLabel: { color: Colors.text, fontSize: 15 },
  permStatus: { fontSize: 13, marginBottom: 8 },
  permGranted: { color: Colors.success },
  permDenied: { color: Colors.error },
  expoGoNote: { color: Colors.warning, fontSize: 13, fontStyle: 'italic' },
  permBtn: {
    backgroundColor: Colors.primaryLight,
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
    marginTop: 4,
  },
  permBtnText: { color: Colors.primaryDark, fontWeight: '600' },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
  },
  timeLabel: { color: Colors.text, fontSize: 15 },
  timeValue: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  timeValueText: {
    color: Colors.primary,
    fontSize: 17,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  timeChevron: { color: Colors.textSecondary, fontSize: 22, lineHeight: 24 },
  divider: { height: 1, backgroundColor: Colors.border, marginVertical: 2 },
});
