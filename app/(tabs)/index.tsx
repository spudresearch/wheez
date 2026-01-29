import { Image } from 'expo-image';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, ActivityIndicator ,ScrollView } from 'react-native';
import React, { useState,useEffect  } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';

// Define the type for user details
interface UserProfile {
  name: string;
  age: string;
}

const STORAGE_KEY = '@user_profile';


export default function HomeScreen() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [formData, setFormData] = useState<UserProfile>({ name: '', age: '' });
  const [loading, setLoading] = useState(true);
  const router = useRouter(); // Initialize the router hook
type AppRoutes = "workouts" | "settings" | "Calendar";

  // handle useEffect

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const savedData = await AsyncStorage.getItem(STORAGE_KEY);
        if (savedData) setUser(JSON.parse(savedData));
      } catch (e) {
        console.error("Failed to load profile", e);
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, []);

  // handle Press


    const handleNavigation = (route: AppRoutes) => {
    // Navigate to the filename you created (workouts.tsx)
    //router.push('/workouts'); 
    router.push(`/${route}` as any);
  };



  const handleSaveProfile = async () => {
    if (formData.name && formData.age) {
      try {
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(formData));
        setUser(formData);
      } catch (e) {
        console.error("Failed to save profile", e);
      }
    }
  };

  if (loading) return <ActivityIndicator size="large" style={{flex: 1}} />;



  const handleStart = () => {
    if (formData.name && formData.age) {
      setUser(formData);
    }
  };

  // 1. User Form (Ask for basic information)
   if (!user) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Welcome to Wheez</Text>
        <TextInput 
          style={styles.input} 
          placeholder="Name" 
          value={formData.name}
          onChangeText={(t) => setFormData({...formData, name: t})} 
        />
        <TextInput 
          style={styles.input} 
          placeholder="Age" 
          keyboardType="numeric"
          value={formData.age}
          onChangeText={(t) => setFormData({...formData, age: t})} 
        />
        <TouchableOpacity style={styles.button} onPress={handleSaveProfile}>
          <Text style={styles.buttonText}>Save & Enter</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.welcome}>Hello, {user.name}!</Text>
      <View style={styles.navGrid}>
        <NavBtn title="Workouts" color="#4CAF50" onPress={() => handleNavigation('workouts')}/>
        <NavBtn title="Calendar" color="#9d2828" onPress={() => handleNavigation('Calendar')}/>
        <NavBtn title="Settings" color="#757575" onPress={() => handleNavigation('settings')}/>
      </View>
      <TouchableOpacity 
        style={styles.resetLink} 
        onPress={async () => {
          await AsyncStorage.removeItem(STORAGE_KEY);
          setUser(null);
        }}>
        <Text style={{color: '#FF3B30'}}>Reset Profile</Text>
      </TouchableOpacity>
    </View>
  );
}
// Helper component for Dashboard buttons
const NavBtn = ({ title, color, onPress  }: { title: string; color: string ;onPress: () => void}) => (
  <TouchableOpacity style={[styles.card, { backgroundColor: color }]} 
    onPress={onPress}
  >
    <Text style={styles.cardText}>{title}</Text>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: 'center', backgroundColor: '#fff' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  input: { borderWidth: 1, borderColor: '#ddd', padding: 15, borderRadius: 10, marginBottom: 15 },
  button: { backgroundColor: '#007AFF', padding: 15, borderRadius: 10, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: 'bold' },
  welcome: { fontSize: 22, fontWeight: 'bold', marginBottom: 20 },
  navGrid: { flexDirection: 'row', justifyContent: 'space-between' },
  card: { width: '48%', height: 100, borderRadius: 15, justifyContent: 'center', alignItems: 'center' },
  cardText: { color: '#fff', fontWeight: 'bold' },
  resetLink: { marginTop: 40, alignSelf: 'center' }
});


