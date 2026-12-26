
import React from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
  Pressable,
  Linking,
  Alert,
  useWindowDimensions,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext.jsx';

const SAMPLE = {
  driver: 'Arjun Mehta',
  vehicle: 'Tata Nexon EV • Midnight Navy',
  registration: 'KA-01-MJ-4829',
  phone: '+919845077412',
  lastGPS: '12.9716° N, 77.5946° E',
  estimated: '12.9784° N, 77.6012° E',
  fixTime: '14:22:08 IST',
  uncertainty: '±42 m (Approximate)',
  direction: '042° NE',
  distance: '1.14 km',
};

export default function EmergencyAlertDetails({ navigation, route }) {
  const { isDark, colors: themeColors } = useTheme();
  const { width } = useWindowDimensions();

  const colors = {
    bg: themeColors.background,
    card: themeColors.surface,
    cardHigh: themeColors.surfaceSecondary,
    text: themeColors.text,
    muted: themeColors.muted,
    border: themeColors.border,
    primary: themeColors.primary,

    red: isDark ? '#FFB3AD' : '#B91C1C',
    redBg: isDark ? '#930013' : '#FEE2E2',
    redText: isDark ? '#FFDAD7' : '#991B1B',

    green: isDark ? '#4AE176' : '#15803D',
    orange: isDark ? '#FFB690' : '#C2410C',
  };

  const compact = width < 360;

  const openMap = () => {
    navigation.navigate('EmergencyLocationMap', {
      driverName: SAMPLE.driver,
      vehicleNumber: SAMPLE.registration,
      lastFixTime: SAMPLE.fixTime,
      direction: SAMPLE.direction,
      estimatedCoordinates: SAMPLE.estimated,
    });
  };

  const callDriver = async () => {
    try {
      await Linking.openURL(`tel:${SAMPLE.phone}`);
    } catch {
      Alert.alert(
        'Unable to open dialler',
        'Please try calling the driver manually.'
      );
    }
  };

  const DetailRow = ({ label, value, valueColor }) => (
    <View
      style={[
        styles.detailRow,
        { borderBottomColor: colors.border },
      ]}
    >
      <Text style={[styles.detailLabel, { color: colors.muted }]}>
        {label}
      </Text>

      <Text
        style={[
          styles.detailValue,
          { color: valueColor || colors.text },
        ]}
      >
        {value}
      </Text>
    </View>
  );

  const BottomItem = ({ icon, label, active, onPress }) => (
    <Pressable
      onPress={onPress}
      style={[
        styles.bottomItem,
        active && { backgroundColor: colors.cardHigh },
      ]}
    >
      <Text
        style={[
          styles.bottomIcon,
          { color: active ? colors.primary : colors.muted },
        ]}
      >
        {icon}
      </Text>

      <Text
        style={[
          styles.bottomLabel,
          { color: active ? colors.primary : colors.muted },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: colors.bg }]}
      edges={['top', 'bottom']}
    >
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={colors.redBg}
      />

      {/* URGENT HEADER */}
      <View
        style={[
          styles.header,
          {
            backgroundColor: colors.redBg,
            paddingHorizontal: compact ? 12 : 16,
          },
        ]}
      >
        <View style={styles.headerLeft}>
          <Text style={[styles.sosIcon, { color: colors.red }]}>
            SOS
          </Text>

          <View style={styles.headerTextContainer}>
            <Text
              style={[styles.headerTitle, { color: colors.redText }]}
            >
              Vehicle Breakdown Reported
            </Text>

            <Text
              style={[
                styles.headerSubtitle,
                { color: colors.redText },
              ]}
            >
              Alert ID #NS-4829 • 14:23 IST
            </Text>
          </View>
        </View>

        <View
          style={[
            styles.urgentBadge,
            { borderColor: colors.red },
          ]}
        >
          <Text
            style={{
              color: colors.redText,
              fontSize: 10,
              fontWeight: '800',
            }}
          >
            URGENT
          </Text>
        </View>
      </View>

      {/* SCROLLABLE CONTENT */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          { paddingHorizontal: compact ? 12 : 16 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* DRIVER AND VEHICLE CARD */}
        <View
          style={[
            styles.driverCard,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
            },
          ]}
        >
          <View
            style={[
              styles.avatar,
              { borderColor: colors.red },
            ]}
          >
            <Text style={styles.avatarText}>AM</Text>
          </View>

          <View style={{ flex: 1 }}>
            <Text style={[styles.driverName, { color: colors.text }]}>
              {SAMPLE.driver}
            </Text>

            <Text style={[styles.vehicleText, { color: colors.muted }]}>
              {SAMPLE.vehicle}
            </Text>

            <Text
              style={[
                styles.registration,
                { color: colors.primary },
              ]}
            >
              {SAMPLE.registration}
            </Text>
          </View>
        </View>

        {/* POSITION AND DEAD RECKONING DATA */}
        <View
          style={[
            styles.telemetryCard,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
            },
          ]}
        >
          <Text
            style={[
              styles.sectionTitle,
              {
                color: colors.text,
                borderBottomColor: colors.border,
              },
            ]}
          >
            Position & Dead Reckoning Data
          </Text>

          <DetailRow
            label="Last Known GPS"
            value={SAMPLE.lastGPS}
            valueColor={colors.green}
          />

          <DetailRow
            label="Estimated Current"
            value={SAMPLE.estimated}
            valueColor={colors.orange}
          />

          <DetailRow
            label="Last GPS Fix Time"
            value={SAMPLE.fixTime}
          />

          <DetailRow
            label="Est. Uncertainty"
            value={SAMPLE.uncertainty}
            valueColor={colors.orange}
          />

          <DetailRow
            label="Direction of Travel"
            value={SAMPLE.direction}
          />

          <DetailRow
            label="Dist. Since GPS Loss"
            value={SAMPLE.distance}
          />

          <Text style={[styles.sampleNote, { color: colors.muted }]}>
            Illustrative values only — live telemetry will be connected later.
          </Text>
        </View>

        {/* VIEW ESTIMATED LOCATION */}
        <Pressable
          onPress={openMap}
          style={styles.primaryButton}
        >
          <Text style={styles.primaryButtonIcon}>⌖</Text>

          <Text style={styles.primaryButtonText}>
            View Estimated Location
          </Text>
        </Pressable>

        {/* SECONDARY ACTIONS */}
        <View style={styles.actionRow}>
          <Pressable
            onPress={openMap}
            style={[
              styles.secondaryButton,
              {
                backgroundColor: colors.cardHigh,
                borderColor: colors.border,
              },
            ]}
          >
            <Text style={[styles.actionIcon, { color: colors.text }]}>
              ▦
            </Text>

            <Text style={[styles.secondaryText, { color: colors.text }]}>
              Open in Maps
            </Text>
          </Pressable>

          <Pressable
            onPress={callDriver}
            style={styles.callButton}
          >
            <Text style={styles.callIcon}>☎</Text>

            <Text style={styles.callText}>
              Call Driver
            </Text>
          </Pressable>
        </View>
      </ScrollView>

      {/* RECEIVER BOTTOM NAVIGATION */}
      <View
        style={[
          styles.bottomNav,
          {
            backgroundColor: colors.card,
            borderTopColor: colors.border,
          },
        ]}
      >
        <BottomItem
          icon="⬡"
          label="Monitor"
          onPress={() => navigation.navigate('ReceiverDashboard')}
        />

        <BottomItem
          icon="♧"
          label="Alerts"
          active
          onPress={() => navigation.navigate('EmergencyAlertDetails')}
        />

        <BottomItem
          icon="●"
          label="Profile"
          onPress={() => navigation.navigate('UserProfile')}
        />
      </View>
    </SafeAreaView>
  );
}

