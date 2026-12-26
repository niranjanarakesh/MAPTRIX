
import React, { useState } from 'react';

import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  Pressable,
  StatusBar,
  Alert,
  KeyboardAvoidingView,
  Platform,
  useWindowDimensions,
  ActivityIndicator,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme } from '../context/ThemeContext.jsx';

const EMERGENCY_CONTACT_KEY = '@maptrix/emergency_contact';

export default function EmergencyContactRegistration({ navigation }) {
  const { isDark, colors: themeColors } = useTheme();
  const { width } = useWindowDimensions();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [relationship, setRelationship] = useState('');
  const [includeUncertainty, setIncludeUncertainty] = useState(true);
  const [saving, setSaving] = useState(false);

  const colors = {
    bg: themeColors.background,
    card: themeColors.surface,
    elevated: themeColors.surfaceSecondary,
    text: themeColors.text,
    muted: themeColors.muted,
    border: themeColors.border,
    primary: themeColors.primary,
    primaryBg: '#00D8FF',
    primaryText: '#005A6C',
  };

  const compact = width < 360;

  // SAVE CONTACT PERMANENTLY
  const saveContact = async () => {
    if (saving) return;

    if (!name.trim()) {
      Alert.alert('Missing name', 'Please enter the contact name.');
      return;
    }

    const digits = phone.replace(/\D/g, '');

    if (digits.length < 10 || digits.length > 15) {
      Alert.alert(
        'Invalid number',
        'Please enter a valid mobile number.'
      );
      return;
    }

    if (!relationship.trim()) {
      Alert.alert(
        'Missing relationship',
        'Please enter the relationship.'
      );
      return;
    }

    const contact = {
      name: name.trim(),
      phone: phone.trim(),
      relationship: relationship.trim(),
      includeUncertainty,
      updatedAt: new Date().toISOString(),
    };

    try {
      setSaving(true);

      // Store the contact on the device.
      await AsyncStorage.setItem(
        EMERGENCY_CONTACT_KEY,
        JSON.stringify(contact)
      );

      console.log('MAPTRIX: Emergency contact saved:', contact);

      Alert.alert(
        'Contact saved successfully',
        `${contact.name} has been registered as your emergency contact.`,
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error) {
      console.log(
        'MAPTRIX: Error saving emergency contact:',
        error
      );

      Alert.alert(
        'Unable to save contact',
        'Something went wrong while saving the emergency contact. Please try again.'
      );
    } finally {
      setSaving(false);
    }
  };

  // INPUT FIELD
  const renderField = ({
    label,
    value,
    onChangeText,
    keyboardType,
    icon,
    placeholder,
  }) => (
    <View style={styles.fieldContainer}>
      <Text style={[styles.fieldLabel, { color: colors.text }]}>
        {label}
      </Text>

      <View
        style={[
          styles.inputWrapper,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
          },
        ]}
      >
        {icon ? (
          <Text style={[styles.inputIcon, { color: colors.muted }]}>
            {icon}
          </Text>
        ) : null}

        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.muted}
          keyboardType={keyboardType || 'default'}
          autoCapitalize="words"
          style={[
            styles.input,
            { color: colors.text },
            icon ? { paddingLeft: 4 } : null,
          ]}
        />
      </View>
    </View>
  );

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.bg }]}
      edges={['top', 'bottom']}
    >
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={colors.bg}
      />

      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* HEADER */}
        <View
          style={[
            styles.header,
            { paddingHorizontal: compact ? 12 : 16 },
          ]}
        >
          <View style={styles.headerLeft}>
            <Pressable
              onPress={() => navigation.goBack()}
              style={[
                styles.iconButton,
                {
                  backgroundColor: colors.elevated,
                  borderColor: colors.border,
                },
              ]}
            >
              <Text style={[styles.backIcon, { color: colors.text }]}>
                ‹
              </Text>
            </Pressable>

            <View style={{ flex: 1 }}>
              <Text style={[styles.headerTitle, { color: colors.text }]}>
                Emergency Contact
              </Text>

              <Text style={[styles.subtitle, { color: colors.muted }]}>
                Register SMS SOS recipient
              </Text>
            </View>
          </View>
        </View>

        {/* SCROLLABLE FORM */}
        <ScrollView
          style={styles.scroll}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.content,
            { paddingHorizontal: compact ? 12 : 16 },
          ]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          {renderField({
            label: 'Contact Full Name',
            value: name,
            onChangeText: setName,
            placeholder: 'Enter full name',
          })}

          {renderField({
            label: 'Mobile Number (SMS)',
            value: phone,
            onChangeText: setPhone,
            keyboardType: 'phone-pad',
            icon: '☎',
            placeholder: '+91 98765 43210',
          })}

          <Text style={[styles.helperText, { color: colors.muted }]}>
            Used for SMS SOS dispatch when cellular service is available.
          </Text>

          {renderField({
            label: 'Relationship',
            value: relationship,
            onChangeText: setRelationship,
            placeholder: 'e.g. Parent, Spouse, Friend',
          })}

          {/* UNCERTAINTY RADIUS TOGGLE */}
          <Pressable
            onPress={() =>
              setIncludeUncertainty(previous => !previous)
            }
            style={[
              styles.toggleCard,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
              },
            ]}
          >
            <View style={styles.toggleText}>
              <Text style={[styles.toggleTitle, { color: colors.text }]}>
                Include Uncertainty Radius
              </Text>

              <Text
                style={[
                  styles.toggleDescription,
                  { color: colors.muted },
                ]}
              >
                Attach ±m error estimate in SOS SMS.
              </Text>
            </View>

            <View
              style={[
                styles.switch,
                {
                  backgroundColor: includeUncertainty
                    ? colors.primaryBg
                    : colors.elevated,
                  justifyContent: includeUncertainty
                    ? 'flex-end'
                    : 'flex-start',
                },
              ]}
            >
              <View style={styles.switchThumb} />
            </View>
          </Pressable>

          {/* INFORMATION CARD */}
          <View
            style={[
              styles.infoCard,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
              },
            ]}
          >
            <Text style={{ fontSize: 18, color: colors.primary }}>
              ⓘ
            </Text>

            <Text style={[styles.infoText, { color: colors.muted }]}>
              The uncertainty radius helps the receiver understand that a
              dead-reckoning location is an estimate, not an exact GPS fix.
            </Text>
          </View>
        </ScrollView>

        {/* SAVE BUTTON */}
        <View
          style={[
            styles.footer,
            {
              borderTopColor: colors.border,
              paddingHorizontal: compact ? 12 : 16,
            },
          ]}
        >
          <Pressable
            onPress={saveContact}
            disabled={saving}
            style={[
              styles.saveButton,
              saving && { opacity: 0.7 },
            ]}
          >
            {saving ? (
              <ActivityIndicator color="#005A6C" />
            ) : (
              <Text style={styles.saveButtonText}>
                ✓  Save Emergency Contact
              </Text>
            )}
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// STYLES
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },

  container: {
    flex: 1,
  },

  header: {
    paddingTop: 10,
    paddingBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },

  headerLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  backIcon: {
    fontSize: 34,
    lineHeight: 38,
    marginTop: -4,
  },

  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
  },

  subtitle: {
    fontSize: 13,
    marginTop: 3,
  },

  scroll: {
    flex: 1,
  },

  content: {
    paddingTop: 12,
    paddingBottom: 24,
    gap: 15,
    flexGrow: 1,
  },

  fieldContainer: {
    gap: 7,
  },

  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
  },

  inputWrapper: {
    minHeight: 50,
    borderRadius: 10,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
  },

  inputIcon: {
    fontSize: 19,
    marginRight: 10,
  },

  input: {
    flex: 1,
    minHeight: 48,
    fontSize: 14,
  },

  helperText: {
    fontSize: 12,
    marginTop: -9,
  },

  toggleCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 3,
  },

  toggleText: {
    flex: 1,
  },

  toggleTitle: {
    fontSize: 15,
    fontWeight: '600',
  },

  toggleDescription: {
    fontSize: 12,
    marginTop: 5,
    lineHeight: 18,
  },

  switch: {
    width: 48,
    height: 28,
    borderRadius: 20,
    padding: 4,
    flexDirection: 'row',
    alignItems: 'center',
  },

  switchThumb: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    elevation: 2,
  },

  infoCard: {
    borderRadius: 10,
    borderWidth: 1,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },

  infoText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
  },

  footer: {
    paddingTop: 12,
    paddingBottom: 12,
    borderTopWidth: 1,
  },

  saveButton: {
    minHeight: 52,
    borderRadius: 10,
    backgroundColor: '#00D8FF',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },

  saveButtonText: {
    color: '#005A6C',
    fontSize: 14,
    fontWeight: '700',
  },
});