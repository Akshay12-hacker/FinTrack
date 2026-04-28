// src/components/NumPad.tsx
import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Vibration,
} from 'react-native';
import { Colors, Fonts, Radius } from '../theme';

interface NumPadProps {
  value: string;
  onChange: (val: string) => void;
  maxLength?: number;
}

const KEYS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['.', '0', '⌫'],
];

export const NumPad: React.FC<NumPadProps> = ({
  value,
  onChange,
  maxLength = 8,
}) => {
  const press = (key: string) => {
    Vibration.vibrate(10);
    if (key === '⌫') {
      onChange(value.slice(0, -1));
      return;
    }
    if (key === '.' && value.includes('.')) return;
    if (key === '.' && value === '') { onChange('0.'); return; }
    if (value.length >= maxLength) return;
    // Prevent leading zeros
    if (value === '0' && key !== '.') { onChange(key); return; }
    onChange(value + key);
  };

  return (
    <View style={styles.pad}>
      {KEYS.map((row, ri) => (
        <View key={ri} style={styles.row}>
          {row.map((key) => (
            <TouchableOpacity
              key={key}
              onPress={() => press(key)}
              activeOpacity={0.65}
              style={[
                styles.key,
                key === '⌫' && styles.keyDel,
              ]}
            >
              <Text
                style={[
                  styles.keyText,
                  key === '⌫' && { color: Colors.accent },
                ]}
              >
                {key}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  pad: {
    paddingHorizontal: 8,
    paddingTop: 8,
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  key: {
    flex: 1,
    height: 52,
    backgroundColor: Colors.surface2,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  keyDel: {
    backgroundColor: Colors.surface,
  },
  keyText: {
    fontSize: 20,
    ...Fonts.medium,
    color: Colors.text,
  },
});
