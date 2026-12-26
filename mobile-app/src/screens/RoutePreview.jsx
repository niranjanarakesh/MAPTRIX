
import React, { useEffect, useMemo, useRef, useState } from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  StatusBar,
  ActivityIndicator,
} from 'react-native';

import { WebView } from 'react-native-webview';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext.jsx';

// --------------------------------------------------
// LEAFLET + OPENSTREETMAP MAP
// --------------------------------------------------

function createMapHTML(startLatitude, startLongitude, routeCoordinates) {
  const routeJSON = JSON.stringify(routeCoordinates);

  return `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">

  <link
    rel="stylesheet"
    href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
  />

  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    html, body, #map {
      width: 100%;
      height: 100%;
      overflow: hidden;
      background: #101827;
    }

    .leaflet-container {
      font-family: Arial, sans-serif;
    }

    .leaflet-control-attribution {
      font-size: 9px !important;
    }

    .leaflet-control-zoom {
      border: none !important;
      box-shadow: 0 2px 8px rgba(0,0,0,0.2) !important;
    }

    .leaflet-control-zoom a {
      color: #152033 !important;
    }
  </style>
</head>

<body>
  <div id="map"></div>

  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>

  <script>
    document.addEventListener('DOMContentLoaded', function () {

      const start = [
        ${startLatitude},
        ${startLongitude}
      ];

      const routeCoordinates = ${routeJSON};

      const map = L.map('map', {
        zoomControl: true,
        attributionControl: true
      }).setView(start, 14);

      L.tileLayer(
        'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
        {
          maxZoom: 19,
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        }
      ).addTo(map);

      if (routeCoordinates.length > 0) {

        const first = routeCoordinates[0];
        const last = routeCoordinates[routeCoordinates.length - 1];

        L.circleMarker(first, {
          radius: 9,
          color: '#ffffff',
          weight: 3,
          fillColor: '#16b85a',
          fillOpacity: 1
        }).addTo(map).bindPopup('Starting Point');

        L.circleMarker(last, {
          radius: 9,
          color: '#ffffff',
          weight: 3,
          fillColor: '#ed514d',
          fillOpacity: 1
        }).addTo(map).bindPopup('Destination');

        const routeLine = L.polyline(routeCoordinates, {
          color: '#00aaff',
          weight: 6,
          opacity: 0.95,
          lineCap: 'round',
          lineJoin: 'round'
        }).addTo(map);

        map.fitBounds(routeLine.getBounds(), {
          padding: [35, 35]
        });

      } else {
        map.setView(start, 15);
      }

      setTimeout(function () {
        map.invalidateSize();
      }, 500);

    });
  </script>
</body>
</html>
`;
}

// --------------------------------------------------
// MAIN SCREEN
// --------------------------------------------------

