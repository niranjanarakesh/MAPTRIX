
import React, { useState } from 'react';

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
} from 'react-native';

import Svg, { Circle, Path } from 'react-native-svg';

const BG = '#0C1322';
const CYAN = '#00D8FF';

export default function WelcomeRoleSelection({ onContinue }) {
  const [selectedRole, setSelectedRole] = useState('driver');

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <StatusBar
        barStyle="light-content"
        backgroundColor={BG}
      />

      {/* Brand Header */}
      <View style={styles.header}>

        <View style={styles.logoBox}>
          <Svg width={48} height={48} viewBox="0 0 48 48">

            <Circle
              cx="24"
              cy="24"
              r="20"
              stroke={CYAN}
              strokeWidth="2"
              strokeDasharray="4 3"
              fill="none"
            />

            <Path
              d="M24 8L35 34L24 28L13 34L24 8Z"
              fill={CYAN}
              fillOpacity="0.2"
              stroke="#AEECFF"
              strokeWidth="2"
              strokeLinejoin="round"
            />

            <Circle
              cx="24"
              cy="22"
              r="3"
              fill="#4AE176"
            />

          </Svg>
        </View>

        <Text style={styles.appName}>MAPTRIX</Text>

        <Text style={styles.tagline}>
          Navigate Beyond Signal.
        </Text>

        <Text style={styles.description}>
          AI-powered GNSS-denied navigation and
          emergency location sharing. Seamless
          dead reckoning in tunnels paired with
          instant SMS breakdown assistance.
        </Text>

      </View>

      {/* Role Selection */}
      <View style={styles.rolesSection}>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Select your active role
          </Text>

          <Text style={styles.version}>
            v2.4 GNSS-DR
          </Text>
        </View>

        {/* Driver Card */}
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => setSelectedRole('driver')}
          style={[
            styles.roleCard,
            selectedRole === 'driver'
              ? styles.selectedCard
              : styles.normalCard,
          ]}
        >

          <View style={styles.driverIcon}>
            <Text style={styles.iconText}>🚘</Text>
          </View>

          <View style={styles.roleDetails}>

            <View style={styles.roleHeading}>
              <Text style={styles.roleTitle}>
                Driver Mode
              </Text>

              <Text style={styles.checkIcon}>
                {selectedRole === 'driver' ? '●' : '○'}
              </Text>
            </View>

            <Text style={styles.roleDescription}>
              Live GPS tracking, inertial dead
              reckoning in tunnels, sensor fusion,
              and one-tap SOS dispatch.
            </Text>

            <Text style={styles.features}>
              GPS  •  Dead Reckoning  •  SOS
            </Text>

          </View>

        </TouchableOpacity>

        {/* Emergency Contact Card */}
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => setSelectedRole('receiver')}
          style={[
            styles.roleCard,
            selectedRole === 'receiver'
              ? styles.selectedCard
              : styles.normalCard,
          ]}
        >

          <View style={styles.receiverIcon}>
            <Text style={styles.iconText}>🛡️</Text>
          </View>

          <View style={styles.roleDetails}>

            <View style={styles.roleHeading}>
              <Text style={styles.roleTitle}>
                Emergency Contact Mode
              </Text>

              <Text style={styles.checkIcon}>
                {selectedRole === 'receiver' ? '●' : '○'}
              </Text>
            </View>

            <Text style={styles.roleDescription}>
              Receive breakdown alerts, inspect
              last GPS fixes, and view estimated
              driver position on map.
            </Text>

            <Text style={styles.receiverFeatures}>
              SMS Receiver  •  Live Map
            </Text>

          </View>

        </TouchableOpacity>

      </View>

      {/* Bottom Button */}
      <View style={styles.footer}>

        <TouchableOpacity
          activeOpacity={0.8}
          style={styles.getStarted}
          onPress={() => onContinue?.(selectedRole)}
        >
          <Text style={styles.buttonText}>
            Get Started
          </Text>

          <Text style={styles.arrow}>
            →
          </Text>
        </TouchableOpacity>

        <Text style={styles.footerText}>
          Intelligent Navigation & Emergency Assistance System
        </Text>

      </View>

    </ScrollView>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: BG,
  },

  content: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingTop: 45,
    paddingBottom: 25,
    justifyContent: 'space-between',
  },

  header: {
    alignItems: 'center',
    paddingTop: 12,
  },

  logoBox: {
    width: 80,
    height: 80,
    borderRadius: 16,
    backgroundColor: '#191F2F',
    borderWidth: 1,
    borderColor: '#AEECFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },

  appName: {
    fontSize: 32,
    fontWeight: '700',
    color: '#DCE2F8',
    letterSpacing: -0.5,
  },

  tagline: {
    fontSize: 16,
    color: '#AEECFF',
    marginTop: 5,
    fontWeight: '600',
  },

  description: {
    color: '#BBC9CE',
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
    marginTop: 20,
    maxWidth: 340,
  },

  rolesSection: {
    marginTop: 32,
    gap: 16,
  },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  sectionTitle: {
    color: '#BBC9CE',
    fontSize: 13,
    fontWeight: '600',
  },

  version: {
    color: '#AEECFF',
    fontSize: 11,
  },

  roleCard: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 12,
    gap: 14,
    borderWidth: 1,
  },

  selectedCard: {
    backgroundColor: '#232A3A',
    borderColor: '#AEECFF',
    borderWidth: 2,
  },

  normalCard: {
    backgroundColor: '#191F2F',
    borderColor: '#3C494D',
  },

  driverIcon: {
    width: 52,
    height: 52,
    borderRadius: 9,
    backgroundColor: '#00D8FF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  receiverIcon: {
    width: 52,
    height: 52,
    borderRadius: 9,
    backgroundColor: '#264191',
    alignItems: 'center',
    justifyContent: 'center',
  },

  iconText: {
    fontSize: 25,
  },

  roleDetails: {
    flex: 1,
  },

  roleHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 5,
  },

  roleTitle: {
    color: '#DCE2F8',
    fontSize: 16,
    fontWeight: '600',
    flexShrink: 1,
  },

  checkIcon: {
    color: '#AEECFF',
    fontSize: 20,
  },

  roleDescription: {
    color: '#BBC9CE',
    fontSize: 13,
    lineHeight: 19,
    marginTop: 7,
  },

  features: {
    color: '#4AE176',
    fontSize: 10,
    fontWeight: '600',
    marginTop: 10,
  },

  receiverFeatures: {
    color: '#B6C4FF',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 10,
  },

  footer: {
    marginTop: 28,
    gap: 14,
  },

  getStarted: {
    minHeight: 54,
    backgroundColor: '#00D8FF',
    borderRadius: 10,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },

  buttonText: {
    color: '#003641',
    fontSize: 15,
    fontWeight: '700',
  },

  arrow: {
    color: '#003641',
    fontSize: 22,
    fontWeight: '700',
  },

  footerText: {
    color: '#859398',
    fontSize: 10,
    textAlign: 'center',
  },

});
