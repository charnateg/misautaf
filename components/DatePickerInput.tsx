import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, Modal, Pressable,
} from 'react-native';
import { Colors } from '../constants/Colors';

interface Props {
  label: string;
  value: string; // ISO YYYY-MM-DD
  onChange: (iso: string) => void;
  minimumDate?: string; // ISO YYYY-MM-DD
  lang: 'fr' | 'en';
}

const MONTHS_FR = ['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre'];
const MONTHS_EN = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const DAYS_FR = ['Lu','Ma','Me','Je','Ve','Sa','Di'];
const DAYS_EN = ['Mo','Tu','We','Th','Fr','Sa','Su'];

function isoToDate(iso: string) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function dateToISO(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}

function formatDisplay(iso: string) {
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

export default function DatePickerInput({ label, value, onChange, minimumDate, lang }: Props) {
  const selected = isoToDate(value);
  const [open, setOpen] = useState(false);
  const [viewYear, setViewYear] = useState(selected.getFullYear());
  const [viewMonth, setViewMonth] = useState(selected.getMonth());

  const months = lang === 'fr' ? MONTHS_FR : MONTHS_EN;
  const days = lang === 'fr' ? DAYS_FR : DAYS_EN;
  const minDate = minimumDate ? isoToDate(minimumDate) : null;

  const firstDay = new Date(viewYear, viewMonth, 1);
  let startOffset = firstDay.getDay() - 1;
  if (startOffset < 0) startOffset = 6;
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const cells: (number | null)[] = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);

  function prevMonth() {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1); }
    else setViewMonth(m => m - 1);
  }
  function nextMonth() {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1); }
    else setViewMonth(m => m + 1);
  }

  function selectDay(day: number) {
    const chosen = new Date(viewYear, viewMonth, day);
    if (minDate && chosen < minDate) return;
    onChange(dateToISO(chosen));
    setOpen(false);
  }

  function isSelected(day: number) {
    return day === selected.getDate() && viewMonth === selected.getMonth() && viewYear === selected.getFullYear();
  }

  function isDisabled(day: number) {
    if (!minDate) return false;
    const d = new Date(viewYear, viewMonth, day);
    return d < minDate;
  }

  function isToday(day: number) {
    const t = new Date();
    return day === t.getDate() && viewMonth === t.getMonth() && viewYear === t.getFullYear();
  }

  const rows: (number | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7));

  return (
    <>
      <View style={styles.wrapper}>
        <Text style={styles.label}>{label}</Text>
        <TouchableOpacity style={styles.input} onPress={() => setOpen(true)} activeOpacity={0.7}>
          <Text style={styles.dateText}>{formatDisplay(value)}</Text>
          <Text style={styles.icon}>📅</Text>
        </TouchableOpacity>
      </View>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.overlay} onPress={() => setOpen(false)}>
          <Pressable style={styles.modal} onPress={e => e.stopPropagation()}>
            {/* Navigation mois */}
            <View style={styles.navRow}>
              <TouchableOpacity onPress={prevMonth} style={styles.navBtn}>
                <Text style={styles.navArrow}>‹</Text>
              </TouchableOpacity>
              <Text style={styles.monthTitle}>{months[viewMonth]} {viewYear}</Text>
              <TouchableOpacity onPress={nextMonth} style={styles.navBtn}>
                <Text style={styles.navArrow}>›</Text>
              </TouchableOpacity>
            </View>

            {/* Jours de la semaine */}
            <View style={styles.weekRow}>
              {days.map(d => (
                <Text key={d} style={styles.weekLabel}>{d}</Text>
              ))}
            </View>

            {/* Grille */}
            {rows.map((row, ri) => (
              <View key={ri} style={styles.weekRow}>
                {row.map((day, ci) => {
                  if (!day) return <View key={ci} style={styles.dayCell} />;
                  const sel = isSelected(day);
                  const dis = isDisabled(day);
                  const tod = isToday(day);
                  return (
                    <TouchableOpacity
                      key={ci}
                      style={[
                        styles.dayCell,
                        sel && styles.dayCellSelected,
                        tod && !sel && styles.dayCellToday,
                        dis && styles.dayCellDisabled,
                      ]}
                      onPress={() => !dis && selectDay(day)}
                      activeOpacity={dis ? 1 : 0.7}
                    >
                      <Text style={[
                        styles.dayText,
                        sel && styles.dayTextSelected,
                        dis && styles.dayTextDisabled,
                        tod && !sel && styles.dayTextToday,
                      ]}>
                        {day}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            ))}

            <TouchableOpacity style={styles.closeBtn} onPress={() => setOpen(false)}>
              <Text style={styles.closeBtnText}>{lang === 'fr' ? 'Fermer' : 'Close'}</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginBottom: 20 },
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dateText: { color: Colors.text, fontSize: 16 },
  icon: { fontSize: 20 },

  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modal: {
    backgroundColor: Colors.bg,
    borderRadius: 20,
    padding: 16,
    width: '100%',
    maxWidth: 360,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  navRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  navBtn: { padding: 8 },
  navArrow: { fontSize: 26, color: Colors.primary, fontWeight: 'bold' },
  monthTitle: { fontSize: 17, fontWeight: '700', color: Colors.text },
  weekRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 4,
  },
  weekLabel: {
    width: 36,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  dayCell: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dayCellSelected: { backgroundColor: Colors.primary },
  dayCellToday: { borderWidth: 2, borderColor: Colors.primary },
  dayCellDisabled: { opacity: 0.3 },
  dayText: { fontSize: 14, color: Colors.text },
  dayTextSelected: { color: '#ffffff', fontWeight: '700' },
  dayTextDisabled: { color: Colors.textSecondary },
  dayTextToday: { color: Colors.primary, fontWeight: '700' },
  closeBtn: {
    marginTop: 12,
    backgroundColor: Colors.surface,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  closeBtnText: { color: Colors.text, fontWeight: '600' },
});
