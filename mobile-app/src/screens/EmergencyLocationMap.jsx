
import React from 'react';

import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  Pressable,
  useWindowDimensions,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import Svg, {
  Rect,
  Path,
  Circle,
  G,
} from 'react-native-svg';

import { useTheme } from '../context/ThemeContext.jsx';

export default function EmergencyLocationMap({ navigation, route }) {
  const { isDark, colors: themeColors } = useTheme();
  const { width, height } = useWindowDimensions();

  const compact = width < 360;
  const smallHeight = height < 700;

  const colors = {
    ...themeColors,

    bg: themeColors.background,
    card: themeColors.surface,
    cardHigh: themeColors.surfaceSecondary,

    primary: isDark ? '#AEECFF' : '#0284C7',

    gps: isDark ? '#4AE176' : '#159B55',
    dr: isDark ? '#FFB690' : '#C65C22',

    warningBg: isDark ? '#783200' : '#FCE7C3',
    warningText: isDark ? '#FFDBCA' : '#78350F',

    map: isDark ? '#070E1D' : '#E8EEF5',
    mapGrid: isDark ? '#151B2B' : '#CBD5E1',
    mapTunnel: isDark ? '#151B2B' : '#DCE5EF',

    gpsBadgeBg: isDark ? '#783200' : '#FCE5D5',
    gpsBadgeText: isDark ? '#FFDBCA' : '#9A3412',
  };

  // SAMPLE VALUES FOR THE STITCH PROTOTYPE

  const driverName = route?.params?.driverName || 'Arjun Mehta';

  const vehicleNumber =
    route?.params?.vehicleNumber || 'KA-01-MJ-4829';

  const lastFixTime =
    route?.params?.lastFixTime || '14:22:08 IST';

  const direction =
    route?.params?.direction || '042° NE';

  const estimatedCoordinates =
    route?.params?.estimatedCoordinates || '12.9784° N, 77.6012° E';

  // BACK NAVIGATION

  const goBack = () => {
    if (navigation?.canGoBack()) {
      navigation.goBack();
    } else {
      navigation?.navigate('EmergencyAlertDetails');
    }
  };

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: colors.bg }]}
      edges={['top', 'bottom']}
    >
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={colors.bg}
      />

      <View style={styles.mapContainer}>

        {/* FULL-SCREEN ILLUSTRATIVE MAP */}

        <Svg
          width="100%"
          height="100%"
          viewBox="0 0 390 884"
          preserveAspectRatio="xMidYMid slice"
          style={StyleSheet.absoluteFill}
        >
          <Rect
            width="390"
            height="884"
            fill={colors.map}
          />

          {/* BACKGROUND MAP GRID */}

          <Path
            d="M0 140H390 M0 280H390 M0 420H390 M0 560H390 M0 700H390"
            stroke={colors.mapGrid}
            strokeWidth="1"
          />

          <Path
            d="M95 0V884 M195 0V884 M295 0V884"
            stroke={colors.mapGrid}
            strokeWidth="1"
          />

          {/* TUNNEL STRUCTURE */}

          <Rect
            x="110"
            y="180"
            width="210"
            height="310"
            rx="16"
            fill={colors.mapTunnel}
            fillOpacity="0.75"
            stroke={colors.border}
            strokeWidth="1.5"
            strokeDasharray="5 4"
          />

          {/* ROUTE FROM LAST GPS POSITION */}

          <Path
            d="M55 590 L135 460"
            stroke={colors.gps}
            strokeWidth="5"
            strokeLinecap="round"
          />

          {/* DEAD RECKONING ESTIMATED ROUTE */}

          <Path
            d="M135 460 L245 290"
            stroke={colors.dr}
            strokeWidth="5"
            strokeDasharray="8 6"
            strokeLinecap="round"
          />

          {/* LAST KNOWN GPS MARKER */}

          <Circle
            cx="135"
            cy="460"
            r="10"
            fill={colors.gps}
            stroke="#FFFFFF"
            strokeWidth="2.5"
          />

          <Circle
            cx="135"
            cy="460"
            r="17"
            stroke={colors.gps}
            strokeOpacity="0.35"
            strokeWidth="2"
            fill="none"
          />

          {/* ESTIMATED POSITION UNCERTAINTY AREA */}

          <Circle
            cx="245"
            cy="290"
            r="64"
            fill={colors.dr}
            fillOpacity="0.14"
            stroke={colors.dr}
            strokeWidth="2"
            strokeDasharray="5 4"
          />

          {/* ESTIMATED POSITION DIRECTION MARKER */}

          <G transform="translate(245,290) rotate(34)">
            <Path
              d="M0 -15 L11 11 L0 5 L-11 11 Z"
              fill={colors.dr}
              stroke="#FFFFFF"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </G>
        </Svg>

        {/* TOP HEADER */}

        <View
          style={[
            styles.topContent,
            {
              left: compact ? 12 : 16,
              right: compact ? 12 : 16,
            },
          ]}
        >
          <View style={styles.topRow}>

            {/* BACK BUTTON */}

            <Pressable
              onPress={goBack}
              style={[
                styles.iconButton,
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

            {/* MAP LEGEND */}

            <View style={styles.legend}>
              <View
                style={[
                  styles.legendItem,
                  {
                    borderColor: colors.gps,
                    backgroundColor: colors.card,
                  },
                ]}
              >
                <View
                  style={[
                    styles.gpsDot,
                    { backgroundColor: colors.gps },
                  ]}
                />

                <Text style={[styles.legendText, { color: colors.text }]}>
                  Actual GPS
                </Text>
              </View>

              <View
                style={[
                  styles.legendItem,
                  {
                    borderColor: colors.dr,
                    backgroundColor: colors.card,
                  },
                ]}
              >
                <View
                  style={[
                    styles.drDot,
                    { backgroundColor: colors.dr },
                  ]}
                />

                <Text style={[styles.legendText, { color: colors.text }]}>
                  Est. Position
                </Text>
              </View>
            </View>
          </View>

          {/* APPROXIMATE POSITION WARNING */}

          <View
            style={[
              styles.warningBanner,
              {
                backgroundColor: colors.warningBg,
                borderColor: colors.dr,
              },
            ]}
          >
            <Text
              style={[
                styles.infoIcon,
                { color: colors.warningText },
              ]}
            >
              ⓘ
            </Text>

            <Text
              style={[
                styles.warningText,
                { color: colors.warningText },
              ]}
            >
              Displayed position is approximate (±42 m uncertainty radius).
            </Text>
          </View>
        </View>

        {/* BOTTOM DRIVER INFORMATION CARD */}

        <View
          style={[
            styles.bottomContent,
            {
              paddingHorizontal: compact ? 12 : 16,
              paddingBottom: smallHeight ? 8 : 12,
            },
          ]}
        >
          <View
            style={[
              styles.infoCard,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                padding: compact ? 12 : 15,
              },
            ]}
          >
            {/* DRIVER DETAILS */}

            <View
              style={[
                styles.cardHeader,
                { borderBottomColor: colors.border },
              ]}
            >
              <View style={{ flex: 1 }}>
                <Text style={[styles.driverTitle, { color: colors.text }]}>
                  {driverName} • {vehicleNumber}
                </Text>

                <Text style={[styles.lastFix, { color: colors.muted }]}>
                  Last GPS Fix: {lastFixTime}
                </Text>
              </View>

              <View
                style={[
                  styles.gpsLostBadge,
                  { backgroundColor: colors.gpsBadgeBg },
                ]}
              >
                <Text
                  style={[
                    styles.gpsLostText,
                    { color: colors.gpsBadgeText },
                  ]}
                >
                  GPS LOST
                </Text>
              </View>
            </View>

            {/* LOCATION METRICS */}

            <View style={styles.metricsGrid}>
              <View style={styles.metric}>
                <Text style={[styles.metricLabel, { color: colors.muted }]}>
                  Direction of Travel
                </Text>

                <Text style={[styles.metricValue, { color: colors.primary }]}>
                  {direction}
                </Text>
              </View>

              <View style={styles.metric}>
                <Text style={[styles.metricLabel, { color: colors.muted }]}>
                  Est. Coordinates
                </Text>

                <Text style={[styles.coordinateValue, { color: colors.dr }]}>
                  {estimatedCoordinates}
                </Text>
              </View>
            </View>

            {/* SAMPLE DATA NOTICE */}

            <Text style={[styles.sampleNote, { color: colors.muted }]}>
              Illustrative location data — actual GPS and dead-reckoning
              positions will be connected later.
            </Text>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

// STYLES

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },

  mapContainer: {
    flex: 1,
    overflow: 'hidden',
  },

  topContent: {
    position: 'absolute',
    top: 8,
    gap: 13,
  },

  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },

  iconButton: {
    width: 43,
    height: 43,
    borderRadius: 9,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  backIcon: {
    fontSize: 34,
    lineHeight: 38,
    marginTop: -5,
  },

  legend: {
    flexDirection: 'row',
    gap: 7,
    alignItems: 'center',
  },

  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },

  legendText: {
    fontSize: 10,
    fontWeight: '600',
  },

  gpsDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },

  drDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },

  warningBanner: {
    minHeight: 49,
    paddingHorizontal: 11,
    paddingVertical: 10,
    borderRadius: 9,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },

  infoIcon: {
    fontSize: 19,
    fontWeight: '800',
  },

  warningText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '600',
  },

  bottomContent: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
  },

  infoCard: {
    borderWidth: 1,
    borderRadius: 12,
  },

  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },

  driverTitle: {
    fontSize: 14,
    fontWeight: '700',
  },

  lastFix: {
    fontSize: 10,
    marginTop: 5,
  },

  gpsLostBadge: {
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 20,
  },

  gpsLostText: {
    fontSize: 10,
    fontWeight: '800',
  },

  metricsGrid: {
    flexDirection: 'row',
    gap: 12,
    paddingTop: 13,
  },

  metric: {
    flex: 1,
  },

  metricLabel: {
    fontSize: 10,
    marginBottom: 6,
  },

  metricValue: {
    fontSize: 13,
    fontWeight: '700',
  },

  coordinateValue: {
    fontSize: 11,
    fontWeight: '600',
  },

  sampleNote: {
    fontSize: 9,
    lineHeight: 14,
    marginTop: 12,
  },
});