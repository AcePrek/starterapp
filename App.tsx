import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import type { Session, User } from '@supabase/supabase-js';

import { CoreLayout } from 'expo-core-layout-module';
import { AuthScreen } from 'expo-login-auth-module';
import { createSupabaseClient } from './src/services/supabaseClient';

function Center({ title }: { title: string }) {
  return (
    <View style={styles.center}>
      <Text style={styles.centerTitle}>{title}</Text>
    </View>
  );
}

function ProfilePage({
  user,
  displayName,
  onLogout,
  onRequestAuth,
}: {
  user: User | null;
  displayName: string;
  onLogout: () => void;
  onRequestAuth: () => void;
}) {
  if (!user) {
    return (
      <View style={styles.profileWrap}>
        <Text style={styles.title}>Profile</Text>
        <Text style={styles.mutedText}>You are not signed in.</Text>
        <Pressable onPress={onRequestAuth} style={styles.primaryButton}>
          <Text style={styles.primaryButtonText}>Sign in</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.profileWrap}>
      <Text style={styles.title}>Profile</Text>
      <View style={styles.card}>
        <Text style={styles.row}>
          <Text style={styles.label}>Email: </Text>
          {user.email ?? '-'}
        </Text>
        <Text style={styles.row}>
          <Text style={styles.label}>Name: </Text>
          {displayName}
        </Text>
      </View>

      <Pressable onPress={onLogout} style={styles.logoutButton}>
        <Text style={styles.logoutText}>Logout</Text>
      </Pressable>
    </View>
  );
}

export default function App() {
  const supabase = useMemo(() => createSupabaseClient(), []);

  const [session, setSession] = useState<Session | null>(null);
  const user: User | null = session?.user ?? null;
  const userMetadata = (user?.user_metadata ?? {}) as Record<string, unknown>;
  const displayName = typeof userMetadata.name === 'string' ? userMetadata.name : '-';

  const [isAuthOpen, setIsAuthOpen] = useState(false);

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setSession(data.session ?? null);
    });

    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });

    return () => {
      mounted = false;
      data.subscription.unsubscribe();
    };
  }, [supabase]);

  useEffect(() => {
    if (!user) return;
    if (!isAuthOpen) return;
    setIsAuthOpen(false);
  }, [user, isAuthOpen]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  if (isAuthOpen) {
    return (
      <SafeAreaView style={styles.fullscreenAuth}>
        <AuthScreen supabase={supabase} startAt="email" onClose={() => setIsAuthOpen(false)} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="auto" />
      <CoreLayout
        enableHaptics
        initialPageKey="home"
        pages={[
          {
            key: 'home',
            title: 'Home',
            icon: '🏠',
            Component: () => <Center title={user ? 'Signed in Home' : 'Home'} />,
          },
          {
            key: 'games',
            title: 'Games',
            icon: '🕹️',
            Component: () => <Center title={user ? 'Signed in Games' : 'Games'} />,
          },
          {
            key: 'profile',
            title: 'Profile',
            icon: '👸',
            Component: () => (
              <ProfilePage
                user={user}
                displayName={displayName}
                onLogout={handleLogout}
                onRequestAuth={() => setIsAuthOpen(true)}
              />
            ),
          },
        ]}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6F7FB',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#101828',
  },
  profileWrap: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
    gap: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    textAlign: 'center',
    color: '#101828',
  },
  mutedText: {
    fontSize: 14,
    color: '#667085',
    textAlign: 'center',
  },
  primaryButton: {
    backgroundColor: '#0077FF',
    borderRadius: 16,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderBottomWidth: 3,
    borderColor: 'rgba(0,119,255,0.3)',
    borderBottomColor: '#0047D5',
    shadowColor: '#0047D5',
    shadowOpacity: 1,
    shadowRadius: 0,
    shadowOffset: { width: 0, height: 2 },
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#EAECF0',
    padding: 16,
    gap: 8,
  },
  row: {
    fontSize: 16,
    color: '#101828',
  },
  label: {
    fontWeight: '700',
    color: '#667085',
  },
  logoutButton: {
    backgroundColor: '#DC2626',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  logoutText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  fullscreenAuth: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
});


