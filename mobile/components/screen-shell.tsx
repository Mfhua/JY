import { LinearGradient } from 'expo-linear-gradient';
import { ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { palette } from '@/constants/palette';

type ScreenShellProps = {
  title: string;
  subtitle: string;
  children: ReactNode;
};

/** 统一页面容器，负责安全区、背景层次和标题区的稳定呈现。 */
export function ScreenShell({ title, subtitle, children }: ScreenShellProps) {
  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <LinearGradient colors={['#0c1220', '#111a2a', '#09101b']} style={styles.background}>
        <View style={styles.orbOne} />
        <View style={styles.orbTwo} />
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.subtitle}>{subtitle}</Text>
          </View>
          {children}
        </ScrollView>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: palette.background,
  },
  background: {
    flex: 1,
  },
  orbOne: {
    position: 'absolute',
    top: 70,
    right: -40,
    width: 220,
    height: 220,
    borderRadius: 999,
    backgroundColor: 'rgba(255,116,92,0.09)',
  },
  orbTwo: {
    position: 'absolute',
    top: 280,
    left: -60,
    width: 180,
    height: 180,
    borderRadius: 999,
    backgroundColor: 'rgba(51,196,255,0.08)',
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 32,
    gap: 20,
  },
  header: {
    paddingTop: 10,
    gap: 10,
  },
  title: {
    color: palette.textPrimary,
    fontSize: 32,
    fontWeight: '800',
  },
  subtitle: {
    color: palette.textSecondary,
    fontSize: 14,
    lineHeight: 22,
  },
});
