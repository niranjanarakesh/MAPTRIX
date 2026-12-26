
import React, { useCallback, useEffect, useState } from 'react';

import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  Pressable,
  ScrollView,
  ActivityIndicator,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { useTheme } from '../context/ThemeContext.jsx';

// --------------------------------------------------
// STORAGE
// --------------------------------------------------

const JOURNEY_STORAGE_KEY = '@maptrix_journey_history';

// --------------------------------------------------
// FORMAT HELPERS
// --------------------------------------------------

function formatDate(dateString) {
  if (!dateString) return 'Date unavailable';

  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) return 'Date unavailable';

  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function formatTime(dateString) {
  if (!dateString) return '';

  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) return '';

  return date.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

function formatDuration(seconds = 0) {
  const totalSeconds = Math.max(0, Number(seconds) || 0);

  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const remainingSeconds = totalSeconds % 60;

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }

  if (minutes > 0) {
    return `${minutes}m ${remainingSeconds}s`;
  }

  return `${remainingSeconds}s`;
}

function formatDistance(meters = 0) {
  const distance = Math.max(0, Number(meters) || 0);

  return `${(distance / 1000).toFixed(2)} km`;
}

// --------------------------------------------------
// BOTTOM NAVIGATION ITEM
// --------------------------------------------------

function BottomNavItem({ icon, label, active, colors, onPress }) {
  return (
    <Pressable
      style={[
        styles.navItem,
        active && [
          styles.activeNavItem,
          { backgroundColor: colors.surfaceHigh },
        ],
      ]}
      onPress={onPress}
    >
      <Text
        style={[
          styles.navIcon,
          { color: active ? colors.primary : colors.muted },
        ]}
      >
        {icon}
      </Text>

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
// JOURNEY CARD
// --------------------------------------------------

function JourneyCard({ trip, colors }) {
  return (
    <View
      style={[
        styles.tripCard,
        {
          backgroundColor: colors.surfaceLow,
          borderColor: colors.border,
        },
      ]}
    >
      {/* CARD HEADER */}

      <View style={styles.tripHeader}>
        <View style={styles.tripHeaderText}>
          <Text style={[styles.tripDate, { color: colors.muted }]}>
            {formatDate(trip.startedAt)}
            {'  '}
            {formatTime(trip.startedAt)}
          </Text>

          <Text style={[styles.tripTitle, { color: colors.text }]}>
            {trip.destination || trip.title || 'Navigation Journey'}
          </Text>
        </View>

        <View
          style={[
            styles.completedBadge,
            { backgroundColor: colors.surfaceHigh },
          ]}
        >
          <Text style={[styles.completedText, { color: colors.primary }]}>
            COMPLETED
          </Text>
        </View>
      </View>

      {/* ROUTE */}

      <View style={styles.routeContainer}>
        <View style={styles.routePoint}>
          <View
            style={[
              styles.routeDot,
              { backgroundColor: colors.gps },
            ]}
          />

          <View style={styles.routeTextContainer}>
            <Text style={[styles.routeLabel, { color: colors.muted }]}>
              FROM
            </Text>

            <Text style={[styles.routePlace, { color: colors.text }]}>
              {trip.origin || 'Starting location'}
            </Text>
          </View>
        </View>

        <View
          style={[
            styles.routeConnector,
            { backgroundColor: colors.border },
          ]}
        />

        <View style={styles.routePoint}>
          <View
            style={[
              styles.routeDot,
              { backgroundColor: colors.red },
            ]}
          />

          <View style={styles.routeTextContainer}>
            <Text style={[styles.routeLabel, { color: colors.muted }]}>
              DESTINATION
            </Text>

            <Text style={[styles.routePlace, { color: colors.text }]}>
              {trip.destination || 'Destination'}
            </Text>
          </View>
        </View>
      </View>

      {/* TRIP STATISTICS */}

      <View
        style={[
          styles.statsContainer,
          { borderTopColor: colors.border },
        ]}
      >
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: colors.primary }]}>
            {formatDistance(trip.distanceMeters)}
          </Text>

          <Text style={[styles.statLabel, { color: colors.muted }]}>
            Distance
          </Text>
        </View>

        <View
          style={[
            styles.statDivider,
            { backgroundColor: colors.border },
          ]}
        />

        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: colors.text }]}>
            {formatDuration(trip.durationSeconds)}
          </Text>

          <Text style={[styles.statLabel, { color: colors.muted }]}>
            Duration
          </Text>
        </View>

        <View
          style={[
            styles.statDivider,
            { backgroundColor: colors.border },
          ]}
        />

        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: colors.dr }]}>
            {formatDuration(trip.gpsOutageSeconds)}
          </Text>

          <Text style={[styles.statLabel, { color: colors.muted }]}>
            GPS Lost
          </Text>
        </View>
      </View>

      {/* SOS STATUS */}

      <View
        style={[
          styles.sosContainer,
          { backgroundColor: colors.surfaceHigh },
        ]}
      >
        <Text style={[styles.sosLabel, { color: colors.muted }]}>
          Emergency status
        </Text>

        <Text
          style={[
            styles.sosStatus,
            { color: trip.sosSent ? colors.red : colors.primary },
          ]}
        >
          {trip.sosSent ? 'SOS triggered' : 'No SOS triggered'}
        </Text>
      </View>
    </View>
  );
}

