import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Alert, ActivityIndicator, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAppContext } from '../../context/AppContext';
import { getTodayISO, daysBetween, addDays } from '../../utils/dateUtils';
import { t } from '../../utils/i18n';
import { Objective } from '../../types';
import { Colors } from '../../constants/Colors';
import DatePickerInput from '../../components/DatePickerInput';

// Display order Mon→Sun, JS day numbers
const DAY_ORDER = [1, 2, 3, 4, 5, 6, 0];
const DAY_LABELS_FR = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
const DAY_LABELS_EN = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function CreateScreen() {
  const { data, isLoading, addObjective } = useAppContext();
  const router = useRouter();

  const [title, setTitle] = useState('');
  const [activeDays, setActiveDays] = useState<number[]>([0, 1, 2, 3, 4, 5, 6]);
  const [startDate, setStartDate] = useState(getTodayISO());
  const [endDate, setEndDate] = useState(addDays(getTodayISO(), 30));
  const [submitting, setSubmitting] = useState(false);

  if (isLoading || !data) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  const lang = data.settings.language;
  const dayLabels = lang === 'fr' ? DAY_LABELS_FR : DAY_LABELS_EN;

  function toggleDay(day: number) {
    setActiveDays(prev =>
      prev.includes(day)
        ? prev.length > 1 ? prev.filter(d => d !== day) : prev // keep at least 1
        : [...prev, day]
    );
  }

  async function handleSubmit() {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) { Alert.alert('', t('create.titleRequired', lang)); return; }

    const durationNum = daysBetween(startDate, endDate);
    if (durationNum < 7) {
      Alert.alert('', t('create.durationMin', lang));
      return;
    }

    setSubmitting(true);
    try {
      const newObjective: Omit<Objective, 'id'> = {
        title: trimmedTitle,
        activeDays,
        startDate,
        originalDuration: durationNum,
        currentDuration: durationNum,
        completedDays: [],
        failedDays: [],
        pendingDays: [],
        isCompleted: false,
        isAbandoned: false,
        consecutiveSuccesses: 0,
      };
      await addObjective(newObjective);
      Alert.alert('', t('create.success', lang), [{
        text: t('common.ok', lang),
        onPress: () => {
          setTitle('');
          setActiveDays([0, 1, 2, 3, 4, 5, 6]);
          setStartDate(getTodayISO());
          setEndDate(addDays(getTodayISO(), 30));
          router.replace('/(tabs)' as never);
        },
      }]);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right', 'bottom']}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView style={styles.scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text style={styles.screenTitle}>{t('create.title', lang)}</Text>

          <View style={styles.field}>
            <Text style={styles.label}>{t('create.nameLabel', lang)}</Text>
            <TextInput
              style={styles.input}
              placeholder={t('create.namePlaceholder', lang)}
              placeholderTextColor={Colors.textSecondary}
              value={title}
              onChangeText={setTitle}
              maxLength={60}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>
              {lang === 'fr' ? 'Jours actifs' : 'Active days'}
            </Text>
            <View style={styles.daysRow}>
              {DAY_ORDER.map((day, i) => (
                <TouchableOpacity
                  key={day}
                  style={[styles.dayBtn, activeDays.includes(day) && styles.dayBtnActive]}
                  onPress={() => toggleDay(day)}
                >
                  <Text style={[styles.dayText, activeDays.includes(day) && styles.dayTextActive]}>
                    {dayLabels[i]}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <DatePickerInput
            label={t('create.startDateLabel', lang)}
            value={startDate}
            onChange={setStartDate}
            lang={lang}
          />

          <DatePickerInput
            label={lang === 'fr' ? 'Date de fin' : 'End date'}
            value={endDate}
            onChange={setEndDate}
            minimumDate={addDays(startDate, 7)}
            lang={lang}
          />

          <TouchableOpacity
            style={[styles.submitBtn, submitting && styles.submitBtnDisabled]}
            onPress={handleSubmit}
            disabled={submitting}
          >
            {submitting
              ? <ActivityIndicator color="#ffffff" />
              : <Text style={styles.submitText}>{t('create.submitButton', lang)}</Text>
            }
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.bg },
  flex: { flex: 1 },
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.bg },
  scroll: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  screenTitle: { fontSize: 24, fontWeight: 'bold', color: Colors.text, marginBottom: 28 },
  field: { marginBottom: 20 },
  label: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  input: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: Colors.text,
    fontSize: 16,
  },
  daysRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 4,
  },
  dayBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  dayBtnActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  dayText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textSecondary,
  },
  dayTextActive: {
    color: '#ffffff',
  },
  submitBtn: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 12,
  },
  submitBtnDisabled: { opacity: 0.6 },
  submitText: { color: '#ffffff', fontSize: 17, fontWeight: '700' },
});
