
import React, { useState, useEffect } from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  StatusBar,
  ActivityIndicator,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import * as Location from 'expo-location';

import Svg, { Path } from 'react-native-svg';

import { useTheme } from '../context/ThemeContext.jsx';

export default function PermissionsSensorStatus({ navigation }) {
  const { isDark, colors: themeColors } = useTheme();

  const [locationGranted, setLocationGranted] = useState(false);
  const [checking, setChecking] = useState(true);

  const colors = {
    background: themeColors.background,
    card: themeColors.surface,
    cardLow: themeColors.surface,
    cardHigh: themeColors.surfaceSecondary,
    text: themeColors.text,
    muted: themeColors.muted,
    border: themeColors.border,
    primary: themeColors.primary,
    green: isDark ? '#4AE176' : '#16A34A',
    greenBg: isDark ? '#005321' : '#DCFCE7',
    greenText: isDark ? '#6BFF8F' : '#166534',
    orange: isDark ? '#FFB690' : '#C2410C',
  };

  useEffect(() => {
    checkLocationPermission();
  }, []);

  const checkLocationPermission = async () => {
    try {
      setChecking(true);

      const permission =
        await Location.getForegroundPermissionsAsync();

      setLocationGranted(permission.granted);
    } catch (error) {
      setLocationGranted(false);
    } finally {
      setChecking(false);
    }
  };

  const StatusBadge = ({ label, active = false }) => (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: active
            ? colors.greenBg
            : colors.cardHigh,
        },
      ]}
    >
      <Text
        style={[
          styles.badgeText,
          {
            color: active ? colors.greenText : colors.muted,
          },
        ]}
      >
        {label}
      </Text>
    </View>
  );

  const PermissionCard = ({ title, description, status, active }) => (
    <View
      style={[
        styles.permissionCard,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
        },
      ]}
    >
      <View style={styles.permissionInfo}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>
          {title}
        </Text>

        <Text style={[styles.description, { color: colors.muted }]}>
          {description}
        </Text>
      </View>

      <StatusBadge label={status} active={active} />
    </View>
  );

  const SensorRow = ({ title, status, color }) => (
    <View style={styles.sensorRow}>
      <Text style={[styles.sensorName, { color: colors.text }]}>
        {title}
      </Text>

      <Text style={[styles.sensorStatus, { color }]}>
        {status}
      </Text>
    </View>
  );

  return (
    <SafeAreaView
      edges={['top', 'bottom']}
      style={[
        styles.container,
        { backgroundColor: colors.background },
      ]}
    >
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={colors.background}
      />

      {/* HEADER */}

      <View style={styles.header}>
        <Pressable
          onPress={() => navigation?.goBack()}
          style={[
            styles.iconButton,
            {
              backgroundColor: colors.cardHigh,
              borderColor: colors.border,
            },
          ]}
        >
          <Svg width={22} height={22} viewBox="0 0 24 24">
            <Path
              d="M15 18l-6-6 6-6"
              stroke={colors.text}
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </Svg>
        </Pressable>

        <View style={styles.headerText}>
          <Text style={[styles.heading, { color: colors.text }]}>
            Permissions & Sensors
          </Text>

          <Text style={[styles.subtitle, { color: colors.muted }]}>
            Hardware & Android runtime status
          </Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* ANDROID PERMISSIONS */}

        <View style={styles.section}>
          <Text style={[styles.sectionHeading, { color: colors.muted }]}>
            ANDROID PERMISSIONS
          </Text>

          <PermissionCard
            title="Precise Location (GNSS)"
            description="Required for satellite fix and speed"
            status={
              checking
                ? 'Checking...'
                : locationGranted
                  ? 'Granted'
                  : 'Not granted'
            }
            active={locationGranted}
          />

          <PermissionCard
            title="Physical Activity / Motion"
            description="Enables motion-based dead reckoning"
            status="Not connected"
            active={false}
          />

          <PermissionCard
            title="SMS Intent Access"
            description="Opens a prepared SOS message for user confirmation"
            status="No permission required"
            active={false}
          />

          <Pressable
            onPress={checkLocationPermission}
            style={[
              styles.refreshButton,
              {
                backgroundColor: colors.cardHigh,
                borderColor: colors.border,
              },
            ]}
          >
            {checking ? (
              <ActivityIndicator color={colors.primary} />
            ) : (
              <Text
                style={[
                  styles.refreshText,
                  { color: colors.primary },
                ]}
              >
                Refresh Permission Status
              </Text>
            )}
          </Pressable>
        </View>

        {/* SENSOR DIAGNOSTICS */}

        <View style={styles.section}>
          <Text style={[styles.sectionHeading, { color: colors.muted }]}>
            ONBOARD SENSOR TELEMETRY
          </Text>

          <View
            style={[
              styles.sensorCard,
              {
                backgroundColor: colors.cardLow,
                borderColor: colors.border,
              },
            ]}
          >
            <SensorRow
              title="GPS / NavIC Receiver"
              status={
                checking
                  ? 'Checking...'
                  : locationGranted
                    ? 'Permission Granted'
                    : 'Permission Required'
              }
              color={locationGranted ? colors.green : colors.orange}
            />

            <View
              style={[
                styles.separator,
                { backgroundColor: colors.border },
              ]}
            />

            <SensorRow
              title="3-Axis Accelerometer"
              status="Not connected"
              color={colors.muted}
            />

            <View
              style={[
                styles.separator,
                { backgroundColor: colors.border },
              ]}
            />

            <SensorRow
              title="3-Axis Gyroscope"
              status="Not connected"
              color={colors.muted}
            />

            <View
              style={[
                styles.separator,
                { backgroundColor: colors.border },
              ]}
            />

            <SensorRow
              title="Magnetometer (Compass)"
              status="Not connected"
              color={colors.muted}
            />
          </View>
        </View>

        {/* INFORMATION NOTE */}

        <View
          style={[
            styles.noteCard,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
            },
          ]}
        >
          <Text style={[styles.noteTitle, { color: colors.primary }]}>
            Sensor Integration
          </Text>

          <Text style={[styles.noteText, { color: colors.muted }]}>
            Sensor readings will become available after the device
            sensor integration is added. The statuses shown here
            are not proof that the sensors are currently providing
            live data.
          </Text>
        </View>
      </ScrollView>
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
    paddingHorizontal: 16,
    paddingTop: 22,
    paddingBottom: 18,
    gap: 11,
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

  iconButton: {
    width: 42,
    height: 42,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 35,
    gap: 25,
  },

  section: {
    gap: 11,
  },

  sectionHeading: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 2,
  },

  permissionCard: {
    borderRadius: 13,
    borderWidth: 1,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    minHeight: 82,
  },

  permissionInfo: {
    flex: 1,
  },

  cardTitle: {
    fontSize: 14,
    fontWeight: '600',
  },

  description: {
    fontSize: 12,
    marginTop: 5,
    lineHeight: 18,
  },

  badge: {
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },

  badgeText: {
    fontSize: 10,
    fontWeight: '700',
  },

  refreshButton: {
    borderRadius: 10,
    borderWidth: 1,
    minHeight: 43,
    alignItems: 'center',
    justifyContent: 'center',
  },

  refreshText: {
    fontSize: 12,
    fontWeight: '700',
  },

  sensorCard: {
    borderRadius: 13,
    borderWidth: 1,
    paddingHorizontal: 15,
    paddingVertical: 5,
  },

  sensorRow: {
    minHeight: 53,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },

  sensorName: {
    fontSize: 12,
    flex: 1,
  },

  sensorStatus: {
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'right',
  },

  separator: {
    height: 1,
    opacity: 0.7,
  },

  noteCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 15,
    gap: 7,
  },

  noteTitle: {
    fontSize: 13,
    fontWeight: '700',
  },

  noteText: {
    fontSize: 12,
    lineHeight: 19,
  },
});
