
import React from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  StatusBar,
  useWindowDimensions,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';
import { useTheme } from '../context/ThemeContext.jsx';

export default function AboutMaptrix({ navigation }) {
  const { isDark, colors: themeColors } = useTheme();
  const { width } = useWindowDimensions();

  const colors = {
    bg: themeColors.background,
    card: themeColors.surface,
    text: themeColors.text,
    muted: themeColors.muted,
    border: themeColors.border,
    primary: themeColors.primary,
    cyan: themeColors.primary,
  };

  const horizontalPadding = width < 360 ? 12 : 16;

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.bg }]}
      edges={['top', 'bottom']}
    >
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={colors.bg}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.container,
          {
            paddingHorizontal: horizontalPadding,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Pressable
              onPress={() => navigation.goBack()}
              style={[
                styles.backButton,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                },
              ]}
            >
              <Text style={[styles.backIcon, { color: colors.text }]}>
                ‹
              </Text>
            </Pressable>

            <Text
              style={[styles.heading, { color: colors.text }]}
              numberOfLines={1}
            >
              About Maptrix
            </Text>
          </View>
        </View>

        {/* BRAND SUMMARY */}
        <View
          style={[
            styles.brandCard,
            {
              backgroundColor: colors.card,
              borderColor: colors.primary,
            },
          ]}
        >
          <Svg width={68} height={68} viewBox="0 0 48 48">
            <Circle
              cx="24"
              cy="24"
              r="20"
              stroke={colors.cyan}
              strokeWidth="2"
              strokeDasharray="4 3"
              fill="none"
            />

            <Path
              d="M24 8L35 34L24 28L13 34L24 8Z"
              fill={colors.cyan}
              fillOpacity="0.2"
              stroke={colors.primary}
              strokeWidth="2"
              strokeLinejoin="round"
            />

            <Circle cx="24" cy="22" r="3" fill="#4AE176" />
          </Svg>

          <Text style={[styles.brandName, { color: colors.text }]}>
            Maptrix
          </Text>

          <Text style={[styles.tagline, { color: colors.primary }]}>
            Navigate Beyond Signal.
          </Text>

          <Text style={[styles.version, { color: colors.muted }]}>
            Build v2.4.0 • Android GNSS-DR
          </Text>
        </View>

        {/* CORE CAPABILITIES */}
        <View
          style={[
            styles.infoCard,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
            },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Core Capabilities
          </Text>

          <Text style={[styles.description, { color: colors.muted }]}>
            Designed for GNSS-denied environments such as highway tunnels,
            urban canyons, and mountain corridors. Combines GPS/NavIC fixes
            with accelerometer, gyroscope, and magnetometer telemetry for
            continuous position estimation and sensor fusion.
          </Text>
        </View>

        {/* ACADEMIC SCOPE */}
        <View
          style={[
            styles.infoCard,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
            },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Academic & Demonstration Scope
          </Text>

          <Text style={[styles.description, { color: colors.muted }]}>
            Developed as a third-year Computer Science & Engineering
            mini-project and ISRO navigation demonstration prototype.
            Coordinates and uncertainty metrics shown in preview mode
            are illustrative.
          </Text>
        </View>

        {/* FOOTER */}
        <Text style={[styles.footer, { color: colors.muted }]}>
          MAPTRIX • Intelligent Navigation Prototype
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },

  scroll: {
    flex: 1,
  },

  container: {
    paddingTop: 16,
    paddingBottom: 24,
    gap: 16,
    flexGrow: 1,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },

  backButton: {
    width: 44,
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  backIcon: {
    fontSize: 34,
    lineHeight: 38,
    marginTop: -4,
  },

  heading: {
    fontSize: 20,
    fontWeight: '700',
    flexShrink: 1,
  },

  brandCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 22,
    alignItems: 'center',
    gap: 8,
  },

  brandName: {
    fontSize: 23,
    fontWeight: '700',
    marginTop: 2,
  },

  tagline: {
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },

  version: {
    fontSize: 11,
    marginTop: 5,
    textAlign: 'center',
  },

  infoCard: {
    borderRadius: 13,
    borderWidth: 1,
    padding: 17,
    gap: 10,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
  },

  description: {
    fontSize: 13,
    lineHeight: 21,
  },

  footer: {
    fontSize: 11,
    textAlign: 'center',
    marginTop: 5,
  },
});
