
import React, { useState, useEffect } from 'react';

import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  Pressable,
  ScrollView,
  useWindowDimensions,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import Svg, {
  Path,
  Circle,
  Rect,
  G,
} from 'react-native-svg';

import * as Location from 'expo-location';
import { useTheme } from '../context/ThemeContext.jsx';

// ICONS

function Icon({ name, color = '#FFFFFF', size = 22 }) {
  const paths = {
    gpsOff:
      'M3 3L21 21M10.5 10.5A3 3 0 0 0 13.5 13.5M9 5.5A7 7 0 0 1 19 15M5 9A7 7 0 0 0 15 19M12 2V4M2 12H4M20 12H22',

    dashboard:
      'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z',

    navigation:
      'M12 2L19 21L12 17L5 21Z',

    history:
      'M3 12A9 9 0 1 0 5.6 5.6L3 8M3 3V8H8M12 7V12L16 14',

    person:
      'M20 21A8 8 0 0 0 4 21M12 12A4 4 0 1 0 12 4A4 4 0 0 0 12 12Z',

    sos:
      'M12 3V13M12 17V18M4 5L20 19M20 5L4 19',
  };

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d={paths[name] || ''}
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </Svg>
  );
}

// DEAD RECKONING MAP

function DeadReckoningMap({ colors, mapHeight }) {
  return (
    <View
      style={[
        styles.mapContainer,
        {
          height: mapHeight,
          backgroundColor: colors.map,
          borderColor: colors.dr,
        },
      ]}
    >
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 360 290"
        preserveAspectRatio="xMidYMid slice"
        style={StyleSheet.absoluteFill}
      >
        <Rect
          width="360"
          height="290"
          fill={colors.map}
        />

        {/* GRID */}

        <Path
          d="
            M0 72H360
            M0 144H360
            M0 216H360
            M90 0V290
            M180 0V290
            M270 0V290
          "
          stroke={colors.road}
          strokeWidth="1"
        />

        {/* TUNNEL ZONE */}

        <Rect
          x="115"
          y="20"
          width="180"
          height="210"
          rx="12"
          fill={colors.card}
          fillOpacity="0.7"
          stroke={colors.border}
          strokeDasharray="4 4"
        />

        {/* VERIFIED GPS PATH */}

        <Path
          d="M40 260L125 195"
          stroke={colors.gps}
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
        />

        {/* ESTIMATED DR PATH */}

        <Path
          d="M125 195L235 105"
          stroke={colors.dr}
          strokeWidth="4"
          strokeDasharray="7 5"
          strokeLinecap="round"
          fill="none"
        />

        {/* LAST GPS POSITION */}

        <Circle
          cx="125"
          cy="195"
          r="8"
          fill={colors.gps}
          stroke="#FFFFFF"
          strokeWidth="2"
        />

        {/* UNCERTAINTY AREA */}

        <Circle
          cx="235"
          cy="105"
          r="44"
          fill={colors.dr}
          fillOpacity="0.14"
          stroke={colors.dr}
          strokeWidth="1.5"
          strokeDasharray="4 3"
        />

        {/* ESTIMATED VEHICLE */}

        <G transform="translate(235,105) rotate(42)">
          <Path
            d="M0 -12L9 9L0 4L-9 9Z"
            fill={colors.dr}
            stroke="#FFFFFF"
            strokeWidth="1.5"
          />
        </G>
      </Svg>

      {/* MAP LEGEND */}

      <View style={styles.mapLegend}>
        <View style={styles.legendItem}>
          <View
            style={[
              styles.legendDot,
              { backgroundColor: colors.gps },
            ]}
          />

          <Text style={styles.legendText}>
            Last GPS Fix
          </Text>
        </View>

        <View style={styles.legendItem}>
          <View
            style={[
              styles.legendDot,
              { backgroundColor: colors.dr },
            ]}
          />

          <Text style={styles.legendText}>
            Estimated Position
          </Text>
        </View>
      </View>

      {/* MAP DESCRIPTION */}

      <View style={styles.mapDescription}>
        <Text
          style={[
            styles.mapDescriptionText,
            { color: colors.dr },
          ]}
        >
          Approximate position derived from IMU + speed model
        </Text>
      </View>
    </View>
  );
}

// METRIC CARD

function MetricCard({ value, label, color, colors }) {
  return (
    <View
      style={[
        styles.metricCard,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
        },
      ]}
    >
      <Text style={[styles.metricValue, { color }]}>
        {value}
      </Text>

      <Text style={[styles.metricLabel, { color: colors.muted }]}>
        {label}
      </Text>
    </View>
  );
}

// COORDINATE ROW

function CoordinateRow({
  title,
  coordinates,
  color,
  colors,
}) {
  return (
    <View style={styles.coordinateRow}>
      <Text style={[styles.coordinateTitle, { color }]}>
        {title}
      </Text>

      <Text
        style={[
          styles.coordinateValue,
          { color: colors.text },
        ]}
      >
        {coordinates}
      </Text>
    </View>
  );
}

