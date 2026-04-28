// src/screens/OnboardingScreen.tsx
import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Device from 'expo-device';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Colors, Fonts, Radius, Spacing } from '../theme';
import { GradientButton } from '../components';
import { useStore } from '../store';

type Props = NativeStackScreenProps<any, 'Onboarding'>;

type Step = 'email' | 'otp';

export default function OnboardingScreen({ navigation }: Props) {
  const setUser = useStore((s) => s.setUser);
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [otpError, setOtpError] = useState(false);
  const otpRefs = useRef<TextInput[]>([]);

  // Simulate phone auto-fetch
  React.useEffect(() => {
    const fetchPhone = async () => {
      // In production use react-native-phone-number-hint or firebase phone auth
      // Simulating auto-fetch from SIM
      const brand = Device.brand ?? '';
      if (brand) {
        setPhone('+91 98765 43210'); // placeholder — real: use firebase phone auth
      }
    };
    fetchPhone();
  }, []);

  const handleSendOTP = () => {
    if (!email.includes('@')) return;
    setLoading(true);
    // Simulate OTP send (integrate Firebase Auth here)
    setTimeout(() => {
      setLoading(false);
      setStep('otp');
    }, 1200);
  };

  const handleOTPChange = (val: string, idx: number) => {
    const newOtp = [...otp];
    newOtp[idx] = val;
    setOtp(newOtp);
    setOtpError(false);
    if (val && idx < 5) {
      otpRefs.current[idx + 1]?.focus();
    }
  };

  const handleOTPKeyPress = (key: string, idx: number) => {
    if (key === 'Backspace' && !otp[idx] && idx > 0) {
      otpRefs.current[idx - 1]?.focus();
    }
  };

  const handleVerify = () => {
    const code = otp.join('');
    if (code.length < 6) { setOtpError(true); return; }
    setLoading(true);
    // Simulate verification (integrate Firebase here)
    setTimeout(() => {
      setLoading(false);
      const name = email.split('@')[0];
      setUser({
        email,
        phone,
        name: name.charAt(0).toUpperCase() + name.slice(1),
        isVerified: true,
      });
      navigation.replace('App');
    }, 1000);
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: Colors.bg }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {/* Header */}
        <View style={styles.header}>
          <LinearGradient
            colors={['#a78bfa', '#f472b6']}
            style={styles.logoSmall}
          >
            <Text style={{ fontSize: 20 }}>💸</Text>
          </LinearGradient>
          <View>
            <Text style={styles.stepTag}>
              {step === 'email' ? 'step 1 of 2 ✨' : 'step 2 of 2 🔐'}
            </Text>
          </View>
        </View>

        {step === 'email' ? (
          <View style={styles.body}>
            <Text style={styles.heading}>what's your email bestie?</Text>
            <Text style={styles.subheading}>we'll keep it lowkey 🔒</Text>

            {/* Email */}
            <View style={styles.inputWrap}>
              <Text style={styles.inputIcon}>✉️</Text>
              <TextInput
                style={styles.input}
                placeholder="yourmail@gmail.com"
                placeholderTextColor={Colors.muted}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            {/* Phone auto-fetch */}
            <View style={[styles.inputWrap, { opacity: 0.8 }]}>
              <Text style={styles.inputIcon}>📱</Text>
              <TextInput
                style={[styles.input, { flex: 1 }]}
                placeholder="+91 XXXXX XXXXX"
                placeholderTextColor={Colors.muted}
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
              />
              <View style={styles.autoBadge}>
                <Text style={styles.autoBadgeText}>auto ✓</Text>
              </View>
            </View>

            {/* Auto-fetch hint */}
            <View style={styles.hint}>
              <Text style={styles.hintText}>
                📲 Phone number auto-detected from SIM
              </Text>
            </View>

            <GradientButton
              label="send OTP →"
              onPress={handleSendOTP}
              loading={loading}
              disabled={!email.includes('@')}
              style={{ marginTop: 8 }}
            />
          </View>
        ) : (
          <View style={styles.body}>
            <Text style={styles.heading}>verify yourself fr 🔐</Text>
            <Text style={styles.subheading}>
              OTP sent to {phone || email}
            </Text>

            {/* OTP boxes */}
            <View style={styles.otpRow}>
              {otp.map((val, i) => (
                <TextInput
                  key={i}
                  ref={(r) => { if (r) otpRefs.current[i] = r; }}
                  style={[
                    styles.otpBox,
                    val ? styles.otpBoxFilled : {},
                    otpError ? styles.otpBoxError : {},
                  ]}
                  value={val}
                  onChangeText={(v) => handleOTPChange(v.slice(-1), i)}
                  onKeyPress={({ nativeEvent }) =>
                    handleOTPKeyPress(nativeEvent.key, i)
                  }
                  keyboardType="number-pad"
                  maxLength={1}
                  textAlign="center"
                  selectTextOnFocus
                />
              ))}
            </View>

            {otpError && (
              <Text style={styles.errorText}>
                bestie that ain't right, try again 😅
              </Text>
            )}

            <TouchableOpacity style={styles.resendRow}>
              <Text style={styles.resendText}>
                didn't get it?{' '}
                <Text style={{ color: Colors.accent }}>resend in 28s</Text>
              </Text>
            </TouchableOpacity>

            <GradientButton
              label="verify & enter 🚀"
              onPress={handleVerify}
              loading={loading}
              style={{ marginTop: 8 }}
            />

            <TouchableOpacity onPress={() => setStep('email')}>
              <Text style={styles.goBack}>← go back</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flexGrow: 1,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: Spacing.xl,
    paddingTop: 60,
    paddingBottom: Spacing.xl,
  },
  logoSmall: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepTag: {
    fontSize: 12,
    color: Colors.accent,
    backgroundColor: 'rgba(167,139,250,0.15)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(167,139,250,0.3)',
    ...Fonts.semibold,
  },
  body: {
    flex: 1,
    paddingHorizontal: Spacing.xl,
    gap: 14,
  },
  heading: {
    fontSize: 26,
    ...Fonts.extrabold,
    color: Colors.text,
    letterSpacing: -0.5,
    lineHeight: 34,
  },
  subheading: {
    fontSize: 14,
    color: Colors.muted,
    marginTop: -6,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: 14,
    gap: 10,
    height: 52,
  },
  inputIcon: {
    fontSize: 16,
  },
  input: {
    flex: 1,
    color: Colors.text,
    fontSize: 14,
    ...Fonts.regular,
  },
  autoBadge: {
    backgroundColor: 'rgba(52,211,153,0.15)',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: 'rgba(52,211,153,0.3)',
  },
  autoBadgeText: {
    fontSize: 10,
    color: Colors.green,
    ...Fonts.bold,
  },
  hint: {
    backgroundColor: 'rgba(52,211,153,0.07)',
    borderWidth: 1,
    borderColor: 'rgba(52,211,153,0.2)',
    borderRadius: Radius.md,
    padding: 12,
  },
  hintText: {
    fontSize: 12,
    color: Colors.green,
    ...Fonts.medium,
  },
  otpRow: {
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'center',
    marginVertical: 8,
  },
  otpBox: {
    width: 46,
    height: 56,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    color: Colors.accent,
    fontSize: 24,
    ...Fonts.bold,
  },
  otpBoxFilled: {
    borderColor: Colors.accent,
    backgroundColor: 'rgba(167,139,250,0.1)',
  },
  otpBoxError: {
    borderColor: Colors.red,
    backgroundColor: 'rgba(248,113,113,0.08)',
  },
  errorText: {
    color: Colors.red,
    fontSize: 13,
    textAlign: 'center',
  },
  resendRow: {
    alignItems: 'center',
  },
  resendText: {
    fontSize: 13,
    color: Colors.muted,
  },
  goBack: {
    fontSize: 14,
    color: Colors.muted,
    textAlign: 'center',
    marginTop: 8,
    ...Fonts.medium,
  },
});
