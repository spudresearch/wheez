import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ScrollView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useRouter } from 'expo-router';

interface Medication {
  id: number;
  name: string;
  time: string;
  frequency: string;
  timing: string;
}

export default function TodayScreen() {
  const [medicines, setMedicines] = useState<Medication[]>([]);
  const router = useRouter();

  // Format Current Date
  const today = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  // Fetch data whenever this screen comes into focus
  useFocusEffect(
    useCallback(() => {
      const loadData = async () => {
        try {
          const savedData = await AsyncStorage.getItem('medicines');
          if (savedData) {
            setMedicines(JSON.parse(savedData));
          }
        } catch (e) {
          console.error("Failed to load medicines", e);
        }
      };
      loadData();
    }, [])
  );

  return (
    <View style={styles.container}>
      {/* Header Section */}
      <View style={styles.header}>
        <View>
          <Text style={styles.dateText}>{today}</Text>
          <Text style={styles.welcomeText}>Today's Schedule</Text>
        </View>
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => router.push('/explore')} // Assuming Explore is your "Add" page
        >
          Add
        </TouchableOpacity>
      </View>

      {/* Medicine List */}
      {medicines.length > 0 ? (
        <FlatList
          data={medicines}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.timeContainer}>
                <Text style={styles.timeText}>{item.time}</Text>
                <Text style={styles.timingLabel}>{item.timing.toUpperCase()}</Text>
              </View>
              <View style={styles.infoContainer}>
                <Text style={styles.medName}>{item.name}</Text>
                <Text style={styles.frequencyText}>{item.frequency.replace('_', ' ')}</Text>
              </View>
              Circle
            </View>
          )}
        />
      ) : (
        <View style={styles.emptyContainer}>
         Medicine icon
          <Text style={styles.emptyText}>No medicines added for today.</Text>
          <TouchableOpacity 
            style={styles.emptyAddBtn}
            onPress={() => router.push('/explore')}
          >
            <Text style={styles.emptyAddBtnText}>Add your first medicine</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
    backgroundColor: '#fff',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#eee'
  },
  dateText: { fontSize: 14, color: '#6c757d', fontWeight: '500' },
  welcomeText: { fontSize: 24, fontWeight: 'bold', color: '#212529' },
  addButton: {
    backgroundColor: '#007AFF',
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 5,
  },
  listContent: { padding: 20 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  timeContainer: { alignItems: 'center', paddingRight: 15, borderRightWidth: 1, borderRightColor: '#eee' },
  timeText: { fontSize: 14, fontWeight: 'bold', color: '#007AFF' },
  timingLabel: { fontSize: 10, color: '#666', marginTop: 2 },
  infoContainer: { flex: 1, paddingLeft: 15 },
  medName: { fontSize: 18, fontWeight: '600', color: '#333' },
  frequencyText: { fontSize: 13, color: '#888', marginTop: 2 },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyText: { color: '#999', fontSize: 16, marginTop: 10, textAlign: 'center' },
  emptyAddBtn: { marginTop: 20, backgroundColor: '#007AFF', paddingVertical: 12, paddingHorizontal: 24, borderRadius: 8 },
  emptyAddBtnText: { color: '#fff', fontWeight: '600' }
});
