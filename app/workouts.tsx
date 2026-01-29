// app/workouts.tsx
import { View, Text, StyleSheet } from 'react-native';
import { Stack } from 'expo-router';

export default function WorkoutsScreen() {
  return (
    <View style={styles.container}>
      {/* This sets the header title for just this screen */}
      <Stack.Screen options={{ title: 'My Workouts' }} />
      <Text style={styles.text}>Welcome to the Workouts Page!</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  text: { fontSize: 18, fontWeight: '500' }
});