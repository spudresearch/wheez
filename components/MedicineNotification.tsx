import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// Define the shape of your Medicine object
export interface Medicine {
  id: number;
  name: string;
  time: string; // "08:04 PM"
  frequency: string;
  timing: string;
}

export const scheduleMedicineNotifications = async (medicine: Medicine) => {
  // 1. Request permissions (required for iOS and Android 13+)
  const { status } = await Notifications.getPermissionsAsync();
  if (status !== 'granted') {
    const { status: newStatus } = await Notifications.requestPermissionsAsync();
    if (newStatus !== 'granted') return false;
  }

  const { id, name, time, frequency } = medicine;

  // 2. Parse "08:04 PM" to 24-hour numbers
  const [timePart, modifier] = time.split(' ');
  let [hours, minutes] = timePart.split(':').map(Number);
  
  if (modifier === 'PM' && hours < 12) hours += 12;
  if (modifier === 'AM' && hours === 12) hours = 0;

  // 3. Clean up previous schedules for this medicine
  // We use a prefix because one medicine might have multiple daily slots
  const allNotifications = await Notifications.getAllScheduledNotificationsAsync();
  for (const notification of allNotifications) {
    if (notification.identifier.startsWith(`med-${id}`)) {
      await Notifications.cancelScheduledNotificationAsync(notification.identifier);
    }
  }

  // 4. Determine Triggers based on frequency
  // 'count' is how many times a day, 'interval' is hours between them
  let count = 1;
  let interval = 0;

  switch (frequency) {
    case 'once_daily':   count = 1; break;
    case 'twice_daily':  count = 2; interval = 12; break;
    case '3_times_daily': count = 3; interval = 8; break;
    case '4_times_daily': count = 4; interval = 6; break;
    case '6_times_daily': count = 6; interval = 4; break;
    default: count = 1;
  }

  // 5. Schedule each slot
  for (let i = 0; i < count; i++) {
    const triggerHour = (hours + i * interval) % 24;
    
    await Notifications.scheduleNotificationAsync({
      identifier: `med-${id}-${i}`,
      content: {
        title: "💊 Medication Reminder",
        body: `It's time to take your ${name} (${medicine.timing} meal)`,
        sound: true,
        priority: Notifications.AndroidNotificationPriority.HIGH,
        data: { id },
      },
      trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DAILY, 
        hour: triggerHour,
        minute: minutes,
       // repeats: true, // OS will handle this daily
      },
    });
  }
  
  return true;
};
