// app/workouts.tsx
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, TextInput, Button,ScrollView, Platform,Pressable,Alert  } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import {FrequencyPicker} from '../components/FrequencyPicker'
import { scheduleMedicineNotifications } from '@/components/MedicineNotification';
const DAYS_OF_WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const STORAGE_KEY = '@wheez_calendar_logs';

interface Medication {
  id: number;
  name: string;
  time: string;
  frequency: string;
  timing: string;
}

interface DayLog {
  medicines: Medication[];
  note: string;
}

export default function CalendarScreen() {

  const [activeDate, setActiveDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date().toDateString());
  const [isModalVisible, setModalVisible] = useState(false);

  const year = activeDate.getFullYear();
  const month = activeDate.getMonth();
  const [note, setNote] = useState('');
  const [savedLogs, setSavedLogs] = useState<Record<string, DayLog>>({});

  const [medicineName, setMedicineName] = useState('');

  const [startTime, setStartTime] = useState('');

  const [frequency, setFrequency] = useState('once_daily');
  const [timing, setTiming] = useState('before'); // 'before' or 'after'
  const [time, setTime] = React.useState(new Date());
  // Calculate grid
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // Create array for the grid: [null, null, 1, 2, 3...]
  const calendarGrid = [
    ...Array(firstDayOfMonth).fill(null), // Empty slots for previous month
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1)
  ];

  const changeMonth = (n: number) => {
    const newDate = new Date(year, month + n, 1);
    setActiveDate(newDate);
  };

const [showPicker, setShowPicker] = useState(false);
const [activeMedId, setActiveMedId] = useState<number | null>(null);
const [medicines, setMedicines] = useState<Medication[]>([
  { id: Date.now(), name: '', time: '', frequency: '', timing: 'before' }
]);

const onTimeChange = (event: DateTimePickerEvent, selectedDate?: Date) => {
  setShowPicker(false); // Close picker immediately for better UX
  
  if (event.type === 'set' && selectedDate && activeMedId !== null) {
    // Format the time to a readable string: "08:30 AM"
    const timeString = selectedDate.toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit', 
      hour12: true 
    });
    
    // Update the specific medicine in the array
    updateMedicine(activeMedId, 'time', timeString);
  }
  setActiveMedId(null);
};

const openTimePicker = (id: number) => {
  setActiveMedId(id);
  setShowPicker(true);
};
const addMedicine = () => {
  setMedicines([...medicines, { id: Date.now(), name: '', time: '', frequency: '', timing: 'before' }]);
};

const removeMedicine = (id: number) => {
  if (medicines.length > 0) {
    setMedicines(medicines.filter(m => m.id !== id));
  }
};

const updateMedicine = (id: number, field: any, value: any) => {
  setMedicines(medicines.map(m => m.id === id ? { ...m, [field]: value } : m));
};

    // 1. LOAD logs from storage on startup
  useEffect(() => {
    const loadData = async () => {
      try {
        const jsonValue = await AsyncStorage.getItem(STORAGE_KEY);
        if (jsonValue !== null) setSavedLogs(JSON.parse(jsonValue));
      } catch (e) {
        console.error("Failed to load logs", e);
      }
    };
    loadData();
  }, []);



const saveNote = async () => {
  try {
    // 1. Create a data object for the selected date
    const dayData = {
      medicines: medicines, // This is the array of medicine objects
      note: note            // This is your general text note
    };

    // 2. Update the logs state with the new object
    const newLogs = { 
      ...savedLogs, 
      [selectedDate]: dayData 
    };

    // 3. Save to AsyncStorage
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newLogs));
    
    // 4. Update local state
    setSavedLogs(newLogs);
    if (Platform.OS != 'web') {
 
  
      const success = await scheduleMedicineNotifications(dayData.medicines[0]);
      if (success) {
        Alert.alert("Success", "Reminders scheduled!");
      } else {
        Alert.alert("Error", "Notification permissions denied.");
      }
    }
    
    // 5. Close modal and reset fields for next use
    setModalVisible(false);
    resetForm(); // Helper to clear inputs
    
  } catch (e) {
    console.error("Failed to save log", e);
    alert("Error saving your log. Please try again.");
  }
};



// Helper function to clear state
const resetForm = () => {
  setNote('');
  setMedicines([{ id: Date.now(), name: '', time: '', frequency: '', timing: 'before' }]);
};