export default function RoutePreview({ navigation, route }) {
  const { isDark, colors: themeColors } = useTheme();

  const webViewRef = useRef(null);

  const [routeCoordinates, setRouteCoordinates] = useState([]);
  const [distance, setDistance] = useState(null);
  const [duration, setDuration] = useState(null);
  const [loadingRoute, setLoadingRoute] = useState(false);
  const [routeError, setRouteError] = useState('');
  const [mapLoading, setMapLoading] = useState(true);

  const colors = {
    background: themeColors.background,
    surface: themeColors.surface,
    card: themeColors.surface,
    cardHigh: themeColors.surfaceSecondary,
    text: themeColors.text,
    muted: themeColors.muted,
    primary: themeColors.primary,
    gps: isDark ? '#4AE176' : '#159B55',
    dr: isDark ? '#FFB690' : '#C76B32',
    border: themeColors.border,
    map: isDark ? '#101827' : '#E8EEF5',
  };

  // Get the locations selected on the previous screen.
  const origin = route?.params?.origin || 'Starting location';
  const destination = route?.params?.destination || 'Destination';

  const originCoordinates = route?.params?.originCoordinates;
  const destinationCoordinates = route?.params?.destinationCoordinates;

  const validCoordinates =
    originCoordinates &&
    destinationCoordinates &&
    Number.isFinite(Number(originCoordinates.latitude)) &&
    Number.isFinite(Number(originCoordinates.longitude)) &&
    Number.isFinite(Number(destinationCoordinates.latitude)) &&
    Number.isFinite(Number(destinationCoordinates.longitude));

  const startLatitude = validCoordinates
    ? Number(originCoordinates.latitude)
    : 9.9312;

  const startLongitude = validCoordinates
    ? Number(originCoordinates.longitude)
    : 76.2673;

  // --------------------------------------------------
  // MAP HTML
  // --------------------------------------------------

  const mapHTML = useMemo(
    () =>
      createMapHTML(
        startLatitude,
        startLongitude,
        routeCoordinates
      ),
    [startLatitude, startLongitude, routeCoordinates]
  );

  // --------------------------------------------------
  // GET REAL ROAD ROUTE FROM OSRM
  // --------------------------------------------------

  useEffect(() => {
    let active = true;

    const calculateRoute = async () => {
      if (!validCoordinates) {
        setRouteError(
          'Location coordinates are missing. Please select both locations again.'
        );
        setRouteCoordinates([]);
        setDistance(null);
        setDuration(null);
        return;
      }

      try {
        setLoadingRoute(true);
        setRouteError('');
        setRouteCoordinates([]);
        setDistance(null);
        setDuration(null);

        const startLat = Number(originCoordinates.latitude);
        const startLon = Number(originCoordinates.longitude);

        const endLat = Number(destinationCoordinates.latitude);
        const endLon = Number(destinationCoordinates.longitude);

        const url =
          `https://router.project-osrm.org/route/v1/driving/` +
          `${startLon},${startLat};${endLon},${endLat}` +
          `?overview=full&geometries=geojson&steps=false`;

        const response = await fetch(url);

        if (!response.ok) {
          throw new Error(
            `Route service returned error ${response.status}.`
          );
        }

        const data = await response.json();

        if (data.code !== 'Ok' || !data.routes?.length) {
          throw new Error(
            'No driving route was found between these locations.'
          );
        }

        const selectedRoute = data.routes[0];

        // Keep coordinates as [latitude, longitude].
        const coordinates =
          selectedRoute.geometry.coordinates.map(point => [
            point[1],
            point[0],
          ]);

        if (!active) return;

        setRouteCoordinates(coordinates);

        setDistance(
          (selectedRoute.distance / 1000).toFixed(1)
        );

        setDuration(
          Math.max(1, Math.round(selectedRoute.duration / 60))
        );

      } catch (error) {
        console.log('ROUTE CALCULATION ERROR:', error);

        if (active) {
          setRouteError(
            error.message ||
            'Unable to calculate the route. Please check your internet connection.'
          );
        }

      } finally {
        if (active) {
          setLoadingRoute(false);
        }
      }
    };

    calculateRoute();

    return () => {
      active = false;
    };

  }, [
    originCoordinates?.latitude,
    originCoordinates?.longitude,
    destinationCoordinates?.latitude,
    destinationCoordinates?.longitude,
  ]);

  // --------------------------------------------------
  // NAVIGATION BUTTONS
  // --------------------------------------------------

  const handleEditRoute = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else if (route?.params?.onEditRoute) {
      route.params.onEditRoute();
    }
  };

  const handleStartNavigation = () => {
    // A route must be successfully calculated before continuing.
    if (
      !validCoordinates ||
      loadingRoute ||
      routeCoordinates.length < 2
    ) {
      return;
    }

    // Send all route information to LiveNavigation.
    const navigationData = {
      origin,
      destination,
      originCoordinates,
      destinationCoordinates,
      routeCoordinates,
      distance,
      duration,
    };

    if (route?.params?.onStartNavigation) {
      route.params.onStartNavigation(navigationData);
      return;
    }

    navigation.navigate('LiveNavigation', navigationData);
  };

  const routeReady =
    validCoordinates &&
    !loadingRoute &&
    routeCoordinates.length >= 2;

  // --------------------------------------------------
  // SCREEN UI
  // --------------------------------------------------

  return (
    <SafeAreaView
      style={[
        styles.safeArea,
        { backgroundColor: colors.background },
      ]}
    >
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={colors.background}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >

        {/* HEADER */}

        <View style={styles.header}>
          <Pressable
            style={[
              styles.backButton,
              { backgroundColor: colors.surface },
            ]}
            onPress={() => navigation.goBack()}
          >
            <Text style={[styles.backIcon, { color: colors.text }]}>
              ‹
            </Text>
          </Pressable>

          <View style={styles.headerTitleContainer}>
            <Text style={[styles.headerTitle, { color: colors.text }]}>
              Route Preview
            </Text>

            <Text style={[styles.headerSubtitle, { color: colors.muted }]}>
              Review your journey before starting
            </Text>
          </View>

          <View
            style={[
              styles.headerIcon,
              { backgroundColor: colors.cardHigh },
            ]}
          >
            <Text style={{ fontSize: 19 }}>🧭</Text>
          </View>
        </View>

        {/* MAP */}

        <View style={styles.mapSection}>
          <View style={styles.mapHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Your Route
            </Text>

            <View
              style={[
                styles.mapStatus,
                { backgroundColor: colors.cardHigh },
              ]}
            >
              <View
                style={[
                  styles.statusDot,
                  {
                    backgroundColor: routeReady
                      ? colors.gps
                      : colors.dr,
                  },
                ]}
              />

              <Text style={[styles.mapStatusText, { color: colors.text }]}>
                {loadingRoute
                  ? 'Finding Route'
                  : routeReady
                    ? 'Route Ready'
                    : 'Map Preview'}
              </Text>
            </View>
          </View>

          <View
            style={[
              styles.mapContainer,
              { backgroundColor: colors.map },
            ]}
          >
            <WebView
              ref={webViewRef}
              source={{ html: mapHTML }}
              style={styles.webMap}
              originWhitelist={['*']}
              javaScriptEnabled
              domStorageEnabled
              mixedContentMode="always"
              allowFileAccess
              onLoadStart={() => setMapLoading(true)}
              onLoadEnd={() => setMapLoading(false)}
              onError={(event) => {
                console.log(
                  'MAP WEBVIEW ERROR:',
                  event.nativeEvent
                );
                setMapLoading(false);
                setRouteError(
                  'Unable to load the map. Please check your internet connection.'
                );
              }}
              onHttpError={(event) => {
                console.log(
                  'MAP HTTP ERROR:',
                  event.nativeEvent
                );
              }}
            />

            {mapLoading && (
              <View style={styles.mapLoading}>
                <ActivityIndicator
                  size="large"
                  color={colors.primary}
                />
                <Text style={styles.mapLoadingText}>
                  Loading OpenStreetMap...
                </Text>
              </View>
            )}
          </View>

          <Text style={[styles.mapHint, { color: colors.muted }]}>
            Move and zoom the map to explore your route.
          </Text>

          {!!routeError && (
            <View
              style={[
                styles.errorCard,
                {
                  backgroundColor: colors.cardHigh,
                  borderColor: colors.border,
                },
              ]}
            >
              <Text style={styles.errorIcon}>⚠️</Text>

              <Text style={[styles.errorText, { color: colors.text }]}>
                {routeError}
              </Text>
            </View>
          )}
        </View>

        {/* JOURNEY DETAILS */}

        <View
          style={[
            styles.routeCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
            },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Journey Details
          </Text>

          <View style={styles.locationRow}>
            <View style={styles.locationIndicator}>
              <View
                style={[
                  styles.originDot,
                  { backgroundColor: colors.gps },
                ]}
              />

              <View
                style={[
                  styles.locationLine,
                  { backgroundColor: colors.border },
                ]}
              />

              <View
                style={[
                  styles.destinationDot,
                  { backgroundColor: colors.dr },
                ]}
              />
            </View>

            <View style={styles.locationDetails}>
              <View style={styles.locationBlock}>
                <Text style={[styles.locationLabel, { color: colors.muted }]}>
                  STARTING POINT
                </Text>

                <Text style={[styles.locationName, { color: colors.text }]}>
                  {origin}
                </Text>
              </View>

              <View style={styles.locationBlock}>
                <Text style={[styles.locationLabel, { color: colors.muted }]}>
                  DESTINATION
                </Text>

                <Text style={[styles.locationName, { color: colors.text }]}>
                  {destination}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* ROUTE OVERVIEW */}

        <View style={styles.metricsSection}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Route Overview
          </Text>

          <View style={styles.metricsRow}>
            <Metric
              icon="📍"
              label="Distance"
              value={
                distance !== null
                  ? `${distance} km`
                  : '-- km'
              }
              colors={colors}
            />

            <Metric
              icon="⏱️"
              label="Est. Time"
              value={
                duration !== null
                  ? `${duration} min`
                  : '-- min'
              }
              colors={colors}
            />

            <Metric
              icon="🛰️"
              label="GPS"
              value="Active"
              colors={colors}
            />
          </View>
        </View>

        {/* INFORMATION CARD */}

        <View
          style={[
            styles.infoCard,
            {
              backgroundColor: colors.cardHigh,
              borderColor: colors.border,
            },
          ]}
        >
          <View style={styles.infoIcon}>
            <Text style={{ fontSize: 20 }}>🛡️</Text>
          </View>

          <View style={styles.infoContent}>
            <Text style={[styles.infoTitle, { color: colors.text }]}>
              Intelligent Navigation
            </Text>

            <Text style={[styles.infoDescription, { color: colors.muted }]}>
              MAPTRIX is designed to estimate your position when GPS signals
              become unavailable using dead reckoning.
            </Text>
          </View>
        </View>

        {/* BUTTONS */}

        <View style={styles.buttonContainer}>
          <Pressable
            style={[
              styles.editButton,
              {
                borderColor: colors.border,
                backgroundColor: colors.surface,
              },
            ]}
            onPress={handleEditRoute}
          >
            <Text style={[styles.editButtonText, { color: colors.text }]}>
              Edit Route
            </Text>
          </Pressable>

          <Pressable
            style={[
              styles.startButton,
              {
                backgroundColor: colors.primary,
                opacity: routeReady ? 1 : 0.5,
              },
            ]}
            onPress={handleStartNavigation}
            disabled={!routeReady}
          >
            {loadingRoute ? (
              <ActivityIndicator
                color={isDark ? '#071522' : '#FFFFFF'}
              />
            ) : (
              <>
                <Text
                  style={[
                    styles.startButtonText,
                    { color: isDark ? '#071522' : '#FFFFFF' },
                  ]}
                >
                  Start Navigation
                </Text>

                <Text
                  style={[
                    styles.startArrow,
                    { color: isDark ? '#071522' : '#FFFFFF' },
                  ]}
                >
                  →
                </Text>
              </>
            )}
          </Pressable>
        </View>

        <Text style={[styles.footerText, { color: colors.muted }]}>
          Navigate smarter. Stay connected. Stay safe.
        </Text>

        <Text style={[styles.providerText, { color: colors.muted }]}>
          Routing powered by OSRM. Map tiles © OpenStreetMap contributors.
        </Text>

      </ScrollView>
    </SafeAreaView>
  );
}

