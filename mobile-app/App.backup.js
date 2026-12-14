
import React, { useState, useEffect } from 'react';

import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
} from 'react-native';

import * as Location from 'expo-location';

export default function App() {

  // GPS states
  const [location, setLocation] = useState(null);
  const [gpsStatus, setGpsStatus] = useState('Waiting for GPS...');
  const [gpsError, setGpsError] = useState('');

  // Start GPS tracking when the app opens
  useEffect(() => {
    let subscription;
    let active = true;

    async function startGPS() {
      try {

        // Check whether location services are enabled
        const servicesEnabled =
          await Location.hasServicesEnabledAsync();

        if (!active) return;

        if (!servicesEnabled) {
          setGpsStatus('Location services disabled');
          return;
        }

        // Request location permission
        const { status } =
          await Location.requestForegroundPermissionsAsync();

        if (!active) return;

        if (status !== 'granted') {
          setGpsStatus('Permission denied');
          setGpsError(
            'Please allow location access in your phone settings.'
          );
          return;
        }

        setGpsStatus('Searching for GPS...');

        // Start watching the phone's location
        const newSubscription =
          await Location.watchPositionAsync(
            {
              accuracy: Location.Accuracy.High,
              timeInterval: 2000,
              distanceInterval: 1,
            },
            (newLocation) => {

              if (!active) return;

              setLocation(newLocation);
              setGpsStatus('GPS Connected');
              setGpsError('');
            }
          );

        // Handle the case where the screen was removed
        // while the location subscription was being created
        if (active) {
          subscription = newSubscription;
        } else {
          newSubscription.remove();
        }

      } catch (error) {

        if (active) {
          setGpsStatus('GPS unavailable');
          setGpsError(error.message);
        }

      }
    }

    startGPS();

    // Stop GPS tracking when the component is removed
    return () => {
      active = false;

      if (subscription) {
        subscription.remove();
      }
    };

  }, []);

  // Convert speed from metres/second to kilometres/hour
  const speed =
    location?.coords?.speed == null ||
    location.coords.speed < 0
      ? 'Unavailable'
      : (location.coords.speed * 3.6).toFixed(2) + ' km/h';

  // GPS accuracy
  const accuracy =
    location?.coords?.accuracy == null
      ? 'Unavailable'
      : location.coords.accuracy.toFixed(1) + ' metres';

  return (

    <SafeAreaView style={styles.container}>

      <StatusBar
        barStyle="light-content"
        backgroundColor="#0B1220"
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >

        {/* HEADER */}

        <View style={styles.header}>

          <Text style={styles.logo}>
            NAVISAFE
          </Text>

          <Text style={styles.tagline}>
            Navigate Beyond Signal
          </Text>

        </View>

        {/* WELCOME SECTION */}

        <View style={styles.welcome}>

          <Text style={styles.heading}>
            Welcome Back!
          </Text>

          <Text style={styles.subheading}>
            Your intelligent navigation companion.
          </Text>

        </View>

        {/* GPS STATUS CARD */}

        <View style={styles.statusCard}>

          <View>

            <Text style={styles.cardLabel}>
              GPS STATUS
            </Text>

            <Text
              style={[
                styles.statusText,
                gpsStatus === 'GPS Connected'
                  ? styles.connectedText
                  : styles.waitingText
              ]}
            >
              {gpsStatus}
            </Text>

          </View>

          <Text style={styles.gpsIcon}>
            ◎
          </Text>

        </View>

        {/* LIVE LOCATION INFORMATION */}

        {location && (

          <View style={styles.locationCard}>

            <Text style={styles.sectionTitle}>
              Current Location
            </Text>

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>
                Latitude
              </Text>

              <Text style={styles.infoValue}>
                {location.coords.latitude.toFixed(6)}
              </Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>
                Longitude
              </Text>

              <Text style={styles.infoValue}>
                {location.coords.longitude.toFixed(6)}
              </Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>
                Speed
              </Text>

              <Text style={styles.infoValue}>
                {speed}
              </Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>
                GPS Accuracy
              </Text>

              <Text style={styles.infoValue}>
                {accuracy}
              </Text>
            </View>

            <Text style={styles.updateText}>
              Location updates automatically
            </Text>

          </View>

        )}

        {/* GPS ERROR MESSAGE */}

        {gpsError !== '' && (

          <View style={styles.errorCard}>

            <Text style={styles.errorText}>
              {gpsError}
            </Text>

          </View>

        )}

        {/* NAVIGATION CARD */}

        <View style={styles.navigationCard}>

          <Text style={styles.sectionTitle}>
            Ready to Navigate?
          </Text>

          <Text style={styles.description}>
            Start your journey with intelligent positioning
            and continuous location monitoring.
          </Text>

          <TouchableOpacity
            style={styles.startButton}
            onPress={() => {
              alert('Navigation module will be implemented next!');
            }}
          >

            <Text style={styles.startButtonText}>
              Start Navigation →
            </Text>

          </TouchableOpacity>

        </View>

        {/* EMERGENCY SECTION */}

        <View style={styles.emergencyCard}>

          <Text style={styles.emergencyTitle}>
            Emergency Assistance
          </Text>

          <Text style={styles.emergencyDescription}>
            Need help? Share your estimated location with
            your emergency contact.
          </Text>

          <TouchableOpacity
            style={styles.sosButton}
            onPress={() => {
              alert('Emergency SOS module will be implemented next!');
            }}
          >

            <Text style={styles.sosText}>
              SOS
            </Text>

          </TouchableOpacity>

        </View>

        {/* FOOTER */}

        <Text style={styles.footer}>
          Intelligent Navigation • Powered by AI
        </Text>

      </ScrollView>

    </SafeAreaView>

  );
}


