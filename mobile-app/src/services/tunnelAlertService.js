
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SMS from 'expo-sms';

import {
  sendLocalNotification,
} from './notificationService.js';

const CONTACT_KEY = '@maptrix/emergency_contact';
const PENDING_ALERTS_KEY = '@maptrix_pending_tunnel_alerts';

// Read the actual emergency contact registered in MAPTRIX.
export const getRegisteredEmergencyContact = async () => {
  try {
    const saved = await AsyncStorage.getItem(CONTACT_KEY);

    if (!saved) {
      return null;
    }

    const contact = JSON.parse(saved);

    if (!contact?.name || !contact?.phone) {
      return null;
    }

    return contact;
  } catch (error) {
    console.error('MAPTRIX contact read error:', error);
    return null;
  }
};

// Store an alert if SMS cannot be opened or sent yet.
const savePendingAlert = async (alert) => {
  try {
    const saved = await AsyncStorage.getItem(PENDING_ALERTS_KEY);
    const existing = saved ? JSON.parse(saved) : [];

    await AsyncStorage.setItem(
      PENDING_ALERTS_KEY,
      JSON.stringify([
        ...existing,
        {
          ...alert,
          queuedAt: new Date().toISOString(),
        },
      ])
    );

    return true;
  } catch (error) {
    console.error('MAPTRIX pending alert error:', error);
    return false;
  }
};

export const getPendingTunnelAlerts = async () => {
  try {
    const saved = await AsyncStorage.getItem(PENDING_ALERTS_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch (error) {
    console.error('MAPTRIX pending alert read error:', error);
    return [];
  }
};

// Build the message using an estimated position when available.
const createTunnelMessage = ({
  event,
  source,
  location,
  uncertainty,
  tunnelName,
}) => {
  const isEntry = event === 'entry';

  const locationText =
    location &&
    Number.isFinite(location.latitude) &&
    Number.isFinite(location.longitude)
      ? `Estimated location: https://maps.google.com/?q=${location.latitude},${location.longitude}`
      : 'Location: Not currently available';

  const uncertaintyText =
    Number.isFinite(uncertainty)
      ? `Estimated uncertainty: ±${Math.round(uncertainty)} metres`
      : 'Estimated uncertainty: Not available';

  return [
    isEntry
      ? 'MAPTRIX TUNNEL ENTRY ALERT'
      : 'MAPTRIX TUNNEL EXIT UPDATE',
    '',
    isEntry
      ? 'The MAPTRIX user has entered a tunnel.'
      : 'The MAPTRIX user has exited the tunnel.',
    `Tunnel: ${tunnelName || 'Unknown tunnel'}`,
    `Detection: ${source || 'Navigation'}`,
    locationText,
    uncertaintyText,
    '',
    isEntry
      ? 'GPS may be unavailable. Please monitor the user.'
      : 'GPS tracking can resume. This is a safe-exit update.',
  ].join('\n');
};

// Shared function for real and dummy tunnel entry/exit.
export const triggerTunnelAlert = async ({
  event,
  source = 'real',
  location = null,
  uncertainty = null,
  tunnelName = 'Unknown tunnel',
}) => {
  if (!['entry', 'exit'].includes(event)) {
    throw new Error('Invalid tunnel alert event.');
  }

  const isEntry = event === 'entry';

  const title = isEntry
    ? 'MAPTRIX: Tunnel Entry'
    : 'MAPTRIX: Tunnel Exit';

  const body = isEntry
    ? 'Tunnel entry detected. Location estimation is active.'
    : 'Tunnel exit detected. GPS tracking can resume.';

  // Always notify the MAPTRIX user's own phone.
  const localNotification = await sendLocalNotification({
    title,
    body,
    type: isEntry ? 'tunnel_entry' : 'tunnel_exit',
    data: {
      source,
      tunnelName,
      location,
      uncertainty,
    },
  });

  const contact = await getRegisteredEmergencyContact();

  if (!contact) {
    return {
      notification: localNotification,
      smsStatus: 'no_registered_contact',
      message: null,
    };
  }

  const message = createTunnelMessage({
    event,
    source,
    location,
    uncertainty,
    tunnelName,
  });

  let smsStatus = 'not_sent';

  try {
    const available = await SMS.isAvailableAsync();

    if (!available) {
      await savePendingAlert({
        phone: contact.phone,
        contactName: contact.name,
        message,
        event,
        source,
      });

      smsStatus = 'sms_unavailable';
    } else {
      // IMPORTANT:
      // Expo SMS opens the phone's messaging application.
      // It does not silently send the message.
      await SMS.sendSMSAsync(
        [contact.phone],
        message
      );

      smsStatus = 'composer_opened';
    }
  } catch (error) {
    console.error('MAPTRIX SMS error:', error);

    await savePendingAlert({
      phone: contact.phone,
      contactName: contact.name,
      message,
      event,
      source,
    });

    smsStatus = 'failed_to_open';
  }

  return {
    notification: localNotification,
    smsStatus,
    message,
    contactName: contact.name,
  };
};
