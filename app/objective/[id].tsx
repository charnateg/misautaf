import React, { useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter, useNavigation } from 'expo-router';
import { useAppContext } from '../../context/AppContext';
import CalendarView from '../../components/CalendarView';
import { t } from '../../utils/i18n';
import { formatDate, getObjectiveEndDate, getObjectiveDaysLeft, countActiveDaysInRange, addDays } from '../../utils/dateUtils';
import { Colors } from '../../constants/Colors';

export default function ObjectiveDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, isLoading, deleteObjective } = useAppContext();
  const router = useRouter();
  const navigation = useNavigation();

  const objective = data?.objectives.find((o) => o.id === id);
  const lang = data?.settings.language ?? 'fr';

  useEffect(() => {
    if (objective) navigation.setOptions({ title: objective.title });
  }, [objective, navigation]);

  if (isLoading || !data) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (!objective) {
    return (
      <View style={styles.loading}>
        <Text style={styles.notFound}>{lang === 'fr' ? 'Objectif introuvable' : 'Objective not found'}</Text>
      </View>
    );
  }

  const endDate = getObjectiveEndDate(objective);
  const daysLeft = getObjectiveDaysLeft(objective);
  const totalActive = countActiveDaysInRange(objective.startDate, endDate, objective.activeDays);

  const DAY_ORDER = [1, 2, 3, 4, 5, 6, 0];
  const DAY_LABELS_FR = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
  const DAY_LABELS_EN = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const dayLabels = lang === 'fr' ? DAY_LABELS_FR : DAY_LABELS_EN;
  const activeDayNames = DAY_ORDER
    .map((d, i) => objective.activeDays.includes(d) ? dayLabels[i] : null)
    .filter(Boolean)
    .join(', ');

  function handleDelete() {
    Alert.alert(t('detail.deleteConfirm', lang), t('detail.deleteMessage', lang), [
      { text: t('common.cancel', lang), style: 'cancel' },
      {
        text: t('common.delete', lang),
        style: 'destructive',
        onPress: async () => { await deleteObjective(objective!.id); router.back(); },
      },
    ]);
  }

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right', 'bottom']}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>{objective.title}</Text>
          {objective.isCompleted && <Text style={styles.completedBadge}>🏆</Text>}
        </View>

        <View style={styles.infoGrid}>
          <InfoCard label={lang === 'fr' ? 'Jours actifs' : 'Active days'} value={activeDayNames} />
          <InfoCard label={t('detail.startDate', lang)} value={formatDate(objective.startDate, lang)} />
          <InfoCard label={t('detail.endDate', lang)} value={formatDate(endDate, lang)} />
          <InfoCard label={lang === 'fr' ? 'Jours requis' : 'Required days'} value={`${totalActive} ${t('common.days', lang)}`} />
          <InfoCard label={t('detail.daysRemaining', lang)} value={`${daysLeft} ${t('common.days', lang)}`} highlight />
          <InfoCard label={t('detail.currentStreak', lang)} value={`${objective.consecutiveSuccesses} 🔥`} />
        </View>

        <View style={styles.statsRow}>
          <View style={[styles.statCard, { borderColor: Colors.success, backgroundColor: Colors.successLight }]}>
            <Text style={[styles.statNumber, { color: Colors.success }]}>{objective.completedDays.length}</Text>
            <Text style={styles.statLabel}>{t('detail.successDays', lang)}</Text>
          </View>
          <View style={[styles.statCard, { borderColor: Colors.error, backgroundColor: Colors.errorLight }]}>
            <Text style={[styles.statNumber, { color: Colors.error }]}>{objective.failedDays.length}</Text>
            <Text style={styles.statLabel}>{t('detail.failedDays', lang)}</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>{t('detail.calendarTitle', lang)}</Text>
        <CalendarView objective={objective} lang={lang} />

        <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
          <Text style={styles.deleteBtnText}>{t('detail.deleteButton', lang)}</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

function InfoCard({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <View style={infoStyles.card}>
      <Text style={infoStyles.label}>{label}</Text>
      <Text style={[infoStyles.value, highlight && infoStyles.highlight]}>{value}</Text>
    </View>
  );
}

const infoStyles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 10,
    padding: 12,
    width: '48%',
    marginBottom: 10,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  label: { color: Colors.textSecondary, fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 },
  value: { color: Colors.text, fontSize: 15, fontWeight: '600' },
  highlight: { color: Colors.primary },
});

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.bg },
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.bg },
  notFound: { color: Colors.textSecondary, fontSize: 16 },
  scroll: { flex: 1 },
  content: { padding: 16, paddingBottom: 40 },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 },
  title: { color: Colors.text, fontSize: 22, fontWeight: 'bold', flex: 1, marginRight: 8 },
  completedBadge: { fontSize: 28 },
  infoGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 16 },
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 24 },
  statCard: {
    flex: 1,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1.5,
  },
  statNumber: { fontSize: 32, fontWeight: 'bold' },
  statLabel: { color: Colors.textSecondary, fontSize: 12, marginTop: 4, textAlign: 'center' },
  sectionTitle: { color: Colors.text, fontSize: 18, fontWeight: '700', marginBottom: 12 },
  deleteBtn: {
    backgroundColor: Colors.errorLight,
    borderWidth: 1,
    borderColor: Colors.error,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 24,
  },
  deleteBtnText: { color: Colors.error, fontWeight: '700', fontSize: 16 },
});
