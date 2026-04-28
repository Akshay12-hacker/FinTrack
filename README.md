# 💸 FinTrack — Gen-Z Finance App

> No cap, the only money app that actually hits different ✨

A full React Native (Expo) personal finance app with Gen-Z aesthetics, dark mode, UPI integration, XLSX export, and complete income/expense tracking.

---

## 📱 Screens

| Screen | Description |
|---|---|
| **Splash** | App intro with animated logo |
| **Onboarding** | Email + auto-fetched phone + OTP verification |
| **Dashboard** | Balance card, pie chart, assets/liabilities, quick actions |
| **Income** | Add income with custom numpad, type, date, mode |
| **Expense** | Add expense with Needs/Wants/Waste category + UPI redirect |
| **History** | All transactions, filter by type, XLSX download |
| **Assets** | Add/edit/delete assets with totals |
| **Liabilities** | Add/edit/delete liabilities with totals |
| **Income Sheet** | Detailed income breakdown by type & month |
| **Balance Sheet** | Full P&L + net worth statement |

---

## 🚀 Setup

### 1. Prerequisites
```bash
node >= 18
npm >= 9
```

### 2. Install Expo CLI
```bash
npm install -g expo-cli eas-cli
```

### 3. Clone & Install
```bash
cd FinTrack
npm install
```

### 4. Start Dev Server
```bash
npx expo start
```
Scan QR code with **Expo Go** app on your phone.

---

## 🔧 Firebase Setup (for real OTP auth)

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Create a new project → Enable **Phone Authentication**
3. Install Firebase:
```bash
npx expo install @react-native-firebase/app @react-native-firebase/auth
```
4. Download `google-services.json` (Android) / `GoogleService-Info.plist` (iOS)
5. Place them in the root of the project
6. In `OnboardingScreen.tsx`, replace the simulated OTP logic:

```ts
import auth from '@react-native-firebase/auth';

// Send OTP
const confirmation = await auth().signInWithPhoneNumber(phone);

// Verify OTP
await confirmation.confirm(otp.join(''));
```

---

## 💳 UPI Integration

UPI redirect is handled in `src/utils/index.ts` via deep linking:

```ts
// Opens default UPI app (GPay, PhonePe, Paytm, etc.)
Linking.openURL(`upi://pay?am=${amount}&cu=INR&tn=${note}`)
```

**Supported UPI apps:** GPay, PhonePe, Paytm, BHIM, Amazon Pay, etc.

> On iOS, UPI deep links work only with **GPay** or **Paytm** as they register URL schemes. For full support, use Android.

---

## 📊 XLSX Export

Uses **SheetJS** (`xlsx`) to generate reports:
- Sheet 1: All transactions with date, type, amount, category, note
- Sheet 2: Summary (total income, expense, balance, needs/wants/waste)

Export triggered from History screen → shared via system share sheet.

---

## 🏗️ Project Structure

```
FinTrack/
├── App.tsx                    # Entry point
├── app.json                   # Expo config
├── src/
│   ├── theme/                 # Colors, fonts, spacing
│   ├── store/                 # Zustand state (transactions, assets, liabilities)
│   ├── utils/                 # formatINR, exportXLSX, openUPI, icons
│   ├── components/            # Reusable UI (GradientButton, Pill, Card, etc.)
│   ├── navigation/            # Stack + Bottom Tab navigator + custom tab bar
│   └── screens/
│       ├── SplashScreen.tsx
│       ├── OnboardingScreen.tsx
│       ├── DashboardScreen.tsx
│       ├── IncomeScreen.tsx
│       ├── ExpenseScreen.tsx
│       ├── HistoryScreen.tsx
│       ├── AssetsScreen.tsx
│       ├── LiabilitiesScreen.tsx
│       ├── IncomeSheetScreen.tsx
│       └── BalanceSheetScreen.tsx
```

---

## 📦 Key Dependencies

| Package | Use |
|---|---|
| `expo` | App framework |
| `@react-navigation/native` | Navigation |
| `@react-navigation/bottom-tabs` | Tab bar |
| `zustand` + `react-native-mmkv` | State + persistent storage |
| `react-native-svg` | Pie chart |
| `xlsx` | XLSX export |
| `expo-sharing` | Share XLSX file |
| `expo-file-system` | Write file to disk |
| `expo-haptics` | Tactile feedback |
| `expo-linear-gradient` | Gradient UI |
| `expo-device` | Phone info |
| `date-fns` | Date formatting |

---

## 🎨 Design System

- **Background:** `#0a0a0f` (near black)
- **Surface:** `#16161f`
- **Accent:** `#a78bfa` (purple) + `#f472b6` (pink)
- **Income:** `#34d399` (green)
- **Expense:** `#f87171` (red)
- **Needs:** Green · **Wants:** Amber · **Waste:** Red

---

## 🏗️ Build for Production

```bash
# Android APK
eas build --platform android --profile preview

# iOS TestFlight
eas build --platform ios --profile preview
```

---

## 📝 Notes

- All data is stored **locally** on device using MMKV (fast, encrypted)
- No backend required — fully offline capable
- Long-press any transaction in History to delete it
- Tap any asset/liability to edit, long-press to delete

---

Made with 💜 — no cap this slaps fr
