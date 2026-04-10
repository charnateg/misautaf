import React from 'react';
import { View, Text, ScrollView, StyleSheet, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppContext } from '../../context/AppContext';
import FlameCounter from '../../components/FlameCounter';
import ObjectiveCard from '../../components/ObjectiveCard';
import { t } from '../../utils/i18n';
import { Colors } from '../../constants/Colors';

export default function HomeScreen() {
  const { data, isLoading, validateDay } = useAppContext();

  if (isLoading || !data) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  const lang = data.settings.language;
  const activeObjectives = data.objectives.filter((o) => !o.isCompleted && !o.isAbandoned);
  const completedObjectives = data.objectives.filter((o) => o.isCompleted);

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right', 'bottom']}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <FlameCounter streak={data.globalStreak} lang={lang} />

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('home.activeObjectives', lang)}</Text>
          {activeObjectives.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>{t('home.noObjectives', lang)}</Text>
            </View>
          ) : (
            activeObjectives.map((obj) => (
              <ObjectiveCard key={obj.id} objective={obj} lang={lang} onValidate={validateDay} />
            ))
          )}
        </View>

        {completedObjectives.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('home.completedObjectives', lang)}</Text>
            {completedObjectives.map((obj) => (
              <View key={obj.id} style={styles.completedCard}>
                <Text style={styles.completedTitle}>🏆 {obj.title}</Text>
                <Text style={styles.completedSubtitle}>
                  {obj.completedDays.length} {t('common.days', lang)}
                </Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.bg },
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.bg },
  scroll: { flex: 1 },
  content: { padding: 16, paddingBottom: 32 },
  appTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.primary,
    textAlign: 'center',
    letterSpacing: 2,
    marginBottom: 12,
  },
  section: { marginTop: 24 },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 12,
  },
  emptyContainer: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  emptyText: { color: Colors.textSecondary, textAlign: 'center', lineHeight: 22 },
  completedCard: {
    backgroundColor: Colors.successLight,
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.success,
  },
  completedTitle: { color: Colors.text, fontSize: 15, fontWeight: '600', flex: 1 },
  completedSubtitle: { color: Colors.success, fontSize: 13, fontWeight: '600' },
});
