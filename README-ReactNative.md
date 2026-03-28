# NŌRI — Application React Native iOS
# Installation & Setup Guide

## Prérequis
- Node.js 18+
- Xcode 15+ (Mac obligatoire pour iOS)
- CocoaPods
- Compte Apple Developer (99$/an pour publier)

## Créer le projet
```bash
npx react-native@latest init NoriApp --template react-native-template-typescript
cd NoriApp
npm install @react-navigation/native @react-navigation/bottom-tabs
npm install react-native-screens react-native-safe-area-context
npm install @react-native-async-storage/async-storage
npm install react-native-vector-icons
cd ios && pod install && cd ..
```

## Lancer sur iPhone (simulateur ou vrai device)
```bash
npx react-native run-ios
```

---
# App.tsx — Code principal complet
