import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Objective } from '../types';
import { getTodayISO, getYesterdayISO, getObjectiveDaysLeft, countActiveDaysInRange, addDays } from '../utils/dateUtils';
import { t } from '../utils/i18n';
import { Colors } from '../constants/Colors';

const DAY_SHORT_FR = ['Di', 'Lu', 'Ma', 'Me', 'Je', 'Ve', 'Sa'];
const DAY_SHORT_EN = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
// Display order Mon→Sun
const DAY_ORDER = [1, 2, 3, 4, 5, 6, 0];

interface Props {
  objective: Objective;
  lang: 'fr' | 'en';
  onValidate: (id: string, date: string, success: boolean) => void;
}

export default function ObjectiveCard({ objective, lang, onValidate }: Props) {
  const router = useRouter();
  const today = getTodayISO();
  const yesterday = getYesterdayISO();

  const [confirmDate, setConfirmDate] = useState<string | null>(null);

  const todayValidated = objective.completedDays.includes(today) || objective.failedDays.includes(today);
  const todaySuccess = objective.completedDays.includes(today);
  const todayFail = objective.failedDays.includes(today);
  const yesterdayPending =
    objective.pendingDays.includes(yesterday) &&
    !objective.completedDays.includes(yesterday) &&
    !objective.failedDays.includes(yesterday);

  const endDate = addDays(objective.startDate, objective.currentDuration);
  const totalActive = Math.max(
    countActiveDaysInRange(objective.startDate, endDate, objective.activeDays),
    1
  );
  const progress = Math.min(objective.completedDays.length / totalActive, 1);
  const dayLabels = lang === 'fr' ? DAY_SHORT_FR : DAY_SHORT_EN;
  const daysLeft = getObjectiveDaysLeft(objective);

  function handleConfirm(success: boolean) {
    if (!confirmDate) return;
    onValidate(objective.id, confirmDate, success);
    setConfirmDate(null);
  }

  function getStatusIndicator() {
    if (todaySuccess) return { emoji: '✅', color: Colors.success };
    if (todayFail) return { emoji: '❌', color: Colors.error };
    if (yesterdayPending) return { emoji: '⏳', color: Colors.warning };
    return { emoji: '⏸️', color: Colors.textSecondary };
  }

  const status = getStatusIndicator();

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => {
        if (!confirmDate) router.push(`/objective/${objective.id}` as never);
      }}
      activeOpacity={confirmDate ? 1 : 0.8}
    >
      <View style={styles.header}>
        <Text style={styles.title} numberOfLines={1}>{objective.title}</Text>
        <View style={styles.badges}>
          <View style={styles.daysRow}>
            {DAY_ORDER.map((day, i) => (
              <View key={day} style={[styles.dayDot, objective.activeDays.includes(day) && styles.dayDotActive]}>
                <Text style={[styles.dayDotText, objective.activeDays.includes(day) && styles.dayDotTextActive]}>
                  {dayLabels[i]}
                </Text>
              </View>
            ))}
          </View>
          <Text style={styles.statusEmoji}>{status.emoji}</Text>
        </View>
      </View>

      <View style={styles.progressContainer}>
        <View style={styles.progressBg}>
          <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
        </View>
        <Text style={styles.progressText}>
          {objective.completedDays.length}/{totalActive} {t('common.days', lang)}
        </Text>
      </View>

      {confirmDate ? (
        <View style={styles.confirmBox}>
          <Text style={styles.confirmQuestion}>
            {confirmDate === today ? t('validate.question', lang) : t('validate.yesterday', lang)}
          </Text>
          <View style={styles.confirmBtns}>
            <TouchableOpacity style={styles.btnYes} onPress={() => handleConfirm(true)}>
              <Text style={styles.btnYesText}>✅ {t('common.yes', lang)}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.btnNo} onPress={() => handleConfirm(false)}>
              <Text style={styles.btnNoText}>❌ {t('common.no', lang)}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.btnCancel} onPress={() => setConfirmDate(null)}>
              <Text style={styles.btnCancelText}>{t('common.cancel', lang)}</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <View style={styles.footer}>
          <Text style={styles.daysLeft}>{t('common.daysLeft', lang, { n: daysLeft })}</Text>
          <View style={styles.footerBtns}>
            {!todayValidated && (
              <TouchableOpacity style={styles.validateBtn} onPress={() => setConfirmDate(today)}>
                <Text style={styles.validateText}>{t('home.validate', lang)}</Text>
              </TouchableOpacity>
            )}
            {yesterdayPending && (
              <TouchableOpacity
                style={[styles.validateBtn, styles.pendingBtn]}
                onPress={() => setConfirmDate(yesterday)}
              >
                <Text style={styles.validateText}>
                  {lang === 'fr' ? 'Valider hier' : 'Yesterday'}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    color: Colors.text, fontSize: 16, fontWeight: '600',
    flex: 1, marginRight: 8,
  },
  badges: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  daysRow: { flexDirection: 'row', gap: 2 },
  dayDot: {
    width: 22, height: 22, borderRadius: 11,
    backgroundColor: Colors.surfaceAlt,
    alignItems: 'center', justifyContent: 'center',
  },
  dayDotActive: { backgroundColor: Colors.primary },
  dayDotText: { fontSize: 8, fontWeight: '700', color: Colors.textSecondary },
  dayDotTextActive: { color: '#fff' },
  statusEmoji: { fontSize: 18 },
  progressContainer: { marginBottom: 12 },
  progressBg: {
    height: 6, backgroundColor: Colors.border,
    borderRadius: 3, overflow: 'hidden', marginBottom: 4,
  },
  progressFill: { height: '100%', backgroundColor: Colors.primary, borderRadius: 3 },
  progressText: { color: Colors.textSecondary, fontSize: 12 },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  footerBtns: { flexDirection: 'row', gap: 8 },
  daysLeft: { color: Colors.textSecondary, fontSize: 13 },
  validateBtn: {
    backgroundColor: Colors.primary,
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  pendingBtn: { backgroundColor: Colors.warning },
  validateText: { color: '#ffffff', fontWeight: '600', fontSize: 13 },
  confirmBox: {
    backgroundColor: Colors.surfaceAlt,
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  confirmQuestion: {
    color: Colors.text, fontSize: 14, fontWeight: '600',
    marginBottom: 10, textAlign: 'center',
  },
  confirmBtns: { flexDirection: 'row', gap: 8 },
  btnYes: {
    flex: 1, backgroundColor: Colors.successLight,
    borderRadius: 8, paddingVertical: 8, alignItems: 'center',
    borderWidth: 1, borderColor: Colors.success,
  },
  btnYesText: { color: Colors.success, fontWeight: '700', fontSize: 13 },
  btnNo: {
    flex: 1, backgroundColor: Colors.errorLight,
    borderRadius: 8, paddingVertical: 8, alignItems: 'center',
    borderWidth: 1, borderColor: Colors.error,
  },
  btnNoText: { color: Colors.error, fontWeight: '700', fontSize: 13 },
  btnCancel: {
    flex: 1, backgroundColor: Colors.bg,
    borderRadius: 8, paddingVertical: 8, alignItems: 'center',
    borderWidth: 1, borderColor: Colors.border,
  },
  btnCancelText: { color: Colors.textSecondary, fontWeight: '600', fontSize: 13 },
});
