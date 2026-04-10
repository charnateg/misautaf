import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, StyleSheet } from 'react-native';
import { Colors } from '../constants/Colors';

interface Props {
  streak: number;
  lang: 'fr' | 'en';
}

export default function FlameCounter({ streak, lang }: Props) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const prevStreak = useRef(streak);

  useEffect(() => {
    if (streak !== prevStreak.current) {
      Animated.sequence([
        Animated.timing(scaleAnim, { toValue: 1.4, duration: 200, useNativeDriver: true }),
        Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true }),
      ]).start();
      prevStreak.current = streak;
    }
  }, [streak, scaleAnim]);

  const isActive = streak > 0;

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <Animated.Text style={[styles.emoji, { transform: [{ scale: scaleAnim }] }]}>
          🔥
        </Animated.Text>
        <Text style={[styles.number, !isActive && styles.inactive]}>{streak}</Text>
      </View>
      <Text style={styles.label}>{lang === 'fr' ? 'jours consécutifs' : 'consecutive days'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
    backgroundColor: Colors.surface,
    borderRadius: 14,
    marginBottom: 8,
    flexDirection: 'column',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  emoji: {
    fontSize: 32,
  },
  number: {
    fontSize: 32,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  inactive: {
    color: Colors.textSecondary,
  },
  label: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
});
