import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Vibration,
  SafeAreaView,
} from 'react-native';
import { Accelerometer } from 'expo-sensors';
import * as Notifications from 'expo-notifications';


Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export default function HomeScreen({ navigation }) {
  const [acceleration, setAcceleration] = useState({ x: 0, y: 0, z: 0 });
  const [shakeCount, setShakeCount] = useState(0);
  const [lastShakeTime, setLastShakeTime] = useState(0);
  const [sensorSubscription, setSensorSubscription] = useState(null);
  const [notificationPermission, setNotificationPermission] = useState(false);
  const shakeCountRef = useRef(0);

  useEffect(() => {
    requestNotificationPermission();
    startAccelerometer();

    return () => {
      stopAccelerometer();
    };
  }, []);

  const requestNotificationPermission = async () => {
    try {
      const { status } = await Notifications.requestPermissionsAsync();
      if (status === 'granted') {
        setNotificationPermission(true);
      } else {
    
        console.log('Permisos de notificación denegados');
      }
    } catch (error) {
      console.error('Error solicitando permisos de notificación:', error);
    }
  };

  const startAccelerometer = () => {
    try {
      Accelerometer.setUpdateInterval(200);
      const subscription = Accelerometer.addListener((data) => {
        setAcceleration(data);
        detectShake(data);
      });
      setSensorSubscription(subscription);
    } catch (error) {
      console.error('Error iniciando acelerómetro:', error);
    }
  };

  const stopAccelerometer = () => {
    if (sensorSubscription) {
      sensorSubscription.remove();
    }
  };

  const detectShake = (data) => {
    const SHAKE_THRESHOLD = 2.5;
    const SHAKE_COOLDOWN = 1000; 
    const magnitude = Math.sqrt(
      data.x * data.x + data.y * data.y + data.z * data.z
    );

    if (magnitude > SHAKE_THRESHOLD) {
      const now = Date.now();
      if (now - lastShakeTime > SHAKE_COOLDOWN) {
        setLastShakeTime(now);
        shakeCountRef.current += 1;
        setShakeCount(shakeCountRef.current);

      
        try {
          Vibration.vibrate(150);
        } catch (e) {
     
        }

      
        if (shakeCountRef.current % 3 === 0) {
          sendShakeNotification();
        }
      }
    }
  };

  const sendShakeNotification = async () => {
    if (!notificationPermission) return;
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: '⚠️ Movimiento brusco detectado',
          body: '¿Pasaste por un hueco? Toca para reportarlo rápidamente.',
          data: { screen: 'Reportar' },
        },
        trigger: null, 
      });
    } catch (error) {
      console.error('Error enviando notificación:', error);
    }
  };

  const getAccelMagnitude = () => {
    return Math.sqrt(
      acceleration.x ** 2 + acceleration.y ** 2 + acceleration.z ** 2
    ).toFixed(2);
  };

  const getShakeIntensityLabel = () => {
    const mag = parseFloat(getAccelMagnitude());
    if (mag < 1.2) return { label: 'Quieto', color: '#4ade80' };
    if (mag < 2.0) return { label: 'Movimiento suave', color: '#facc15' };
    if (mag < 2.5) return { label: 'Movimiento moderado', color: '#fb923c' };
    return { label: '⚠️ Movimiento brusco!', color: '#e63946' };
  };

  const intensity = getShakeIntensityLabel();

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
      
        <View style={styles.welcomeCard}>
          <Text style={styles.welcomeTitle}>¡Bienvenido a VialApp! 🚦</Text>
          <Text style={styles.welcomeText}>
            Reporta huecos, semáforos dañados y otros incidentes viales en tu
            ciudad. Tu reporte ayuda a mejorar las vías para todos.
          </Text>
        </View>

   
        <View style={styles.sensorCard}>
          <Text style={styles.cardTitle}>📳 Detector de Huecos</Text>
          <Text style={styles.sensorSubtitle}>
            El acelerómetro detecta movimientos bruscos mientras conduces
          </Text>

          <View style={styles.sensorGrid}>
            <View style={styles.sensorItem}>
              <Text style={styles.sensorAxis}>X</Text>
              <Text style={styles.sensorValue}>
                {acceleration.x.toFixed(3)}
              </Text>
            </View>
            <View style={styles.sensorItem}>
              <Text style={styles.sensorAxis}>Y</Text>
              <Text style={styles.sensorValue}>
                {acceleration.y.toFixed(3)}
              </Text>
            </View>
            <View style={styles.sensorItem}>
              <Text style={styles.sensorAxis}>Z</Text>
              <Text style={styles.sensorValue}>
                {acceleration.z.toFixed(3)}
              </Text>
            </View>
          </View>

          <View style={styles.magnitudeRow}>
            <Text style={styles.magnitudeLabel}>Magnitud: </Text>
            <Text style={styles.magnitudeValue}>{getAccelMagnitude()} m/s²</Text>
          </View>

          <View style={[styles.intensityBadge, { backgroundColor: intensity.color + '22', borderColor: intensity.color }]}>
            <Text style={[styles.intensityText, { color: intensity.color }]}>
              {intensity.label}
            </Text>
          </View>

          <Text style={styles.shakeCounter}>
            Movimientos detectados: <Text style={styles.shakeNumber}>{shakeCount}</Text>
          </Text>
        </View>

      
        <View style={styles.statusCard}>
          <Text style={styles.cardTitle}>📡 Estado del Sistema</Text>
          <View style={styles.statusRow}>
            <Text style={styles.statusDot}>
              {sensorSubscription ? '🟢' : '🔴'}
            </Text>
            <Text style={styles.statusLabel}>Acelerómetro</Text>
          </View>
          <View style={styles.statusRow}>
            <Text style={styles.statusDot}>
              {notificationPermission ? '🟢' : '🟡'}
            </Text>
            <Text style={styles.statusLabel}>
              Notificaciones{!notificationPermission ? ' (sin permiso)' : ''}
            </Text>
          </View>
        </View>

      
        <TouchableOpacity
          style={styles.reportButton}
          onPress={() => navigation.navigate('Reportar')}
          activeOpacity={0.85}
        >
          <Text style={styles.reportButtonText}>📸 Reportar Incidente Ahora</Text>
        </TouchableOpacity>


        <View style={styles.statsCard}>
          <Text style={styles.cardTitle}>📊 Cómo Funciona</Text>
          <Text style={styles.howToStep}>
            1️⃣ Autentícate con tu huella o rostro
          </Text>
          <Text style={styles.howToStep}>
            2️⃣ Fotografía el incidente vial
          </Text>
          <Text style={styles.howToStep}>
            3️⃣ La app registra automáticamente tu GPS
          </Text>
          <Text style={styles.howToStep}>
            4️⃣ Describe el problema y envía
          </Text>
          <Text style={styles.howToStep}>
            5️⃣ El acelerómetro detecta huecos en tiempo real
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f0f23',
  },
  scroll: {
    padding: 16,
    paddingBottom: 30,
    gap: 16,
  },
  welcomeCard: {
    backgroundColor: '#1a1a2e',
    borderRadius: 16,
    padding: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#e63946',
  },
  welcomeTitle: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  welcomeText: {
    color: '#94a3b8',
    fontSize: 14,
    lineHeight: 22,
  },
  sensorCard: {
    backgroundColor: '#1a1a2e',
    borderRadius: 16,
    padding: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#4ade80',
  },
  cardTitle: {
    color: '#ffffff',
    fontSize: 17,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  sensorSubtitle: {
    color: '#64748b',
    fontSize: 13,
    marginBottom: 16,
  },
  sensorGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 12,
  },
  sensorItem: {
    alignItems: 'center',
    backgroundColor: '#16213e',
    borderRadius: 12,
    padding: 12,
    minWidth: 80,
  },
  sensorAxis: {
    color: '#4ade80',
    fontSize: 13,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  sensorValue: {
    color: '#ffffff',
    fontSize: 14,
    fontFamily: 'monospace',
  },
  magnitudeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  magnitudeLabel: {
    color: '#94a3b8',
    fontSize: 14,
  },
  magnitudeValue: {
    color: '#facc15',
    fontSize: 14,
    fontWeight: 'bold',
  },
  intensityBadge: {
    borderRadius: 8,
    borderWidth: 1,
    padding: 8,
    alignItems: 'center',
    marginBottom: 8,
  },
  intensityText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  shakeCounter: {
    color: '#64748b',
    fontSize: 13,
    textAlign: 'center',
  },
  shakeNumber: {
    color: '#e63946',
    fontWeight: 'bold',
  },
  statusCard: {
    backgroundColor: '#1a1a2e',
    borderRadius: 16,
    padding: 20,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 10,
  },
  statusDot: {
    fontSize: 16,
  },
  statusLabel: {
    color: '#94a3b8',
    fontSize: 14,
  },
  reportButton: {
    backgroundColor: '#e63946',
    borderRadius: 16,
    padding: 18,
    alignItems: 'center',
    elevation: 6,
    shadowColor: '#e63946',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
  },
  reportButtonText: {
    color: '#ffffff',
    fontSize: 17,
    fontWeight: 'bold',
  },
  statsCard: {
    backgroundColor: '#1a1a2e',
    borderRadius: 16,
    padding: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#818cf8',
  },
  howToStep: {
    color: '#94a3b8',
    fontSize: 14,
    lineHeight: 28,
  },
});
