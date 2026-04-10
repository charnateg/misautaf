import React, { useRef, useEffect, useState } from 'react';
import {
  View, Text, Modal, FlatList, TouchableOpacity, StyleSheet,
} from 'react-native';
import { Colors } from '../constants/Colors';

const ITEM_HEIGHT = 52;
const VISIBLE = 5;
const PADDING = ITEM_HEIGHT * 2;

const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'));
const MINUTES = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0'));

interface Props {
  visible: boolean;
  value: string;
  label: string;
  lang: 'fr' | 'en';
  onConfirm: (value: string) => void;
  onClose: () => void;
}

function Column({
  data,
  selected,
  onChange,
}: {
  data: string[];
  selected: string;
  onChange: (v: string) => void;
}) {
  const ref = useRef<FlatList>(null);
  const selectedIndex = data.indexOf(selected);

  useEffect(() => {
    setTimeout(() => {
      ref.current?.scrollToOffset({
        offset: selectedIndex * ITEM_HEIGHT,
        animated: false,
      });
    }, 50);
  }, [selectedIndex]);

  return (
    <View style={styles.column}>
      <FlatList
        ref={ref}
        data={data}
        keyExtractor={i => i}
        showsVerticalScrollIndicator={false}
        snapToInterval={ITEM_HEIGHT}
        decelerationRate="fast"
        ListHeaderComponent={<View style={{ height: PADDING }} />}
        ListFooterComponent={<View style={{ height: PADDING }} />}
        style={styles.list}
        getItemLayout={(_, index) => ({
          length: ITEM_HEIGHT,
          offset: ITEM_HEIGHT * index + PADDING,
          index,
        })}
        onMomentumScrollEnd={e => {
          const index = Math.round(e.nativeEvent.contentOffset.y / ITEM_HEIGHT);
          const clamped = Math.max(0, Math.min(index, data.length - 1));
          onChange(data[clamped]);
        }}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.item}
            onPress={() => {
              onChange(item);
              ref.current?.scrollToOffset({
                offset: data.indexOf(item) * ITEM_HEIGHT,
                animated: true,
              });
            }}
          >
            <Text style={[styles.itemText, item === selected && styles.itemTextSelected]}>
              {item}
            </Text>
          </TouchableOpacity>
        )}
      />
      <View style={styles.selector} pointerEvents="none" />
    </View>
  );
}

export default function TimePickerModal({ visible, value, label, lang, onConfirm, onClose }: Props) {
  const parts = value.split(':');
  const [hour, setHour] = useState(parts[0] ?? '08');
  const [minute, setMinute] = useState(parts[1] ?? '00');

  useEffect(() => {
    if (visible) {
      const p = value.split(':');
      setHour(p[0] ?? '08');
      setMinute(p[1] ?? '00');
    }
  }, [visible, value]);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.container}>
          <Text style={styles.title}>{label}</Text>

          <View style={styles.pickers}>
            <Column data={HOURS} selected={hour} onChange={setHour} />
            <Text style={styles.colon}>:</Text>
            <Column data={MINUTES} selected={minute} onChange={setMinute} />
          </View>

          <View style={styles.actions}>
            <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
              <Text style={styles.cancelText}>{lang === 'fr' ? 'Annuler' : 'Cancel'}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.confirmBtn}
              onPress={() => onConfirm(`${hour}:${minute}`)}
            >
              <Text style={styles.confirmText}>{lang === 'fr' ? 'Confirmer' : 'Confirm'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center', alignItems: 'center',
  },
  container: {
    backgroundColor: Colors.bg,
    borderRadius: 20,
    padding: 24,
    width: 280,
    alignItems: 'center',
  },
  title: {
    fontSize: 16, fontWeight: '700', color: Colors.text,
    marginBottom: 20,
  },
  pickers: {
    flexDirection: 'row',
    alignItems: 'center',
    height: ITEM_HEIGHT * VISIBLE,
    marginBottom: 24,
  },
  column: {
    width: 80,
    height: ITEM_HEIGHT * VISIBLE,
    overflow: 'hidden',
    position: 'relative',
  },
  list: { flex: 1 },
  selector: {
    position: 'absolute',
    top: ITEM_HEIGHT * 2,
    left: 0, right: 0,
    height: ITEM_HEIGHT,
    borderTopWidth: 2,
    borderBottomWidth: 2,
    borderColor: Colors.primary,
    borderRadius: 4,
  },
  item: {
    height: ITEM_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemText: {
    fontSize: 26, color: Colors.textSecondary, fontWeight: '400',
  },
  itemTextSelected: {
    color: Colors.text, fontWeight: '700', fontSize: 28,
  },
  colon: {
    fontSize: 30, fontWeight: '700', color: Colors.text,
    marginHorizontal: 8, marginBottom: 4,
  },
  actions: {
    flexDirection: 'row', gap: 12, width: '100%',
  },
  cancelBtn: {
    flex: 1, paddingVertical: 12, borderRadius: 10,
    backgroundColor: Colors.surfaceAlt, alignItems: 'center',
  },
  cancelText: { color: Colors.textSecondary, fontWeight: '600' },
  confirmBtn: {
    flex: 1, paddingVertical: 12, borderRadius: 10,
    backgroundColor: Colors.primary, alignItems: 'center',
  },
  confirmText: { color: '#fff', fontWeight: '700' },
});
