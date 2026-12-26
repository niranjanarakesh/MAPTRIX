
import React from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  StatusBar,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import Svg, { Rect, Path, Circle } from 'react-native-svg';

import { useTheme } from '../context/ThemeContext.jsx';

export default function ReceiverDashboard({ navigation }) {
  const { isDark, colors: themeColors } = useTheme();

  const c = {
    bg: themeColors.background,
    surface: themeColors.surface,
    low: themeColors.surface,
    high: themeColors.surfaceSecondary,
    text: themeColors.text,
    muted: themeColors.muted,
    border: themeColors.border,
    primary: themeColors.primary,

    red: isDark ? '#FFB3AD' : '#DC2626',
    redBg: isDark ? '#930013' : '#FEE2E2',
    green: isDark ? '#4AE176' : '#15803D',
    greenBg: isDark ? '#005321' : '#DCFCE7',
    orange: isDark ? '#FFB690' : '#C2410C',

    alertText: isDark ? '#FFDAD7' : '#7F1D1D',
    mapBackground: isDark ? '#070E1D' : '#E8EEF5',
    mapGrid: isDark ? '#151B2B' : '#CBD5E1',
    mapRoute: isDark ? '#4AE176' : '#15803D',
    mapDR: isDark ? '#FFB690' : '#C2410C',
  };

  const goTo = (screen) => {
    navigation.navigate(screen);
  };

  return (
    <SafeAreaView
      edges={['top', 'bottom']}
      style={[
        styles.container,
        { backgroundColor: c.bg },
      ]}
    >
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={c.low}
      />

      {/* HEADER */}

      <View
        style={[
          styles.header,
          {
            backgroundColor: c.low,
            borderBottomColor: c.border,
          },
        ]}
      >
        <View style={styles.headerLeft}>
          <View
            style={[
              styles.avatar,
              {
                borderColor: c.primary,
                backgroundColor: c.high,
              },
            ]}
          >
            <Text style={[styles.avatarText, { color: c.primary }]}>
              P
            </Text>
          </View>

          <View style={{ flex: 1 }}>
            <Text style={[styles.headerLabel, { color: c.muted }]}>
              Emergency Contact Mode
            </Text>

            <Text style={[styles.headerTitle, { color: c.text }]}>
              Welcome, Priya Mehta
            </Text>
          </View>
        </View>

        <View style={styles.headerRight}>
          <View
            style={[
              styles.activeBadge,
              { backgroundColor: c.greenBg },
            ]}
          >
            <View
              style={[
                styles.activeDot,
                { backgroundColor: c.green },
              ]}
            />

            <Text
              style={{
                color: c.green,
                fontSize: 10,
                fontWeight: '700',
              }}
            >
              Active
            </Text>
          </View>
        </View>
      </View>

      {/* MAIN CONTENT */}

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* EMERGENCY ALERT */}

        <Pressable
          style={[
            styles.alertCard,
            {
              backgroundColor: c.redBg,
              borderColor: c.red,
            },
          ]}
          onPress={() => goTo('EmergencyAlertDetails')}
        >
          <Text style={styles.sosIcon}>SOS</Text>

          <View style={{ flex: 1 }}>
            <View style={styles.alertHeading}>
              <Text style={[styles.alertTitle, { color: c.alertText }]}>
                Vehicle Breakdown Reported
              </Text>

              <Text style={[styles.alertTime, { color: c.alertText }]}>
                1m ago
              </Text>
            </View>

            <Text
              style={[
                styles.alertDescription,
                { color: c.alertText },
              ]}
            >
              Arjun Mehta • NH-44 Tunnel Corridor. Tap to view estimated
              location.
            </Text>
          </View>

          <Text style={[styles.chevron, { color: c.alertText }]}>
            ›
          </Text>
        </Pressable>

        {/* MAP PREVIEW */}

        <View
          style={[
            styles.mapCard,
            {
              backgroundColor: c.surface,
              borderColor: c.border,
            },
          ]}
        >
          <View style={styles.mapArea}>
            <Svg
              width="100%"
              height="100%"
              viewBox="0 0 360 180"
              preserveAspectRatio="xMidYMid slice"
            >
              <Rect
                width="360"
                height="180"
                fill={c.mapBackground}
              />

              <Path
                d="M0 60H360 M0 120H360 M90 0V180 M180 0V180 M270 0V180"
                stroke={c.mapGrid}
                strokeWidth="1"
              />

              <Path
                d="M50 150L135 110"
                stroke={c.mapRoute}
                strokeWidth="3.5"
                strokeLinecap="round"
              />

              <Path
                d="M135 110L245 60"
                stroke={c.mapDR}
                strokeWidth="3.5"
                strokeDasharray="6 4"
                strokeLinecap="round"
              />

              <Circle
                cx="135"
                cy="110"
                r="6"
                fill={c.mapRoute}
                stroke="#FFFFFF"
                strokeWidth="1.5"
              />

              <Circle
                cx="245"
                cy="60"
                r="28"
                fill={c.mapDR}
                fillOpacity="0.16"
                stroke={c.mapDR}
                strokeWidth="1.5"
                strokeDasharray="3 2"
              />

              <Circle
                cx="245"
                cy="60"
                r="6"
                fill={c.mapDR}
                stroke="#FFFFFF"
                strokeWidth="1.5"
              />
            </Svg>

            <Pressable
              style={[
                styles.fullMapButton,
                {
                  backgroundColor: c.surface,
                  borderColor: c.border,
                },
              ]}
              onPress={() => goTo('EmergencyLocationMap')}
            >
              <Text
                style={{
                  color: c.primary,
                  fontSize: 11,
                  fontWeight: '700',
                }}
              >
                ▣ Open Full Map
              </Text>
            </Pressable>
          </View>

          <View style={styles.mapInfo}>
            <Text style={[styles.mapInfoLabel, { color: c.muted }]}>
              Est. Position (±42 m)
            </Text>

            <Text style={[styles.coordinates, { color: c.orange }]}>
              12.9784° N, 77.6012° E
            </Text>
          </View>
        </View>

        {/* REGISTERED DRIVERS */}

        <View style={styles.section}>
          <View style={styles.sectionHeading}>
            <Text style={[styles.sectionTitle, { color: c.text }]}>
              Registered Drivers
            </Text>

            <Pressable
              onPress={() => goTo('EmergencyContactRegistration')}
            >
              <Text style={[styles.manageText, { color: c.primary }]}>
                + Manage
              </Text>
            </Pressable>
          </View>

          <View
            style={[
              styles.driverCard,
              {
                backgroundColor: c.surface,
                borderColor: c.border,
              },
            ]}
          >
            <View
              style={[
                styles.driverAvatar,
                {
                  borderColor: c.red,
                  backgroundColor: c.high,
                },
              ]}
            >
              <Text style={[styles.driverAvatarText, { color: c.red }]}>
                A
              </Text>
            </View>

            <View style={{ flex: 1 }}>
              <Text style={[styles.driverName, { color: c.text }]}>
                Arjun Mehta
              </Text>

              <Text style={[styles.vehicleInfo, { color: c.muted }]}>
                KA-01-MJ-4829 • Tata Nexon EV
              </Text>
            </View>

            <View
              style={[
                styles.sosBadge,
                { backgroundColor: c.redBg },
              ]}
            >
              <Text
                style={{
                  color: c.red,
                  fontSize: 10,
                  fontWeight: '700',
                }}
              >
                SOS Alert
              </Text>
            </View>
          </View>
        </View>

        {/* EMERGENCY HISTORY */}

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: c.text }]}>
            Emergency History
          </Text>

          <View
            style={[
              styles.historyCard,
              {
                backgroundColor: c.low,
                borderColor: c.border,
              },
            ]}
          >
            <View style={{ flex: 1 }}>
              <Text style={[styles.historyTitle, { color: c.text }]}>
                NH-44 Tunnel SOS
              </Text>

              <Text style={[styles.historyDate, { color: c.muted }]}>
                11 Dec 2026 • 14:23 IST
              </Text>
            </View>

            <Pressable
              onPress={() => goTo('EmergencyAlertDetails')}
            >
              <Text style={[styles.inspectText, { color: c.primary }]}>
                Inspect
              </Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>

      {/* BOTTOM NAVIGATION */}

      <View
        style={[
          styles.bottomNav,
          {
            backgroundColor: c.low,
            borderTopColor: c.border,
          },
        ]}
      >
        <View style={[styles.navItem, { backgroundColor: c.high }]}>
          <Text style={[styles.navIcon, { color: c.primary }]}>⬡</Text>

          <Text style={[styles.navText, { color: c.primary }]}>
            Monitor
          </Text>
        </View>

        <Pressable
          style={styles.navItem}
          onPress={() => goTo('EmergencyAlertDetails')}
        >
          <Text style={[styles.navIcon, { color: c.muted }]}>♧</Text>

          <Text style={[styles.navText, { color: c.muted }]}>
            Alerts
          </Text>
        </Pressable>

        <Pressable
          style={styles.navItem}
          onPress={() => goTo('UserProfile')}
        >
          <Text style={[styles.navIcon, { color: c.muted }]}>●</Text>

          <Text style={[styles.navText, { color: c.muted }]}>
            Profile
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

