
import React, { useState, useEffect, useCallback } from 'react';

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

import Svg, { Circle, Path, Rect, G } from 'react-native-svg';
import * as Location from 'expo-location';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { useFocusEffect } from '@react-navigation/native';
import { useTheme } from '../context/ThemeContext.jsx';

const PROFILE_STORAGE_KEY = '@maptrix_driver_profile';

const DEFAULT_PROFILE = {
  name: 'Arjun Mehta',
  phone: '+91 98450 77412',
  vehicle: 'Tata Nexon EV (Midnight Navy)',
  registration: 'KA-01-MJ-4829',
};

// --------------------------------------------------
// SVG ICONS
// --------------------------------------------------

function Icon({ name, color = '#FFFFFF', size = 22 }) {
  const paths = {
    settings:
      'M19.14 12.94a7.9 7.9 0 0 0 .06-.94 7.9 7.9 0 0 0-.06-.94l2.03-1.58-2-3.46-2.39.96a7.2 7.2 0 0 0-1.63-.94L14.79 3h-4l-.36 3.04a7.2 7.2 0 0 0-1.63.94l-2.39-.96-2 3.46 2.03 1.58a7.9 7.9 0 0 0-.06.94 7.9 7.9 0 0 0 .06.94l-2.03 1.58 2 3.46 2.39-.96c.5.4 1.04.71 1.63.94L10.79 22h4l.36-3.04c.59-.23 1.13-.54 1.63-.94l2.39.96 2-3.46-2.03-1.58ZM12.79 15a3 3 0 1 1 0-6 3 3 0 0 1 0 6Z',

    dashboard:
      'M3 13h8V3H3v10Zm0 8h8v-6H3v6Zm10 0h8V11h-8v10Zm0-18v6h8V3h-8Z',

    navigation:
      'M12 2 3 21l9-4 9 4-9-19Zm0 5 4.7 9.9L12 14.8l-4.7 2.1L12 7Z',

    history:
      'M13 3a9 9 0 1 0 8.94 10h-2.02A7 7 0 1 1 13 5c1.93 0 3.68.79 4.95 2.05L15 10h7V3l-2.63 2.63A8.96 8.96 0 0 0 13 3Zm-1 5v5l4.25 2.52 1.03-1.72L14 12V8h-2Z',

    person:
      'M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm0 2c-3.33 0-10 1.67-10 5v3h20v-3c0-3.33-6.67-5-10-5Z',

    satellite:
      'M12 2a10 10 0 0 0-9.95 9h2.02A8 8 0 0 1 12 4v2l4-3-4-3v2Zm0 4a6 6 0 0 0-5.95 5h2.02A4 4 0 0 1 12 8v2l4-3-4-3v2Zm0 5a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm-1 6h2v5h-2z',

    expand:
      'M4 10V4h6L8 6l3 3-2 2-3-3-2 2Zm10-6h6v6l-2-2-3 3-2-2 3-3-2-2Zm6 10v6h-6l2-2-3-3 2-2 3 3 2-2ZM4 14l2 2 3-3 2 2-3 3 2 2H4v-6Z',

    play: 'M8 5v14l11-7L8 5Z',

    stop: 'M6 6h12v12H6z',

    location:
      'M12 2a8 8 0 0 0-8 8c0 5 8 12 8 12s8-7 8-12a8 8 0 0 0-8-8Zm0 11a3 3 0 1 1 0-6 3 3 0 0 1 0 6Z',
  };

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d={paths[name] || ''} fill={color} />
    </Svg>
  );
}

// --------------------------------------------------
// MAP ILLUSTRATION
// --------------------------------------------------

