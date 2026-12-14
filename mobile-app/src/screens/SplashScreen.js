
import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  StatusBar,
  TouchableOpacity,
} from 'react-native';

import Svg, {
  Circle,
  Path,
  Line,
} from 'react-native-svg';

const BG = '#070E1D';
const CYAN = '#00D8FF';
const GREEN = '#4AE176';

export default function SplashScreen({ onContinue }) {
  const ring1 = useRef(new Animated.Value(0)).current;
  const ring2 = useRef(new Animated.Value(0)).current;
  const loading = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const createRadarAnimation = (value, delay) => {
      return Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(value, {
            toValue: 1,
            duration: 2600,
            useNativeDriver: true,
          }),
          Animated.timing(value, {
            toValue: 0,
            duration: 0,
            useNativeDriver: true,
          }),
        ])
      );
    };

    const radar1 = createRadarAnimation(ring1, 0);
    const radar2 = createRadarAnimation(ring2, 1300);

    radar1.start();
    radar2.start();

    Animated.loop(
      Animated.timing(loading, {
        toValue: 1,
        duration: 1600,
        useNativeDriver: true,
      })
    ).start();

    return () => {
      radar1.stop();
      radar2.stop();
    };
  }, []);

  const radarStyle = (value) => ({
    transform: [
      {
        scale: value.interpolate({
          inputRange: [0, 1],
          outputRange: [0.78, 1.3],
        }),
      },
    ],
    opacity: value.interpolate({
      inputRange: [0, 0.7, 1],
      outputRange: [0.75, 0.15, 0],
    }),
  });

  const loadingTranslate = loading.interpolate({
    inputRange: [0, 1],
    outputRange: [-130, 260],
  });

  return (
    <TouchableOpacity
      activeOpacity={1}
      style={styles.container}
      onPress={onContinue}
    >
      <StatusBar
        barStyle="light-content"
        backgroundColor={BG}
      />

      {/* Background navigation grid */}
      <Svg
        style={StyleSheet.absoluteFill}
        viewBox="0 0 390 884"
        preserveAspectRatio="xMidYMid slice"
      >
        <Path
          d="M0 160H390 M0 320H390 M0 480H390 M0 640H390 M95 0V884 M195 0V884 M295 0V884"
          stroke="#151B2B"
          strokeWidth="1"
        />

        <Path
          d="M24 760L135 580L195 442L280 240L365 90"
          stroke={CYAN}
          strokeOpacity="0.18"
          strokeWidth="2"
          strokeDasharray="6 6"
        />

        <Path
          d="M350 720L240 540L195 442L100 260"
          stroke={GREEN}
          strokeOpacity="0.12"
          strokeWidth="1.5"
          strokeDasharray="4 6"
        />
      </Svg>

      {/* Top badge */}
      <View style={styles.top}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>
            GNSS-DR SYSTEM v2.4
          </Text>
        </View>
      </View>

      {/* Main logo and branding */}
      <View style={styles.center}>

        <View style={styles.logoContainer}>

          <Animated.View
            style={[
              styles.radarRing,
              radarStyle(ring1),
            ]}
          />

          <Animated.View
            style={[
              styles.radarRing,
              radarStyle(ring2),
            ]}
          />

          <Svg width={208} height={208} viewBox="0 0 208 208">

            <Circle
              cx="104"
              cy="104"
              r="64"
              stroke={CYAN}
              strokeOpacity="0.45"
              strokeWidth="1.5"
              strokeDasharray="5 4"
              fill="none"
            />

            <Circle
              cx="104"
              cy="104"
              r="46"
              fill="#151B2B"
              stroke="#AEECFF"
              strokeOpacity="0.4"
              strokeWidth="1.5"
            />

            <Path
              d="M104 68L127 124L104 112L81 124L104 68Z"
              fill={CYAN}
              fillOpacity="0.25"
              stroke="#AEECFF"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />

            <Circle
              cx="104"
              cy="100"
              r="8"
              fill={GREEN}
              fillOpacity="0.35"
            />

            <Circle
              cx="104"
              cy="100"
              r="4.5"
              fill={GREEN}
            />

          </Svg>
        </View>

        <View style={styles.brand}>
          <Text style={styles.appName}>MAPTRIX</Text>

          <Text style={styles.tagline}>
            Navigate Beyond Signal.
          </Text>
        </View>
      </View>

      {/* Loading indicator */}
      <View style={styles.footer}>

        <View style={styles.progressTrack}>
          <Animated.View
            style={[
              styles.progressBar,
              {
                transform: [
                  { translateX: loadingTranslate },
                ],
              },
            ]}
          />
        </View>

        <View style={styles.statusRow}>
          <View style={styles.greenDot} />

          <Text style={styles.statusText}>
            Initializing GNSS & IMU Sensors
          </Text>
        </View>

      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BG,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 55,
    paddingBottom: 35,
    overflow: 'hidden',
  },

  top: {
    width: '100%',
    alignItems: 'center',
    zIndex: 2,
  },

  badge: {
    backgroundColor: '#191F2F',
    borderWidth: 1,
    borderColor: '#3C494D',
    borderRadius: 30,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },

  badgeText: {
    color: '#AEECFF',
    fontSize: 11,
    letterSpacing: 1,
  },

  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
  },

  logoContainer: {
    width: 208,
    height: 208,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },

  radarRing: {
    position: 'absolute',
    width: 164,
    height: 164,
    borderRadius: 82,
    borderWidth: 1.5,
    borderColor: CYAN,
  },

  brand: {
    alignItems: 'center',
    gap: 8,
  },

  appName: {
    color: '#DCE2F8',
    fontSize: 36,
    fontWeight: '700',
    letterSpacing: 1,
  },

  tagline: {
    color: '#AEECFF',
    fontSize: 16,
    fontWeight: '500',
  },

  footer: {
    width: 260,
    alignItems: 'center',
    gap: 12,
    zIndex: 2,
  },

  progressTrack: {
    width: '100%',
    height: 6,
    borderRadius: 10,
    backgroundColor: '#232A3A',
    overflow: 'hidden',
  },

  progressBar: {
    width: 130,
    height: 6,
    borderRadius: 10,
    backgroundColor: CYAN,
  },

  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  greenDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: GREEN,
  },

  statusText: {
    color: '#BBC9CE',
    fontSize: 11,
  },
});
