
import React, { useState } from 'react';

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

// MAPTRIX LOGO
function MaptrixLogo({ colors }) {
  return (
    <View style={styles.logoBox}>
      <Svg width={48} height={48} viewBox="0 0 48 48">
        <Circle
          cx="24"
          cy="24"
          r="20"
          stroke={colors.primary}
          strokeWidth="2"
          strokeDasharray="4 3"
          fill="none"
        />

        <Path
          d="M24 8L35 34L24 28L13 34L24 8Z"
          fill={colors.primaryContainer}
          fillOpacity="0.2"
          stroke={colors.primary}
          strokeWidth="2"
          strokeLinejoin="round"
        />

        <Circle
          cx="24"
          cy="22"
          r="3"
          fill={colors.gps}
        />
      </Svg>
    </View>
  );
}

// MATERIAL-STYLE ICONS USING SVG
function MaterialIcon({ name, color, size = 26 }) {
  if (name === 'directions_car') {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Path
          fill={color}
          d="M18.92 6.01A2 2 0 0 0 17.02 5H6.98a2 2 0 0 0-1.9 1.01L3 11v8a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-1h12v1a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-8l-2.08-4.99ZM6.98 7h10.04l1.25 3H5.73l1.25-3ZM6.5 16A1.5 1.5 0 1 1 6.5 13a1.5 1.5 0 0 1 0 3Zm11 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3ZM5 12h14v3H5v-3Z"
        />
      </Svg>
    );
  }

  if (name === 'shield_person') {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Path
          fill={color}
          d="M12 2 4 5v6c0 5.25 3.4 10.17 8 11 4.6-.83 8-5.75 8-11V5l-8-3Zm0 3 5 1.88V11c0 3.75-2.25 7.25-5 8.2-2.75-.95-5-4.45-5-8.2V6.88L12 5Zm0 2a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Zm0 6c-1.67 0-3 .83-3 1.85V16h6v-1.15c0-1.02-1.33-1.85-3-1.85Z"
        />
      </Svg>
    );
  }

  if (name === 'check_circle') {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Path
          fill={color}
          d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm-2 15-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l1.41 1.41-9 9Z"
        />
      </Svg>
    );
  }

  if (name === 'radio_button_unchecked') {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Circle
          cx="12"
          cy="12"
          r="9"
          stroke={color}
          strokeWidth="2"
          fill="none"
        />
      </Svg>
    );
  }

  if (name === 'arrow_forward') {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Path
          d="M5 12h14M13 5l7 7-7 7"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </Svg>
    );
  }

  return null;
}

// ROLE SELECTION CARD
function RoleCard({
  roleName,
  title,
  description,
  tags,
  icon,
  selected,
  onPress,
  colors,
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.roleCard,
        {
          backgroundColor: selected
            ? colors.cardSelected
            : colors.card,
          borderColor: selected
            ? colors.primaryContainer
            : colors.border,
          borderWidth: selected ? 2 : 1,
        },
      ]}
    >
      <View style={styles.roleIcon}>
        <MaterialIcon
          name={icon}
          color={
            roleName === 'driver'
              ? colors.primary
              : colors.secondary
          }
          size={29}
        />
      </View>

      <View style={styles.roleContent}>
        <View style={styles.roleTitleRow}>
          <Text
            style={[
              styles.roleTitle,
              { color: colors.text },
            ]}
          >
            {title}
          </Text>

          <MaterialIcon
            name={
              selected
                ? 'check_circle'
                : 'radio_button_unchecked'
            }
            color={
              selected
                ? colors.primary
                : colors.outline
            }
            size={22}
          />
        </View>

        <Text
          style={[
            styles.roleDescription,
            { color: colors.muted },
          ]}
        >
          {description}
        </Text>

        <View style={styles.tagsRow}>
          {tags.map((tag, index) => (
            <React.Fragment key={tag}>
              <Text
                style={[
                  styles.tag,
                  {
                    color:
                      tag === 'GPS'
                        ? colors.gps
                        : tag === 'SOS'
                        ? colors.error
                        : roleName === 'receiver'
                        ? colors.secondary
                        : colors.primary,
                  },
                ]}
              >
                {tag}
              </Text>

              {index !== tags.length - 1 && (
                <Text style={{ color: colors.outline }}>
                  •
                </Text>
              )}
            </React.Fragment>
          ))}
        </View>
      </View>
    </Pressable>
  );
}

