import React, { useState,useEffect } from 'react';
import { 
  Modal, View, Text, ScrollView, TextInput, TouchableOpacity, StyleSheet , Platform,Pressable,Alert
} from 'react-native';
import {FrequencyPicker} from './FrequencyPicker'; // Adjust path
import TimePickerModule from '@react-native-community/datetimepicker'; // Adjust based on your library
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { scheduleMedicineNotifications } from '@/components/MedicineNotification';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface Medicine {
  id: number;
  name: string;
  time: string;
  frequency: string;
  timing: 'before' | 'after';
}

interface MedicationModalProps {
  isVisible: boolean;
  onClose: () => void;
 // onSave: (data: any) => void;
  selectedDate: string;
 // logs:Record<string, DayLog>
}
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
const STORAGE_KEY = '@wheez_calendar_logs';

export const MedicationModal = ({ isVisible, onClose, selectedDate }: MedicationModalProps) => {
  // Logic moved inside the component to keep pages clean
  const [medicines, setMedicines] = useState<Medication[]>([]);
  const [note, setNote] = useState('');
  const [showPicker, setShowPicker] = useState(false);
  const [activeMedId, setActiveMedId] = useState<number | null>(null);
  const [frequency, setFrequency] = useState('once_daily');
  const [time, setTime] = React.useState(new Date());
  const [savedLogs, setSavedLogs] = useState<Record<string, DayLog>>({});

  const addMedicine = () => {
    const newMed: Medicine = { id: Date.now(), name: '', time: '', frequency: '', timing: 'after' };
    setMedicines([...medicines, newMed]);
  };

  const updateMedicine = (id: number, field: keyof Medicine, value: string) => {
    setMedicines(prev => prev.map(m => m.id === id ? { ...m, [field]: value } : m));
  };

  const removeMedicine = (id: number) => {
    setMedicines(prev => prev.filter(m => m.id !== id));
  };

  const handleSave = () => {
    saveNote(); 
   // onSave({ medicines, note, date: selectedDate });
    onClose();
  };
const openTimePicker = (id: number) => {
  setActiveMedId(id);
  setShowPicker(true);
};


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
    //setSavedLogs(newLogs);
    if (Platform.OS != 'web') {
 
  
      const success = await scheduleMedicineNotifications(dayData.medicines[0]);
      if (success) {
        Alert.alert("Success", "Reminders scheduled!");
      } else {
        Alert.alert("Error", "Notification permissions denied.");
      }
    }
    
    // 5. Close modal and reset fields for next use
  
    resetForm(); // Helper to clear inputs
    onClose();
    
  } catch (e) {
    console.error("Failed to save log", e);
    alert("Error saving your log. Please try again.");
  }
};

const resetForm = () => {
  setNote('');
  setMedicines([{ id: Date.now(), name: '', time: '', frequency: '', timing: 'before' }]);
};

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




    useEffect(() => {
    const loadData = async () => {
      try {
        const jsonValue = await AsyncStorage.getItem(STORAGE_KEY);
        if (jsonValue !== null) {
            setSavedLogs(JSON.parse(jsonValue));
            if (isVisible) {
                const dayData = savedLogs[selectedDate];
        
            if (dayData) {
                setMedicines(dayData.medicines);
                setNote(dayData.note);
            } else {
                // Reset to empty if no data exists for this date
                setMedicines([]);
                setNote('');
            }
        }
        }
      } catch (e) {
        console.error("Failed to load logs", e);
      }
    };
    loadData();
  }, [isVisible]);

  return (
    <Modal visible={isVisible} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <Text style={styles.modalDate}>{selectedDate}</Text>
          
          <ScrollView style={styles.scrollArea}>
            {medicines.map((med, index) => (
              <View key={med.id} style={styles.medicationSection}>
                <View style={styles.medHeader}>
                  <Text style={styles.medLabel}>Medicine #{index + 1}</Text>
                  <TouchableOpacity onPress={() => removeMedicine(med.id)} style={styles.removeBtn}>
                    <Text style={styles.removeBtnText}>−</Text>
                  </TouchableOpacity>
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
                      onPress={() => updateMedicine(med.id, 'timing', t as 'before' | 'after')}
                    >
                      <Text style={[styles.toggleText, med.timing === t && styles.toggleTextActive]}>
                        {t.toUpperCase()} FOOD
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            ))}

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
              <Text style={styles.addBtnText}>+ Add Medicine</Text>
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
            <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
              <Text style={styles.closeBtnText}>Close</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
              <Text style={styles.saveBtnText}>Save Log</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
    // Paste your existing styles here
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
