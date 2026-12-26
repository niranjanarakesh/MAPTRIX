
import React, { useEffect, useState } from 'react';

import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  Pressable,
  StatusBar,
  ActivityIndicator,
  Alert,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import * as Location from 'expo-location';
import Svg, { Path } from 'react-native-svg';

import { useTheme } from '../context/ThemeContext.jsx';

// --------------------------------------------------
// GEOAPIFY PLACE SEARCH
// --------------------------------------------------

function usePlaceSuggestions(query, enabled, bias) {
  const [suggestions, setSuggestions] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');

  useEffect(() => {
    const searchText = query.trim();
    const apiKey = process.env.EXPO_PUBLIC_GEOAPIFY_API_KEY;

    if (!enabled || searchText.length < 3) {
      setSuggestions([]);
      setSearching(false);
      setSearchError('');
      return;
    }

    if (!apiKey) {
      setSuggestions([]);
      setSearching(false);
      setSearchError(
        'Geoapify API key is missing. Please check your .env file.'
      );
      return;
    }

    let active = true;

    const timer = setTimeout(async () => {
      try {
        setSearching(true);
        setSearchError('');

        const params = new URLSearchParams({
          text: searchText,
          apiKey,
          limit: '5',
          format: 'json',
          filter: 'countrycode:in',
        });

        if (bias?.latitude && bias?.longitude) {
          params.append(
            'bias',
            `proximity:${bias.longitude},${bias.latitude}`
          );
        }

        const response = await fetch(
          `https://api.geoapify.com/v1/geocode/autocomplete?${params.toString()}`
        );

        if (!response.ok) {
          throw new Error(`Geoapify returned error ${response.status}.`);
        }

        const data = await response.json();

        if (!active) return;

        const results = (data.results || [])
          .map((place, index) => {
            const latitude = Number(place.lat);
            const longitude = Number(place.lon);

            if (
              !Number.isFinite(latitude) ||
              !Number.isFinite(longitude)
            ) {
              return null;
            }

            const label =
              place.formatted ||
              [
                place.name,
                place.city,
                place.state,
                place.country,
              ]
                .filter(Boolean)
                .join(', ');

            if (!label) return null;

            return {
              id: String(place.place_id || index),
              name: place.name || place.address_line1 || label,
              label,
              coordinates: {
                latitude,
                longitude,
              },
            };
          })
          .filter(Boolean);

        setSuggestions(results);
      } catch (error) {
        console.log('GEOAPIFY SEARCH ERROR:', error);

        if (active) {
          setSuggestions([]);
          setSearchError(
            error.message || 'Unable to search places. Check your internet.'
          );
        }
      } finally {
        if (active) {
          setSearching(false);
        }
      }
    }, 500);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [
    query,
    enabled,
    bias?.latitude,
    bias?.longitude,
  ]);

  return {
    suggestions,
    searching,
    searchError,
  };
}

// --------------------------------------------------
// SIMPLE SVG ICONS
// --------------------------------------------------

function Icon({ name, color, size = 22 }) {
  const paths = {
    back: 'M20 12H4M4 12L11 5M4 12L11 19',
    location:
      'M12 22S4 14.5 4 9A8 8 0 1 1 20 9C20 14.5 12 22 12 22ZM12 12A3 3 0 1 0 12 6A3 3 0 0 0 12 12Z',
    origin:
      'M12 2A10 10 0 1 0 12 22A10 10 0 1 0 12 2ZM12 8A4 4 0 1 1 12 16A4 4 0 0 1 12 8Z',
    swap: 'M7 3L3 7L7 11M3 7H17M17 13L21 17L17 21M21 17H7',
    search: 'M11 19A8 8 0 1 0 11 3A8 8 0 0 0 11 19ZM17 17L22 22',
    arrow: 'M5 12H19M13 6L19 12L13 18',
    pin: 'M12 22S5 15 5 9A7 7 0 1 1 19 9C19 15 12 22 12 22ZM12 12A3 3 0 1 0 12 6A3 3 0 0 0 12 12Z',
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

// --------------------------------------------------
// PLACE SUGGESTION LIST
// --------------------------------------------------

function SuggestionList({
  suggestions,
  searching,
  searchError,
  colors,
  onSelect,
}) {
  if (searching) {
    return (
      <View
        style={[
          styles.suggestionMessage,
          { borderColor: colors.border },
        ]}
      >
        <ActivityIndicator size="small" color={colors.primary} />

        <Text style={[styles.messageText, { color: colors.muted }]}>
          Searching places...
        </Text>
      </View>
    );
  }

  if (searchError) {
    return (
      <View
        style={[
          styles.suggestionMessage,
          { borderColor: colors.border },
        ]}
      >
        <Text style={[styles.messageText, { color: colors.muted }]}>
          {searchError}
        </Text>
      </View>
    );
  }

  if (suggestions.length === 0) {
    return (
      <View
        style={[
          styles.suggestionMessage,
          { borderColor: colors.border },
        ]}
      >
        <Text style={[styles.messageText, { color: colors.muted }]}>
          No matching places found. Try another search.
        </Text>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.suggestionList,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
        },
      ]}
    >
      {suggestions.map((place, index) => (
        <Pressable
          key={place.id}
          onPress={() => onSelect(place)}
          style={[
            styles.suggestionItem,
            index !== suggestions.length - 1 && {
              borderBottomWidth: 1,
              borderBottomColor: colors.border,
            },
          ]}
        >
          <View
            style={[
              styles.suggestionIcon,
              { backgroundColor: colors.cardHigh },
            ]}
          >
            <Icon name="pin" color={colors.primary} size={18} />
          </View>

          <View style={styles.suggestionText}>
            <Text
              numberOfLines={1}
              style={[
                styles.suggestionTitle,
                { color: colors.text },
              ]}
            >
              {place.name}
            </Text>

            <Text
              numberOfLines={2}
              style={[
                styles.suggestionSubtitle,
                { color: colors.muted },
              ]}
            >
              {place.label}
            </Text>
          </View>
        </Pressable>
      ))}
    </View>
  );
}

// --------------------------------------------------
// MAIN SCREEN
// --------------------------------------------------

export default function PlanYourJourney({
  navigation,
  onFindRoute,
  onStartTracking,
}) {
  const { isDark, colors: themeColors } = useTheme();

  const colors = {
    background: themeColors.background,
    surface: themeColors.surface,
    card: themeColors.surface,
    cardHigh: themeColors.surfaceSecondary,
    text: themeColors.text,
    muted: themeColors.muted,
    primary: themeColors.primary,
    cyan: themeColors.primary,
    gps: isDark ? '#4AE176' : '#159B55',
    tertiary: isDark ? '#FFDDA7' : '#C17B12',
    border: themeColors.border,
    input: isDark ? '#151B2B' : '#F1F5F9',
    buttonText: isDark ? '#003641' : '#FFFFFF',
  };

  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');

  const [originPlace, setOriginPlace] = useState(null);
  const [destinationPlace, setDestinationPlace] = useState(null);

  const [showOriginSuggestions, setShowOriginSuggestions] = useState(false);
  const [showDestinationSuggestions, setShowDestinationSuggestions] =
    useState(false);

  const [loadingGPS, setLoadingGPS] = useState(false);
  const [gpsDetected, setGpsDetected] = useState(false);

  const [gpsCoordinates, setGpsCoordinates] = useState(null);

  const originSearch = usePlaceSuggestions(
    origin,
    showOriginSuggestions,
    gpsCoordinates
  );

  const destinationSearch = usePlaceSuggestions(
    destination,
    showDestinationSuggestions,
    gpsCoordinates
  );

  // ------------------------------------------------
  // GET CURRENT GPS LOCATION
  // ------------------------------------------------

  const detectGPS = async () => {
    try {
      setLoadingGPS(true);

      const enabled = await Location.hasServicesEnabledAsync();

      if (!enabled) {
        Alert.alert(
          'Location Services Disabled',
          'Please enable location services on your phone.'
        );
        return;
      }

      const permission =
        await Location.requestForegroundPermissionsAsync();

      if (permission.status !== 'granted') {
        Alert.alert(
          'Permission Required',
          'MAPTRIX needs location permission to detect your starting point.'
        );
        return;
      }

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const latitude = position.coords.latitude;
      const longitude = position.coords.longitude;

      const coordinates = {
        latitude,
        longitude,
      };

      let locationName =
        `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;

      try {
        const addresses = await Location.reverseGeocodeAsync({
          latitude,
          longitude,
        });

        if (addresses.length > 0) {
          const address = addresses[0];

          const parts = [
            address.name,
            address.street,
            address.district,
            address.city,
            address.subregion,
            address.region,
            address.postalCode,
            address.country,
          ];

          const readableAddress = parts
            .filter(Boolean)
            .filter(
              (item, index, array) => array.indexOf(item) === index
            )
            .join(', ');

          if (readableAddress) {
            locationName = readableAddress;
          }
        }
      } catch (error) {
        // Coordinates remain available even if address lookup fails.
      }

      setOrigin(locationName);

      setOriginPlace({
        label: locationName,
        name: locationName,
        coordinates,
      });

      setGpsCoordinates(coordinates);
      setGpsDetected(true);
      setShowOriginSuggestions(false);
    } catch (error) {
      Alert.alert(
        'GPS Error',
        'Unable to detect your current location. Please try again.'
      );
    } finally {
      setLoadingGPS(false);
    }
  };

  // ------------------------------------------------
  // SELECT SEARCH RESULTS
  // ------------------------------------------------

  const selectOrigin = (place) => {
    setOrigin(place.label);
    setOriginPlace(place);
    setGpsDetected(false);
    setShowOriginSuggestions(false);
  };

  const selectDestination = (place) => {
    setDestination(place.label);
    setDestinationPlace(place);
    setShowDestinationSuggestions(false);
  };

  // ------------------------------------------------
  // SWAP LOCATIONS
  // ------------------------------------------------

  const swapLocations = () => {
    const previousOrigin = origin;
    const previousOriginPlace = originPlace;

    setOrigin(destination);
    setDestination(previousOrigin);

    setOriginPlace(destinationPlace);
    setDestinationPlace(previousOriginPlace);

    setGpsDetected(false);
    setShowOriginSuggestions(false);
    setShowDestinationSuggestions(false);
  };

  // ------------------------------------------------
  // FIND ROUTE
  // ------------------------------------------------

  const handleFindRoute = () => {
    if (!origin.trim() || !destination.trim()) {
      Alert.alert(
        'Missing Location',
        'Please enter both your starting location and destination.'
      );
      return;
    }

    if (!originPlace || !destinationPlace) {
      Alert.alert(
        'Select a Suggested Place',
        'Please select a place from the suggestions under both fields. MAPTRIX needs the actual coordinates to calculate your route.'
      );
      return;
    }

    const routeData = {
      origin,
      destination,
      originCoordinates: originPlace.coordinates,
      destinationCoordinates: destinationPlace.coordinates,
    };

    if (onFindRoute) {
      onFindRoute(routeData);
      return;
    }

    navigation?.navigate('RoutePreview', routeData);
  };

  // ------------------------------------------------
  // START TRACKING WITHOUT DESTINATION
  // ------------------------------------------------

  const handleStartTracking = () => {
    if (onStartTracking) {
      onStartTracking();
      return;
    }

    navigation?.navigate('LiveNavigation');
  };

  // ------------------------------------------------
  // SCREEN UI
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

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.page}>

          {/* HEADER */}

          <View style={styles.header}>
            <Pressable
              onPress={() => navigation?.goBack()}
              style={[
                styles.headerButton,
                {
                  backgroundColor: colors.cardHigh,
                  borderColor: colors.border,
                },
              ]}
            >
              <Icon name="back" color={colors.text} size={22} />
            </Pressable>

            <View style={styles.headerText}>
              <Text style={[styles.heading, { color: colors.text }]}>
                Where are you going?
              </Text>

              <Text style={[styles.subheading, { color: colors.muted }]}>
                Plan a route or start free tracking
              </Text>
            </View>
          </View>

          {/* LOCATION CARD */}

          <View
            style={[
              styles.locationCard,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
              },
            ]}
          >
            {/* ORIGIN */}

            <View style={styles.fieldGroup}>
              <View style={styles.fieldHeading}>
                <Text style={[styles.fieldLabel, { color: colors.gps }]}>
                  {gpsDetected
                    ? 'Starting Location (GPS Detected)'
                    : 'Starting Location'}
                </Text>

                <Pressable
                  onPress={detectGPS}
                  disabled={loadingGPS}
                  style={styles.gpsButton}
                >
                  {loadingGPS ? (
                    <ActivityIndicator
                      size="small"
                      color={colors.primary}
                    />
                  ) : (
                    <Icon
                      name="location"
                      color={colors.primary}
                      size={15}
                    />
                  )}

                  <Text
                    style={[
                      styles.gpsButtonText,
                      { color: colors.primary },
                    ]}
                  >
                    {loadingGPS ? 'Detecting...' : 'Use GPS'}
                  </Text>
                </Pressable>
              </View>

              <View
                style={[
                  styles.inputContainer,
                  {
                    backgroundColor: colors.input,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Icon name="origin" color={colors.gps} size={20} />

                <TextInput
                  value={origin}
                  onChangeText={(value) => {
                    setOrigin(value);
                    setOriginPlace(null);
                    setGpsDetected(false);
                    setShowOriginSuggestions(true);
                  }}
                  onFocus={() => {
                    if (origin.trim().length >= 3 && !originPlace) {
                      setShowOriginSuggestions(true);
                    }
                  }}
                  placeholder="Enter starting location"
                  placeholderTextColor={colors.muted}
                  style={[styles.input, { color: colors.text }]}
                  returnKeyType="next"
                  autoCorrect={false}
                />
              </View>

              {showOriginSuggestions && origin.trim().length >= 3 && (
                <SuggestionList
                  suggestions={originSearch.suggestions}
                  searching={originSearch.searching}
                  searchError={originSearch.searchError}
                  colors={colors}
                  onSelect={selectOrigin}
                />
              )}

              {originPlace && (
                <Text style={[styles.selectedText, { color: colors.gps }]}>
                  ✓ Location selected •{' '}
                  {originPlace.coordinates.latitude.toFixed(5)},{' '}
                  {originPlace.coordinates.longitude.toFixed(5)}
                </Text>
              )}
            </View>

            {/* SWAP BUTTON */}

            <View style={styles.swapRow}>
              <View
                style={[
                  styles.line,
                  { backgroundColor: colors.border },
                ]}
              />

              <Pressable
                onPress={swapLocations}
                style={[
                  styles.swapButton,
                  {
                    backgroundColor: colors.cardHigh,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Icon name="swap" color={colors.primary} size={19} />
              </Pressable>

              <View
                style={[
                  styles.line,
                  { backgroundColor: colors.border },
                ]}
              />
            </View>

            {/* DESTINATION */}

            <View style={styles.fieldGroup}>
              <Text style={[styles.fieldLabel, { color: colors.text }]}>
                Destination
              </Text>

              <View
                style={[
                  styles.inputContainer,
                  {
                    backgroundColor: colors.input,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Icon name="search" color={colors.primary} size={20} />

                <TextInput
                  value={destination}
                  onChangeText={(value) => {
                    setDestination(value);
                    setDestinationPlace(null);
                    setShowDestinationSuggestions(true);
                  }}
                  onFocus={() => {
                    if (
                      destination.trim().length >= 3 &&
                      !destinationPlace
                    ) {
                      setShowDestinationSuggestions(true);
                    }
                  }}
                  placeholder="Search destination or highway"
                  placeholderTextColor={colors.muted}
                  style={[styles.input, { color: colors.text }]}
                  returnKeyType="search"
                  autoCorrect={false}
                />
              </View>

              {showDestinationSuggestions &&
                destination.trim().length >= 3 && (
                  <SuggestionList
                    suggestions={destinationSearch.suggestions}
                    searching={destinationSearch.searching}
                    searchError={destinationSearch.searchError}
                    colors={colors}
                    onSelect={selectDestination}
                  />
                )}

              {destinationPlace && (
                <Text style={[styles.selectedText, { color: colors.gps }]}>
                  ✓ Location selected •{' '}
                  {destinationPlace.coordinates.latitude.toFixed(5)},{' '}
                  {destinationPlace.coordinates.longitude.toFixed(5)}
                </Text>
              )}
            </View>
          </View>

          {/* SEARCH INFORMATION */}

          <View
            style={[
              styles.infoCard,
              {
                backgroundColor: colors.cardHigh,
                borderColor: colors.border,
              },
            ]}
          >
            <Icon name="search" color={colors.primary} size={19} />

            <Text style={[styles.infoText, { color: colors.muted }]}>
              Type at least 3 characters to find places. Select a
              suggestion to save its coordinates for route calculation.
            </Text>
          </View>

          {/* BOTTOM BUTTONS */}

          <View style={styles.footer}>
            <Pressable
              onPress={handleFindRoute}
              style={[
                styles.primaryButton,
                { backgroundColor: colors.cyan },
              ]}
            >
              <Icon
                name="arrow"
                color={colors.buttonText}
                size={20}
              />

              <Text
                style={[
                  styles.primaryButtonText,
                  { color: colors.buttonText },
                ]}
              >
                Find Route
              </Text>
            </Pressable>

            <Pressable
              onPress={handleStartTracking}
              style={[
                styles.secondaryButton,
                {
                  backgroundColor: colors.cardHigh,
                  borderColor: colors.border,
                },
              ]}
            >
              <Icon name="location" color={colors.text} size={19} />

              <Text
                style={[
                  styles.secondaryButtonText,
                  { color: colors.text },
                ]}
              >
                Start Tracking Without Destination
              </Text>
            </Pressable>
          </View>

          <Text style={[styles.attribution, { color: colors.muted }]}>
            Place search powered by Geoapify
          </Text>

        </View>
      </ScrollView>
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

  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    paddingVertical: 20,
  },

  page: {
    width: '100%',
    maxWidth: 390,
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 22,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },

  headerButton: {
    width: 44,
    height: 44,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  headerText: {
    flex: 1,
    gap: 3,
  },

  heading: {
    fontSize: 21,
    fontWeight: '700',
    letterSpacing: -0.3,
  },

  subheading: {
    fontSize: 12,
    lineHeight: 18,
  },

  locationCard: {
    padding: 15,
    borderRadius: 12,
    borderWidth: 1,
    gap: 13,
  },

  fieldGroup: {
    gap: 8,
  },

  fieldHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  fieldLabel: {
    fontSize: 12,
    fontWeight: '600',
  },

  gpsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 3,
  },

  gpsButtonText: {
    fontSize: 11,
    fontWeight: '600',
  },

  inputContainer: {
    minHeight: 49,
    borderRadius: 7,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    gap: 10,
  },

  input: {
    flex: 1,
    minWidth: 0,
    fontSize: 13,
    paddingVertical: 10,
  },

  swapRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 3,
  },

  line: {
    flex: 1,
    height: 1,
  },

  swapButton: {
    width: 40,
    height: 40,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  suggestionList: {
    borderWidth: 1,
    borderRadius: 9,
    overflow: 'hidden',
  },

  suggestionItem: {
    minHeight: 62,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 9,
    gap: 10,
  },

  suggestionIcon: {
    width: 34,
    height: 34,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },

  suggestionText: {
    flex: 1,
    gap: 3,
  },

  suggestionTitle: {
    fontSize: 12,
    fontWeight: '700',
  },

  suggestionSubtitle: {
    fontSize: 10,
    lineHeight: 15,
  },

  suggestionMessage: {
    minHeight: 45,
    borderWidth: 1,
    borderRadius: 8,
    padding: 11,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },

  messageText: {
    fontSize: 11,
    flex: 1,
  },

  selectedText: {
    fontSize: 10,
    lineHeight: 15,
  },

  infoCard: {
    borderWidth: 1,
    borderRadius: 9,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  infoText: {
    flex: 1,
    fontSize: 11,
    lineHeight: 17,
  },

  footer: {
    gap: 10,
    paddingTop: 2,
    paddingBottom: 4,
  },

  primaryButton: {
    minHeight: 52,
    borderRadius: 7,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
  },

  primaryButtonText: {
    fontSize: 14,
    fontWeight: '700',
  },

  secondaryButton: {
    minHeight: 49,
    borderRadius: 7,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    paddingHorizontal: 10,
  },

  secondaryButtonText: {
    fontSize: 12,
    fontWeight: '600',
  },

  attribution: {
    fontSize: 9,
    textAlign: 'center',
    paddingBottom: 8,
  },
});