// --------------------------------------------------
// MAIN SCREEN
// --------------------------------------------------

export default function JourneyHistory({ navigation, onNavigate }) {
  const { isDark, colors: themeColors } = useTheme();

  const colors = {
    background: themeColors.background,
    surfaceLow: isDark ? '#151B2B' : '#FFFFFF',
    surfaceHigh: themeColors.surfaceSecondary,
    text: themeColors.text,
    muted: themeColors.muted,
    primary: themeColors.primary,
    border: themeColors.border,
    gps: isDark ? '#4AE176' : '#159B55',
    red: isDark ? '#DD3739' : '#DC2626',
    dr: isDark ? '#FFB690' : '#C76B32',
  };

  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  // ----------------------------------------------
  // LOAD SAVED JOURNEYS
  // ----------------------------------------------

  const loadTrips = useCallback(async () => {
    try {
      setLoadError(false);

      const storedData = await AsyncStorage.getItem(
        JOURNEY_STORAGE_KEY
      );

      if (!storedData) {
        setTrips([]);
        return;
      }

      const parsedTrips = JSON.parse(storedData);

      if (Array.isArray(parsedTrips)) {
        setTrips(parsedTrips);
      } else {
        setTrips([]);
      }
    } catch (error) {
      console.log('Journey history loading error:', error.message);
      setLoadError(true);
      setTrips([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Load when screen opens and refresh when it becomes active again.
  useEffect(() => {
    loadTrips();

    const unsubscribe = navigation?.addListener?.(
      'focus',
      loadTrips
    );

    return () => {
      unsubscribe?.();
    };
  }, [navigation, loadTrips]);

  // ----------------------------------------------
  // NAVIGATION
  // ----------------------------------------------

  const navigateTo = screen => {
    if (onNavigate) {
      onNavigate(screen);
    } else if (navigation) {
      navigation.navigate(screen);
    }
  };

  // ----------------------------------------------
  // UI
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
        backgroundColor={colors.surfaceLow}
      />

      {/* HEADER */}

      <View
        style={[
          styles.header,
          {
            backgroundColor: colors.surfaceLow,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <View style={styles.headerTextContainer}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>
            Journey History
          </Text>

          <Text style={[styles.headerSubtitle, { color: colors.muted }]}>
            GNSS-denied logs & emergency dispatches
          </Text>
        </View>

        <View
          style={[
            styles.tripCount,
            { backgroundColor: colors.surfaceHigh },
          ]}
        >
          <Text style={[styles.tripCountText, { color: colors.primary }]}>
            {trips.length} {trips.length === 1 ? 'Trip' : 'Trips'}
          </Text>
        </View>
      </View>

      {/* JOURNEY LIST */}

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          trips.length === 0 && styles.emptyScrollContent,
        ]}
        showsVerticalScrollIndicator={false}
      >
        {loading ? (
          <View style={styles.messageContainer}>
            <ActivityIndicator size="large" color={colors.primary} />

            <Text style={[styles.messageText, { color: colors.muted }]}>
              Loading your journeys...
            </Text>
          </View>
        ) : loadError ? (
          <View style={styles.messageContainer}>
            <Text style={[styles.emptyTitle, { color: colors.text }]}>
              Unable to load journeys
            </Text>

            <Text style={[styles.emptyDescription, { color: colors.muted }]}>
              Something went wrong while reading your saved trips.
            </Text>

            <Pressable
              style={[
                styles.startButton,
                { backgroundColor: colors.primary },
              ]}
              onPress={() => {
                setLoading(true);
                loadTrips();
              }}
            >
              <Text style={styles.startButtonText}>
                Try Again
              </Text>
            </Pressable>
          </View>
        ) : trips.length === 0 ? (
          <View style={styles.emptyContainer}>
            <View
              style={[
                styles.emptyIconContainer,
                { backgroundColor: colors.surfaceHigh },
              ]}
            >
              <Text style={styles.emptyIcon}>◷</Text>
            </View>

            <Text style={[styles.emptyTitle, { color: colors.text }]}>
              No journeys yet
            </Text>

            <Text style={[styles.emptyDescription, { color: colors.muted }]}>
              Your completed navigation journeys will appear here.
              Start a journey to build your travel history.
            </Text>

            <Pressable
              style={[
                styles.startButton,
                { backgroundColor: colors.primary },
              ]}
              onPress={() => navigateTo('LiveNavigation')}
            >
              <Text style={styles.startButtonText}>
                Start Navigation
              </Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.tripList}>
            {trips.map((trip, index) => (
              <JourneyCard
                key={trip.id || `journey-${index}`}
                trip={trip}
                colors={colors}
              />
            ))}
          </View>
        )}
      </ScrollView>

      {/* BOTTOM NAVIGATION */}

      <View
        style={[
          styles.bottomNav,
          {
            backgroundColor: colors.surfaceLow,
            borderTopColor: colors.border,
          },
        ]}
      >
        <BottomNavItem
          icon="▦"
          label="Dashboard"
          active={false}
          colors={colors}
          onPress={() => navigateTo('DriverDashboard')}
        />

        <BottomNavItem
          icon="➤"
          label="Navigate"
          active={false}
          colors={colors}
          onPress={() => navigateTo('LiveNavigation')}
        />

        <BottomNavItem
          icon="◷"
          label="History"
          active
          colors={colors}
          onPress={loadTrips}
        />

        <BottomNavItem
          icon="♙"
          label="Profile"
          active={false}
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
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 14,
    borderBottomWidth: 1,
    gap: 9,
  },

  headerTextContainer: {
    flex: 1,
  },

  headerTitle: {
    fontSize: 21,
    fontWeight: '700',
    letterSpacing: -0.3,
  },

  headerSubtitle: {
    fontSize: 11,
    marginTop: 4,
  },

  tripCount: {
    paddingHorizontal: 9,
    paddingVertical: 7,
    borderRadius: 20,
  },

  tripCountText: {
    fontSize: 11,
    fontWeight: '700',
  },

  scroll: {
    flex: 1,
  },

  scrollContent: {
    padding: 14,
    paddingBottom: 25,
  },

  emptyScrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },

  messageContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 12,
  },

  messageText: {
    fontSize: 13,
  },

  tripList: {
    gap: 13,
  },

  tripCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 13,
    gap: 13,
  },

  tripHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },

  tripHeaderText: {
    flex: 1,
    gap: 5,
  },

  tripDate: {
    fontSize: 10,
  },

  tripTitle: {
    fontSize: 15,
    fontWeight: '700',
  },

  completedBadge: {
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 15,
  },

  completedText: {
    fontSize: 8,
    fontWeight: '800',
  },

  routeContainer: {
    gap: 5,
  },

  routePoint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  routeDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },

  routeTextContainer: {
    flex: 1,
    gap: 3,
  },

  routeLabel: {
    fontSize: 8,
    fontWeight: '700',
  },

  routePlace: {
    fontSize: 12,
    fontWeight: '600',
  },

  routeConnector: {
    width: 1,
    height: 12,
    marginLeft: 4,
  },

  statsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    paddingTop: 12,
  },

  statItem: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },

  statValue: {
    fontSize: 13,
    fontWeight: '700',
  },

  statLabel: {
    fontSize: 9,
  },

  statDivider: {
    width: 1,
    height: 30,
  },

  sosContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 9,
    borderRadius: 7,
  },

  sosLabel: {
    fontSize: 10,
  },

  sosStatus: {
    fontSize: 10,
    fontWeight: '700',
  },

  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },

  emptyIconContainer: {
    width: 82,
    height: 82,
    borderRadius: 41,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },

  emptyIcon: {
    fontSize: 43,
    color: '#718096',
  },

  emptyTitle: {
    fontSize: 19,
    fontWeight: '700',
    marginBottom: 9,
  },

  emptyDescription: {
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
    maxWidth: 290,
  },

  startButton: {
    marginTop: 22,
    paddingHorizontal: 23,
    paddingVertical: 12,
    borderRadius: 9,
  },

  startButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },

  bottomNav: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    borderTopWidth: 1,
    paddingTop: 7,
    paddingBottom: 7,
  },

  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 5,
    borderRadius: 8,
    gap: 3,
  },

  activeNavItem: {
    marginHorizontal: 3,
  },

  navIcon: {
    fontSize: 21,
  },

  navLabel: {
    fontSize: 10,
    fontWeight: '600',
  },
});
