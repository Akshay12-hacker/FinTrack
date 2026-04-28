// src/screens/SplashScreen.tsx
import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Colors, Fonts } from '../theme';
import { GradientButton } from '../components';
import { useStore } from '../store';

type Props = NativeStackScreenProps<any, 'Splash'>;

export default function SplashScreen({ navigation }: Props) {
  const user = useStore((s) => s.user);
  const fadeAnim = new Animated.Value(0);
  const slideAnim = new Animated.Value(30);

  useEffect(() => {
    // If already verified, go straight to app
    if (user?.isVerified) {
      navigation.replace('App');
      return;
    }
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1, duration: 800, useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0, duration: 700, useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <View style={styles.container}>
      {/* Background glow blobs */}
      <View style={styles.blob1} />
      <View style={styles.blob2} />

      <Animated.View
        style={[
          styles.content,
          { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
        ]}
      >
        {/* Logo */}
        <LinearGradient
          colors={['#a78bfa', '#f472b6']}
          style={styles.logoRing}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Text style={styles.logoEmoji}>💸</Text>
        </LinearGradient>

        {/* Tag */}
        <View style={styles.tag}>
          <Text style={styles.tagText}>your money era ✨</Text>
        </View>

        <Text style={styles.title}>FinTrack</Text>
        <Text style={styles.subtitle}>
          No cap, the only money app{'\n'}that actually hits different
        </Text>

        {/* Stats row */}
        <View style={styles.statsRow}>
          {[
            { emoji: '📊', label: 'Smart tracking' },
            { emoji: '🔐', label: 'Secure & private' },
            { emoji: '⚡', label: 'Instant UPI' },
          ].map((s) => (
            <View key={s.label} style={styles.statChip}>
              <Text style={styles.statEmoji}>{s.emoji}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        <GradientButton
          label="let's get it →"
          onPress={() => navigation.navigate('Onboarding')}
          style={styles.btn}
        />

        <Text style={styles.footer}>
          by vibing with FinTrack, you agree to our terms 🤙
        </Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  blob1: {
    position: 'absolute',
    top: '15%',
    left: '-20%',
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: '#a78bfa',
    opacity: 0.07,
  },
  blob2: {
    position: 'absolute',
    bottom: '20%',
    right: '-15%',
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: '#f472b6',
    opacity: 0.07,
  },
  content: {
    width: '100%',
    alignItems: 'center',
    gap: 16,
  },
  logoRing: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  logoEmoji: {
    fontSize: 36,
  },
  tag: {
    backgroundColor: 'rgba(167,139,250,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(167,139,250,0.3)',
    paddingHorizontal: 16,
    paddingVertical: 5,
    borderRadius: 20,
  },
  tagText: {
    fontSize: 12,
    color: Colors.accent,
    ...Fonts.semibold,
  },
  title: {
    fontSize: 40,
    ...Fonts.extrabold,
    color: Colors.text,
    letterSpacing: -1.5,
  },
  subtitle: {
    fontSize: 15,
    color: Colors.muted,
    textAlign: 'center',
    lineHeight: 22,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  statChip: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    padding: 10,
    alignItems: 'center',
    gap: 4,
  },
  statEmoji: { fontSize: 18 },
  statLabel: { fontSize: 10, color: Colors.muted, ...Fonts.medium, textAlign: 'center' },
  btn: { width: '100%', marginTop: 8 },
  footer: {
    fontSize: 11,
    color: Colors.muted,
    textAlign: 'center',
    opacity: 0.6,
  },
});