function MapIllustration({ isDark }) {
  const mapColors = isDark
    ? {
        background: '#070E1D',
        grid: '#151B2B',
        road: '#232A3A',
        route: '#00D8FF',
        gps: '#4AE176',
      }
    : {
        background: '#E8EEF5',
        grid: '#D5DFEA',
        road: '#CBD5E1',
        route: '#0284C7',
        gps: '#159B55',
      };

  return (
    <Svg
      width="100%"
      height="100%"
      viewBox="0 0 360 360"
      preserveAspectRatio="xMidYMid slice"
    >
      <Rect width="360" height="360" fill={mapColors.background} />

      <Path
        d="M0 60H360M0 120H360M0 180H360M0 240H360M0 300H360 M60 0V360M120 0V360M180 0V360M240 0V360M300 0V360"
        stroke={mapColors.grid}
        strokeWidth="1"
      />

      <Path
        d="M-20 260L110 210L190 150L380 80"
        stroke={mapColors.road}
        strokeWidth="8"
        strokeLinecap="round"
      />

      <Path
        d="M80 -10L140 160L240 370"
        stroke={mapColors.road}
        strokeWidth="6"
        strokeLinecap="round"
      />

      <Path
        d="M40 330L130 220L185 165L275 65"
        stroke={mapColors.route}
        strokeWidth="4"
        strokeLinecap="round"
      />

      <Path
        d="M40 330L130 220L185 165"
        stroke={mapColors.gps}
        strokeWidth="4"
        strokeLinecap="round"
      />

      <Circle
        cx="185"
        cy="165"
        r="24"
        fill={mapColors.gps}
        fillOpacity="0.12"
        stroke={mapColors.gps}
        strokeWidth="1"
        strokeDasharray="3 2"
      />

      <G transform="translate(185 165) rotate(38)">
        <Path
          d="M0 -13L10 10L0 5L-10 10Z"
          fill={mapColors.route}
          stroke={isDark ? '#FFFFFF' : '#0F172A'}
          strokeWidth="1.5"
        />
      </G>
    </Svg>
  );
}

// --------------------------------------------------
// NAVIGATION MODE BADGE
// --------------------------------------------------

function ModeBadge({ label, color, background }) {
  return (
    <View style={[styles.modeBadge, { backgroundColor: background }]}>
      <View style={[styles.modeDot, { backgroundColor: color }]} />

      <Text numberOfLines={1} style={[styles.modeText, { color }]}>
        {label}
      </Text>
    </View>
  );
}

// --------------------------------------------------
// BOTTOM NAVIGATION ITEM
// --------------------------------------------------

