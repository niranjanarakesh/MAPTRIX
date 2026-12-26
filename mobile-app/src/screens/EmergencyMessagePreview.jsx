
import React from 'react';

import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  Pressable,
  ScrollView,
  Alert,
  Linking,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '../context/ThemeContext.jsx';

export default function EmergencyMessagePreview({
  navigation,
  route,
  onOpenSMS,
}) {
  const { isDark, colors: themeColors } = useTheme();

  const colors = {
    ...themeColors,

    surfaceLight: themeColors.surfaceSecondary,
    lowest: isDark ? '#070E1D' : '#FFFFFF',

    cyan: isDark ? '#AEECFF' : '#0284C7',
    green: isDark ? '#4AE176' : '#159B55',
    orange: isDark ? '#FFB690' : '#C65C22',
    red: isDark ? '#FFB3AD' : '#DD3739',

    avatar: '#264191',
    sendBackground: isDark ? '#00D8FF' : '#0284C7',
    sendText: isDark ? '#003641' : '#FFFFFF',
  };

  // TEMPORARY SAMPLE INFORMATION

  const emergency = route?.params || {};

  const contactName = emergency.contactName || 'Priya Mehta';
  const phoneNumber = emergency.phoneNumber || '+919845011223';

  const message = [
    'SOS - Vehicle Breakdown',
    '',
    'Driver: Arjun Mehta',
    'Vehicle: KA-01-MJ-4829',
    '',
    'Last Reliable GPS: Not available',
    'Estimated Current Location: Not calculated',
    'Last GPS Fix Time: Not available',
    'Estimated Uncertainty: Not available',
    'Direction of Travel: Not available',
    '',
    'Please contact me. I may need assistance.',
  ].join('\n');

  // OPEN SMS APPLICATION

  const handleOpenSMS = async () => {
    if (onOpenSMS) {
      onOpenSMS({ phoneNumber, message });
      return;
    }

    const smsUrl =
      `sms:${phoneNumber}?body=${encodeURIComponent(message)}`;

    try {
      const supported = await Linking.canOpenURL(smsUrl);

      if (supported) {
        await Linking.openURL(smsUrl);
      } else {
        Alert.alert(
          'SMS unavailable',
          'No supported SMS application was found on this device.'
        );
      }
    } catch (error) {
      Alert.alert(
        'Unable to open SMS',
        'Please check your messaging application and try again.'
      );
    }
  };

  // BACK NAVIGATION

  const handleBack = () => {
    if (navigation?.canGoBack()) {
      navigation.goBack();
    } else {
      navigation?.navigate('EmergencySOS');
    }
  };

  return (
    <SafeAreaView
      edges={['top', 'bottom']}
      style={[
        styles.container,
        { backgroundColor: colors.background },
      ]}
    >
      <StatusBar
        backgroundColor={colors.background}
        barStyle={isDark ? 'light-content' : 'dark-content'}
      />

      {/* HEADER */}

      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Pressable
            onPress={handleBack}
            style={[
              styles.backButton,
              { backgroundColor: colors.surfaceLight },
            ]}
          >
            <Text style={[styles.backIcon, { color: colors.text }]}>
              ‹
            </Text>
          </Pressable>

          <View style={styles.headerText}>
            <Text style={[styles.heading, { color: colors.text }]}>
              Emergency SMS Preview
            </Text>

            <Text style={[styles.subheading, { color: colors.muted }]}>
              Review before sending via phone SMS
            </Text>
          </View>
        </View>
      </View>

      {/* MESSAGE CONTENT */}

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* RECIPIENT */}

        <View
          style={[
            styles.recipientCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
            },
          ]}
        >
          <View style={styles.recipientLeft}>
            <View
              style={[
                styles.avatar,
                { backgroundColor: colors.avatar },
              ]}
            >
              <Text style={styles.avatarText}>P</Text>
            </View>

            <View style={{ flex: 1 }}>
              <Text style={[styles.contactName, { color: colors.text }]}>
                {contactName}
              </Text>

              <Text style={[styles.phoneNumber, { color: colors.muted }]}>
                {phoneNumber}
              </Text>
            </View>
          </View>

          <View
            style={[
              styles.draftBadge,
              { backgroundColor: colors.surfaceLight },
            ]}
          >
            <Text style={[styles.draftText, { color: colors.cyan }]}>
              SMS Draft
            </Text>
          </View>
        </View>

        {/* MESSAGE PREVIEW */}

        <View
          style={[
            styles.messageCard,
            {
              backgroundColor: colors.lowest,
              borderColor: colors.red,
            },
          ]}
        >
          <View style={styles.messageHeader}>
            <Text style={styles.sosIcon}>SOS</Text>

            <Text style={[styles.messageTitle, { color: colors.red }]}>
              SOS – Vehicle Breakdown
            </Text>
          </View>

          <View
            style={[
              styles.separator,
              { backgroundColor: colors.border },
            ]}
          />

          <Text style={[styles.messageText, { color: colors.text }]}>
            Driver: Arjun Mehta
          </Text>

          <Text style={[styles.messageText, { color: colors.text }]}>
            Vehicle: KA-01-MJ-4829
          </Text>

          <View style={styles.messageGap} />

          <Text style={[styles.messageText, { color: colors.green }]}>
            Last Reliable GPS: Not available
          </Text>

          <Text style={[styles.messageText, { color: colors.orange }]}>
            Est. Current Location: Not calculated
          </Text>

          <Text style={[styles.messageText, { color: colors.text }]}>
            Last GPS Fix Time: Not available
          </Text>

          <Text style={[styles.messageText, { color: colors.text }]}>
            Est. Uncertainty: Not available
          </Text>

          <Text style={[styles.messageText, { color: colors.text }]}>
            Direction of Travel: Not available
          </Text>

          <View style={styles.messageGap} />

          <Text style={[styles.messageText, { color: colors.cyan }]}>
            Location link will be added when a valid position is available.
          </Text>

          <View style={styles.messageGap} />

          <Text style={[styles.messageText, { color: colors.text }]}>
            Please contact me. I may need assistance.
          </Text>
        </View>

        {/* NOTICE */}

        <View
          style={[
            styles.noticeCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
            },
          ]}
        >
          <Text style={[styles.infoIcon, { color: colors.cyan }]}>
            ⓘ
          </Text>

          <Text style={[styles.noticeText, { color: colors.muted }]}>
            MAPTRIX does not send SMS automatically. Tapping below
            opens your phone's messaging application with a prepared
            message. You must review and confirm sending.
          </Text>
        </View>
      </ScrollView>

      {/* BOTTOM ACTION */}

      <View style={styles.footer}>
        <Pressable
          onPress={handleOpenSMS}
          style={[
            styles.sendButton,
            { backgroundColor: colors.sendBackground },
          ]}
        >
          <Text
            style={[
              styles.sendIcon,
              { color: colors.sendText },
            ]}
          >
            ✉
          </Text>

          <Text
            style={[
              styles.sendText,
              { color: colors.sendText },
            ]}
          >
            Open SMS to Send
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