// STYLES

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },

  header: {
    minHeight: 76,
    paddingTop: 10,
    paddingBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },

  headerLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  headerTextContainer: {
    flex: 1,
  },

  sosIcon: {
    fontSize: 21,
    fontWeight: '900',
  },

  headerTitle: {
    fontSize: 15,
    fontWeight: '700',
    flexShrink: 1,
  },

  headerSubtitle: {
    fontSize: 10,
    marginTop: 4,
  },

  urgentBadge: {
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 9,
    paddingVertical: 5,
    flexShrink: 0,
  },

  scroll: {
    flex: 1,
  },

  content: {
    paddingTop: 16,
    paddingBottom: 20,
    gap: 14,
  },

  driverCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
  },

  avatar: {
    width: 55,
    height: 55,
    borderRadius: 30,
    backgroundColor: '#263447',
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },

  avatarText: {
    color: '#AEECFF',
    fontSize: 17,
    fontWeight: '800',
  },

  driverName: {
    fontSize: 17,
    fontWeight: '700',
  },

  vehicleText: {
    fontSize: 12,
    marginTop: 5,
  },

  registration: {
    fontSize: 12,
    marginTop: 5,
    fontWeight: '600',
  },

  telemetryCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 15,
  },

  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    paddingBottom: 12,
    marginBottom: 4,
    borderBottomWidth: 1,
  },

  detailRow: {
    minHeight: 46,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingVertical: 8,
  },

  detailLabel: {
    flex: 1,
    fontSize: 12,
  },

  detailValue: {
    flex: 1,
    textAlign: 'right',
    fontSize: 11,
    fontWeight: '600',
  },

  sampleNote: {
    fontSize: 10,
    marginTop: 12,
    lineHeight: 15,
  },

  primaryButton: {
    minHeight: 50,
    borderRadius: 9,
    backgroundColor: '#00D8FF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
  },

  primaryButtonIcon: {
    fontSize: 22,
    color: '#003641',
  },

  primaryButtonText: {
    fontSize: 14,
    color: '#003641',
    fontWeight: '800',
  },

  actionRow: {
    flexDirection: 'row',
    gap: 10,
  },

  secondaryButton: {
    flex: 1,
    minHeight: 49,
    borderRadius: 9,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },

  actionIcon: {
    fontSize: 19,
  },

  secondaryText: {
    fontSize: 12,
    fontWeight: '700',
  },

  callButton: {
    flex: 1,
    minHeight: 49,
    borderRadius: 9,
    backgroundColor: '#DD3739',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },

  callIcon: {
    color: '#FFFFFF',
    fontSize: 17,
  },

  callText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },

  bottomNav: {
    minHeight: 62,
    borderTopWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: 10,
  },

  bottomItem: {
    flex: 1,
    minHeight: 48,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },

  bottomIcon: {
    fontSize: 19,
    fontWeight: '700',
  },

  bottomLabel: {
    fontSize: 10,
    fontWeight: '600',
  },
});