// STYLES

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#0B1220',
  },

  scrollContent: {
    padding: 22,
    paddingBottom: 35,
  },

  header: {
    marginTop: 25,
  },

  logo: {
    color: '#38BDF8',
    fontSize: 29,
    fontWeight: 'bold',
    letterSpacing: 3,
  },

  tagline: {
    color: '#94A3B8',
    fontSize: 12,
    marginTop: 5,
    letterSpacing: 1,
  },

  welcome: {
    marginTop: 45,
    marginBottom: 25,
  },

  heading: {
    color: '#FFFFFF',
    fontSize: 27,
    fontWeight: 'bold',
  },

  subheading: {
    color: '#94A3B8',
    fontSize: 14,
    marginTop: 8,
  },

  statusCard: {
    backgroundColor: '#172338',
    padding: 20,
    borderRadius: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 22,
  },

  cardLabel: {
    color: '#94A3B8',
    fontSize: 11,
    letterSpacing: 1.5,
  },

  statusText: {
    fontSize: 17,
    fontWeight: '600',
    marginTop: 8,
  },

  connectedText: {
    color: '#4ADE80',
  },

  waitingText: {
    color: '#FBBF24',
  },

  gpsIcon: {
    color: '#38BDF8',
    fontSize: 38,
  },

  locationCard: {
    backgroundColor: '#172338',
    padding: 22,
    borderRadius: 18,
    marginBottom: 22,
  },

  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
  },

  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 9,
    gap: 10,
  },

  infoLabel: {
    color: '#94A3B8',
    fontSize: 14,
    flexShrink: 1,
  },

  infoValue: {
    color: '#38BDF8',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'right',
  },

  updateText: {
    color: '#64748B',
    fontSize: 11,
    marginTop: 15,
  },

  errorCard: {
    backgroundColor: '#3B1D26',
    padding: 15,
    borderRadius: 12,
    marginBottom: 20,
  },

  errorText: {
    color: '#FCA5A5',
    fontSize: 13,
  },

  navigationCard: {
    backgroundColor: '#172338',
    padding: 22,
    borderRadius: 18,
    marginBottom: 22,
  },

  description: {
    color: '#94A3B8',
    fontSize: 14,
    lineHeight: 22,
    marginTop: 5,
  },

  startButton: {
    backgroundColor: '#0284C7',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 22,
  },

  startButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },

  emergencyCard: {
    backgroundColor: '#241B27',
    borderColor: '#7F1D1D',
    borderWidth: 1,
    padding: 20,
    borderRadius: 18,
  },

  emergencyTitle: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: 'bold',
  },

  emergencyDescription: {
    color: '#D1B5B5',
    fontSize: 13,
    lineHeight: 20,
    marginTop: 10,
  },

  sosButton: {
    backgroundColor: '#DC2626',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 18,
  },

  sosText: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: 'bold',
    letterSpacing: 3,
  },

  footer: {
    color: '#64748B',
    textAlign: 'center',
    fontSize: 11,
    marginTop: 25,
  },

});
