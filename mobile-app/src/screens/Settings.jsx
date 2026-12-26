
import React, { useState } from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  StatusBar,
  Alert,
  ActivityIndicator,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '../context/ThemeContext.jsx';

import {
  sendLocalNotification,
} from '../services/notificationService.js';

export default function Settings({ navigation }) {
  const { isDark, colors: themeColors, toggleTheme } = useTheme();

  const [voiceAlerts, setVoiceAlerts] = useState(true);
  const [nightMap, setNightMap] = useState(true);
  const [testingNotification, setTestingNotification] = useState(false);

  const colors = {
    bg: themeColors.background,
    card: themeColors.surface,
    elevated: themeColors.surfaceSecondary,
    text: themeColors.text,
    muted: themeColors.muted,
    border: themeColors.border,
    primary: themeColors.primary,
    accent: '#00D8FF',
    accentText: '#005A6C',
    green: isDark ? '#4AE176' : '#16A34A',
  };

  // Send a test notification.
  const handleTestNotification = async () => {
    if (testingNotification) return;

    setTestingNotification(true);

    try {
      const result = await sendLocalNotification({
        title: 'MAPTRIX Notification Test',
        body: 'Success! Your MAPTRIX safety notifications are working.',
        type: 'test',
        data: {
          screen: 'Settings',
          test: true,
        },
      });

      if (result) {
        Alert.alert(
          'Notification sent!',
          'MAPTRIX successfully triggered a test notification. Check your Android notification tray.'
        );
      } else {
        Alert.alert(
          'Notification unavailable',
          'Notification permission may be disabled. Please check Settings > Apps > MAPTRIX > Notifications.'
        );
      }
    } catch (error) {
      console.error('Test notification error:', error);

      Alert.alert(
        'Test failed',
        'MAPTRIX could not send the test notification. Please check the app logs.'
      );
    } finally {
      setTestingNotification(false);
    }
  };

  const SettingRow = ({
    icon,
    title,
    description,
    onPress,
    iconColor,
  }) => (
    <Pressable
      onPress={onPress}
      style={[
        styles.settingRow,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
        },
      ]}
    >
      <View style={styles.rowLeft}>
        <Text style={[styles.rowIcon, { color: iconColor || colors.primary }]}>
          {icon}
        </Text>

        <View style={{ flex: 1 }}>
          <Text style={[styles.rowTitle, { color: colors.text }]}>
            {title}
          </Text>

          <Text style={[styles.rowDescription, { color: colors.muted }]}>
            {description}
          </Text>
        </View>
      </View>

      <Text style={[styles.chevron, { color: colors.muted }]}>›</Text>
    </Pressable>
  );

  const ToggleRow = ({ title, value, onToggle }) => (
    <Pressable
      onPress={onToggle}
      style={[
        styles.toggleRow,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
        },
      ]}
    >
      <Text style={[styles.toggleTitle, { color: colors.text }]}>
        {title}
      </Text>

      <View
        style={[
          styles.switch,
          {
            backgroundColor: value ? colors.accent : colors.elevated,
            justifyContent: value ? 'flex-end' : 'flex-start',
          },
        ]}
      >
        <View style={styles.switchThumb} />
      </View>
    </Pressable>
  );

  const SectionTitle = ({ children }) => (
    <Text style={[styles.sectionTitle, { color: colors.muted }]}>
      {children}
    </Text>
  );

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.bg }]}
      edges={['top', 'bottom']}
    >
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={colors.bg}
      />

      <View style={[styles.container, { backgroundColor: colors.bg }]}>

        {/* Header */}
        <View style={styles.header}>
          <Pressable
            onPress={() => navigation.goBack()}
            style={[
              styles.backButton,
              {
                backgroundColor: colors.elevated,
                borderColor: colors.border,
              },
            ]}
          >
            <Text style={[styles.backIcon, { color: colors.text }]}>
              ‹
            </Text>
          </Pressable>

          <Text style={[styles.headerTitle, { color: colors.text }]}>
            Settings
          </Text>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
        >

          {/* Appearance */}
          <View style={styles.section}>
            <SectionTitle>APPEARANCE</SectionTitle>

            <View
              style={[
                styles.themeCard,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                },
              ]}
            >
              <View style={styles.rowLeft}>
                <Text style={[styles.rowIcon, { color: colors.primary }]}>
                  {isDark ? '☾' : '☀'}
                </Text>

                <View style={{ flex: 1 }}>
                  <Text style={[styles.rowTitle, { color: colors.text }]}>
                    Theme Mode
                  </Text>

                  <Text style={[styles.rowDescription, { color: colors.muted }]}>
                    {isDark
                      ? 'Dark Navy (Night Cockpit)'
                      : 'Light Mode (Daylight)'}
                  </Text>
                </View>
              </View>

              <Pressable
                onPress={toggleTheme}
                style={styles.themeButton}
              >
                <Text style={styles.themeButtonText}>
                  {isDark ? '☀ Light' : '☾ Dark'}
                </Text>
              </Pressable>
            </View>
          </View>

          {/* Navigation and Sensors */}
          <View style={styles.section}>
            <SectionTitle>NAVIGATION & SENSORS</SectionTitle>

            <SettingRow
              icon="⚙"
              title="Navigation Preferences"
              description="Dead reckoning & fusion thresholds"
              onPress={() =>
                navigation.navigate('NavigationPreferences')
              }
            />

            <SettingRow
              icon="◉"
              title="Permissions & Sensor Status"
              description="Location, IMU & notification permissions"
              iconColor={colors.green}
              onPress={() =>
                navigation.navigate('PermissionsSensorStatus')
              }
            />
          </View>

          {/* Alerts and Safety */}
          <View style={styles.section}>
            <SectionTitle>ALERTS & SAFETY</SectionTitle>

            <ToggleRow
              title="Voice Tunnel Alerts"
              value={voiceAlerts}
              onToggle={() => setVoiceAlerts(!voiceAlerts)}
            />

            <ToggleRow
              title="High-Contrast Night Map"
              value={nightMap}
              onToggle={() => setNightMap(!nightMap)}
            />
          </View>

          {/* Notification Testing */}
          <View style={styles.section}>
            <SectionTitle>NOTIFICATION TESTING</SectionTitle>

            <View
              style={[
                styles.notificationCard,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                },
              ]}
            >
              <View style={styles.notificationHeader}>
                <Text style={styles.notificationIcon}>🔔</Text>

                <View style={{ flex: 1 }}>
                  <Text
                    style={[
                      styles.rowTitle,
                      { color: colors.text },
                    ]}
                  >
                    MAPTRIX Safety Notifications
                  </Text>

                  <Text
                    style={[
                      styles.rowDescription,
                      { color: colors.muted },
                    ]}
                  >
                    Test local notifications on this device.
                  </Text>
                </View>
              </View>

              <Pressable
                onPress={handleTestNotification}
                disabled={testingNotification}
                style={[
                  styles.testButton,
                  {
                    opacity: testingNotification ? 0.65 : 1,
                  },
                ]}
              >
                {testingNotification ? (
                  <ActivityIndicator color="#005A6C" />
                ) : (
                  <Text style={styles.testButtonText}>
                    🔔  Send Test Notification
                  </Text>
                )}
              </Pressable>

              <Text
                style={[
                  styles.notificationHint,
                  { color: colors.muted },
                ]}
              >
                This test generates a notification on your current phone.
              </Text>
            </View>
          </View>

          {/* System */}
          <View style={styles.section}>
            <SectionTitle>SYSTEM</SectionTitle>

            <SettingRow
              icon="ⓘ"
              title="About Maptrix"
              description="Architecture, ISRO demo & version"
              onPress={() => navigation.navigate('AboutMaptrix')}
            />
          </View>

        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },

  container: {
    flex: 1,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 12,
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

  headerTitle: {
    fontSize: 21,
    fontWeight: '700',
  },

  content: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 30,
    gap: 23,
  },

  section: {
    gap: 11,
  },

  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.7,
  },

  themeCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },

  rowLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
  },

  rowIcon: {
    fontSize: 23,
    width: 27,
    textAlign: 'center',
  },

  rowTitle: {
    fontSize: 15,
    fontWeight: '600',
  },

  rowDescription: {
    fontSize: 12,
    marginTop: 4,
    lineHeight: 17,
  },

  themeButton: {
    backgroundColor: '#00D8FF',
    borderRadius: 8,
    paddingHorizontal: 13,
    paddingVertical: 10,
  },

  themeButtonText: {
    color: '#005A6C',
    fontSize: 12,
    fontWeight: '700',
  },

  settingRow: {
    minHeight: 76,
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },

  chevron: {
    fontSize: 27,
    marginLeft: 5,
  },

  toggleRow: {
    minHeight: 62,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },

  toggleTitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
  },

  switch: {
    width: 48,
    height: 28,
    borderRadius: 20,
    padding: 4,
    flexDirection: 'row',
    alignItems: 'center',
  },

  switchThumb: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    elevation: 2,
  },

  notificationCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 15,
    gap: 15,
  },

  notificationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  notificationIcon: {
    fontSize: 27,
  },

  testButton: {
    backgroundColor: '#00D8FF',
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },

  testButtonText: {
    color: '#005A6C',
    fontSize: 14,
    fontWeight: '700',
  },

  notificationHint: {
    fontSize: 11,
    lineHeight: 16,
  },
});