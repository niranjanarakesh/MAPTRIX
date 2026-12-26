
import React, { useEffect, useRef, useState } from 'react';

import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  Pressable,
  Animated,
  Easing,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import Svg, {
  Circle,
  Path,
  G,
} from 'react-native-svg';

import { useTheme } from '../context/ThemeContext.jsx';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

function RadarEmblem({ colors }) {
  const rotation = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const rotateAnimation = Animated.loop(
      Animated.timing(rotation, {
        toValue: 1,
        duration: 9000,
        easing: Easing.linear,
        useNativeDriver: false,
      })
    );

    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 1600,
          useNativeDriver: false,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 1600,
          useNativeDriver: false,
        }),
      ])
    );

    rotateAnimation.start();
    pulseAnimation.start();

    return () => {
      rotateAnimation.stop();
      pulseAnimation.stop();
    };
  }, []);

  const rotate = rotation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const ringOpacity = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.25, 0.85],
  });

  return (
    <View style={styles.emblemContainer}>
      <Svg width="250" height="250" viewBox="0 0 250 250">
        <Circle
          cx="125"
          cy="125"
          r="105"
          stroke={colors.border}
          strokeWidth="1"
          fill="none"
          strokeDasharray="4 7"
        />

        <Circle
          cx="125"
          cy="125"
          r="82"
          stroke={colors.blue}
          strokeWidth="1.5"
          fill="none"
          opacity="0.5"
        />

        <Circle
          cx="125"
          cy="125"
          r="55"
          stroke={colors.cyan}
          strokeWidth="1"
          fill="none"
          opacity="0.5"
        />

        <Circle
          cx="125"
          cy="125"
          r="28"
          stroke={colors.blue}
          strokeWidth="1"
          fill="none"
        />

        <G rotation="35" origin="125, 125">
          <Path
            d="M125 20 L125 230"
            stroke={colors.blue}
            strokeWidth="1"
            strokeDasharray="4 6"
            opacity="0.5"
          />
        </G>

        <Path
          d="M125 45 L125 205"
          stroke={colors.border}
          strokeWidth="1"
        />

        <Path
          d="M45 125 L205 125"
          stroke={colors.border}
          strokeWidth="1"
        />

        <Circle
          cx="125"
          cy="125"
          r="7"
          fill={colors.green}
        />

        <Circle
          cx="125"
          cy="125"
          r="12"
          stroke={colors.green}
          strokeWidth="1"
          fill="none"
          opacity="0.5"
        />

        <Path
          d="M125 75 L137 135 L125 126 L113 135 Z"
          fill={colors.cyan}
        />

        <Circle
          cx="125"
          cy="22"
          r="4"
          fill={colors.green}
        />
      </Svg>

      <Animated.View
        style={[
          styles.orbit,
          {
            borderColor: colors.blue,
            opacity: ringOpacity,
            transform: [{ rotate }],
          },
        ]}
      />

      <View
        style={[
          styles.radarCore,
          { backgroundColor: colors.surface },
        ]}
      >
        <Text style={{ color: colors.cyan, fontSize: 22 }}>
          ✦
        </Text>
      </View>
    </View>
  );
}

export default function SplashScreen({ navigation, onContinue }) {
  const { isDark, colors: themeColors } = useTheme();

  const [progress, setProgress] = useState(0);

  const colors = {
    background: themeColors.background,
    surface: themeColors.surface,
    surfaceLight: themeColors.surfaceSecondary,
    text: themeColors.text,
    muted: themeColors.muted,
    cyan: isDark ? '#AEECFF' : '#087DAB',
    blue: themeColors.primary,
    green: isDark ? '#4AE176' : '#159B55',
    border: themeColors.border,
  };

  useEffect(() => {
    let current = 0;

    const interval = setInterval(() => {
      current += 2;
      setProgress(Math.min(current, 100));

      if (current >= 100) {
        clearInterval(interval);
      }
    }, 70);

    return () => clearInterval(interval);
  }, []);

  const handleContinue = () => {
    if (onContinue) {
      onContinue();
    } else {
      navigation.navigate('Welcome');
    }
  };

  return (
    <SafeAreaView
      style={[
        styles.container,
        { backgroundColor: colors.background },
      ]}
      edges={['top', 'bottom']}
    >
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={colors.background}
      />

      <View style={styles.topBar}>
        <View
          style={[
            styles.systemBadge,
            { backgroundColor: colors.surface },
          ]}
        >
          <View
            style={[
              styles.statusDot,
              { backgroundColor: colors.green },
            ]}
          />

          <Text style={[styles.badgeText, { color: colors.muted }]}>
            GNSS-DR SYSTEM V2.4
          </Text>
        </View>
      </View>

      <Pressable
        style={styles.mainContent}
        onPress={handleContinue}
      >
        <RadarEmblem colors={colors} />

        <Text style={[styles.brandName, { color: colors.text }]}>
          MAPTRIX
        </Text>

        <Text style={[styles.tagline, { color: colors.cyan }]}>
          Navigate Beyond Signal.
        </Text>

        <View style={styles.progressSection}>
          <View
            style={[
              styles.progressTrack,
              { backgroundColor: colors.surfaceLight },
            ]}
          >
            <View
              style={[
                styles.progressFill,
                {
                  width: `${progress}%`,
                  backgroundColor: colors.blue,
                },
              ]}
            />
          </View>

          <Text style={[styles.loadingText, { color: colors.muted }]}>
            INITIALIZING GNSS & IMU SENSORS
          </Text>

          <Text style={[styles.progressText, { color: colors.cyan }]}>
            {progress}%
          </Text>
        </View>

        <Text style={[styles.tapText, { color: colors.muted }]}>
          TAP ANYWHERE TO CONTINUE
        </Text>
      </Pressable>

      <View style={styles.footer}>
        <Text style={[styles.footerText, { color: colors.muted }]}>
          INTELLIGENT DEAD RECKONING
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  topBar: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 12,
  },

  systemBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 20,
    gap: 8,
  },

  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 10,
  },

  badgeText: {
    fontSize: 10,
    letterSpacing: 1.2,
    fontWeight: '700',
  },

  mainContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },

  emblemContainer: {
    height: 250,
    width: 250,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 30,
  },

  orbit: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderWidth: 1,
    borderRadius: 120,
    borderStyle: 'dashed',
  },

  radarCore: {
    position: 'absolute',
    width: 46,
    height: 46,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },

  brandName: {
    fontSize: 38,
    fontWeight: '800',
    letterSpacing: 7,
  },

  tagline: {
    fontSize: 15,
    letterSpacing: 1.5,
    marginTop: 12,
  },

  progressSection: {
    width: '85%',
    marginTop: 65,
    alignItems: 'center',
  },

  progressTrack: {
    height: 4,
    width: '100%',
    borderRadius: 5,
    overflow: 'hidden',
  },

  progressFill: {
    height: 4,
    borderRadius: 5,
  },

  loadingText: {
    fontSize: 9,
    letterSpacing: 1.5,
    marginTop: 18,
  },

  progressText: {
    fontSize: 11,
    marginTop: 8,
    fontWeight: '700',
  },

  tapText: {
    fontSize: 10,
    letterSpacing: 1.5,
    marginTop: 45,
  },

  footer: {
    alignItems: 'center',
    paddingBottom: 20,
  },

  footerText: {
    fontSize: 9,
    letterSpacing: 2,
  },
});