// --------------------------------------------------
// ROUTE METRIC COMPONENT
// --------------------------------------------------

function Metric({ icon, label, value, colors }) {
  return (
    <View
      style={[
        styles.metricCard,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
        },
      ]}
    >
      <Text style={styles.metricIcon}>{icon}</Text>

      <Text style={[styles.metricValue, { color: colors.text }]}>
        {value}
      </Text>

      <Text style={[styles.metricLabel, { color: colors.muted }]}>
        {label}
      </Text>
    </View>
  );
}

// --------------------------------------------------
// STYLES
// --------------------------------------------------

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },

  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 35,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 25,
  },

  backButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },

  backIcon: {
    fontSize: 32,
    lineHeight: 36,
  },

  headerTitleContainer: {
    flex: 1,
    marginLeft: 13,
  },

  headerTitle: {
    fontSize: 21,
    fontWeight: '800',
  },

  headerSubtitle: {
    fontSize: 11,
    marginTop: 3,
  },

  headerIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },

  mapSection: {
    marginBottom: 22,
  },

  mapHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
  },

  mapStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },

  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 5,
    marginRight: 6,
  },

  mapStatusText: {
    fontSize: 10,
    fontWeight: '700',
  },

  mapContainer: {
    height: 300,
    width: '100%',
    borderRadius: 20,
    overflow: 'hidden',
  },

  webMap: {
    flex: 1,
    backgroundColor: 'transparent',
  },

  mapLoading: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(10,18,32,0.85)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },

  mapLoadingText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },

  mapHint: {
    fontSize: 10,
    marginTop: 8,
  },

  errorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 10,
    padding: 11,
    marginTop: 10,
    gap: 8,
  },

  errorIcon: {
    fontSize: 16,
  },

  errorText: {
    flex: 1,
    fontSize: 11,
    lineHeight: 16,
  },

  routeCard: {
    padding: 17,
    borderRadius: 19,
    borderWidth: 1,
    marginBottom: 22,
  },

  locationRow: {
    flexDirection: 'row',
    marginTop: 20,
  },

  locationIndicator: {
    width: 22,
    alignItems: 'center',
    marginRight: 12,
    paddingTop: 5,
  },

  originDot: {
    width: 11,
    height: 11,
    borderRadius: 6,
  },

  destinationDot: {
    width: 11,
    height: 11,
    borderRadius: 3,
  },

  locationLine: {
    width: 2,
    height: 42,
    marginVertical: 4,
  },

  locationDetails: {
    flex: 1,
    justifyContent: 'space-between',
    minHeight: 95,
  },

  locationBlock: {
    marginBottom: 17,
  },

  locationLabel: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 5,
  },

  locationName: {
    fontSize: 13,
    fontWeight: '700',
  },

  metricsSection: {
    marginBottom: 22,
  },

  metricsRow: {
    flexDirection: 'row',
    marginTop: 13,
    gap: 9,
  },

  metricCard: {
    flex: 1,
    minHeight: 105,
    borderRadius: 15,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 4,
  },

  metricIcon: {
    fontSize: 17,
    marginBottom: 7,
  },

  metricValue: {
    fontSize: 13,
    fontWeight: '800',
  },

  metricLabel: {
    fontSize: 9,
    marginTop: 4,
  },

  infoCard: {
    flexDirection: 'row',
    padding: 15,
    borderRadius: 17,
    borderWidth: 1,
    marginBottom: 23,
  },

  infoIcon: {
    marginRight: 12,
    paddingTop: 2,
  },

  infoContent: {
    flex: 1,
  },

  infoTitle: {
    fontSize: 13,
    fontWeight: '800',
    marginBottom: 5,
  },

  infoDescription: {
    fontSize: 11,
    lineHeight: 17,
  },

  buttonContainer: {
    gap: 11,
  },

  editButton: {
    height: 49,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  editButtonText: {
    fontSize: 13,
    fontWeight: '800',
  },

  startButton: {
    height: 53,
    borderRadius: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },

  startButtonText: {
    fontSize: 14,
    fontWeight: '900',
  },

  startArrow: {
    fontSize: 21,
    fontWeight: '800',
    marginLeft: 10,
  },

  footerText: {
    textAlign: 'center',
    fontSize: 10,
    marginTop: 18,
  },

  providerText: {
    textAlign: 'center',
    fontSize: 9,
    marginTop: 8,
  },
});