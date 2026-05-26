import { useEffect, useRef } from 'react';
import * as Notifications from 'expo-notifications';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true
  })
});

export async function registerForPushNotifications() {
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  if (finalStatus !== 'granted') return null;
  const token = await Notifications.getExpoPushTokenAsync();
  return token.data;
}

export function useNotificationListener(onNotification) {
  const listenerRef = useRef(null);
  useEffect(() => {
    listenerRef.current = Notifications.addNotificationReceivedListener(onNotification);
    return () => listenerRef.current?.remove();
  }, [onNotification]);
}

export async function sendLocalNotification(title, body, severity = 'INFO') {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: `BALOGUN [${severity}] ${title}`,
      body,
      sound: true,
      color: severity === 'CRITICAL' ? '#ff3333' : severity === 'HIGH' ? '#ffb800' : '#00ff88'
    },
    trigger: null
  });
}