// BOTTOM NAVIGATION ITEM

function BottomNavItem({
  icon,
  label,
  active,
  colors,
  onPress,
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.navItem,
        active && { backgroundColor: colors.cardHigh },
      ]}
    >
      <Icon
        name={icon}
        color={active ? colors.primary : colors.muted}
        size={22}
      />

      <Text
        style={[
          styles.navLabel,
          {
            color: active ? colors.primary : colors.muted,
          },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

// MAIN SCREEN

export default function GPSLost({
  navigation,
  onSOS,
  onDashboard,
  onNavigate,
  onHistory,
  onProfile,
}) {
  const { height: windowHeight } = useWindowDimensions();

  const { isDark, colors: themeColors } = useTheme();

  const [lastGPS, setLastGPS] = useState(null);
  const [gpsPermission, setGpsPermission] = useState(false);

  // RESPONSIVE MAP HEIGHT

  const mapHeight = Math.min(
    290,
    Math.max(190, windowHeight * 0.32)
  );

  // SCREEN COLORS

  const colors = {
    ...themeColors,

    card: themeColors.surface,
    cardHigh: themeColors.surfaceSecondary,

    gps: isDark ? '#4AE176' : '#159B55',
    dr: isDark ? '#FFB690' : '#C76B32',
    drContainer: isDark ? '#783200' : '#FCE5D5',

    fusion: isDark ? '#ADC6FF' : '#526EB5',
    red: '#DC3739',

    map: isDark ? '#070E1D' : '#E8EEF5',
    road: isDark ? '#151B2B' : '#CBD5E1',
  };

  // READ LAST AVAILABLE GPS LOCATION

  useEffect(() => {
    let mounted = true;

    async function getLastLocation() {
      try {
        const permission =
          await Location.requestForegroundPermissionsAsync();

        if (permission.status !== 'granted') {
          return;
        }

        if (mounted) {
          setGpsPermission(true);
        }

        const location =
          await Location.getLastKnownPositionAsync();

        if (location && mounted) {
          setLastGPS({
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
            timestamp: location.timestamp,
          });
        }
      } catch (error) {
        console.log(
          'Unable to retrieve last GPS location:',
          error
        );
      }
    }

    getLastLocation();

    return () => {
      mounted = false;
    };
  }, []);

  // FORMAT COORDINATES

  const gpsCoordinates = lastGPS
    ? `${Math.abs(lastGPS.latitude).toFixed(4)}° ${lastGPS.latitude >= 0 ? 'N' : 'S'}, ${Math.abs(lastGPS.longitude).toFixed(4)}° ${lastGPS.longitude >= 0 ? 'E' : 'W'}`
    : 'Waiting for GPS data';

  const lastFixTime = lastGPS
    ? new Date(lastGPS.timestamp).toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
    : '--:--:--';

  // SOS

  const handleSOS = () => {
    if (onSOS) {
      onSOS();
      return;
    }

    navigation?.navigate('EmergencySOS');
  };

  // NAVIGATION

  const navigateTo = (screen, callback) => {
    if (callback) {
      callback();
      return;
    }

    navigation?.navigate(screen);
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
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={colors.background}
      />

      {/* MAIN CONTENT */}

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* WARNING BANNER */}

        <View
          style={[
            styles.warningBanner,
            {
              backgroundColor: colors.drContainer,
              borderColor: colors.dr,
            },
          ]}
        >
          <Icon
            name="gpsOff"
            color={colors.dr}
            size={25}
          />

          <View style={styles.warningTextContainer}>
            <Text
              style={[
                styles.warningTitle,
                { color: colors.dr },
              ]}
            >
              GPS SIGNAL UNAVAILABLE
            </Text>

            <Text
              style={[
                styles.warningSubtitle,
                { color: colors.text },
              ]}
            >
              Switching to Intelligent Dead Reckoning.
            </Text>
          </View>
        </View>

        {/* STATUS */}

        <View style={styles.statusRow}>
          <View
            style={[
              styles.statusBadge,
              {
                backgroundColor: colors.drContainer,
                borderColor: colors.dr,
              },
            ]}
          >
            <View
              style={[
                styles.statusDot,
                { backgroundColor: colors.dr },
              ]}
            />

            <Text
              style={[
                styles.statusText,
                { color: colors.dr },
              ]}
            >
              Position estimation active
            </Text>
          </View>

          <Text
            style={[
              styles.tunnelLabel,
              { color: colors.muted },
            ]}
          >
            Tunnel Zone
          </Text>
        </View>

        {/* MAP */}

        <DeadReckoningMap
          colors={colors}
          mapHeight={mapHeight}
        />

        {/* TELEMETRY */}

        <View style={styles.metricsRow}>
          <MetricCard
            value="1.14 km"
            label="Est. Distance"
            color={colors.dr}
            colors={colors}
          />

          <MetricCard
            value="01m 24s"
            label="Since GPS Fix"
            color={colors.text}
            colors={colors}
          />

          <MetricCard
            value="±42 m"
            label="Uncertainty"
            color={colors.dr}
            colors={colors}
          />
        </View>

        {/* COORDINATE COMPARISON */}

        <View
          style={[
            styles.coordinatesCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
            },
          ]}
        >
          <CoordinateRow
            title={`Last Known GPS (${lastFixTime})`}
            coordinates={gpsCoordinates}
            color={colors.gps}
            colors={colors}
          />

          <View
            style={[
              styles.coordinateDivider,
              { backgroundColor: colors.border },
            ]}
          />

          <CoordinateRow
            title="Estimated Current (DR)"
            coordinates="Not calculated yet"
            color={colors.dr}
            colors={colors}
          />
        </View>

        {!gpsPermission && (
          <Text
            style={[
              styles.permissionText,
              { color: colors.dr },
            ]}
          >
            Location permission is needed to retrieve the last known GPS position.
          </Text>
        )}

        {/* SOS BUTTON */}

        <Pressable
          onPress={handleSOS}
          style={[
            styles.sosButton,
            { backgroundColor: colors.red },
          ]}
        >
          <Icon
            name="sos"
            color="#FFFFFF"
            size={23}
          />

          <Text style={styles.sosButtonText}>
            Emergency SOS
          </Text>
        </Pressable>

        <View style={{ height: 10 }} />
      </ScrollView>

      {/* BOTTOM NAVIGATION */}

      <View
        style={[
          styles.bottomNav,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
          },
        ]}
      >
        <BottomNavItem
          icon="dashboard"
          label="Dashboard"
          active={false}
          colors={colors}
          onPress={() =>
            navigateTo('DriverDashboard', onDashboard)
          }
        />

        <BottomNavItem
          icon="navigation"
          label="Navigate"
          active
          colors={colors}
          onPress={() =>
            navigateTo('LiveNavigation', onNavigate)
          }
        />

        <BottomNavItem
          icon="history"
          label="History"
          active={false}
          colors={colors}
          onPress={() =>
            navigateTo('JourneyHistory', onHistory)
          }
        />

        <BottomNavItem
          icon="person"
          label="Profile"
          active={false}
          colors={colors}
          onPress={() =>
            navigateTo('UserProfile', onProfile)
          }
        />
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

  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 18,
    gap: 13,
  },

  warningBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 14,
    borderRadius: 9,
    borderWidth: 1,
  },

  warningTextContainer: {
    flex: 1,
    gap: 5,
  },

  warningTitle: {
    fontSize: 14,
    fontWeight: '700',
  },

  warningSubtitle: {
    fontSize: 12,
    lineHeight: 18,
  },

  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },

  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    flexShrink: 1,
  },

  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 5,
  },

  statusText: {
    fontSize: 10,
    fontWeight: '700',
  },

  tunnelLabel: {
    fontSize: 11,
    fontFamily: 'monospace',
  },

  mapContainer: {
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 1,
    justifyContent: 'space-between',
  },

  mapLegend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    padding: 10,
  },

  legendItem: {
    backgroundColor: 'rgba(25,31,47,0.95)',
    borderRadius: 20,
    paddingHorizontal: 9,
    paddingVertical: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },

  legendDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },

  legendText: {
    color: '#DCE2F8',
    fontSize: 9,
    fontWeight: '600',
  },

  mapDescription: {
    margin: 10,
    marginTop: 0,
    backgroundColor: 'rgba(25,31,47,0.95)',
    borderRadius: 6,
    padding: 9,
  },

  mapDescriptionText: {
    fontSize: 10,
  },

  metricsRow: {
    flexDirection: 'row',
    gap: 8,
  },

  metricCard: {
    flex: 1,
    minWidth: 0,
    borderRadius: 9,
    borderWidth: 1,
    paddingVertical: 13,
    paddingHorizontal: 3,
    alignItems: 'center',
    gap: 5,
  },

  metricValue: {
    fontSize: 14,
    fontWeight: '700',
  },

  metricLabel: {
    fontSize: 9,
    textAlign: 'center',
  },

  coordinatesCard: {
    borderRadius: 9,
    borderWidth: 1,
    padding: 13,
    gap: 12,
  },

  coordinateRow: {
    gap: 6,
  },

  coordinateTitle: {
    fontSize: 11,
    fontWeight: '700',
  },

  coordinateValue: {
    fontSize: 11,
    fontFamily: 'monospace',
  },

  coordinateDivider: {
    height: 1,
  },

  permissionText: {
    fontSize: 11,
    lineHeight: 16,
  },

  sosButton: {
    minHeight: 53,
    borderRadius: 8,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },

  sosButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },

  bottomNav: {
    minHeight: 65,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    borderTopWidth: 1,
    paddingHorizontal: 5,
    paddingVertical: 5,
  },

  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 7,
    borderRadius: 8,
  },

  navLabel: {
    fontSize: 10,
    fontWeight: '600',
  },
});