// --------------------------------------------------
// STYLES
// --------------------------------------------------

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 13,
    borderBottomWidth: 1,
    gap: 8,
  },

  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 10,
  },

  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },

  avatar: {
    width: 43,
    height: 43,
    borderRadius: 25,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  avatarText: {
    fontSize: 20,
    fontWeight: '700',
  },

  headerLabel: {
    fontSize: 10,
    marginBottom: 3,
  },

  headerTitle: {
    fontSize: 14,
    fontWeight: '700',
  },

  activeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 7,
    paddingVertical: 6,
    borderRadius: 20,
  },

  activeDot: {
    width: 7,
    height: 7,
    borderRadius: 5,
  },

  content: {
    padding: 16,
    paddingBottom: 25,
    gap: 16,
  },

  alertCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 13,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 9,
  },

  sosIcon: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
    backgroundColor: '#B91C1C',
    padding: 5,
    borderRadius: 6,
    overflow: 'hidden',
  },

  alertHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 4,
  },

  alertTitle: {
    fontSize: 13,
    fontWeight: '700',
    flexShrink: 1,
  },

  alertTime: {
    fontSize: 10,
  },

  alertDescription: {
    fontSize: 11,
    lineHeight: 17,
    marginTop: 6,
  },

  chevron: {
    fontSize: 24,
    alignSelf: 'center',
  },

  mapCard: {
    borderWidth: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },

  mapArea: {
    height: 176,
  },

  fullMapButton: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 7,
    borderWidth: 1,
  },

  mapInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    padding: 12,
    gap: 6,
  },

  mapInfoLabel: {
    fontSize: 11,
  },

  coordinates: {
    fontSize: 10,
    fontWeight: '700',
  },

  section: {
    gap: 10,
  },

  sectionHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
  },

  manageText: {
    fontSize: 12,
    fontWeight: '700',
  },

  driverCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderWidth: 1,
    borderRadius: 11,
    gap: 10,
  },

  driverAvatar: {
    width: 43,
    height: 43,
    borderRadius: 24,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  driverAvatarText: {
    fontSize: 20,
    fontWeight: '700',
  },

  driverName: {
    fontSize: 14,
    fontWeight: '700',
  },

  vehicleInfo: {
    fontSize: 10,
    marginTop: 4,
  },

  sosBadge: {
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 15,
  },

  historyCard: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },

  historyTitle: {
    fontSize: 13,
  },

  historyDate: {
    fontSize: 10,
    marginTop: 5,
  },

  inspectText: {
    fontSize: 12,
    fontWeight: '700',
  },

  bottomNav: {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 7,
  },

  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 7,
    borderRadius: 8,
  },

  navIcon: {
    fontSize: 20,
    marginBottom: 3,
  },

  navText: {
    fontSize: 10,
  },
});