// STYLES

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 17,
    paddingTop: 8,
    paddingBottom: 14,
  },

  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 11,
  },

  backButton: {
    width: 43,
    height: 43,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },

  backIcon: {
    fontSize: 30,
    lineHeight: 34,
  },

  headerText: {
    flex: 1,
  },

  heading: {
    fontSize: 17,
    fontWeight: '800',
  },

  subheading: {
    fontSize: 10,
    marginTop: 4,
  },

  content: {
    flex: 1,
  },

  scrollContent: {
    paddingHorizontal: 17,
    paddingBottom: 18,
    gap: 15,
  },

  recipientCard: {
    padding: 13,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },

  recipientLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    flex: 1,
  },

  avatar: {
    width: 43,
    height: 43,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },

  avatarText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
  },

  contactName: {
    fontSize: 14,
    fontWeight: '700',
  },

  phoneNumber: {
    fontSize: 11,
    marginTop: 4,
  },

  draftBadge: {
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },

  draftText: {
    fontSize: 10,
    fontWeight: '700',
  },

  messageCard: {
    padding: 15,
    borderRadius: 14,
    borderWidth: 1,
    gap: 9,
  },

  messageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingBottom: 11,
  },

  sosIcon: {
    color: '#DD3739',
    fontWeight: '900',
    fontSize: 17,
  },

  messageTitle: {
    fontSize: 14,
    fontWeight: '800',
    flex: 1,
  },

  separator: {
    height: 1,
    marginBottom: 5,
  },

  messageText: {
    fontSize: 11,
    lineHeight: 18,
    fontFamily: 'monospace',
  },

  messageGap: {
    height: 5,
  },

  noticeCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 13,
    borderRadius: 11,
    borderWidth: 1,
    gap: 10,
  },

  infoIcon: {
    fontSize: 19,
    fontWeight: '800',
  },

  noticeText: {
    fontSize: 11,
    lineHeight: 18,
    flex: 1,
  },

  footer: {
    paddingHorizontal: 17,
    paddingTop: 10,
    paddingBottom: 12,
  },

  sendButton: {
    minHeight: 53,
    borderRadius: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },

  sendIcon: {
    fontSize: 19,
  },

  sendText: {
    fontSize: 14,
    fontWeight: '800',
  },
});