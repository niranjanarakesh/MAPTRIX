
import React from 'react';

import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  Pressable,
  ScrollView,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '../context/ThemeContext.jsx';

// INFO ROW

function InfoRow({ label, value, valueColor, colors }) {
  return (
    <View style={styles.infoRow}>
      <Text style={[styles.infoLabel, { color: colors.muted }]}>
        {label}
      </Text>

      <Text
        style={[
          styles.infoValue,
          { color: valueColor || colors.text },
        ]}
      >
        {value}
      </Text>
    </View>
  );
}

// MAIN SCREEN

export default function EmergencySOS({
  navigation,
  onConfirmSOS,
  onCancel,
}) {
  const { isDark, colors: themeColors } = useTheme();

  const colors = {
    ...themeColors,

    surfaceLight: themeColors.surfaceSecondary,

    cyan: isDark ? '#AEECFF' : '#0284C7',
    green: isDark ? '#4AE176' : '#159B55',
    orange: isDark ? '#FFB690' : '#C65C22',

    red: '#DD3739',
    redContainer: isDark ? '#930013' : '#FCE4E4',

    dispatchText: isDark ? '#FFDAD7' : '#991B1B',
    dispatchBorder: isDark ? '#FFB3AD' : '#FCA5A5',

    contactAvatar: '#264191',
    contactCheck: isDark ? '#005321' : '#DCFCE7',
  };

  // CONFIRM SOS

  const handleConfirm = () => {
    if (onConfirmSOS) {
      onConfirmSOS();
    } else {
      navigation?.navigate('EmergencyMessagePreview');
    }
  };

  // CANCEL SOS

  const handleCancel = () => {
    if (onCancel) {
      onCancel();
    } else if (navigation?.canGoBack()) {
      navigation.goBack();
    } else {
      navigation?.navigate('GPSLost');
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
        <Pressable
          onPress={handleCancel}
          style={[
            styles.iconButton,
            { backgroundColor: colors.surfaceLight },
          ]}
        >
          <Text style={[styles.backIcon, { color: colors.text }]}>
            ‹
          </Text>
        </Pressable>

        <View
          style={[
            styles.dispatchBadge,
            {
              backgroundColor: colors.redContainer,
              borderColor: colors.dispatchBorder,
            },
          ]}
        >
          <Text
            style={[
              styles.warningIcon,
              { color: colors.dispatchText },
            ]}
          >
            ⚠
          </Text>

          <Text
            style={[
              styles.dispatchText,
              { color: colors.dispatchText },
            ]}
          >
            EMERGENCY DISPATCH
          </Text>
        </View>

        <View style={{ width: 42 }} />
      </View>

      {/* MAIN CONTENT */}

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* SOS HERO */}

        <View style={styles.hero}>
          <Pressable
            onPress={handleConfirm}
            style={[
              styles.sosOuter,
              { borderColor: colors.redContainer },
            ]}
          >
            <View style={styles.sosButton}>
              <Text style={styles.sosIcon}>
                SOS
              </Text>

              <Text style={styles.triggerText}>
                TRIGGER
              </Text>
            </View>
          </Pressable>

          <Text style={[styles.heading, { color: colors.text }]}>
            Vehicle Breakdown?
          </Text>

          <Text style={[styles.description, { color: colors.muted }]}>
            Your last verified GPS fix and current Dead Reckoning
            estimated location will be prepared in an SMS for your
            emergency contact.
          </Text>
        </View>

        {/* LOCATION SUMMARY */}

        <View
          style={[
            styles.locationCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
            },
          ]}
        >
          <View style={styles.cardHeader}>
            <Text style={[styles.cardTitle, { color: colors.muted }]}>
              LOCATION STATUS
            </Text>

            <Text style={[styles.activeStatus, { color: colors.orange }]}>
              ● DR ACTIVE
            </Text>
          </View>

          <View
            style={[
              styles.separator,
              { backgroundColor: colors.border },
            ]}
          />

          <InfoRow
            label="Last Known GPS"
            value="Not available"
            valueColor={colors.green}
            colors={colors}
          />

          <InfoRow
            label="Estimated Current"
            value="Not calculated"
            valueColor={colors.orange}
            colors={colors}
          />

          <InfoRow
            label="Estimated Uncertainty"
            value="Not available"
            colors={colors}
          />

          <Text style={[styles.note, { color: colors.muted }]}>
            Live dead reckoning coordinates will appear here when
            the positioning module is integrated.
          </Text>
        </View>

        {/* EMERGENCY CONTACT */}

        <View
          style={[
            styles.contactCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
            },
          ]}
        >
          <View
            style={[
              styles.avatar,
              { backgroundColor: colors.contactAvatar },
            ]}
          >
            <Text style={styles.avatarText}>P</Text>
          </View>

          <View style={styles.contactDetails}>
            <Text style={[styles.contactLabel, { color: colors.muted }]}>
              PRIMARY EMERGENCY CONTACT
            </Text>

            <Text style={[styles.contactName, { color: colors.text }]}>
              Priya Mehta
            </Text>

            <Text style={[styles.contactNumber, { color: colors.cyan }]}>
              +91 98450 11223
            </Text>
          </View>

          <View
            style={[
              styles.contactCheck,
              { backgroundColor: colors.contactCheck },
            ]}
          >
            <Text style={{ color: colors.green, fontSize: 17 }}>
              ✓
            </Text>
          </View>
        </View>

        {/* DISCLAIMER */}

        <Text style={[styles.disclaimer, { color: colors.muted }]}>
          Confirming SOS prepares a message for you to review.
          Sending requires cellular network availability.
        </Text>
      </ScrollView>

      {/* BOTTOM ACTIONS */}

      <View style={styles.footer}>
        <Pressable
          onPress={handleConfirm}
          style={styles.confirmButton}
        >
          <Text style={styles.smsIcon}>✉</Text>

          <Text style={styles.confirmText}>
            Confirm SOS
          </Text>
        </Pressable>

        <Pressable
          onPress={handleCancel}
          style={[
            styles.cancelButton,
            {
              backgroundColor: colors.surfaceLight,
              borderColor: colors.border,
            },
          ]}
        >
          <Text style={[styles.cancelText, { color: colors.text }]}>
            Cancel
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

  content: {
    flex: 1,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingTop: 8,
    paddingBottom: 12,
  },

  iconButton: {
    height: 42,
    width: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },

  backIcon: {
    fontSize: 30,
    lineHeight: 34,
  },

  dispatchBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 22,
    borderWidth: 1,
  },

  warningIcon: {
    fontSize: 13,
  },

  dispatchText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.7,
  },

  scrollContent: {
    paddingHorizontal: 18,
    paddingBottom: 18,
  },

  hero: {
    alignItems: 'center',
    paddingVertical: 12,
  },

  sosOuter: {
    width: 132,
    height: 132,
    borderRadius: 70,
    borderWidth: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },

  sosButton: {
    width: 112,
    height: 112,
    borderRadius: 60,
    backgroundColor: '#DD3739',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
  },

  sosIcon: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: '900',
    letterSpacing: 2,
  },

  triggerText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.3,
    marginTop: 3,
  },

  heading: {
    fontSize: 24,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 8,
  },

  description: {
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
    paddingHorizontal: 5,
  },

  locationCard: {
    borderRadius: 16,
    padding: 15,
    borderWidth: 1,
    marginTop: 14,
  },

  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 12,
  },

  cardTitle: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
  },

  activeStatus: {
    fontSize: 10,
    fontWeight: '800',
  },

  separator: {
    height: 1,
    marginBottom: 12,
  },

  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    marginVertical: 7,
  },

  infoLabel: {
    fontSize: 12,
    flex: 1,
  },

  infoValue: {
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'right',
    flex: 1,
  },

  note: {
    fontSize: 10,
    lineHeight: 15,
    marginTop: 8,
  },

  contactCard: {
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  avatar: {
    width: 48,
    height: 48,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },

  avatarText: {
    fontSize: 21,
    fontWeight: '800',
    color: '#FFFFFF',
  },

  contactDetails: {
    flex: 1,
  },

  contactLabel: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.5,
    marginBottom: 4,
  },

  contactName: {
    fontSize: 15,
    fontWeight: '700',
  },

  contactNumber: {
    fontSize: 12,
    marginTop: 3,
  },

  contactCheck: {
    width: 28,
    height: 28,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },

  disclaimer: {
    fontSize: 10,
    lineHeight: 15,
    textAlign: 'center',
    marginTop: 13,
    paddingHorizontal: 8,
  },

  footer: {
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 12,
    gap: 10,
  },

  confirmButton: {
    minHeight: 52,
    borderRadius: 12,
    backgroundColor: '#DD3739',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },

  smsIcon: {
    fontSize: 19,
    color: '#FFFFFF',
  },

  confirmText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
  },

  cancelButton: {
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  cancelText: {
    fontSize: 14,
    fontWeight: '700',
  },
});