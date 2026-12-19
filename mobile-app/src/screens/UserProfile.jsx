
import React, { useEffect, useState } from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
  Pressable,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme } from '../context/ThemeContext.jsx';

const PROFILE_STORAGE_KEY = '@maptrix_driver_profile';

const DEFAULT_PROFILE = {
  name: 'Arjun Mehta',
  phone: '+91 98450 77412',
  vehicle: 'Tata Nexon EV (Midnight Navy)',
  registration: 'KA-01-MJ-4829',
};

export default function UserProfile({ navigation }) {
  const { isDark, colors: themeColors } = useTheme();

  const colors = {
    bg: themeColors.background,
    card: themeColors.surface,
    cardLow: themeColors.surface,
    cardHigh: themeColors.surfaceSecondary,
    text: themeColors.text,
    muted: themeColors.muted,
    border: themeColors.border,
    primary: themeColors.primary,
    secondary: isDark ? '#9DB2FF' : '#264191',
    green: isDark ? '#4AE176' : '#15803D',
  };

  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [editProfile, setEditProfile] = useState(DEFAULT_PROFILE);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const savedProfile = await AsyncStorage.getItem(
          PROFILE_STORAGE_KEY
        );

        if (savedProfile) {
          const parsedProfile = JSON.parse(savedProfile);

          const updatedProfile = {
            ...DEFAULT_PROFILE,
            ...parsedProfile,
          };

          setProfile(updatedProfile);
          setEditProfile(updatedProfile);
        }
      } catch (error) {
        console.log('Profile loading error:', error);
        Alert.alert('Error', 'Unable to load saved driver details.');
      } finally {
        setIsLoading(false);
      }
    };

    loadProfile();
  }, []);

  const openScreen = (screen) => {
    navigation.navigate(screen);
  };

  const getInitials = (name) => {
    const words = name.trim().split(/\s+/).filter(Boolean);

    if (words.length === 0) return 'DR';

    return words
      .slice(0, 2)
      .map((word) => word[0].toUpperCase())
      .join('');
  };

  const updateField = (field, value) => {
    setEditProfile((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleSave = async () => {
    const cleanedProfile = {
      name: editProfile.name.trim(),
      phone: editProfile.phone.trim(),
      vehicle: editProfile.vehicle.trim(),
      registration: editProfile.registration.trim().toUpperCase(),
    };

    if (
      !cleanedProfile.name ||
      !cleanedProfile.phone ||
      !cleanedProfile.vehicle ||
      !cleanedProfile.registration
    ) {
      Alert.alert(
        'Missing Information',
        'Please fill in all driver and vehicle details.'
      );
      return;
    }

    try {
      setIsSaving(true);

      await AsyncStorage.setItem(
        PROFILE_STORAGE_KEY,
        JSON.stringify(cleanedProfile)
      );

      setProfile(cleanedProfile);
      setEditProfile(cleanedProfile);
      setIsEditing(false);

      Alert.alert(
        'Profile Updated',
        'Your driver details have been saved successfully.'
      );
    } catch (error) {
      console.log('Profile saving error:', error);
      Alert.alert(
        'Save Failed',
        'Unable to save your profile. Please try again.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setEditProfile(profile);
    setIsEditing(false);
  };

  const renderProfileInput = ({
    label,
    field,
    placeholder,
    keyboardType = 'default',
    autoCapitalize = 'sentences',
  }) => (
    <View style={styles.inputGroup}>
      <Text style={[styles.inputLabel, { color: colors.muted }]}>
        {label}
      </Text>

      <View
        style={[
          styles.inputRow,
          {
            backgroundColor: colors.bg,
            borderColor: colors.border,
          },
        ]}
      >
        <TextInput
          value={editProfile[field]}
          onChangeText={(value) => updateField(field, value)}
          placeholder={placeholder}
          placeholderTextColor={colors.muted}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoCorrect={false}
          selectionColor={colors.primary}
          style={[
            styles.input,
            { color: colors.text },
          ]}
        />

        {editProfile[field].length > 0 && (
          <Pressable
            onPress={() => updateField(field, '')}
            style={styles.clearButton}
            hitSlop={8}
          >
            <Text
              style={[
                styles.clearButtonText,
                { color: colors.muted },
              ]}
            >
              ✕
            </Text>
          </Pressable>
        )}
      </View>
    </View>
  );

  const ProfileLink = ({
    icon,
    title,
    subtitle,
    iconColor,
    onPress,
  }) => (
    <Pressable
      onPress={onPress}
      style={[
        styles.linkCard,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
        },
      ]}
    >
      <View style={styles.linkLeft}>
        <View style={styles.linkIconContainer}>
          <Text style={[styles.linkIcon, { color: iconColor }]}>
            {icon}
          </Text>
        </View>

        <View style={{ flex: 1 }}>
          <Text style={[styles.linkTitle, { color: colors.text }]}>
            {title}
          </Text>

          <Text style={[styles.linkSubtitle, { color: colors.muted }]}>
            {subtitle}
          </Text>
        </View>
      </View>

      <Text style={[styles.chevron, { color: colors.muted }]}>
        ›
      </Text>
    </Pressable>
  );

  const BottomItem = ({ icon, label, active, onPress }) => (
    <Pressable
      onPress={onPress}
      style={[
        styles.bottomItem,
        active && { backgroundColor: colors.cardHigh },
      ]}
    >
      <Text
        style={[
          styles.bottomIcon,
          { color: active ? colors.primary : colors.muted },
        ]}
      >
        {icon}
      </Text>

      <Text
        style={[
          styles.bottomLabel,
          { color: active ? colors.primary : colors.muted },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: colors.bg }]}
      edges={['top', 'bottom']}
    >
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={colors.cardLow}
      />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* HEADER */}
        <View
          style={[
            styles.header,
            {
              backgroundColor: colors.cardLow,
              borderBottomColor: colors.border,
            },
          ]}
        >
          <Text style={[styles.headerTitle, { color: colors.text }]}>
            Profile
          </Text>

          <Pressable
            onPress={() => openScreen('Settings')}
            style={[
              styles.headerButton,
              {
                backgroundColor: colors.cardHigh,
                borderColor: colors.border,
              },
            ]}
          >
            <Text style={{ fontSize: 19, color: colors.text }}>
              ⚙
            </Text>
          </Pressable>
        </View>

        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
        >
          {/* USER IDENTITY CARD */}
          <View
            style={[
              styles.identityCard,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
              },
            ]}
          >
            <View
              style={[
                styles.avatar,
                { borderColor: colors.primary },
              ]}
            >
              <Text
                style={[
                  styles.avatarText,
                  { color: colors.primary },
                ]}
              >
                {getInitials(profile.name)}
              </Text>
            </View>

            <View style={{ flex: 1, minWidth: 0 }}>
              <Text
                style={[styles.name, { color: colors.text }]}
                numberOfLines={2}
              >
                {isLoading ? 'Loading profile...' : profile.name}
              </Text>

              <Text style={[styles.phone, { color: colors.muted }]}>
                {profile.phone}
              </Text>

              <View
                style={[
                  styles.activeBadge,
                  { backgroundColor: colors.cardHigh },
                ]}
              >
                <View
                  style={[
                    styles.activeDot,
                    { backgroundColor: colors.green },
                  ]}
                />

                <Text
                  style={[
                    styles.activeText,
                    { color: colors.primary },
                  ]}
                >
                  Driver Mode Active
                </Text>
              </View>
            </View>
          </View>

          {/* EDIT PROFILE BUTTON */}
          {!isEditing && (
            <Pressable
              onPress={() => {
                setEditProfile(profile);
                setIsEditing(true);
              }}
              style={[
                styles.editButton,
                { backgroundColor: colors.primary },
              ]}
            >
              <Text style={styles.editButtonText}>
                ✎  Edit Driver Details
              </Text>
            </Pressable>
          )}

          {/* EDIT FORM */}
          {isEditing && (
            <View
              style={[
                styles.editCard,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                },
              ]}
            >
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                Edit Driver Details
              </Text>

              {renderProfileInput({
                label: 'Driver Name',
                field: 'name',
                placeholder: 'Enter your name',
              })}

              {renderProfileInput({
                label: 'Phone Number',
                field: 'phone',
                placeholder: 'Enter phone number',
                keyboardType: 'phone-pad',
              })}

              {renderProfileInput({
                label: 'Vehicle Model',
                field: 'vehicle',
                placeholder: 'Enter vehicle model',
              })}

              {renderProfileInput({
                label: 'Vehicle Registration',
                field: 'registration',
                placeholder: 'Enter registration number',
                autoCapitalize: 'characters',
              })}

              <View style={styles.formButtons}>
                <Pressable
                  onPress={handleCancel}
                  style={[
                    styles.cancelButton,
                    {
                      borderColor: colors.border,
                      backgroundColor: colors.cardHigh,
                    },
                  ]}
                  disabled={isSaving}
                >
                  <Text
                    style={[
                      styles.cancelButtonText,
                      { color: colors.text },
                    ]}
                  >
                    Cancel
                  </Text>
                </Pressable>

                <Pressable
                  onPress={handleSave}
                  style={[
                    styles.saveButton,
                    { backgroundColor: colors.primary },
                  ]}
                  disabled={isSaving}
                >
                  <Text style={styles.saveButtonText}>
                    {isSaving ? 'Saving...' : 'Save Changes'}
                  </Text>
                </Pressable>
              </View>
            </View>
          )}

          {/* REGISTERED VEHICLE */}
          <View
            style={[
              styles.vehicleCard,
              {
                backgroundColor: colors.cardLow,
                borderColor: colors.border,
              },
            ]}
          >
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Registered Vehicle
            </Text>

            <View style={styles.vehicleRow}>
              <Text style={[styles.vehicleLabel, { color: colors.muted }]}>
                Model
              </Text>

              <Text style={[styles.vehicleValue, { color: colors.text }]}>
                {profile.vehicle}
              </Text>
            </View>

            <View style={styles.vehicleRow}>
              <Text style={[styles.vehicleLabel, { color: colors.muted }]}>
                Registration
              </Text>

              <Text style={[styles.registration, { color: colors.primary }]}>
                {profile.registration}
              </Text>
            </View>
          </View>

          {/* PROFILE ACTIONS */}
          <View style={styles.linksContainer}>
            <ProfileLink
              icon="♧"
              title="Emergency Contacts"
              subtitle="Manage your emergency contacts"
              iconColor={colors.primary}
              onPress={() => openScreen('EmergencyContactRegistration')}
            />

            <ProfileLink
              icon="◉"
              title="Permissions & Sensor Status"
              subtitle="GPS, IMU, SMS & Magnetometer"
              iconColor={colors.green}
              onPress={() => openScreen('PermissionsSensorStatus')}
            />

            <ProfileLink
              icon="⇄"
              title="Switch User Role"
              subtitle="Change to Emergency Contact Mode"
              iconColor={colors.secondary}
              onPress={() => openScreen('Welcome')}
            />
          </View>
        </ScrollView>

        {/* BOTTOM NAVIGATION */}
        <View
          style={[
            styles.bottomNav,
            {
              backgroundColor: colors.cardLow,
              borderTopColor: colors.border,
            },
          ]}
        >
          <BottomItem
            icon="▦"
            label="Dashboard"
            onPress={() => openScreen('DriverDashboard')}
          />

          <BottomItem
            icon="➤"
            label="Navigate"
            onPress={() => openScreen('LiveNavigation')}
          />

          <BottomItem
            icon="◷"
            label="History"
            onPress={() => openScreen('JourneyHistory')}
          />

          <BottomItem
            icon="●"
            label="Profile"
            active
            onPress={() => openScreen('UserProfile')}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },

  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
  },

  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 9,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  content: {
    padding: 16,
    paddingTop: 20,
    paddingBottom: 25,
    gap: 16,
  },

  identityCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
  },

  avatar: {
    width: 64,
    height: 64,
    flexShrink: 0,
    borderRadius: 35,
    backgroundColor: '#263447',
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },

  avatarText: {
    fontSize: 20,
    fontWeight: '800',
  },

  name: {
    fontSize: 18,
    fontWeight: '700',
  },

  phone: {
    fontSize: 12,
    marginTop: 5,
  },

  activeBadge: {
    alignSelf: 'flex-start',
    marginTop: 8,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },

  activeDot: {
    width: 7,
    height: 7,
    borderRadius: 5,
  },

  activeText: {
    fontSize: 10,
    fontWeight: '700',
  },

  editButton: {
    minHeight: 46,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
  },

  editButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },

  editCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    gap: 14,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
  },

  inputGroup: {
    gap: 7,
  },

  inputLabel: {
    fontSize: 12,
    fontWeight: '600',
  },

  inputRow: {
    minHeight: 46,
    borderWidth: 1,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 10,
  },

  input: {
    flex: 1,
    minHeight: 44,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },

  clearButton: {
    width: 30,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },

  clearButtonText: {
    fontSize: 16,
    fontWeight: '700',
  },

  formButtons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },

  cancelButton: {
    flex: 1,
    minHeight: 46,
    borderWidth: 1,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },

  cancelButtonText: {
    fontSize: 13,
    fontWeight: '700',
  },

  saveButton: {
    flex: 1,
    minHeight: 46,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },

  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },

  vehicleCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    gap: 15,
  },

  vehicleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 10,
  },

  vehicleLabel: {
    fontSize: 13,
  },

  vehicleValue: {
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
  },

  registration: {
    fontSize: 12,
    fontWeight: '700',
    flexShrink: 1,
    textAlign: 'right',
  },

  linksContainer: {
    gap: 11,
  },

  linkCard: {
    borderWidth: 1,
    borderRadius: 11,
    padding: 15,
    minHeight: 76,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },

  linkLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  linkIconContainer: {
    width: 27,
    alignItems: 'center',
  },

  linkIcon: {
    fontSize: 23,
    fontWeight: '700',
  },

  linkTitle: {
    fontSize: 14,
    fontWeight: '700',
  },

  linkSubtitle: {
    fontSize: 11,
    marginTop: 5,
  },

  chevron: {
    fontSize: 26,
  },

  bottomNav: {
    minHeight: 65,
    borderTopWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: 5,
  },

  bottomItem: {
    flex: 1,
    minHeight: 51,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },

  bottomIcon: {
    fontSize: 19,
  },

  bottomLabel: {
    fontSize: 10,
    fontWeight: '600',
  },
});
