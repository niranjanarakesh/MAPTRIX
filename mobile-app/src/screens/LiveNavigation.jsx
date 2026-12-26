
import React, { useEffect, useMemo, useRef, useState } from 'react';

import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  Pressable,
  Alert,
  ActivityIndicator,
  ScrollView,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {triggerTunnelAlert,} from '../services/tunnelAlertService.js';

import {
  Map,
  Camera,
  UserLocation,
  GeoJSONSource,
  Layer,
} from '@maplibre/maplibre-react-native';

import * as Location from 'expo-location';

import {
  Accelerometer,
  Gyroscope,
  Magnetometer,
} from 'expo-sensors';

import Svg, { Path } from 'react-native-svg';

import { useTheme } from '../context/ThemeContext.jsx';

import { fetchTunnelsAlongRoute } from '../services/tunnelDetection.js';

import {
  initializeDeadReckoning,
  updateDeadReckoning,
  getDeadReckoningPosition,
} from '../services/deadReckoningService.js';

import {
  createDummyTunnel,
  createTunnelSafetySession,
  getRemainingSeconds,
  formatCountdown,
} from '../services/tunnelSafetyTest.js';

// --------------------------------------------------
// CONFIGURATION
// --------------------------------------------------

const MAPTILER_KEY = process.env.EXPO_PUBLIC_MAPTILER_KEY;
const JOURNEY_STORAGE_KEY = '@maptrix_journey_history';

const MAP_STYLES = {
  streets: MAPTILER_KEY
    ? `https://api.maptiler.com/maps/streets-v2/style.json?key=${MAPTILER_KEY}`
    : null,

  satellite: MAPTILER_KEY
    ? `https://api.maptiler.com/maps/satellite/style.json?key=${MAPTILER_KEY}`
    : null,

  hybrid: MAPTILER_KEY
    ? `https://api.maptiler.com/maps/hybrid/style.json?key=${MAPTILER_KEY}`
    : null,
};

const DEFAULT_COORDINATES = [76.2673, 9.9312];
const TUNNEL_ALERT_DISTANCE = 300;
const DEMO_WALKING_SPEED_MPS = 1.2;
const DUMMY_TUNNEL_LENGTH_METERS = 120;
const DUMMY_TUNNEL_COUNTDOWN_SECONDS = 30;

// --------------------------------------------------
// HELPER FUNCTIONS
// --------------------------------------------------

function calculateDistance(lat1, lon1, lat2, lon2) {
  const toRadians = value => (value * Math.PI) / 180;
  const earthRadius = 6371000;

  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) ** 2;

  return (
    earthRadius *
    2 *
    Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  );
}

function calculateBearing(start, end) {
  if (!start || !end) return null;

  const toRadians = value => (value * Math.PI) / 180;
  const toDegrees = value => (value * 180) / Math.PI;

  const lat1 = toRadians(start.latitude);
  const lat2 = toRadians(end.latitude);

  const longitudeDifference = toRadians(
    end.longitude - start.longitude
  );

  const y =
    Math.sin(longitudeDifference) * Math.cos(lat2);

  const x =
    Math.cos(lat1) * Math.sin(lat2) -
    Math.sin(lat1) *
      Math.cos(lat2) *
      Math.cos(longitudeDifference);

  return (toDegrees(Math.atan2(y, x)) + 360) % 360;
}

function getRouteHeading(location, routeCoordinates) {
  if (
    !location ||
    !Array.isArray(routeCoordinates) ||
    routeCoordinates.length < 2
  ) {
    return null;
  }

  let nearestIndex = -1;
  let minimumDistance = Infinity;

  routeCoordinates.forEach((point, index) => {
    if (!Array.isArray(point) || point.length < 2) return;

    const distance = calculateDistance(
      location.latitude,
      location.longitude,
      Number(point[0]),
      Number(point[1])
    );

    if (distance < minimumDistance) {
      minimumDistance = distance;
      nearestIndex = index;
    }
  });

  if (nearestIndex < 0) return null;

  const nextIndex = Math.min(
    nearestIndex + 1,
    routeCoordinates.length - 1
  );

  const previousIndex = Math.max(nearestIndex - 1, 0);

  const startPoint =
    nearestIndex < routeCoordinates.length - 1
      ? routeCoordinates[nearestIndex]
      : routeCoordinates[previousIndex];

  const endPoint =
    nearestIndex < routeCoordinates.length - 1
      ? routeCoordinates[nextIndex]
      : routeCoordinates[nearestIndex];

  return calculateBearing(
    {
      latitude: Number(startPoint[0]),
      longitude: Number(startPoint[1]),
    },
    {
      latitude: Number(endPoint[0]),
      longitude: Number(endPoint[1]),
    }
  );
}

function formatDuration(seconds) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;

  if (hours > 0) return `${hours}h ${minutes}m`;
  if (minutes > 0) return `${minutes}m ${remainingSeconds}s`;

  return `${remainingSeconds}s`;
}

function getDistanceToTunnel(location, tunnel) {
  if (!location || !Array.isArray(tunnel?.coordinates)) {
    return Infinity;
  }

  let minimumDistance = Infinity;

  for (const point of tunnel.coordinates) {
    const distance = calculateDistance(
      location.latitude,
      location.longitude,
      point[0],
      point[1]
    );

    minimumDistance = Math.min(minimumDistance, distance);
  }

  return minimumDistance;
}

function createRouteGeoJSON(routeCoordinates) {
  if (
    !Array.isArray(routeCoordinates) ||
    routeCoordinates.length < 2
  ) {
    return null;
  }

  const coordinates = routeCoordinates
    .filter(
      point =>
        Array.isArray(point) &&
        point.length >= 2 &&
        Number.isFinite(Number(point[0])) &&
        Number.isFinite(Number(point[1]))
    )
    .map(([latitude, longitude]) => [
      Number(longitude),
      Number(latitude),
    ]);

  if (coordinates.length < 2) return null;

  return {
    type: 'Feature',
    properties: {},
    geometry: {
      type: 'LineString',
      coordinates,
    },
  };
}

// --------------------------------------------------
// ICON
// --------------------------------------------------

function Icon({ name, color, size = 22 }) {
  const paths = {
    dashboard:
      'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z',

    navigation: 'M12 2L19 21L12 17L5 21Z',

    history:
      'M3 12A9 9 0 1 0 5.6 5.6L3 8M3 3V8H8M12 7V12L16 14',

    person:
      'M20 21A8 8 0 0 0 4 21M12 12A4 4 0 1 0 12 4A4 4 0 0 0 12 12Z',

    location:
      'M12 22S4 14.5 4 9A8 8 0 1 1 20 9C20 14.5 12 22 12 22ZM12 12A3 3 0 1 0 12 6A3 3 0 0 0 12 12Z',

    chevronUp: 'M5 15L12 8L19 15',

    chevronDown: 'M5 9L12 16L19 9',
  };

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d={paths[name] || ''}
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </Svg>
  );
}

// --------------------------------------------------
// SMALL REUSABLE COMPONENTS
// --------------------------------------------------

function TelemetryItem({ value, label, color, mutedColor }) {
  return (
    <View style={styles.telemetryItem}>
      <Text style={[styles.telemetryValue, { color }]}>
        {value}
      </Text>

      <Text style={[styles.telemetryLabel, { color: mutedColor }]}>
        {label}
      </Text>
    </View>
  );
}

function SensorStatus({ title, status, color, colors }) {
  return (
    <View
      style={[
        styles.sensorBox,
        {
          backgroundColor: colors.cardHigh,
          borderColor: colors.border,
        },
      ]}
    >
      <Text style={[styles.sensorTitle, { color: colors.text }]}>
        {title}
      </Text>

      <Text style={[styles.sensorStatus, { color }]}>
        {status}
      </Text>
    </View>
  );
}

