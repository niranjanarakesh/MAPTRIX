
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// Main screens
import SplashScreen from '../screens/SplashScreen.jsx';
import WelcomeRoleSelection from '../screens/WelcomeRoleSelection.jsx';
import DriverDashboard from '../screens/DriverDashboard.jsx';
import PlanYourJourney from '../screens/PlanYourJourney.jsx';
import RoutePreview from '../screens/RoutePreview.jsx';
import LiveNavigation from '../screens/LiveNavigation.jsx';
import GPSLost from '../screens/GPSLost.jsx';

// Emergency screens
import EmergencySOS from '../screens/EmergencySOS.jsx';
import EmergencyMessagePreview from '../screens/EmergencyMessagePreview.jsx';

// Journey screens
import JourneyHistory from '../screens/JourneyHistory.jsx';

// Receiver screens
import ReceiverDashboard from '../screens/ReceiverDashboard.jsx';
import EmergencyAlertDetails from '../screens/EmergencyAlertDetails.jsx';
import EmergencyLocationMap from '../screens/EmergencyLocationMap.jsx';
import UserProfile from '../screens/UserProfile.jsx';
import EmergencyContactRegistration from '../screens/EmergencyContactRegistration.jsx';

// Settings screens
import Settings from '../screens/Settings.jsx';
import PermissionsSensorStatus from '../screens/PermissionsSensorStatus.jsx';
import NavigationPreferences from '../screens/NavigationPreferences.jsx';
import AboutMaptrix from '../screens/AboutMaptrix.jsx';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Splash"
        screenOptions={{
          headerShown: false,
          animation: 'fade',
          contentStyle: {
            backgroundColor: '#0C1322',
          },
        }}
      >

        {/* Main navigation */}
        <Stack.Screen
          name="Splash"
          component={SplashScreen}
        />

        <Stack.Screen
          name="Welcome"
          component={WelcomeRoleSelection}
        />

        <Stack.Screen
          name="DriverDashboard"
          component={DriverDashboard}
        />

        <Stack.Screen
          name="PlanYourJourney"
          component={PlanYourJourney}
        />

        <Stack.Screen
          name="RoutePreview"
          component={RoutePreview}
        />

        <Stack.Screen
          name="LiveNavigation"
          component={LiveNavigation}
        />

        <Stack.Screen
          name="GPSLost"
          component={GPSLost}
        />

        {/* Emergency navigation */}
        <Stack.Screen
          name="EmergencySOS"
          component={EmergencySOS}
        />

        <Stack.Screen
          name="EmergencyMessagePreview"
          component={EmergencyMessagePreview}
        />

        {/* Journey history */}
        <Stack.Screen
          name="JourneyHistory"
          component={JourneyHistory}
        />

        {/* Receiver navigation */}
        <Stack.Screen
          name="ReceiverDashboard"
          component={ReceiverDashboard}
        />

        <Stack.Screen
          name="EmergencyAlertDetails"
          component={EmergencyAlertDetails}
        />

        <Stack.Screen
          name="EmergencyLocationMap"
          component={EmergencyLocationMap}
        />

        <Stack.Screen
          name="UserProfile"
          component={UserProfile}
        />

        <Stack.Screen
          name="EmergencyContactRegistration"
          component={EmergencyContactRegistration}
        />

        {/* Settings */}
        <Stack.Screen
          name="Settings"
          component={Settings}
        />

        <Stack.Screen
          name="PermissionsSensorStatus"
          component={PermissionsSensorStatus}
        />

        <Stack.Screen
          name="NavigationPreferences"
          component={NavigationPreferences}
        />

        <Stack.Screen
          name="AboutMaptrix"
          component={AboutMaptrix}
        />

      </Stack.Navigator>
    </NavigationContainer>
  );
}