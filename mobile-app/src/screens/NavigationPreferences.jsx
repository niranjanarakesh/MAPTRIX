
import React, { useState } from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  StatusBar,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '../context/ThemeContext.jsx';

export default function NavigationPreferences({ navigation }) {
  const { isDark, colors: themeColors, toggleTheme } = useTheme();

  const [autoDR, setAutoDR] = useState(true);
  const [kalmanFusion, setKalmanFusion] = useState(true);
  const [uncertaintyHalo, setUncertaintyHalo] = useState(true);

  const colors = {
    bg: themeColors.background,
    card: themeColors.surface,
    cardHigh: themeColors.surfaceSecondary,
    text: themeColors.text,
    muted: themeColors.muted,
    border: themeColors.border,
    primary: themeColors.primary,
    primaryBg: isDark ? '#00D8FF' : '#BAE6FD',
    dr: isDark ? '#FFB690' : '#C15B25',
  };

  const Toggle = ({ value, onChange }) => (
    <Pressable
      onPress={() => onChange(!value)}
      style={[
        styles.toggle,
        {
          backgroundColor: value ? colors.primaryBg : colors.cardHigh,
          justifyContent: value ? 'flex-end' : 'flex-start',
          borderColor: colors.border,
        },
      ]}
    >
      <View
        style={[
          styles.toggleKnob,
          {
            backgroundColor: value ? '#FFFFFF' : colors.muted,
          },
        ]}
      />
    </Pressable>
  );

  const Preference = ({ title, description, value, onChange }) => (
    <View
      style={[
        styles.preferenceCard,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
        },
      ]}
    >
      <View style={styles.preferenceText}>
        <Text style={[styles.preferenceTitle, { color: colors.text }]}>
          {title}
        </Text>

        <Text style={[styles.description, { color: colors.muted }]}>
          {description}
        </Text>
      </View>

      <Toggle value={value} onChange={onChange} />
    </View>
  );

  return (
    <SafeAreaView
      edges={['top', 'bottom']}
      style={[
        styles.safeArea,
        { backgroundColor: colors.bg },
      ]}
    >
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={colors.bg}
      />

      <ScrollView
        contentContainerStyle={styles.container}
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
                  backgroundColor: colors.cardHigh,
                  borderColor: colors.border,
                },
              ]}
            >
              <Text style={[styles.backIcon, { color: colors.text }]}>
                ‹
              </Text>
            </Pressable>

            <View style={styles.headerText}>
              <Text style={[styles.heading, { color: colors.text }]}>
                Navigation Preferences
              </Text>

              <Text style={[styles.subtitle, { color: colors.muted }]}>
                Dead reckoning & fusion parameters
              </Text>
            </View>
          </View>

          <Pressable
            onPress={toggleTheme}
            style={[
              styles.themeButton,
              {
                backgroundColor: colors.cardHigh,
                borderColor: colors.border,
              },
            ]}
          >
            <Text style={{ fontSize: 19 }}>
              {isDark ? '☀️' : '🌙'}
            </Text>
          </Pressable>
        </View>

        {/* PREFERENCES */}

        <View style={styles.preferenceList}>
          <Preference
            title="Auto Dead Reckoning"
            description="Switch automatically when GPS signal quality drops."
            value={autoDR}
            onChange={setAutoDR}
          />

          <Preference
            title="Kalman Sensor Fusion"
            description="Smoothly re-align trajectory when GPS returns."
            value={kalmanFusion}
            onChange={setKalmanFusion}
          />

          <Preference
            title="Show Uncertainty Halo"
            description="Render ±m drift radius on map during outages."
            value={uncertaintyHalo}
            onChange={setUncertaintyHalo}
          />
        </View>

        {/* UNITS AND THRESHOLD */}

        <View
          style={[
            styles.infoCard,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
            },
          ]}
        >
          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, { color: colors.text }]}>
              Speed & Distance Units
            </Text>

            <Text style={[styles.infoValue, { color: colors.primary }]}>
              Metric (km/h, m)
            </Text>
          </View>

          <View
            style={[
              styles.separator,
              { backgroundColor: colors.border },
            ]}
          />

          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, { color: colors.text }]}>
              GPS Timeout Threshold
            </Text>

            <Text style={[styles.infoValue, { color: colors.dr }]}>
              3.0 seconds
            </Text>
          </View>
        </View>

        {/* APPLY */}

        <Pressable
          onPress={() => navigation.goBack()}
          style={[
            styles.applyButton,
            { backgroundColor: colors.primaryBg },
          ]}
        >
          <Text style={styles.applyText}>
            ✓ Apply Preferences
          </Text>
        </Pressable>

        <Text style={[styles.note, { color: colors.muted }]}>
          Preference controls are currently UI-only. They will be connected
          to the navigation and sensor modules during implementation.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

// --------------------------------------------------
// STYLES
// --------------------------------------------------

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },

  container: {
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 30,
    gap: 22,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },

  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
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

  headerText: {
    flex: 1,
  },

  heading: {
    fontSize: 19,
    fontWeight: '700',
  },

  subtitle: {
    fontSize: 12,
    marginTop: 4,
  },

  themeButton: {
    width: 40,
    height: 40,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  preferenceList: {
    gap: 14,
  },

  preferenceCard: {
    minHeight: 90,
    padding: 16,
    borderRadius: 13,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },

  preferenceText: {
    flex: 1,
    gap: 5,
  },

  preferenceTitle: {
    fontSize: 15,
    fontWeight: '600',
  },

  description: {
    fontSize: 12,
    lineHeight: 18,
  },

  toggle: {
    width: 48,
    height: 28,
    borderRadius: 20,
    borderWidth: 1,
    padding: 4,
    flexDirection: 'row',
    alignItems: 'center',
  },

  toggleKnob: {
    width: 20,
    height: 20,
    borderRadius: 12,
  },

  infoCard: {
    padding: 16,
    borderRadius: 13,
    borderWidth: 1,
    gap: 14,
  },

  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },

  infoLabel: {
    fontSize: 13,
    flex: 1,
  },

  infoValue: {
    fontSize: 11,
    fontWeight: '600',
  },

  separator: {
    height: 1,
  },

  applyButton: {
    minHeight: 52,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },

  applyText: {
    color: '#005A6C',
    fontSize: 14,
    fontWeight: '700',
  },

  note: {
    fontSize: 11,
    lineHeight: 17,
    textAlign: 'center',
    marginTop: -10,
  },
});