// MAIN WELCOME SCREEN
export default function WelcomeRoleSelection({
  navigation,
  onContinue,
}) {
  const [role, setRole] = useState('driver');

  const { width } = useWindowDimensions();
  const { isDark, colors: themeColors } = useTheme();

  const colors = {
    background: themeColors.background,
    surface: themeColors.background,
    card: themeColors.surface,
    cardSelected: themeColors.surfaceSecondary,
    primary: themeColors.primary,
    primaryContainer: isDark ? '#00D8FF' : '#AEECFF',
    secondary: isDark ? '#B6C4FF' : '#526CA8',
    text: themeColors.text,
    muted: themeColors.muted,
    outline: themeColors.muted,
    border: themeColors.border,
    gps: isDark ? '#4AE176' : '#159B55',
    error: isDark ? '#FF7777' : '#D83D50',
    buttonText: isDark ? '#071522' : '#FFFFFF',
  };

  const handleContinue = () => {
    if (onContinue) {
      onContinue(role);
      return;
    }

    if (navigation) {
      navigation.navigate(
        role === 'driver'
          ? 'DriverDashboard'
          : 'ReceiverDashboard'
      );
    }
  };

  return (
    <SafeAreaView
      style={[
        styles.container,
        { backgroundColor: colors.background },
      ]}
      edges={['top', 'bottom']}
    >
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={colors.background}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View
          style={[
            styles.page,
            { width: Math.min(width, 390) },
          ]}
        >
          {/* TOP BRAND HEADER */}

          <View style={styles.header}>
            <MaptrixLogo colors={colors} />

            <Text style={[styles.brandName, { color: colors.text }]}>
              MAPTRIX
            </Text>

            <Text style={[styles.tagline, { color: colors.primary }]}>
              Navigate Beyond Signal.
            </Text>

            <Text
              style={[
                styles.introText,
                { color: colors.muted },
              ]}
            >
              AI-powered GNSS-denied navigation and emergency
              location sharing. Seamless dead reckoning in tunnels
              paired with instant SMS breakdown assistance.
            </Text>
          </View>

          {/* ROLE SELECTION */}

          <View style={styles.main}>
            <View style={styles.sectionHeading}>
              <Text
                style={[
                  styles.sectionTitle,
                  { color: colors.muted },
                ]}
              >
                Select your active role
              </Text>

              <Text
                style={[
                  styles.version,
                  { color: colors.primary },
                ]}
              >
                v2.4 GNSS-DR
              </Text>
            </View>

            <RoleCard
              roleName="driver"
              title="Driver Mode"
              description="Live GPS tracking, inertial dead reckoning in tunnels, sensor fusion, and one-tap SOS dispatch."
              icon="directions_car"
              tags={['GPS', 'Dead Reckoning', 'SOS']}
              selected={role === 'driver'}
              onPress={() => setRole('driver')}
              colors={colors}
            />

            <RoleCard
              roleName="receiver"
              title="Emergency Contact Mode"
              description="Receive breakdown alerts, inspect last GPS fixes, and view estimated driver position on map."
              icon="shield_person"
              tags={['SMS Receiver', 'Live Map']}
              selected={role === 'receiver'}
              onPress={() => setRole('receiver')}
              colors={colors}
            />
          </View>

          {/* BOTTOM BUTTON */}

          <View style={styles.footer}>
            <Pressable
              onPress={handleContinue}
              style={[
                styles.continueButton,
                { backgroundColor: colors.primaryContainer },
              ]}
            >
              <Text
                style={[
                  styles.buttonText,
                  { color: colors.buttonText },
                ]}
              >
                {role === 'driver'
                  ? 'Get Started as Driver'
                  : 'Open Emergency Monitor'}
              </Text>

              <MaterialIcon
                name="arrow_forward"
                color={colors.buttonText}
                size={21}
              />
            </Pressable>

            <Text
              style={[
                styles.footerText,
                { color: colors.outline },
              ]}
            >
              Intelligent Navigation & Emergency Assistance System
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// STYLES
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    paddingVertical: 20,
  },

  page: {
    flex: 1,
    minHeight: 820,
    paddingHorizontal: 20,
    paddingVertical: 12,
    justifyContent: 'space-between',
    gap: 24,
  },

  header: {
    alignItems: 'center',
    gap: 10,
    paddingTop: 16,
  },

  logoBox: {
    width: 80,
    height: 80,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#00D8FF66',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 3,
  },

  brandName: {
    fontSize: 34,
    fontWeight: '800',
    letterSpacing: 2,
  },

  tagline: {
    fontSize: 16,
    fontWeight: '600',
  },

  introText: {
    fontSize: 13,
    lineHeight: 21,
    textAlign: 'center',
    marginTop: 8,
    paddingHorizontal: 4,
  },

  main: {
    gap: 14,
  },

  sectionHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },

  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
  },

  version: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },

  roleCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
    padding: 17,
    borderRadius: 13,
  },

  roleIcon: {
    width: 56,
    height: 56,
    borderRadius: 7,
    backgroundColor: '#00D8FF20',
    alignItems: 'center',
    justifyContent: 'center',
  },

  roleContent: {
    flex: 1,
    gap: 7,
  },

  roleTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 5,
  },

  roleTitle: {
    fontSize: 16,
    fontWeight: '700',
    flex: 1,
  },

  roleDescription: {
    fontSize: 12,
    lineHeight: 19,
  },

  tagsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 7,
    paddingTop: 3,
  },

  tag: {
    fontSize: 10,
    fontWeight: '600',
  },

  footer: {
    gap: 14,
    paddingBottom: 8,
  },

  continueButton: {
    width: '100%',
    minHeight: 52,
    borderRadius: 8,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },

  buttonText: {
    fontSize: 13,
    fontWeight: '700',
  },

  footerText: {
    fontSize: 10,
    textAlign: 'center',
    lineHeight: 16,
  },
});