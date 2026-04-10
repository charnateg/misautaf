import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Objective } from '../types';
import { getTodayISO } from '../utils/dateUtils';
import { Colors } from '../constants/Colors';

interface Props {
  objective: Objective;
  lang: 'fr' | 'en';
}

const DAYS_FR = ['Lu', 'Ma', 'Me', 'Je', 'Ve', 'Sa', 'Di'];
const DAYS_EN = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

const MONTHS_FR = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre',
];
const MONTHS_EN = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function toISO(y: number, m: number, d: number): string {
  return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

export default function CalendarView({ objective, lang }: Props) {
  const today = getTodayISO();
  const startDate = new Date(objective.startDate + 'T00:00:00');

  const [viewYear, setViewYear] = useState(startDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(startDate.getMonth());

  const dayLabels = lang === 'fr' ? DAYS_FR : DAYS_EN;
  const monthLabels = lang === 'fr' ? MONTHS_FR : MONTHS_EN;

  function prevMonth() {
    if (viewMonth === 0) { setViewMonth(11); setViewYear((y) => y - 1); }
    else { setViewMonth((m) => m - 1); }
  }
  function nextMonth() {
    if (viewMonth === 11) { setViewMonth(0); setViewYear((y) => y + 1); }
    else { setViewMonth((m) => m + 1); }
  }

  const firstDay = new Date(viewYear, viewMonth, 1);
  let startOffset = firstDay.getDay() - 1;
  if (startOffset < 0) startOffset = 6;
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const cells: Array<{ day: number | null; iso: string | null }> = [];
  for (let i = 0; i < startOffset; i++) cells.push({ day: null, iso: null });
  for (let d = 1; d <= daysInMonth; d++) cells.push({ day: d, iso: toISO(viewYear, viewMonth, d) });
  while (cells.length % 7 !== 0) cells.push({ day: null, iso: null });

  function getDayStyle(iso: string | null) {
    if (!iso) return null;
    if (iso < objective.startDate) return styles.dayOutOfRange;
    if (objective.completedDays.includes(iso)) return styles.daySuccess;
    if (objective.failedDays.includes(iso)) return styles.dayFailed;
    if (objective.pendingDays.includes(iso)) return styles.dayPending;
    if (iso === today) return styles.dayToday;
    if (iso > today) return styles.dayFuture;
    return styles.dayPast;
  }

  function getDayTextStyle(iso: string | null) {
    if (!iso) return null;
    const highlighted =
      objective.completedDays.includes(iso) ||
      objective.failedDays.includes(iso) ||
      objective.pendingDays.includes(iso) ||
      iso === today;
    return highlighted ? styles.dayTextHighlighted : null;
  }

  const rows: typeof cells[] = [];
  for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7));

  return (
    <View style={styles.container}>
      <View style={styles.navRow}>
        <TouchableOpacity onPress={prevMonth} style={styles.navBtn}>
          <Text style={styles.navText}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.monthTitle}>{monthLabels[viewMonth]} {viewYear}</Text>
        <TouchableOpacity onPress={nextMonth} style={styles.navBtn}>
          <Text style={styles.navText}>›</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.weekRow}>
        {dayLabels.map((d) => (
          <Text key={d} style={styles.weekLabel}>{d}</Text>
        ))}
      </View>

      {rows.map((row, ri) => (
        <View key={ri} style={styles.weekRow}>
          {row.map((cell, ci) => (
            <View key={ci} style={[styles.dayCell, cell.iso ? getDayStyle(cell.iso) : null]}>
              {cell.day !== null && (
                <Text style={[styles.dayText, cell.iso ? getDayTextStyle(cell.iso) : null]}>
                  {cell.day}
                </Text>
              )}
            </View>
          ))}
        </View>
      ))}

      <View style={styles.legend}>
        <LegendItem color={Colors.success} label={lang === 'fr' ? 'Réussi' : 'Success'} />
        <LegendItem color={Colors.error} label={lang === 'fr' ? 'Échoué' : 'Failed'} />
        <LegendItem color={Colors.warning} label={lang === 'fr' ? 'En attente' : 'Pending'} />
        <LegendItem color={Colors.border} label={lang === 'fr' ? 'Futur' : 'Future'} />
      </View>
    </View>
  );
}

function LegendItem({ color, label }: { color: string; label: string }) {
  return (
    <View style={legendStyles.item}>
      <View style={[legendStyles.dot, { backgroundColor: color }]} />
      <Text style={legendStyles.label}>{label}</Text>
    </View>
  );
}

const legendStyles = StyleSheet.create({
  item: { flexDirection: 'row', alignItems: 'center', marginRight: 12, marginTop: 8 },
  dot: { width: 10, height: 10, borderRadius: 5, marginRight: 4 },
  label: { color: Colors.textSecondary, fontSize: 11 },
});

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  navRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  navBtn: { padding: 8 },
  navText: { color: Colors.primary, fontSize: 24, fontWeight: 'bold' },
  monthTitle: { color: Colors.text, fontSize: 16, fontWeight: '600' },
  weekRow: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 4 },
  weekLabel: {
    color: Colors.textSecondary,
    fontSize: 12,
    width: 32,
    textAlign: 'center',
    fontWeight: '600',
  },
  dayCell: {
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dayText: { color: Colors.textSecondary, fontSize: 13 },
  dayTextHighlighted: { color: '#ffffff', fontWeight: '700' },
  daySuccess: { backgroundColor: Colors.success },
  dayFailed: { backgroundColor: Colors.error },
  dayPending: { backgroundColor: Colors.warning },
  dayToday: { borderWidth: 2, borderColor: Colors.primary },
  dayFuture: { backgroundColor: Colors.border },
  dayPast: { backgroundColor: 'transparent' },
  dayOutOfRange: { opacity: 0.2 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 },
});
