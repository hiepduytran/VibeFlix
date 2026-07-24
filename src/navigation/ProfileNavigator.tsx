import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import ProfileSelectionScreen from '../screens/ProfileSelectionScreen';
import EditProfileScreen from '../screens/EditProfileScreen';

import { RootStackParamList } from '../types';
const Stack = createNativeStackNavigator<RootStackParamList>();

const ProfileNavigator = () => {
  return (
    <Stack.Navigator id="Profile" screenOptions={{ headerShown: false }}>
      <Stack.Screen name="ProfileSelection" component={ProfileSelectionScreen} />
      <Stack.Screen name="EditProfile" component={EditProfileScreen} options={{ presentation: 'modal' }} />
    </Stack.Navigator>
  );
};

export default ProfileNavigator;
