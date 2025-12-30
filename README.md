## starterapp

An Expo starter app that installs and demonstrates:
- [`expo-core-layout-module`](https://github.com/AcePrek/corelayout_nav) (core layout + navbar)
- [`expo-login-auth-module`](https://github.com/AcePrek/expoLogin) (auth screen)

### What this shows
- Home loads directly (no auth gate)
- Profile has a **Sign in** CTA
- Tapping Sign in opens the auth flow full-screen starting on **Email**
- After sign-in, Home/Games show **Signed in ...** and Profile shows user details

### Setup
1) Install:

```bash
npm install
```

2) Create `.env`:

```bash
EXPO_PUBLIC_SUPABASE_URL=...
EXPO_PUBLIC_SUPABASE_ANON_KEY=...
```

3) Start:

```bash
npm run start:8083
```

### iOS haptics (recommended)
This app includes `expo-haptics` to get the subtle iOS selection “tick” for tab switches.