function NavItem({ icon, label, active, colors, onPress }) {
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
          { color: active ? colors.primary : colors.muted },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

// --------------------------------------------------
// DRIVER DASHBOARD
// --------------------------------------------------

export default function DriverDashboard({
  navigation,
  onStartJourney,
  onStartTracking,
  onSOS,
}) {
  const { isDark, colors: themeColors } = useTheme();

  const { height: windowHeight } = useWindowDimensions();

  // Responsive map height for different phone sizes.
  const mapHeight = Math.min(
    340,
    Math.max(220, windowHeight * 0.36)
  );

  const [location, setLocation] = useState(null);
  const [gpsStatus, setGpsStatus] = useState('CONNECTING');
  const [gpsError, setGpsError] = useState('');
  const [journeyActive, setJourneyActive] = useState(false);

  const [profile, setProfile] = useState(DEFAULT_PROFILE);

  const colors = {
    background: themeColors.background,
    surface: themeColors.surface,
    card: themeColors.surface,
    cardHigh: themeColors.surfaceSecondary,
    text: themeColors.text,
    muted: themeColors.muted,
    primary: themeColors.primary,
    border: themeColors.border,

    cyan: isDark ? '#00D8FF' : '#0284C7',
    green: isDark ? '#4AE176' : '#159B55',
    greenContainer: isDark ? '#005321' : '#D5F7E0',
    orange: isDark ? '#FFB690' : '#C45A20',
    fusion: isDark ? '#ADC6FF' : '#526CA8',

    mapOverlay: isDark ? '#191F2FEF' : '#FFFFFFEE',
    mapOverlayBorder: isDark ? '#3C494D' : '#CBD5E1',
    mapOverlayText: isDark ? '#DCE2F8' : '#0F172A',
    mapOverlayMuted: isDark ? '#BBC9CE' : '#475569',
  };

  // ----------------------------------------------
  // LOAD DRIVER PROFILE WHEN DASHBOARD OPENS
  // ----------------------------------------------

  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      const loadProfile = async () => {
        try {
          const savedProfile = await AsyncStorage.getItem(
            PROFILE_STORAGE_KEY
          );

          if (!isActive) return;

          if (savedProfile) {
            const parsedProfile = JSON.parse(savedProfile);

            setProfile({
              ...DEFAULT_PROFILE,
              ...parsedProfile,
            });
          } else {
            setProfile(DEFAULT_PROFILE);
          }
        } catch (error) {
          console.log('Dashboard profile loading error:', error);
        }
      };

      loadProfile();

      return () => {
        isActive = false;
      };
    }, [])
  );

  // ----------------------------------------------
  // AVATAR INITIALS
  // ----------------------------------------------

  const getInitials = (name) => {
    const words = name.trim().split(/\s+/).filter(Boolean);

    if (words.length === 0) return 'DR';

    return words
      .slice(0, 2)
      .map((word) => word[0].toUpperCase())
      .join('');
  };

  // ----------------------------------------------
  // LIVE GPS TRACKING
  // ----------------------------------------------

  useEffect(() => {
    let subscription;
    let isMounted = true;

    const startTracking = async () => {
      try {
        const enabled = await Location.hasServicesEnabledAsync();

        if (!isMounted) return;

        if (!enabled) {
          setGpsStatus('GPS DISABLED');
          setGpsError('Enable location services');
          return;
        }

        const permission =
          await Location.requestForegroundPermissionsAsync();

        if (!isMounted) return;

        if (permission.status !== 'granted') {
          setGpsStatus('PERMISSION DENIED');
          setGpsError('Location permission required');
          return;
        }

        const lastPosition =
          await Location.getLastKnownPositionAsync();

        if (!isMounted) return;

        if (lastPosition) {
          setLocation(lastPosition);
        }

        subscription = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.High,
            timeInterval: 2000,
            distanceInterval: 1,
          },
          (position) => {
            if (!isMounted) return;

            setLocation(position);
            setGpsStatus('GPS LOCKED');
            setGpsError('');
          }
        );
      } catch (error) {
        if (!isMounted) return;

        setGpsStatus('GPS ERROR');
        setGpsError(error.message || 'Unable to get GPS location');
      }
    };

    startTracking();

    return () => {
      isMounted = false;
      subscription?.remove();
    };
  }, []);

  // ----------------------------------------------
  // GPS VALUES
  // ----------------------------------------------

  const latitude = location?.coords?.latitude;
  const longitude = location?.coords?.longitude;

  const speed = location?.coords?.speed;
  const accuracy = location?.coords?.accuracy;

  const speedKmh =
    speed !== null && speed !== undefined
      ? Math.max(0, speed * 3.6).toFixed(0)
      : '--';

  const coordinateText =
    latitude !== undefined && longitude !== undefined
      ? `${latitude.toFixed(4)}° N, ${longitude.toFixed(4)}° E`
      : 'Waiting for GPS location...';

  const gpsLocked = gpsStatus === 'GPS LOCKED';

  const accuracyText =
    accuracy !== null && accuracy !== undefined
      ? `±${accuracy.toFixed(0)} m`
      : 'Waiting for accuracy';

  // ----------------------------------------------
  // BUTTON ACTIONS
  // ----------------------------------------------

  const handleStartJourney = () => {
    setJourneyActive(true);

    if (onStartJourney) {
      onStartJourney();
    } else {
      navigation?.navigate('PlanYourJourney');
    }
  };

  const handleStopJourney = () => {
    setJourneyActive(false);
  };

  const handleStartTracking = () => {
    if (onStartTracking) {
      onStartTracking();
    } else {
      navigation?.navigate('LiveNavigation');
    }
  };

  const handleSOS = () => {
    if (onSOS) {
      onSOS();
    } else {
      navigation?.navigate('EmergencySOS');
    }
  };

  const navigateTo = (screen) => {
    navigation?.navigate(screen);
  };

  // ----------------------------------------------
  // SCREEN
  // ----------------------------------------------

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
        backgroundColor={colors.surface}
      />

      {/* HEADER */}

      <View
        style={[
          styles.header,
          {
            backgroundColor: colors.surface,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <Pressable
          style={styles.profileSection}
          onPress={() => navigateTo('UserProfile')}
        >
          <View
            style={[
              styles.avatar,
              {
                borderColor: colors.primary,
                backgroundColor: colors.cardHigh,
              },
            ]}
          >
            <Text style={[styles.avatarText, { color: colors.primary }]}>
              {getInitials(profile.name)}
            </Text>
          </View>

          <View style={styles.profileDetails}>
            <Text style={[styles.greeting, { color: colors.muted }]}>
              Good day, Driver
            </Text>

            <Text
              style={[styles.profileName, { color: colors.text }]}
              numberOfLines={1}
            >
              {profile.name}
            </Text>
          </View>
        </Pressable>

        <View style={styles.headerActions}>
          <Pressable
            style={[
              styles.headerButton,
              {
                backgroundColor: colors.cardHigh,
                borderColor: colors.border,
              },
            ]}
            onPress={() => navigateTo('Settings')}
          >
            <Icon name="settings" color={colors.text} size={20} />
          </Pressable>
        </View>
      </View>

      {/* MAIN SCROLLABLE CONTENT */}

      <ScrollView
        style={styles.mainScroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* NAVIGATION MODES */}

        <View
          style={[
            styles.modeContainer,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
            },
          ]}
        >
          <ModeBadge
            label="GPS MODE"
            color={colors.green}
            background={colors.greenContainer}
          />

          <ModeBadge
            label="DEAD RECKONING"
            color={colors.orange}
            background={colors.cardHigh}
          />

          <ModeBadge
            label="FUSION"
            color={colors.fusion}
            background={colors.cardHigh}
          />
        </View>

        {/* MAP CARD */}

        <View
          style={[
            styles.mapCard,
            {
              borderColor: colors.border,
              height: mapHeight,
            },
          ]}
        >
          <View style={StyleSheet.absoluteFill}>
            <MapIllustration isDark={isDark} />
          </View>

          <View style={styles.mapTop}>
            <View
              style={[
                styles.gpsInfo,
                {
                  backgroundColor: colors.mapOverlay,
                  borderColor: colors.mapOverlayBorder,
                },
              ]}
            >
              <Icon
                name="satellite"
                color={colors.green}
                size={19}
              />

              <View style={styles.gpsTextContainer}>
                <Text
                  style={[
                    styles.gpsInfoTitle,
                    { color: colors.green },
                  ]}
                >
                  {gpsLocked ? 'GPS Locked' : gpsStatus}
                </Text>

                <Text
                  style={[
                    styles.gpsInfoSubtitle,
                    { color: colors.mapOverlayMuted },
                  ]}
                >
                  {gpsError || accuracyText}
                </Text>
              </View>
            </View>

            <View
              style={[
                styles.speedBox,
                {
                  backgroundColor: colors.mapOverlay,
                  borderColor: colors.mapOverlayBorder,
                },
              ]}
            >
              <Text
                style={[
                  styles.speedNumber,
                  { color: colors.primary },
                ]}
              >
                {speedKmh}
              </Text>

              <Text
                style={[
                  styles.speedUnit,
                  { color: colors.mapOverlayMuted },
                ]}
              >
                km/h
              </Text>
            </View>
          </View>

          <View style={styles.mapBottom}>
            <View
              style={[
                styles.coordinateBox,
                {
                  backgroundColor: colors.mapOverlay,
                  borderColor: colors.mapOverlayBorder,
                },
              ]}
            >
              <Text
                style={[
                  styles.coordinateText,
                  { color: colors.mapOverlayText },
                ]}
              >
                {coordinateText}
              </Text>
            </View>

            <Pressable
              style={[
                styles.expandButton,
                {
                  backgroundColor: colors.cardHigh,
                  borderColor: colors.border,
                },
              ]}
              onPress={() => navigateTo('LiveNavigation')}
            >
              <Icon
                name="expand"
                color={colors.primary}
                size={20}
              />
            </Pressable>
          </View>
        </View>

        {/* JOURNEY BUTTONS */}

        <View style={styles.journeySection}>
          <View style={styles.journeyButtons}>
            <Pressable
              onPress={handleStartJourney}
              style={styles.startButton}
            >
              <Icon
                name="play"
                color="#003641"
                size={20}
              />

              <Text style={styles.startButtonText}>
                Start Journey
              </Text>
            </Pressable>

            <Pressable
              onPress={handleStopJourney}
              style={[
                styles.stopButton,
                {
                  backgroundColor: colors.cardHigh,
                  borderColor: colors.border,
                },
              ]}
            >
              <Icon
                name="stop"
                color={colors.text}
                size={19}
              />

              <Text
                style={[
                  styles.stopButtonText,
                  { color: colors.text },
                ]}
              >
                Stop Journey
              </Text>
            </Pressable>
          </View>

          <Pressable
            onPress={handleStartTracking}
            style={styles.trackingButton}
          >
            <Icon
              name="location"
              color={colors.primary}
              size={17}
            />

            <Text
              style={[
                styles.trackingText,
                { color: colors.primary },
              ]}
            >
              Start tracking without destination
            </Text>
          </Pressable>

          {journeyActive && (
            <Text
              style={[
                styles.activeText,
                { color: colors.green },
              ]}
            >
              Journey started
            </Text>
          )}
        </View>

        {/* EMERGENCY SOS */}

        <Pressable
          onPress={handleSOS}
          style={styles.sosButton}
        >
          <Text style={styles.sosIcon}>SOS</Text>

          <Text style={styles.sosText}>
            Emergency SOS
          </Text>
        </Pressable>
      </ScrollView>

      {/* BOTTOM NAVIGATION */}

      <View
        style={[
          styles.bottomNav,
          {
            backgroundColor: colors.surface,
            borderTopColor: colors.border,
          },
        ]}
      >
        <NavItem
          icon="dashboard"
          label="Dashboard"
          active
          colors={colors}
          onPress={() => {}}
        />

        <NavItem
          icon="navigation"
          label="Navigate"
          colors={colors}
          onPress={() => navigateTo('LiveNavigation')}
        />

        <NavItem
          icon="history"
          label="History"
          colors={colors}
          onPress={() => navigateTo('JourneyHistory')}
        />

        <NavItem
          icon="person"
          label="Profile"
          colors={colors}
          onPress={() => navigateTo('UserProfile')}
        />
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
    minHeight: 72,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 10,
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },

  profileSection: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  avatarText: {
    fontSize: 15,
    fontWeight: '800',
  },

  profileDetails: {
    flex: 1,
    minWidth: 0,
  },

  greeting: {
    fontSize: 11,
    marginBottom: 3,
  },

  profileName: {
    fontSize: 17,
    fontWeight: '700',
  },

  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 7,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  mainScroll: {
    flex: 1,
  },

  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 20,
    gap: 12,
  },

  modeContainer: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 7,
    paddingVertical: 7,
    borderRadius: 9,
    borderWidth: 1,
    gap: 4,
  },

  modeBadge: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    borderRadius: 20,
    paddingHorizontal: 5,
    paddingVertical: 7,
  },

  modeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },

  modeText: {
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 0.2,
  },

  mapCard: {
    borderRadius: 13,
    borderWidth: 1,
    overflow: 'hidden',
    justifyContent: 'space-between',
    backgroundColor: '#070E1D',
  },

  mapTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: 12,
    gap: 8,
  },

  gpsInfo: {
    maxWidth: '72%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 10,
    paddingVertical: 9,
    borderRadius: 7,
    borderWidth: 1,
  },

  gpsTextContainer: {
    flexShrink: 1,
  },

  gpsInfoTitle: {
    fontSize: 10,
    fontWeight: '700',
  },

  gpsInfoSubtitle: {
    fontSize: 9,
    marginTop: 3,
  },

  speedBox: {
    minWidth: 66,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 7,
    alignItems: 'center',
    borderWidth: 1,
  },

  speedNumber: {
    fontSize: 27,
    fontWeight: '800',
    lineHeight: 31,
  },

  speedUnit: {
    fontSize: 10,
  },

  mapBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    padding: 12,
    gap: 8,
  },

  coordinateBox: {
    maxWidth: '82%',
    paddingHorizontal: 10,
    paddingVertical: 9,
    borderRadius: 6,
    borderWidth: 1,
  },

  coordinateText: {
    fontSize: 10,
    fontFamily: 'monospace',
  },

  expandButton: {
    width: 40,
    height: 40,
    borderRadius: 7,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  journeySection: {
    gap: 7,
  },

  journeyButtons: {
    flexDirection: 'row',
    gap: 12,
  },

  startButton: {
    flex: 1,
    minWidth: 0,
    minHeight: 52,
    borderRadius: 7,
    backgroundColor: '#00D8FF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingHorizontal: 5,
  },

  startButtonText: {
    color: '#003641',
    fontSize: 12,
    fontWeight: '800',
  },

  stopButton: {
    flex: 1,
    minWidth: 0,
    minHeight: 52,
    borderRadius: 7,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingHorizontal: 5,
  },

  stopButtonText: {
    fontSize: 12,
    fontWeight: '700',
  },

  trackingButton: {
    minHeight: 28,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 7,
    paddingVertical: 4,
  },

  trackingText: {
    fontSize: 11,
    fontWeight: '600',
  },

  activeText: {
    textAlign: 'center',
    fontSize: 11,
    fontWeight: '700',
  },

  sosButton: {
    minHeight: 56,
    borderRadius: 8,
    backgroundColor: '#DD3739',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingHorizontal: 16,
  },

  sosIcon: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: '900',
  },

  sosText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },

  bottomNav: {
    minHeight: 62,
    borderTopWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 5,
  },

  navItem: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 6,
    borderRadius: 7,
  },

  navLabel: {
    fontSize: 9,
    fontWeight: '600',
  },
});