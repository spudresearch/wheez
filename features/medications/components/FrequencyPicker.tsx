import React, { useState } from 'react';
import { 
  View, Text, TouchableOpacity, Modal, FlatList, 
  StyleSheet, Platform, Pressable 
} from 'react-native';


const FREQUENCY_OPTIONS = [
  { label: 'Once a day', value: 'once_daily' },
  { label: 'Twice a day', value: 'twice_daily' },
  { label: '3 times a day', value: '3_times_daily' },
  { label: '4 times a day', value: '4_times_daily' },
  { label: '5 times a day', value: '5_times_daily' },
  { label: '6 times a day', value: '6_times_daily' },
  { label: 'Every alternate day', value: 'alternate_day' },
  { label: 'Weekly', value: 'weekly' },
  { label: 'Monthly', value: 'monthly' },
];

export const FrequencyPicker = ({ value, onSelect }: any) => {
  const [visible, setVisible] = useState(false);

  // Find the label for the current value to display in the "input"
  const currentLabel = FREQUENCY_OPTIONS.find(opt => opt.value === value)?.label || 'Select Frequency';

  const handleSelect = (item: any) => {
    onSelect(item.value);
    setVisible(false);
  };

  return (
    <View>
      <Text style={styles.label}>Frequency</Text>
      
      {/* The "Fake" Input Box */}
      <Pressable style={styles.inputTrigger} onPress={() => setVisible(true)}>
        <Text style={styles.inputText}>{currentLabel}</Text>
        <Text style={styles.chevron}>▼</Text>
      </Pressable>

      {/* Selection Modal */}
      <Modal visible={visible} transparent animationType="fade">
        <Pressable style={styles.modalOverlay} onPress={() => setVisible(false)}>
          <View style={styles.modalContent}>
            <FlatList
              data={FREQUENCY_OPTIONS}
              keyExtractor={(item) => item.value}
              renderItem={({ item }) => (
                <TouchableOpacity 
                  style={styles.optionItem} 
                  onPress={() => handleSelect(item)}
                >
                  <Text style={[
                    styles.optionText, 
                    value === item.value && styles.selectedText
                  ]}>
                    {item.label}
                  </Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}
const styles = StyleSheet.create({
  label: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
    fontWeight: '600',
  },
  inputTrigger: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    height: 50,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 10,
    paddingHorizontal: 15,
    backgroundColor: '#F9F9F9',
    ...Platform.select({
      web: { cursor: 'pointer' }
    })
  },
  inputText: {
    fontSize: 16,
    color: '#333',
  },
  chevron: {
    color: '#999',
    fontSize: 12,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: 'white',
    borderRadius: 15,
    maxHeight: '70%',
    overflow: 'hidden',
  },
  optionItem: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  optionText: {
    fontSize: 16,
    textAlign: 'center',
    color: '#333',
  },
  selectedText: {
    color: '#007AFF',
    fontWeight: 'bold',
  },
});