function MapStyleSelector({ selectedStyle, onSelect, colors }) {
  const options = [
    { id: 'streets', label: 'Map' },
    { id: 'satellite', label: 'Satellite' },
    { id: 'hybrid', label: 'Hybrid' },
  ];

  return (
    <View
      style={[
        styles.mapStyleSelector,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
        },
      ]}
    >
      {options.map(option => {
        const active = selectedStyle === option.id;

        return (
          <Pressable
            key={option.id}
            onPress={() => onSelect(option.id)}
            style={[
              styles.mapStyleButton,
              active && { backgroundColor: colors.primary },
            ]}
          >
            <Text
              style={[
                styles.mapStyleText,
                { color: active ? '#FFFFFF' : colors.text },
              ]}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function BottomNavItem({ icon, label, active, colors, onPress }) {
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
        size={21}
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
// MAIN SCREEN
// --------------------------------------------------

export default function LiveNavigation({
  navigation,
  route,
  onSOS,
  onDashboard,
  onHistory,
  onProfile,
  onDiagnostics,
}) {
  const { isDark, colors: themeColors } = useTheme();

  const colors = {
    background: themeColors.background,
    surface: themeColors.surface,
    card: isDark ? '#191F2F' : '#FFFFFF',
    cardHigh: themeColors.surfaceSecondary,
    text: themeColors.text,
    muted: themeColors.muted,
    primary: themeColors.primary,
    cyan: isDark ? '#00D8FF' : '#0284C7',
    gps: isDark ? '#4AE176' : '#159B55',
    dr: isDark ? '#FFB690' : '#C76B32',
    red: isDark ? '#DD3739' : '#DC2626',
    border: themeColors.border,
    buttonText: '#FFFFFF',
  };

  const cameraRef = useRef(null);

  // ------------------------------------------------
  // ROUTE INFORMATION
  // ------------------------------------------------

  const routeParams = route?.params || {};

  const origin = routeParams.origin || 'Starting location';
  const destination = routeParams.destination || 'Destination';

  const originCoordinates = routeParams.originCoordinates || null;

  const destinationCoordinates =
    routeParams.destinationCoordinates || null;

  const routeCoordinates = routeParams.routeCoordinates || [];

  const routeGeoJSON = useMemo(
    () => createRouteGeoJSON(routeCoordinates),
    [routeCoordinates]
  );

  const routeDistance = Number(
    routeParams.distanceKm ??
      routeParams.distance ??
      0
  );

  const routeDuration = Number(
    routeParams.durationMinutes ??
      routeParams.duration ??
      0
  );

  const hasRoute = Boolean(routeGeoJSON);

  // ------------------------------------------------
  // BOTTOM CARD EXPANSION
  // ------------------------------------------------

  const [detailsExpanded, setDetailsExpanded] = useState(false);

  const toggleDetails = () => {
    setDetailsExpanded(previous => !previous);
  };

  // ------------------------------------------------
  // GPS
  // ------------------------------------------------

  const [gpsAvailable, setGpsAvailable] = useState(false);
  const [gpsPermission, setGpsPermission] = useState(false);
  const [speed, setSpeed] = useState(0);
  const [accuracy, setAccuracy] = useState(null);
  const [distanceTravelled, setDistanceTravelled] = useState(0);
  const [currentCoordinates, setCurrentCoordinates] = useState(null);

  const lastHeadingRef = useRef(null);
  const lastGpsFixRef = useRef(null);

  // ------------------------------------------------
  // DEAD RECKONING
  // ------------------------------------------------

  const deadReckoningRef = useRef(null);
  const drDistanceRef = useRef(0);

  const [drCoordinates, setDrCoordinates] = useState(null);
  const [drUncertainty, setDrUncertainty] = useState(0);
  const [drDistance, setDrDistance] = useState(0);

  // ------------------------------------------------
  // TUNNEL DETECTION
  // ------------------------------------------------

  const [tunnels, setTunnels] = useState([]);
  const [tunnelLoading, setTunnelLoading] = useState(false);
  const [tunnelStatus, setTunnelStatus] = useState('not_checked');
  const [tunnelError, setTunnelError] = useState('');

  const [simulatedTunnel, setSimulatedTunnel] = useState(false);

  const tunnelRequestRef = useRef(false);

  // ------------------------------------------------
  // DUMMY TUNNEL AND SAFETY TIMER
  // ------------------------------------------------

  const [dummyTunnel, setDummyTunnel] = useState(null);

  // idle | approaching | inside | overdue | exited
  const [testStage, setTestStage] = useState('idle');

  const [safetySession, setSafetySession] = useState(null);

  const [remainingSeconds, setRemainingSeconds] = useState(0);

  const testStageRef = useRef('idle');

  const updateTestStage = stage => {
    testStageRef.current = stage;
    setTestStage(stage);
  };

  const dummyTunnelGeoJSON = useMemo(() => {
    if (!dummyTunnel?.coordinates) return null;

    return createRouteGeoJSON(dummyTunnel.coordinates);
  }, [dummyTunnel]);

  const effectiveGPS = gpsAvailable && !simulatedTunnel;

  const displayCoordinates = simulatedTunnel
    ? drCoordinates || currentCoordinates
    : currentCoordinates;

  const nearestTunnel = useMemo(() => {
    if (!displayCoordinates || tunnels.length === 0) {
      return null;
    }

    const sortedTunnels = tunnels
      .map(tunnel => ({
        ...tunnel,
        distanceFromVehicle: getDistanceToTunnel(
          displayCoordinates,
          tunnel
        ),
      }))
      .sort(
        (a, b) =>
          a.distanceFromVehicle - b.distanceFromVehicle
      );

    return sortedTunnels[0] || null;
  }, [displayCoordinates, tunnels]);

  // ------------------------------------------------
  // MAP
  // ------------------------------------------------

  const [mapLoaded, setMapLoaded] = useState(false);
  const [mapError, setMapError] = useState(false);
  const [selectedMapStyle, setSelectedMapStyle] = useState('streets');

  const activeMapStyle = MAP_STYLES[selectedMapStyle];

  const initialCenter = currentCoordinates
    ? [
        currentCoordinates.longitude,
        currentCoordinates.latitude,
      ]
    : destinationCoordinates
      ? [
          Number(destinationCoordinates.longitude),
          Number(destinationCoordinates.latitude),
        ]
      : originCoordinates
        ? [
            Number(originCoordinates.longitude),
            Number(originCoordinates.latitude),
          ]
        : DEFAULT_COORDINATES;

  // ------------------------------------------------
  // JOURNEY RECORDING
  // ------------------------------------------------

  const [journeyActive, setJourneyActive] = useState(false);
  const [journeyDuration, setJourneyDuration] = useState(0);
  const [savedDistance, setSavedDistance] = useState(0);

  const journeyStartRef = useRef(null);
  const journeyDistanceRef = useRef(0);
  const previousJourneyPositionRef = useRef(null);
  const journeySOSRef = useRef(false);
  const gpsOutageSecondsRef = useRef(0);
  const lastTimerTickRef = useRef(null);
  const journeyActiveRef = useRef(false);

  // ------------------------------------------------
  // SENSORS
  // ------------------------------------------------

  const [accelerometerActive, setAccelerometerActive] = useState(false);
  const [gyroscopeActive, setGyroscopeActive] = useState(false);
  const [magnetometerActive, setMagnetometerActive] = useState(false);

  const [sensorValues, setSensorValues] = useState({
    acceleration: 0,
    rotation: 0,
    magnetic: 0,
  });

  // ------------------------------------------------
  // MAP STYLE CHANGE
  // ------------------------------------------------

  const changeMapStyle = style => {
    if (!MAP_STYLES[style]) {
      Alert.alert(
        'Map unavailable',
        'Please check your MapTiler API key.'
      );
      return;
    }

    setMapLoaded(false);
    setMapError(false);
    setSelectedMapStyle(style);
  };

  // ------------------------------------------------
  // LIVE GPS TRACKING
  // ------------------------------------------------

  useEffect(() => {
    let subscription;
    let mounted = true;

    async function startLocationTracking() {
      try {
        const servicesEnabled =
          await Location.hasServicesEnabledAsync();

        if (!mounted) return;

        if (!servicesEnabled) {
          setGpsAvailable(false);
          return;
        }

        const permission =
          await Location.requestForegroundPermissionsAsync();

        if (!mounted) return;

        if (permission.status !== 'granted') {
          setGpsPermission(false);
          setGpsAvailable(false);
          return;
        }

        setGpsPermission(true);

        subscription = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.High,
            timeInterval: 2000,
            distanceInterval: 1,
          },
          position => {
            if (!mounted) return;

            // Do not overwrite the simulated dead-reckoning
            // position while a tunnel simulation is active.
            if (simulatedTunnel) return;

            const coords = position.coords;

            const newCoordinates = {
              latitude: coords.latitude,
              longitude: coords.longitude,
            };

            setCurrentCoordinates(newCoordinates);

            lastGpsFixRef.current = Date.now();

            if (
              Number.isFinite(coords.heading) &&
              coords.heading >= 0
            ) {
              lastHeadingRef.current = coords.heading;
            }

            setSpeed(
              coords.speed !== null && coords.speed >= 0
                ? coords.speed * 3.6
                : 0
            );

            setAccuracy(coords.accuracy);
            setGpsAvailable(true);

            if (journeyActiveRef.current) {
              const previous =
                previousJourneyPositionRef.current;

              if (previous) {
                const moved = calculateDistance(
                  previous.latitude,
                  previous.longitude,
                  coords.latitude,
                  coords.longitude
                );

                if (moved < 100) {
                  journeyDistanceRef.current += moved;

                  setDistanceTravelled(
                    journeyDistanceRef.current +
                      drDistanceRef.current
                  );
                }
              }

              previousJourneyPositionRef.current =
                newCoordinates;
            }
          }
        );
      } catch (error) {
        console.log('GPS tracking error:', error.message);

        if (mounted) {
          setGpsAvailable(false);
        }
      }
    }

    startLocationTracking();

    return () => {
      mounted = false;
      subscription?.remove();
    };
  }, [simulatedTunnel]);

  // ------------------------------------------------
  // DEAD RECKONING UPDATE LOOP
  // ------------------------------------------------

  useEffect(() => {
    if (!simulatedTunnel || !deadReckoningRef.current) {
      return;
    }

    const interval = setInterval(() => {
      try {
        const routeHeading = getRouteHeading(
          currentCoordinates,
          routeCoordinates
        );

        const heading =
          lastHeadingRef.current !== null
            ? lastHeadingRef.current
            : routeHeading !== null
              ? routeHeading
              : 0;

        const measuredSpeedMps = speed / 3.6;

        const speedMps =
          measuredSpeedMps > 0.5
            ? measuredSpeedMps
            : DEMO_WALKING_SPEED_MPS;

        const previousPosition =
          getDeadReckoningPosition(deadReckoningRef.current);

        const nextState = updateDeadReckoning(
          deadReckoningRef.current,
          {
            speedMps,
            headingDegrees: heading,
            timestamp: Date.now(),
          }
        );

        deadReckoningRef.current = nextState;

        const nextPosition =
          getDeadReckoningPosition(nextState);

        if (
          previousPosition &&
          nextPosition &&
          Number.isFinite(nextPosition.latitude) &&
          Number.isFinite(nextPosition.longitude)
        ) {
          const moved = calculateDistance(
            previousPosition.latitude,
            previousPosition.longitude,
            nextPosition.latitude,
            nextPosition.longitude
          );

          drDistanceRef.current += moved;

          setDrDistance(drDistanceRef.current);

          setDrCoordinates({
            latitude: nextPosition.latitude,
            longitude: nextPosition.longitude,
          });

          setDistanceTravelled(
            journeyDistanceRef.current +
              drDistanceRef.current
          );
        }

        if (
          nextPosition &&
          Number.isFinite(nextPosition.uncertaintyMeters)
        ) {
          setDrUncertainty(nextPosition.uncertaintyMeters);
        }
      } catch (error) {
        console.log(
          'Dead reckoning update error:',
          error.message
        );
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [
    simulatedTunnel,
    currentCoordinates,
    routeCoordinates,
    speed,
  ]);

  // ------------------------------------------------
  // JOURNEY TIMER AND GPS OUTAGE TIME
  // ------------------------------------------------

  useEffect(() => {
    if (!journeyActive) return;

    const timer = setInterval(() => {
      const now = Date.now();

      if (journeyStartRef.current) {
        setJourneyDuration(
          Math.floor(
            (now - journeyStartRef.current) / 1000
          )
        );
      }

      if (lastTimerTickRef.current && !effectiveGPS) {
        gpsOutageSecondsRef.current += Math.floor(
          (now - lastTimerTickRef.current) / 1000
        );
      }

      lastTimerTickRef.current = now;
    }, 1000);

    return () => clearInterval(timer);
  }, [journeyActive, effectiveGPS]);

  // ------------------------------------------------
  // DUMMY TUNNEL COUNTDOWN
  // ------------------------------------------------

  useEffect(() => {
    if (!safetySession || testStage !== 'inside') {
      return;
    }

    const updateCountdown = () => {
      const remaining = getRemainingSeconds(safetySession);

      setRemainingSeconds(remaining);

      if (remaining <= 0) {
        updateTestStage('overdue');
      }
    };

    updateCountdown();

    const interval = setInterval(updateCountdown, 1000);

    return () => clearInterval(interval);
  }, [safetySession, testStage]);

  // ------------------------------------------------
  // MOTION SENSOR TRACKING
  // ------------------------------------------------

  useEffect(() => {
    let mounted = true;

    let accelerometerSubscription;
    let gyroscopeSubscription;
    let magnetometerSubscription;

    async function startSensors() {
      try {
        const [
          accelerometerAvailable,
          gyroscopeAvailable,
          magnetometerAvailable,
        ] = await Promise.all([
          Accelerometer.isAvailableAsync(),
          Gyroscope.isAvailableAsync(),
          Magnetometer.isAvailableAsync(),
        ]);

        if (!mounted) return;

        if (accelerometerAvailable) {
          Accelerometer.setUpdateInterval(500);

          accelerometerSubscription =
            Accelerometer.addListener(data => {
              if (!mounted) return;

              const magnitude = Math.sqrt(
                data.x ** 2 +
                  data.y ** 2 +
                  data.z ** 2
              );

              setSensorValues(previous => ({
                ...previous,
                acceleration: magnitude,
              }));

              setAccelerometerActive(true);
            });
        }

        if (gyroscopeAvailable) {
          Gyroscope.setUpdateInterval(500);

          gyroscopeSubscription =
            Gyroscope.addListener(data => {
              if (!mounted) return;

              const magnitude = Math.sqrt(
                data.x ** 2 +
                  data.y ** 2 +
                  data.z ** 2
              );

              setSensorValues(previous => ({
                ...previous,
                rotation: magnitude,
              }));

              setGyroscopeActive(true);
            });
        }

        if (magnetometerAvailable) {
          Magnetometer.setUpdateInterval(500);

          magnetometerSubscription =
            Magnetometer.addListener(data => {
              if (!mounted) return;

              const magnitude = Math.sqrt(
                data.x ** 2 +
                  data.y ** 2 +
                  data.z ** 2
              );

              setSensorValues(previous => ({
                ...previous,
                magnetic: magnitude,
              }));

              setMagnetometerActive(true);
            });
        }
      } catch (error) {
        console.log('Sensor error:', error.message);
      }
    }

    startSensors();

    return () => {
      mounted = false;

      accelerometerSubscription?.remove();
      gyroscopeSubscription?.remove();
      magnetometerSubscription?.remove();
    };
  }, []);

  // ------------------------------------------------
  // FETCH REAL TUNNEL DATA
  // ------------------------------------------------

  const loadTunnelData = async () => {
    if (!hasRoute) {
      setTunnelStatus('no_route');
      return;
    }

    if (tunnelRequestRef.current) return;

    tunnelRequestRef.current = true;

    setTunnelLoading(true);
    setTunnelStatus('loading');
    setTunnelError('');
    setTunnels([]);

    try {
      console.log(
        'MAPTRIX: Requesting tunnel data from OpenStreetMap...'
      );

      const results =
        await fetchTunnelsAlongRoute(routeCoordinates);

      setTunnels(results);

      if (results.length > 0) {
        setTunnelStatus('found');

        console.log(
          `MAPTRIX: ${results.length} tunnel(s) found along the route.`
        );
      } else {
        setTunnelStatus('none');

        console.log(
          'MAPTRIX: No mapped tunnels found along this route.'
        );
      }
    } catch (error) {
      console.log('Tunnel detection error:', error.message);

      setTunnelError(
        error.message || 'Could not retrieve tunnel data.'
      );

      setTunnelStatus('error');
    } finally {
      setTunnelLoading(false);
      tunnelRequestRef.current = false;
    }
  };

  // ------------------------------------------------
  // EXISTING MANUAL TUNNEL / DEAD RECKONING DEMO
  // ------------------------------------------------

  const toggleTunnelSimulation = () => {
    if (!simulatedTunnel) {
      if (!currentCoordinates) {
        Alert.alert(
          'Location unavailable',
          'Wait until MAPTRIX receives your GPS location before starting the tunnel demonstration.'
        );
        return;
      }

      const routeHeading = getRouteHeading(
        currentCoordinates,
        routeCoordinates
      );

      const heading =
        lastHeadingRef.current !== null
          ? lastHeadingRef.current
          : routeHeading !== null
            ? routeHeading
            : 0;

      const initialSpeedMps =
        speed / 3.6 > 0.5
          ? speed / 3.6
          : DEMO_WALKING_SPEED_MPS;

      try {
        const initialState = initializeDeadReckoning({
          latitude: currentCoordinates.latitude,
          longitude: currentCoordinates.longitude,
          speedMps: initialSpeedMps,
          headingDegrees: heading,
          timestamp: Date.now(),
        });

        deadReckoningRef.current = initialState;
        drDistanceRef.current = 0;

        const initialPosition =
          getDeadReckoningPosition(initialState);

        setDrCoordinates({
          latitude: initialPosition.latitude,
          longitude: initialPosition.longitude,
        });

        setDrDistance(0);

        setDrUncertainty(
          initialPosition.uncertaintyMeters || 0
        );

        setSimulatedTunnel(true);

        Alert.alert(
          'Tunnel simulation started',
          'GPS positioning is now simulated as unavailable. MAPTRIX will estimate your position using dead reckoning.'
        );
      } catch (error) {
        console.log(
          'DR initialization error:',
          error.message
        );

        Alert.alert(
          'Could not start dead reckoning',
          'Please check the deadReckoningService.js file.'
        );
      }
    } else {
      setSimulatedTunnel(false);

      deadReckoningRef.current = null;
      drDistanceRef.current = 0;

      setDrCoordinates(null);
      setDrDistance(0);
      setDrUncertainty(0);

      Alert.alert(
        'Tunnel simulation ended',
        'GPS mode has been restored. Waiting for the next GPS update.'
      );
    }
  };

  // ------------------------------------------------
  // CREATE DUMMY TUNNEL
  // ------------------------------------------------

  const createTestTunnel = () => {
    if (!hasRoute) {
      Alert.alert(
        'Route required',
        'Please select a route in Route Preview before creating the dummy tunnel.'
      );
      return;
    }

    if (journeyActive) {
      Alert.alert(
        'Journey already active',
        'For this test, please end the current journey before creating the dummy tunnel.'
      );
      return;
    }

    if (simulatedTunnel) {
      Alert.alert(
        'Simulation already active',
        'Please exit the current tunnel simulation before creating a dummy tunnel.'
      );
      return;
    }

    try {
      const generatedTunnel = createDummyTunnel(
        routeCoordinates,
        DUMMY_TUNNEL_LENGTH_METERS
      );

      setDummyTunnel(generatedTunnel);
      setSafetySession(null);
      setRemainingSeconds(0);

      updateTestStage('approaching');

      setDetailsExpanded(true);

      cameraRef.current?.easeTo({
        center: [
          generatedTunnel.entrance[1],
          generatedTunnel.entrance[0],
        ],
        zoom: 16,
        duration: 1000,
      });

      Alert.alert(
        'Dummy tunnel created',
        'MAPTRIX has placed a test tunnel around the middle of your selected route. Press Enter Dummy Tunnel to begin the timer test.'
      );
    } catch (error) {
      console.log('Dummy tunnel creation error:', error.message);

      Alert.alert(
        'Could not create dummy tunnel',
        error.message ||
          'Please check your route coordinates and try again.'
      );
    }
  };

  // ------------------------------------------------
  // ENTER DUMMY TUNNEL
  // ------------------------------------------------

  const enterDummyTunnel = () => {
    if (!dummyTunnel) {
      Alert.alert(
        'No dummy tunnel',
        'Create a dummy tunnel first.'
      );
      return;
    }

    if (testStage !== 'approaching') {
      return;
    }

    if (simulatedTunnel) {
      Alert.alert(
        'Simulation already active',
        'Please end the current simulation first.'
      );
      return;
    }

    try {
      const entrance = {
        latitude: dummyTunnel.entrance[0],
        longitude: dummyTunnel.entrance[1],
      };

      const routeHeading = getRouteHeading(
        entrance,
        routeCoordinates
      );

      const heading =
        routeHeading !== null ? routeHeading : 0;

      const initialState = initializeDeadReckoning({
        latitude: entrance.latitude,
        longitude: entrance.longitude,
        speedMps: DEMO_WALKING_SPEED_MPS,
        headingDegrees: heading,
        timestamp: Date.now(),
      });

      deadReckoningRef.current = initialState;
      drDistanceRef.current = 0;

      const initialPosition =
        getDeadReckoningPosition(initialState);

      setDrCoordinates({
        latitude: initialPosition.latitude,
        longitude: initialPosition.longitude,
      });

      setDrDistance(0);

      setDrUncertainty(
        initialPosition.uncertaintyMeters || 0
      );

      const newSession = createTunnelSafetySession(
        dummyTunnel,
        DUMMY_TUNNEL_COUNTDOWN_SECONDS
      );

      setSafetySession(newSession);
      setRemainingSeconds(DUMMY_TUNNEL_COUNTDOWN_SECONDS);

      // The countdown starts at the same time as DR simulation.
      updateTestStage('inside');

      triggerTunnelAlert({
      event: 'entry',
      source: 'dummy',
      tunnelName: 'MAPTRIX Dummy Tunnel',
      location: {
        latitude: entrance.latitude,
        longitude: entrance.longitude,
      },
      uncertainty: initialPosition.uncertaintyMeters || 0,
    }).then(result => {
      console.log('MAPTRIX dummy entry alert:', result.smsStatus);
    });

      // Simulate loss of GPS positioning.
      setSimulatedTunnel(true);

      cameraRef.current?.easeTo({
        center: [
          dummyTunnel.entrance[1],
          dummyTunnel.entrance[0],
        ],
        zoom: 16,
        duration: 800,
      });

      Alert.alert(
        'Entered dummy tunnel',
        'GPS is now simulated as unavailable. Dead reckoning is active and the 30-second safety countdown has started.'
      );
    } catch (error) {
      console.log(
        'Dummy tunnel entry error:',
        error.message
      );

      Alert.alert(
        'Could not enter dummy tunnel',
        'Please check the dead reckoning service and try again.'
      );
    }
  };

  // ------------------------------------------------
  // EXIT DUMMY TUNNEL
  // ------------------------------------------------

  const exitDummyTunnel = () => {
    if (
      testStage !== 'inside' &&
      testStage !== 'overdue'
    ) {
      return;
    }

    setSimulatedTunnel(false);

    deadReckoningRef.current = null;
    drDistanceRef.current = 0;

    setDrCoordinates(null);
    setDrDistance(0);
    setDrUncertainty(0);

    setSafetySession(null);
    setRemainingSeconds(0);

    updateTestStage('exited');
        triggerTunnelAlert({
      event: 'exit',
      source: 'dummy',
      tunnelName: 'MAPTRIX Dummy Tunnel',
      location: drCoordinates || currentCoordinates,
      uncertainty: drUncertainty,
    }).then(result => {
      console.log('MAPTRIX dummy exit alert:', result.smsStatus);
    });

    if (dummyTunnel?.exit) {
      cameraRef.current?.easeTo({
        center: [
          dummyTunnel.exit[1],
          dummyTunnel.exit[0],
        ],
        zoom: 16,
        duration: 800,
      });
    }

    Alert.alert(
      'Dummy tunnel exited',
      'The safety countdown has stopped. MAPTRIX has restored GPS mode. This was a simulated exit; no SMS was sent.'
    );
  };

  // ------------------------------------------------
  // RESET DUMMY TUNNEL TEST
  // ------------------------------------------------

  const resetDummyTunnelTest = () => {
    setSimulatedTunnel(false);

    deadReckoningRef.current = null;
    drDistanceRef.current = 0;

    setDrCoordinates(null);
    setDrDistance(0);
    setDrUncertainty(0);

    setDummyTunnel(null);
    setSafetySession(null);
    setRemainingSeconds(0);

    updateTestStage('idle');

    Alert.alert(
      'Test reset',
      'The dummy tunnel and countdown have been cleared. You can create another test tunnel.'
    );
  };

  // ------------------------------------------------
  // DUMMY TEST BUTTON HANDLER
  // ------------------------------------------------

  const handleDummyTunnelAction = () => {
    if (
      testStage === 'idle' ||
      testStage === 'exited' ||
      testStage === 'overdue'
    ) {
      createTestTunnel();
      return;
    }

    if (testStage === 'approaching') {
      enterDummyTunnel();
      return;
    }

    if (testStage === 'inside') {
      exitDummyTunnel();
    }
  };

  // ------------------------------------------------
  // START JOURNEY
  // ------------------------------------------------

  const startJourney = () => {
    if (!hasRoute) {
      Alert.alert(
        'Route unavailable',
        'Please return to Route Preview and select a valid route before starting navigation.'
      );
      return;
    }

    if (!currentCoordinates) {
      Alert.alert(
        'Location unavailable',
        'Wait until your current GPS location is available.'
      );
      return;
    }

    journeyStartRef.current = Date.now();
    journeyDistanceRef.current = 0;
    drDistanceRef.current = 0;

    previousJourneyPositionRef.current =
      currentCoordinates;

    journeySOSRef.current = false;
    gpsOutageSecondsRef.current = 0;
    lastTimerTickRef.current = Date.now();

    journeyActiveRef.current = true;

    setDistanceTravelled(0);
    setJourneyDuration(0);
    setSavedDistance(0);
    setDrDistance(0);
    setJourneyActive(true);

    loadTunnelData();

    Alert.alert(
      'Journey started',
      'MAPTRIX is recording your journey and checking OpenStreetMap for tunnels along your route.'
    );
  };

  // ------------------------------------------------
  // END JOURNEY AND SAVE
  // ------------------------------------------------

  const endJourney = async () => {
    if (
      !journeyActiveRef.current ||
      !journeyStartRef.current
    ) {
      return;
    }

    const endedAt = Date.now();

    const durationSeconds = Math.floor(
      (endedAt - journeyStartRef.current) / 1000
    );

    const gpsDistanceMeters =
      journeyDistanceRef.current;

    const estimatedDistanceMeters =
      drDistanceRef.current;

    const trip = {
      id: `journey-${endedAt}`,
      title: destination,
      origin,
      destination,
      startedAt: new Date(
        journeyStartRef.current
      ).toISOString(),
      endedAt: new Date(endedAt).toISOString(),
      durationSeconds,
      distanceMeters:
        gpsDistanceMeters + estimatedDistanceMeters,
      gpsDistanceMeters,
      gpsOutageSeconds: gpsOutageSecondsRef.current,
      drDistanceMeters: estimatedDistanceMeters,
      sosSent: journeySOSRef.current,
    };

    try {
      const existingTripsText =
        await AsyncStorage.getItem(JOURNEY_STORAGE_KEY);

      const existingTrips = existingTripsText
        ? JSON.parse(existingTripsText)
        : [];

      const updatedTrips = [trip, ...existingTrips];

      await AsyncStorage.setItem(
        JOURNEY_STORAGE_KEY,
        JSON.stringify(updatedTrips)
      );

      journeyActiveRef.current = false;
      journeyStartRef.current = null;
      previousJourneyPositionRef.current = null;

      setJourneyActive(false);

      const totalDistance =
        gpsDistanceMeters + estimatedDistanceMeters;

      setSavedDistance(totalDistance);
      setDistanceTravelled(totalDistance);

      Alert.alert(
        'Journey saved',
        `Your trip has been saved to Journey History.\n\nTotal distance: ${(totalDistance / 1000).toFixed(2)} km\nGPS distance: ${(gpsDistanceMeters / 1000).toFixed(2)} km\nDR distance: ${estimatedDistanceMeters.toFixed(1)} m\nDuration: ${formatDuration(durationSeconds)}`
      );
    } catch (error) {
      console.log('Journey save error:', error.message);

      Alert.alert(
        'Could not save journey',
        'There was a problem saving this trip. Please try again.'
      );
    }
  };

  // ------------------------------------------------
  // RECENTER MAP
  // ------------------------------------------------

  const handleRecenter = () => {
    if (!displayCoordinates) {
      Alert.alert(
        'Location unavailable',
        'Waiting for your phone GPS location. Please check location permission and GPS settings.'
      );
      return;
    }

    cameraRef.current?.easeTo({
      center: [
        displayCoordinates.longitude,
        displayCoordinates.latitude,
      ],
      zoom: 16,
      duration: 800,
    });
  };

  // ------------------------------------------------
  // SOS
  // ------------------------------------------------

  const handleSOS = () => {
    if (journeyActiveRef.current) {
      journeySOSRef.current = true;
    }

    if (onSOS) {
      onSOS();
      return;
    }

    navigation?.navigate('EmergencySOS');
  };

  // ------------------------------------------------
  // NAVIGATION
  // ------------------------------------------------

  const navigateTo = (screen, callback) => {
    if (callback) {
      callback();
      return;
    }

    navigation?.navigate(screen);
  };

  // ------------------------------------------------
  // DISPLAY VALUES
  // ------------------------------------------------

  const speedDisplay = effectiveGPS
    ? Math.round(speed).toString()
    : simulatedTunnel
      ? `${(DEMO_WALKING_SPEED_MPS * 3.6).toFixed(1)}*`
      : '--';

  const accuracyDisplay =
    effectiveGPS && accuracy !== null
      ? `±${Math.round(accuracy)}m`
      : simulatedTunnel
        ? `±${Math.round(drUncertainty)}m`
        : '--';

  const travelledDisplay = (
    distanceTravelled / 1000
  ).toFixed(2);

  const gpsStatus = effectiveGPS ? 'OK' : 'LOST';

  const tunnelDistanceDisplay = nearestTunnel
    ? nearestTunnel.distanceFromVehicle < 1000
      ? `${Math.round(nearestTunnel.distanceFromVehicle)} m`
      : `${(
          nearestTunnel.distanceFromVehicle / 1000
        ).toFixed(2)} km`
    : '--';

  const dummyTestButtonLabel =
    testStage === 'approaching'
      ? 'Enter Dummy Tunnel'
      : testStage === 'inside'
        ? 'Exit Dummy Tunnel'
        : testStage === 'overdue'
          ? 'Create New Test'
          : testStage === 'exited'
            ? 'Create New Test'
            : 'Create Test Tunnel';

  const dummyTestStatusText =
    testStage === 'approaching'
      ? 'Dummy tunnel created. Ready to enter.'
      : testStage === 'inside'
        ? 'Inside dummy tunnel. Safety timer running.'
        : testStage === 'overdue'
          ? 'Safety countdown overdue. Exit confirmation is pending.'
          : testStage === 'exited'
            ? 'Tunnel exit simulated successfully.'
            : 'Create a dummy tunnel to test the safety countdown.';

  // ------------------------------------------------
  // UI
  // ------------------------------------------------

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

      {/* FULL-SCREEN MAP */}

      <View style={styles.mapArea}>
        {activeMapStyle ? (
          <Map
            key={selectedMapStyle}
            style={StyleSheet.absoluteFill}
            mapStyle={activeMapStyle}
            logo
            attribution
            compass
            compassPosition={{ top: 100, right: 12 }}
            onDidFinishLoadingMap={() => {
              setMapLoaded(true);
              setMapError(false);
            }}
            onDidFailLoadingMap={() => {
              setMapLoaded(false);
              setMapError(true);
            }}
          >
            <Camera
              ref={cameraRef}
              trackUserLocation={
                effectiveGPS && gpsPermission && !simulatedTunnel
                  ? 'heading'
                  : undefined
              }
              initialViewState={{
                center: initialCenter,
                zoom: 13,
              }}
            />

            {effectiveGPS && gpsPermission && (
              <UserLocation
                animated
                accuracy
                heading
                minDisplacement={1}
              />
            )}

            {routeGeoJSON && (
              <GeoJSONSource
                id="maptrix-route-source"
                data={routeGeoJSON}
              >
                <Layer
                  id="maptrix-route-line"
                  type="line"
                  paint={{
                    'line-color': '#168BFF',
                    'line-width': 6,
                    'line-cap': 'round',
                    'line-join': 'round',
                  }}
                />
              </GeoJSONSource>
            )}

            {/* DUMMY TUNNEL MAP LINE */}

            {dummyTunnelGeoJSON && (
              <GeoJSONSource
                id="maptrix-dummy-tunnel-source"
                data={dummyTunnelGeoJSON}
              >
                <Layer
                  id="maptrix-dummy-tunnel-line"
                  type="line"
                  paint={{
                    'line-color': '#F59E0B',
                    'line-width': 9,
                    'line-opacity': 0.95,
                    'line-cap': 'round',
                    'line-join': 'round',
                  }}
                />
              </GeoJSONSource>
            )}
          </Map>
        ) : (
          <View
            style={[
              styles.mapMessage,
              { backgroundColor: colors.background },
            ]}
          >
            <Text
              style={[
                styles.mapMessageTitle,
                { color: colors.text },
              ]}
            >
              MapTiler API key missing
            </Text>

            <Text
              style={[
                styles.mapMessageText,
                { color: colors.muted },
              ]}
            >
              Check EXPO_PUBLIC_MAPTILER_KEY in your .env file.
            </Text>
          </View>
        )}

        {!mapLoaded && activeMapStyle && (
          <View
            style={[
              styles.mapLoading,
              { backgroundColor: colors.card },
            ]}
          >
            <ActivityIndicator color={colors.primary} />

            <Text
              style={[
                styles.mapLoadingText,
                { color: colors.text },
              ]}
            >
              {mapError
                ? 'Map failed to load'
                : 'Loading MAPTRIX map...'}
            </Text>

            {mapError && (
              <Text
                style={[
                  styles.mapLoadingHint,
                  { color: colors.muted },
                ]}
              >
                Check your internet connection and MapTiler API key.
              </Text>
            )}
          </View>
        )}

        {/* TOP FLOATING STATUS */}

        <View style={styles.topFloating}>
          <View
            style={[
              styles.statusCard,
              {
                backgroundColor: colors.card,
                borderColor: effectiveGPS
                  ? colors.gps
                  : colors.dr,
              },
            ]}
          >
            <View
              style={[
                styles.statusDot,
                {
                  backgroundColor: effectiveGPS
                    ? colors.gps
                    : colors.dr,
                },
              ]}
            />

            <View style={styles.statusTextContainer}>
              <Text
                style={[
                  styles.statusTitle,
                  { color: colors.text },
                ]}
              >
                {effectiveGPS
                  ? 'GPS CONNECTED'
                  : simulatedTunnel
                    ? 'DEAD RECKONING ACTIVE'
                    : 'GPS SIGNAL LOST'}
              </Text>

              <Text
                style={[
                  styles.statusSubtitle,
                  { color: colors.muted },
                ]}
              >
                {simulatedTunnel
                  ? `Estimated accuracy ±${Math.round(drUncertainty)} m`
                  : effectiveGPS
                    ? 'Live location tracking'
                    : 'Waiting for GPS signal'}
              </Text>
            </View>
          </View>

          {/* ORIGINAL MANUAL DR DEMO */}

          <Pressable
            onPress={toggleTunnelSimulation}
            style={[
              styles.demoButton,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
              },
            ]}
          >
            <Text
              style={[
                styles.demoButtonText,
                { color: colors.dr },
              ]}
            >
              {simulatedTunnel
                ? 'Exit DR Demo'
                : 'Simulate GPS Loss'}
            </Text>
          </Pressable>
        </View>

        {/* MAP STYLE CONTROL */}

        <View style={styles.mapStyleFloating}>
          <MapStyleSelector
            selectedStyle={selectedMapStyle}
            onSelect={changeMapStyle}
            colors={colors}
          />
        </View>

        {/* FLOATING SOS AND RECENTER */}

        <View style={styles.floatingControls}>
          <Pressable
            onPress={handleSOS}
            style={[
              styles.sosButton,
              { backgroundColor: colors.red },
            ]}
          >
            <Text style={styles.sosText}>SOS</Text>
          </Pressable>

          <Pressable
            onPress={handleRecenter}
            style={[
              styles.recenterButton,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
              },
            ]}
          >
            <Icon
              name="location"
              color={colors.primary}
              size={23}
            />
          </Pressable>
        </View>

        {/* SINGLE EXPANDABLE BOTTOM CARD */}

        <View
          style={[
            styles.bottomCard,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
            },
          ]}
        >
          {/* CARD HANDLE AND EXPAND BUTTON */}

          <Pressable
            onPress={toggleDetails}
            style={styles.expandHeader}
          >
            <View
              style={[
                styles.dragHandle,
                { backgroundColor: colors.border },
              ]}
            />

            <View style={styles.expandHeaderRow}>
              <View style={styles.expandHeaderLeft}>
                <Text
                  style={[
                    styles.bottomCardHeading,
                    { color: colors.text },
                  ]}
                >
                  {journeyActive
                    ? 'Your journey'
                    : 'Your route'}
                </Text>

                <Text
                  style={[
                    styles.bottomCardSubheading,
                    { color: colors.muted },
                  ]}
                  numberOfLines={1}
                >
                  {journeyActive
                    ? `In progress · ${formatDuration(journeyDuration)}`
                    : `${origin}  →  ${destination}`}
                </Text>
              </View>

              <View style={styles.expandHeaderRight}>
                <Text
                  style={[
                    styles.expandLabel,
                    { color: colors.primary },
                  ]}
                >
                  {detailsExpanded ? 'Less' : 'Details'}
                </Text>

                <Icon
                  name={
                    detailsExpanded
                      ? 'chevronDown'
                      : 'chevronUp'
                  }
                  color={colors.primary}
                  size={20}
                />
              </View>
            </View>
          </Pressable>

          {/* ESSENTIAL ROUTE INFORMATION */}

          <View style={styles.routeSummaryRow}>
            <View style={styles.routeSummaryItem}>
              <Text
                style={[
                  styles.routeSummaryLabel,
                  { color: colors.muted },
                ]}
              >
                DISTANCE
              </Text>

              <Text
                style={[
                  styles.routeSummaryValue,
                  { color: colors.text },
                ]}
              >
                {routeDistance > 0
                  ? `${routeDistance.toFixed(1)} km`
                  : hasRoute
                    ? 'Ready'
                    : '--'}
              </Text>
            </View>

            <View
              style={[
                styles.summaryDivider,
                { backgroundColor: colors.border },
              ]}
            />

            <View style={styles.routeSummaryItem}>
              <Text
                style={[
                  styles.routeSummaryLabel,
                  { color: colors.muted },
                ]}
              >
                EST. TIME
              </Text>

              <Text
                style={[
                  styles.routeSummaryValue,
                  { color: colors.text },
                ]}
              >
                {routeDuration > 0
                  ? `${Math.round(routeDuration)} min`
                  : '--'}
              </Text>
            </View>

            <View
              style={[
                styles.summaryDivider,
                { backgroundColor: colors.border },
              ]}
            />

            <View style={styles.routeSummaryItem}>
              <Text
                style={[
                  styles.routeSummaryLabel,
                  { color: colors.muted },
                ]}
              >
                TRAVELLED
              </Text>

              <Text
                style={[
                  styles.routeSummaryValue,
                  { color: colors.primary },
                ]}
              >
                {travelledDisplay} km
              </Text>
            </View>
          </View>

          {/* START / END JOURNEY */}

          <Pressable
            onPress={
              journeyActive ? endJourney : startJourney
            }
            style={[
              styles.journeyButton,
              {
                backgroundColor: journeyActive
                  ? colors.red
                  : colors.primary,
              },
            ]}
          >
            <Text style={styles.journeyButtonText}>
              {journeyActive
                ? 'End Journey'
                : 'Start Navigation'}
            </Text>
          </Pressable>

          {/* EXPANDABLE DETAILS */}

          {detailsExpanded && (
            <ScrollView
              style={styles.expandedContent}
              contentContainerStyle={styles.expandedContentInner}
              showsVerticalScrollIndicator={false}
              nestedScrollEnabled
            >
              {/* ROUTE DETAILS */}

              <View
                style={[
                  styles.detailSection,
                  { borderColor: colors.border },
                ]}
              >
                <Text
                  style={[
                    styles.sectionTitle,
                    { color: colors.text },
                  ]}
                >
                  Route details
                </Text>

                <View style={styles.routePointRow}>
                  <View
                    style={[
                      styles.routePointDot,
                      { backgroundColor: colors.gps },
                    ]}
                  />

                  <View style={styles.routePointText}>
                    <Text
                      style={[
                        styles.detailLabel,
                        { color: colors.muted },
                      ]}
                    >
                      FROM
                    </Text>

                    <Text
                      style={[
                        styles.detailValue,
                        { color: colors.text },
                      ]}
                    >
                      {origin}
                    </Text>
                  </View>
                </View>

                <View style={styles.routePointRow}>
                  <View
                    style={[
                      styles.routePointDot,
                      { backgroundColor: colors.red },
                    ]}
                  />

                  <View style={styles.routePointText}>
                    <Text
                      style={[
                        styles.detailLabel,
                        { color: colors.muted },
                      ]}
                    >
                      DESTINATION
                    </Text>

                    <Text
                      style={[
                        styles.detailValue,
                        { color: colors.text },
                      ]}
                    >
                      {destination}
                    </Text>
                  </View>
                </View>

                {!hasRoute && (
                  <Text
                    style={[
                      styles.warningText,
                      { color: colors.dr },
                    ]}
                  >
                    Route details were not received. Return to Route Preview.
                  </Text>
                )}
              </View>

              {/* CURRENT LOCATION */}

              <View
                style={[
                  styles.detailSection,
                  { borderColor: colors.border },
                ]}
              >
                <Text
                  style={[
                    styles.sectionTitle,
                    { color: colors.text },
                  ]}
                >
                  Current location
                </Text>

                <Text
                  style={[
                    styles.coordinateText,
                    { color: colors.primary },
                  ]}
                >
                  {displayCoordinates
                    ? `${displayCoordinates.latitude.toFixed(6)}, ${displayCoordinates.longitude.toFixed(6)}`
                    : 'Waiting for GPS location...'}
                </Text>

                {simulatedTunnel && (
                  <Text
                    style={[
                      styles.warningText,
                      { color: colors.dr },
                    ]}
                  >
                    Approximate dead reckoning position. Uncertainty: ±
                    {Math.round(drUncertainty)} m.
                  </Text>
                )}

                {!gpsPermission && (
                  <Text
                    style={[
                      styles.warningText,
                      { color: colors.dr },
                    ]}
                  >
                    Location permission is required for live GPS tracking.
                  </Text>
                )}
              </View>

              {/* TELEMETRY */}

              <View
                style={[
                  styles.detailSection,
                  { borderColor: colors.border },
                ]}
              >
                <Text
                  style={[
                    styles.sectionTitle,
                    { color: colors.text },
                  ]}
                >
                  Live telemetry
                </Text>

                <View style={styles.telemetryCard}>
                  <TelemetryItem
                    value={speedDisplay}
                    label={
                      simulatedTunnel
                        ? 'km/h · demo'
                        : 'km/h'
                    }
                    color={colors.primary}
                    mutedColor={colors.muted}
                  />

                  <View
                    style={[
                      styles.telemetryDivider,
                      { backgroundColor: colors.border },
                    ]}
                  />

                  <TelemetryItem
                    value={travelledDisplay}
                    label="km travelled"
                    color={colors.text}
                    mutedColor={colors.muted}
                  />

                  <View
                    style={[
                      styles.telemetryDivider,
                      { backgroundColor: colors.border },
                    ]}
                  />

                  <TelemetryItem
                    value={accuracyDisplay}
                    label={
                      simulatedTunnel
                        ? 'DR uncertainty'
                        : 'GPS accuracy'
                    }
                    color={
                      simulatedTunnel
                        ? colors.dr
                        : colors.gps
                    }
                    mutedColor={colors.muted}
                  />
                </View>

                {simulatedTunnel && (
                  <Text
                    style={[
                      styles.warningText,
                      { color: colors.dr },
                    ]}
                  >
                    *Demo speed is assumed when GPS speed is unavailable. This is not a sensor-measured walking speed.
                  </Text>
                )}
              </View>

              {/* DUMMY TUNNEL SAFETY TEST */}

              <View
                style={[
                  styles.detailSection,
                  {
                    borderColor:
                      testStage === 'overdue'
                        ? colors.red
                        : colors.border,
                  },
                ]}
              >
                <View style={styles.sectionHeaderRow}>
                  <Text
                    style={[
                      styles.sectionTitle,
                      { color: colors.text },
                    ]}
                  >
                    Dummy Tunnel Safety Test
                  </Text>

                  <View
                    style={[
                      styles.testBadge,
                      {
                        backgroundColor:
                          testStage === 'inside'
                            ? 'rgba(21,155,85,0.13)'
                            : testStage === 'overdue'
                              ? 'rgba(220,38,38,0.13)'
                              : 'rgba(128,128,128,0.12)',
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.testBadgeText,
                        {
                          color:
                            testStage === 'inside'
                              ? colors.gps
                              : testStage === 'overdue'
                                ? colors.red
                                : colors.muted,
                        },
                      ]}
                    >
                      {testStage === 'inside'
                        ? 'ACTIVE'
                        : testStage === 'overdue'
                          ? 'OVERDUE'
                          : testStage === 'approaching'
                            ? 'READY'
                            : testStage === 'exited'
                              ? 'COMPLETED'
                              : 'TEST MODE'}
                    </Text>
                  </View>
                </View>

                <Text
                  style={[
                    styles.detailDescription,
                    { color: colors.muted },
                  ]}
                >
                  {dummyTestStatusText}
                </Text>

                {dummyTunnel && (
                  <>
                    <Text
                      style={[
                        styles.tunnelName,
                        { color: colors.primary },
                      ]}
                    >
                      {dummyTunnel.name}
                    </Text>

                    <Text
                      style={[
                        styles.detailDescription,
                        { color: colors.muted },
                      ]}
                    >
                      Simulated length: {dummyTunnel.lengthMeters} m
                    </Text>
                  </>
                )}

                {(testStage === 'inside' ||
                  testStage === 'overdue') && (
                  <View
                    style={[
                      styles.countdownCard,
                      {
                        backgroundColor:
                          testStage === 'overdue'
                            ? 'rgba(220,38,38,0.10)'
                            : 'rgba(21,155,85,0.10)',
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.countdownLabel,
                        {
                          color:
                            testStage === 'overdue'
                              ? colors.red
                              : colors.gps,
                        },
                      ]}
                    >
                      {testStage === 'overdue'
                        ? 'SAFETY CONFIRMATION OVERDUE'
                        : 'EXPECTED TUNNEL EXIT'}
                    </Text>

                    <Text
                      style={[
                        styles.countdownValue,
                        {
                          color:
                            testStage === 'overdue'
                              ? colors.red
                              : colors.gps,
                        },
                      ]}
                    >
                      {formatCountdown(remainingSeconds)}
                    </Text>

                    <Text
                      style={[
                        styles.countdownHint,
                        { color: colors.muted },
                      ]}
                    >
                      {testStage === 'overdue'
                        ? 'No exit confirmation was registered before the timer expired.'
                        : 'The timer is based on elapsed real time.'}
                    </Text>
                  </View>
                )}

                <Pressable
                  onPress={handleDummyTunnelAction}
                  disabled={
                    testStage === 'inside' ||
                    (testStage === 'approaching' &&
                      !dummyTunnel)
                  }
                  style={[
                    styles.testActionButton,
                    {
                      backgroundColor:
                        testStage === 'inside'
                          ? colors.gps
                          : testStage === 'approaching'
                            ? colors.primary
                            : colors.cyan,
                      opacity:
                        testStage === 'inside' ? 1 : 1,
                    },
                  ]}
                >
                  <Text style={styles.testActionText}>
                    {dummyTestButtonLabel}
                  </Text>
                </Pressable>

                {testStage === 'inside' && (
                  <Pressable
                    onPress={exitDummyTunnel}
                    style={[
                      styles.testActionButton,
                      { backgroundColor: colors.gps },
                    ]}
                  >
                    <Text style={styles.testActionText}>
                      Confirm Tunnel Exit
                    </Text>
                  </Pressable>
                )}

                {testStage !== 'idle' && (
                  <Pressable
                    onPress={resetDummyTunnelTest}
                    style={[
                      styles.resetTestButton,
                      { borderColor: colors.border },
                    ]}
                  >
                    <Text
                      style={[
                        styles.resetTestText,
                        { color: colors.muted },
                      ]}
                    >
                      Reset Test
                    </Text>
                  </Pressable>
                )}

                <Text
                  style={[
                    styles.testDisclaimer,
                    { color: colors.muted },
                  ]}
                >
                  Test mode only. This simulation does not send SMS or contact emergency contacts.
                </Text>
              </View>

              {/* REAL MAPPED TUNNEL DETECTION */}

              <View
                style={[
                  styles.detailSection,
                  { borderColor: colors.border },
                ]}
              >
                <View style={styles.sectionHeaderRow}>
                  <Text
                    style={[
                      styles.sectionTitle,
                      { color: colors.text },
                    ]}
                  >
                    Mapped tunnel detection
                  </Text>

                  {tunnelLoading && (
                    <ActivityIndicator
                      size="small"
                      color={colors.primary}
                    />
                  )}
                </View>

                {tunnelStatus === 'not_checked' && (
                  <Text
                    style={[
                      styles.detailDescription,
                      { color: colors.muted },
                    ]}
                  >
                    Start your journey to check OpenStreetMap for tunnels along your route.
                  </Text>
                )}

                {tunnelStatus === 'loading' && (
                  <Text
                    style={[
                      styles.detailDescription,
                      { color: colors.muted },
                    ]}
                  >
                    Searching OpenStreetMap tunnel data...
                  </Text>
                )}

                {tunnelStatus === 'found' && nearestTunnel && (
                  <>
                    <Text
                      style={[
                        styles.tunnelName,
                        { color: colors.primary },
                      ]}
                    >
                      {nearestTunnel.name}
                    </Text>

                    <View style={styles.tunnelDistanceRow}>
                      <Text
                        style={[
                          styles.detailDescription,
                          { color: colors.muted },
                        ]}
                      >
                        Distance from your location
                      </Text>

                      <Text
                        style={[
                          styles.tunnelDistance,
                          { color: colors.primary },
                        ]}
                      >
                        {tunnelDistanceDisplay}
                      </Text>
                    </View>

                    <Text
                      style={[
                        styles.detailDescription,
                        { color: colors.muted },
                      ]}
                    >
                      {tunnels.length} mapped tunnel section(s) found along your route.
                    </Text>

                    {nearestTunnel.distanceFromVehicle <=
                      TUNNEL_ALERT_DISTANCE && (
                      <Text
                        style={[
                          styles.warningText,
                          { color: colors.dr },
                        ]}
                      >
                        You are within 300 metres of a mapped tunnel section.
                      </Text>
                    )}
                  </>
                )}

                {tunnelStatus === 'found' && !nearestTunnel && (
                  <Text
                    style={[
                      styles.detailDescription,
                      { color: colors.muted },
                    ]}
                  >
                    Tunnel data found. Waiting for your location.
                  </Text>
                )}

                {tunnelStatus === 'none' && (
                  <Text
                    style={[
                      styles.detailDescription,
                      { color: colors.muted },
                    ]}
                  >
                    No mapped tunnels were found along this route. This does not guarantee that the route has no tunnels.
                  </Text>
                )}

                {tunnelStatus === 'error' && (
                  <Text
                    style={[
                      styles.warningText,
                      { color: colors.dr },
                    ]}
                  >
                    Could not retrieve tunnel data: {tunnelError}
                  </Text>
                )}
              </View>

              {/* SENSOR STATUS */}

              <View
                style={[
                  styles.detailSection,
                  { borderColor: colors.border },
                ]}
              >
                <View style={styles.sectionHeaderRow}>
                  <Text
                    style={[
                      styles.sectionTitle,
                      { color: colors.text },
                    ]}
                  >
                    Sensor status
                  </Text>

                  <Pressable
                    onPress={() =>
                      navigateTo(
                        'PermissionsSensorStatus',
                        onDiagnostics
                      )
                    }
                  >
                    <Text
                      style={[
                        styles.diagnosticsText,
                        { color: colors.primary },
                      ]}
                    >
                      Diagnostics
                    </Text>
                  </Pressable>
                </View>

                <View style={styles.sensorGrid}>
                  <SensorStatus
                    title="GPS"
                    status={gpsStatus}
                    color={
                      effectiveGPS
                        ? colors.gps
                        : colors.dr
                    }
                    colors={colors}
                  />

                  <SensorStatus
                    title="Accel"
                    status={
                      accelerometerActive
                        ? 'ACTIVE'
                        : 'UNAVAILABLE'
                    }
                    color={
                      accelerometerActive
                        ? colors.gps
                        : colors.muted
                    }
                    colors={colors}
                  />

                  <SensorStatus
                    title="Gyro"
                    status={
                      gyroscopeActive
                        ? 'ACTIVE'
                        : 'UNAVAILABLE'
                    }
                    color={
                      gyroscopeActive
                        ? colors.gps
                        : colors.muted
                    }
                    colors={colors}
                  />

                  <SensorStatus
                    title="Mag"
                    status={
                      magnetometerActive
                        ? 'ACTIVE'
                        : 'UNAVAILABLE'
                    }
                    color={
                      magnetometerActive
                        ? colors.gps
                        : colors.muted
                    }
                    colors={colors}
                  />
                </View>

                <Text
                  style={[
                    styles.sensorNote,
                    { color: colors.muted },
                  ]}
                >
                  Acceleration: {sensorValues.acceleration.toFixed(2)} m/s²
                  {'  '}| Gyro: {sensorValues.rotation.toFixed(2)} rad/s
                  {'  '}| Mag: {sensorValues.magnetic.toFixed(1)} μT
                </Text>
              </View>
            </ScrollView>
          )}
        </View>
      </View>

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
          onPress={() => {}}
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

// --------------------------------------------------
// STYLES
// --------------------------------------------------

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  mapArea: {
    flex: 1,
    position: 'relative',
    overflow: 'hidden',
  },

  mapMessage: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 25,
  },

  mapMessageTitle: {
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 8,
  },

  mapMessageText: {
    fontSize: 12,
    textAlign: 'center',
  },

  mapLoading: {
    position: 'absolute',
    top: '40%',
    alignSelf: 'center',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 9,
    zIndex: 2,
  },

  mapLoadingText: {
    fontSize: 12,
    fontWeight: '600',
  },

  mapLoadingHint: {
    fontSize: 10,
    textAlign: 'center',
  },

  // TOP STATUS

  topFloating: {
    position: 'absolute',
    top: 10,
    left: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    zIndex: 3,
  },

  statusCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
    gap: 9,
    elevation: 4,
  },

  statusDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },

  statusTextContainer: {
    flex: 1,
    gap: 3,
  },

  statusTitle: {
    fontSize: 10,
    fontWeight: '800',
  },

  statusSubtitle: {
    fontSize: 9,
  },

  demoButton: {
    paddingHorizontal: 11,
    paddingVertical: 11,
    borderRadius: 14,
    borderWidth: 1,
    elevation: 4,
  },

  demoButtonText: {
    fontSize: 9,
    fontWeight: '700',
  },

  // MAP STYLE

  mapStyleFloating: {
    position: 'absolute',
    top: 70,
    left: 12,
    zIndex: 2,
  },

  mapStyleSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 22,
    borderWidth: 1,
    padding: 3,
    gap: 3,
    elevation: 4,
  },

  mapStyleButton: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },

  mapStyleText: {
    fontSize: 9,
    fontWeight: '700',
  },

  // FLOATING BUTTONS

  floatingControls: {
    position: 'absolute',
    right: 13,
    bottom: 245,
    gap: 10,
    zIndex: 3,
  },

  sosButton: {
    width: 48,
    height: 48,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 5,
  },

  sosText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },

  recenterButton: {
    width: 46,
    height: 46,
    borderRadius: 25,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 5,
  },

  // SINGLE BOTTOM CARD

  bottomCard: {
    position: 'absolute',
    left: 8,
    right: 8,
    bottom: 8,
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 13,
    paddingBottom: 12,
    paddingTop: 7,
    elevation: 8,
    shadowColor: '#000000',
    shadowOpacity: 0.15,
    shadowRadius: 8,
    shadowOffset: {
      width: 0,
      height: 3,
    },
    zIndex: 4,
  },

  expandHeader: {
    paddingBottom: 9,
  },

  dragHandle: {
    width: 38,
    height: 4,
    borderRadius: 3,
    alignSelf: 'center',
    marginBottom: 10,
  },

  expandHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  expandHeaderLeft: {
    flex: 1,
    gap: 3,
  },

  bottomCardHeading: {
    fontSize: 15,
    fontWeight: '800',
  },

  bottomCardSubheading: {
    fontSize: 10,
  },

  expandHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingLeft: 8,
  },

  expandLabel: {
    fontSize: 10,
    fontWeight: '700',
  },

  // ROUTE SUMMARY

  routeSummaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: 10,
    marginBottom: 10,
    borderRadius: 12,
    backgroundColor: 'rgba(128,128,128,0.07)',
  },

  routeSummaryItem: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },

  routeSummaryLabel: {
    fontSize: 8,
    fontWeight: '700',
  },

  routeSummaryValue: {
    fontSize: 13,
    fontWeight: '800',
  },

  summaryDivider: {
    width: 1,
    height: 27,
  },

  // JOURNEY BUTTON

  journeyButton: {
    width: '100%',
    minHeight: 45,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },

  journeyButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },

  // EXPANDED CONTENT

  expandedContent: {
    maxHeight: 340,
    marginTop: 10,
  },

  expandedContentInner: {
    paddingBottom: 5,
    gap: 10,
  },

  detailSection: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 11,
    gap: 9,
  },

  sectionTitle: {
    fontSize: 12,
    fontWeight: '800',
  },

  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  routePointRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },

  routePointDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },

  routePointText: {
    flex: 1,
    gap: 2,
  },

  detailLabel: {
    fontSize: 8,
    fontWeight: '700',
  },

  detailValue: {
    fontSize: 11,
    fontWeight: '600',
  },

  coordinateText: {
    fontSize: 11,
    fontFamily: 'monospace',
  },

  detailDescription: {
    fontSize: 10,
    lineHeight: 15,
  },

  warningText: {
    fontSize: 9,
    lineHeight: 14,
    fontWeight: '600',
  },

  // TELEMETRY

  telemetryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 10,
    paddingVertical: 10,
    backgroundColor: 'rgba(128,128,128,0.07)',
  },

  telemetryItem: {
    flex: 1,
    alignItems: 'center',
    gap: 3,
  },

  telemetryValue: {
    fontSize: 20,
    fontWeight: '800',
  },

  telemetryLabel: {
    fontSize: 8,
  },

  telemetryDivider: {
    width: 1,
    height: 30,
  },

  // TUNNEL DETAILS

  tunnelName: {
    fontSize: 12,
    fontWeight: '800',
  },

  tunnelDistanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 5,
  },

  tunnelDistance: {
    fontSize: 14,
    fontWeight: '800',
  },

  // DUMMY TUNNEL TEST

  testBadge: {
    borderRadius: 20,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },

  testBadgeText: {
    fontSize: 8,
    fontWeight: '800',
  },

  countdownCard: {
    borderRadius: 11,
    padding: 12,
    alignItems: 'center',
    gap: 5,
  },

  countdownLabel: {
    fontSize: 9,
    fontWeight: '800',
    textAlign: 'center',
  },

  countdownValue: {
    fontSize: 36,
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
  },

  countdownHint: {
    fontSize: 9,
    lineHeight: 14,
    textAlign: 'center',
  },

  testActionButton: {
    minHeight: 42,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },

  testActionText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },

  resetTestButton: {
    minHeight: 36,
    borderWidth: 1,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },

  resetTestText: {
    fontSize: 10,
    fontWeight: '700',
  },

  testDisclaimer: {
    fontSize: 9,
    lineHeight: 14,
    textAlign: 'center',
  },

  // SENSOR DETAILS

  diagnosticsText: {
    fontSize: 10,
    fontWeight: '700',
  },

  sensorGrid: {
    flexDirection: 'row',
    gap: 5,
  },

  sensorBox: {
    flex: 1,
    minWidth: 0,
    paddingVertical: 8,
    paddingHorizontal: 2,
    alignItems: 'center',
    borderRadius: 7,
    borderWidth: 1,
    gap: 4,
  },

  sensorTitle: {
    fontSize: 9,
    fontWeight: '700',
  },

  sensorStatus: {
    fontSize: 8,
    fontWeight: '800',
  },

  sensorNote: {
    fontSize: 8,
    lineHeight: 13,
  },

  // BOTTOM NAVIGATION

  bottomNav: {
    minHeight: 64,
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