const TimePickerModule = (props: any) => {
  const [showWebModal, setShowWebModal] = useState(true);
  // Store local state for web so we don't trigger parent onChange until "Done"
  const [tempTime, setTempTime] = useState(props.value);

  const displayTime = props.value.toLocaleTimeString([], { 
    hour: '2-digit', 
    minute: '2-digit',
    hour12: true 
  });

  if (Platform.OS === 'web') {
    const handleConfirm = () => {
      props.onChange({ type: 'set' }, tempTime);
      setShowWebModal(false);
    };
    return (
      <View>
        

        <Modal visible={showPicker} transparent animationType="fade">
          <Pressable style={styles.modalOverlay} onPress={() => setShowWebModal(false)}>
            {/* stopPropagation prevents the modal from closing when clicking the white box */}
            <Pressable style={styles.modalContent} onPress={(e) => e.stopPropagation()}>
              <Text style={styles.modalTitle}>Set Time</Text>
              
              <input
                type="time"
                defaultValue={tempTime.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
                style={styles.htmlInput}
                onChange={(e) => {
                  const [hours, minutes] = e.target.value.split(':');
                  const newDate = new Date();
                  newDate.setHours(parseInt(hours), parseInt(minutes));
                  setTempTime(newDate); // Only update local state
                }}
              />

              <View style={styles.buttonRow}>
                <TouchableOpacity onPress={() => setShowPicker(false)}>
                  <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.confirmButton} onPress={handleConfirm}>
                  <Text style={styles.confirmButtonText}>Confirm</Text>
                </TouchableOpacity>
              </View>
            </Pressable>
          </Pressable>
        </Modal>
      </View>
    );
  }

  return <DateTimePicker {...props} />;
};


  var modalData = <Modal visible={isModalVisible} transparent animationType="slide">
  <View style={styles.overlay}>
    <View style={styles.modal}>
      <Text style={styles.modalDate}>{selectedDate}</Text>
      
      <ScrollView style={styles.scrollArea}>
        {medicines.map((med, index) => (
          <View key={med.id} style={styles.medicationSection}>
            <View style={styles.medHeader}>
              <Text style={styles.medLabel}>Medicine #{index + 1}</Text>
              {medicines.length > 0 && (
                <TouchableOpacity onPress={() => removeMedicine(med.id)} style={styles.removeBtn}>
                  <Text style={styles.removeBtnText}>−</Text>
                </TouchableOpacity>
              )}
            </View>

            <TextInput 
              style={styles.input} 
              placeholder="Medicine Name" 
              value={med.name}
              onChangeText={(val) => updateMedicine(med.id, 'name', val)}
            />
            
            <View style={styles.row}>
              <View style={styles.column}>
              <TouchableOpacity 
                  style={[styles.input, { flex: 1, marginRight: 8, justifyContent: 'center' }]} 
                  onPress={() => openTimePicker(med.id)}
                >
                  <Text style={{ color: med.time ? '#000' : '#999' }}>
                    {med.time || "Select Time"}
                  </Text>
          </TouchableOpacity>
          </View>
            <View style={styles.column}>
               <FrequencyPicker 
                  value={med.frequency} 
                  onSelect={(val: string) => {setFrequency(val); updateMedicine(med.id, 'frequency', val)}} 
                />
                </View>
            </View>

            <View style={styles.buttonGroup}>
              {['before', 'after'].map((t) => (
                <TouchableOpacity 
                  key={t}
                  style={[styles.toggleBtn, med.timing === t && styles.toggleBtnActive]}
                  onPress={() => updateMedicine(med.id, 'timing', t)}
                >
                  <Text style={[styles.toggleText, med.timing === t && styles.toggleTextActive]}>
                    {t.toUpperCase()} FOOD
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}{/* The Actual Picker Component (renders as a modal overlay on Android/iOS) */}
{showPicker && (
  <TimePickerModule
          value={time}
          mode="time"
          is24Hour={false}
          display="default"
          onChange={onTimeChange}
        />
) 

}

        <TouchableOpacity style={styles.addBtn} onPress={addMedicine}>
          <Text style={styles.addBtnText}>+ Add Another Medicine</Text>
        </TouchableOpacity>

        <TextInput 
          style={[styles.input, styles.multiline]} 
          value={note} 
          onChangeText={setNote} 
          placeholder="General daily notes..." 
          multiline
        />
      </ScrollView>

      <View style={styles.footerRow}>
        <TouchableOpacity style={styles.closeBtn} onPress={() => setModalVisible(false)}>
          <Text style={styles.closeBtnText}>Close</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.saveBtn} onPress={saveNote}>
          <Text style={styles.saveBtnText}>Save Log</Text>
        </TouchableOpacity>
      </View>
    </View>
  </View>
</Modal>


  return (
<View style={styles.container}>
      <Text style={styles.header}>{activeDate.toLocaleString('default', { month: 'long' })} {year}</Text>
      
      <View style={styles.grid}>
        {calendarGrid.map((day, index) => {
          const dStr = day ? new Date(year, month, day).toDateString() : '';
          const hasData = day && savedLogs[dStr];

          return (
            <TouchableOpacity 
              key={index} 
              style={[styles.dayCell, hasData && styles.activeDay]}
              onPress={() => {
                if(day) {
                  setSelectedDate(dStr);
                  //setNote(savedLogs[dStr] || '');
                  const existingLog = savedLogs[dStr];
                  if (existingLog) {
                    // Access the .note property of the DayLog object
                    setNote(existingLog.note); 
                    
                    // Also load the medicines into state so the list appears in the modal
                    setMedicines(existingLog.medicines || []); 
                  } else {
                    // Clear the fields if no log exists for this date
                    setNote('');
                    setMedicines([{ id: Date.now(), name: '', time: '', frequency: '', timing: 'before' }]);
                  }
                  setModalVisible(true);
                }
              }}
            >
              <Text style={{ color: day ? '#000' : '#ccc' }}>{day}</Text>
              {hasData && <View style={styles.dot} />}
            </TouchableOpacity>
          );
        })}
      </View>

      {modalData}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#fff', marginTop: 50 },
  header: { fontSize: 22, fontWeight: 'bold', textAlign: 'center', marginBottom: 20 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  dayCell: { width: '14.28%', height: 50, justifyContent: 'center', alignItems: 'center', borderBottomWidth: 0.5, borderColor: '#eee' },
  activeDay: { backgroundColor: '#f0f7ff' },
  dot: { width: 4, height: 4, borderRadius: 2, backgroundColor: '#007AFF', marginTop: 4 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', padding: 20 },
  modal: { backgroundColor: 'white', borderRadius: 20, padding: 20, shadowOpacity: 0.2 },
  modalDate: { fontSize: 16, fontWeight: 'bold', marginBottom: 10 },
  input: { borderBottomWidth: 1, borderColor: '#ddd', height: 80, marginBottom: 20, textAlignVertical: 'top' },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
   column: {
    flex: 1, // Each takes exactly 50%
    paddingHorizontal: 4, // Replaces marginRight: 8 for better symmetry
  },
  medicationSection: {
    width: '100%',
    backgroundColor: '#f9f9f9', // Light background to distinguish it
    borderRadius: 8,
    padding: 10,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#eee',
  },

buttonGroup: { flexDirection: 'row', gap: 10 },
  toggleBtn: { flex: 1, padding: 8, borderRadius: 6, backgroundColor: '#e9ecef', alignItems: 'center' },
  toggleBtnActive: { backgroundColor: '#28a745' },
  toggleText: { fontSize: 12, color: '#495057' },
  toggleTextActive: { color: 'white', fontWeight: 'bold' },

  multiline: {
    minHeight: 80,
    textAlignVertical: 'top', // Ensures text starts at the top on Android
    paddingTop: 10,
  },

  // Footer
  footerRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  closeBtn: { padding: 12 },
  saveBtn: { backgroundColor: '#007bff', paddingVertical: 12, paddingHorizontal: 25, borderRadius: 8 },
  saveBtnText: { color: 'white', fontWeight: 'bold' },

  medHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  medLabel: { fontWeight: 'bold', color: '#495057' },
  
  // Remove button (-)
  removeBtn: { backgroundColor: '#ffeded', width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  removeBtnText: { color: '#ff4d4d', fontWeight: 'bold', fontSize: 18 },
    closeBtnText: { color: 'red', fontWeight: 'bold' },
  // Add button (+)
  addBtn: { borderStyle: 'dashed', borderWidth: 1, borderColor: '#007bff', borderRadius: 8, padding: 12, alignItems: 'center', marginBottom: 20 },
  addBtnText: { color: '#007bff', fontWeight: '600' },
  scrollArea: { marginVertical: 10 },
 webInput: {
    height: 45,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    paddingHorizontal: 10,
    backgroundColor: '#fff',
    fontSize: 16,
  },


   inputBox: {
    height: 48,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    paddingHorizontal: 12,
    justifyContent: 'center',
    backgroundColor: '#fff',
    minWidth: 120,
  },
  inputText: {
    fontSize: 16,
    color: '#333',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    padding: 24,
    borderRadius: 16,
    alignItems: 'center',
    width: 280,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  htmlInput: {
    fontSize: '24px',
    padding: '10px',
    border: '1px solid #ddd',
    borderRadius: '4px',
    cursor: 'pointer',
    fontFamily: 'inherit',
    marginBottom: 20,
  } as any,
  closeButton: {
    backgroundColor: '#2196F3',
    paddingVertical: 10,
    paddingHorizontal: 30,
    borderRadius: 8,
  },
  closeButtonText: {
    color: 'white',
    fontWeight: '600',
  },

  

  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    width: '100%',
    gap: 20,
    alignItems: 'center'
  },
  cancelText: { color: '#666', fontWeight: '500' },
  confirmButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
  },
  confirmButtonText: { color: 'white', fontWeight: '600' }

});