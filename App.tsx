import React from 'react';
import { StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import AppNavigator from './src/navigations/AppNavigator';
import { AuthProvider } from './src/contexts/AuthContext';

const App: React.FC = () => {
  return (
    <NavigationContainer>
      <AuthProvider>
      <AppNavigator />
      </AuthProvider>
    </NavigationContainer>
  );
};

export default App;

const styles = StyleSheet.create({});
