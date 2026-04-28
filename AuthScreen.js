import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  SafeAreaView,
} from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';

export default function AuthScreen({ onAuthSuccess }) {
  const [isLoading, setIsLoading] = useState(false);
  const [biometricAvailable, setBiometricAvailable] = useState(false);
  const [biometricType, setBiometricType] = useState('');

  useEffect(() => {
    checkBiometricAvailability();
  }, []);

  const checkBiometricAvailability = async () => {
    try {
      const compatible = await LocalAuthentication.hasHardwareAsync();
      const enrolled = await LocalAuthentication.isEnrolledAsync();
      const supportedTypes =
        await LocalAuthentication.supportedAuthenticationTypesAsync();

      if (compatible && enrolled) {
        setBiometricAvailable(true);
     
        if (
          supportedTypes.includes(
            LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION
          )
        ) {
          setBiometricType('Reconocimiento Facial');
        } else if (
          supportedTypes.includes(
            LocalAuthentication.AuthenticationType.FINGERPRINT
          )
        ) {
          setBiometricType('Huella Digital');
        } else {
          setBiometricType('Biometría');
        }
      } else {
        setBiometricAvailable(false);
        if (!compatible) {
          setBiometricType('no disponible en este dispositivo');
        } else {
          setBiometricType('no configurada');
        }
      }
    } catch (error) {
      console.error('Error verificando biometría:', error);
      setBiometricAvailable(false);
    }
  };

  const handleBiometricAuth = async () => {
    if (!biometricAvailable) {
    
      Alert.alert(
        'Biometría no disponible',
        'Este dispositivo no tiene biometría configurada. ¿Deseas continuar de todas formas?',
        [
          { text: 'Cancelar', style: 'cancel' },
          {
            text: 'Continuar',
            onPress: () => onAuthSuccess(),
          },
        ]
      );
      return;
    }

    setIsLoading(true);
    try {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Autentícate para acceder a VialApp',
        subtitle: 'Reporta incidentes viales de forma segura',
        cancelLabel: 'Cancelar',
        fallbackLabel: 'Usar PIN',
        disableDeviceFallback: false,
      });

      if (result.success) {
        onAuthSuccess();
      } else if (result.error === 'user_cancel') {
    
      } else if (result.error === 'lockout') {
        Alert.alert(
          'Demasiados intentos',
          'Has superado el límite de intentos. Espera un momento antes de volver a intentarlo.',
          [{ text: 'Entendido' }]
        );
      } else {
        Alert.alert(
          'Autenticación fallida',
          'No fue posible verificar tu identidad. Por favor intenta de nuevo.',
          [{ text: 'Intentar de nuevo', onPress: handleBiometricAuth }]
        );
      }
    } catch (error) {
      console.error('Error en autenticación:', error);
      Alert.alert(
        'Error',
        'Ocurrió un error inesperado durante la autenticación. Por favor intenta de nuevo.',
        [{ text: 'OK' }]
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        {/* Logo / Ícono */}
        <View style={styles.iconContainer}>
          <Text style={styles.appIcon}>🚦</Text>
        </View>

        {/* Título */}
        <Text style={styles.title}>VialApp</Text>
        <Text style={styles.subtitle}>
          Reporta incidentes viales{'\n'}en tu ciudad
        </Text>

        {/* Descripción */}
        <View style={styles.descriptionCard}>
          <Text style={styles.descriptionText}>
            📸 Fotografía el incidente{'\n'}
            📍 Registra la ubicación GPS{'\n'}
            📳 Detecta vibración del vehículo{'\n'}
            🔔 Recibe notificaciones de reportes
          </Text>
        </View>

        {/* Botón de autenticación */}
        <TouchableOpacity
          style={[styles.authButton, isLoading && styles.authButtonDisabled]}
          onPress={handleBiometricAuth}
          disabled={isLoading}
          activeOpacity={0.8}
        >
          {isLoading ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <>
              <Text style={styles.authButtonIcon}>
                {biometricAvailable ? '🔐' : '🔓'}
              </Text>
              <Text style={styles.authButtonText}>
                {biometricAvailable
                  ? `Ingresar con ${biometricType}`
                  : 'Ingresar'}
              </Text>
            </>
          )}
        </TouchableOpacity>

        {/* Estado de biometría */}
        <Text style={styles.biometricStatus}>
          {biometricAvailable
            ? `✅ ${biometricType} disponible`
            : `⚠️ Biometría ${biometricType}`}
        </Text>
      </View>

      <Text style={styles.footer}>
        Taller Desarrollo Móvil · SENA 2025
      </Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 30,
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#16213e',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 2,
    borderColor: '#e63946',
    elevation: 8,
    shadowColor: '#e63946',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
  },
  appIcon: {
    fontSize: 48,
  },
  title: {
    fontSize: 38,
    fontWeight: 'bold',
    color: '#ffffff',
    letterSpacing: 2,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#a8dadc',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 30,
  },
  descriptionCard: {
    backgroundColor: '#16213e',
    borderRadius: 16,
    padding: 20,
    marginBottom: 35,
    width: '100%',
    borderLeftWidth: 4,
    borderLeftColor: '#e63946',
  },
  descriptionText: {
    color: '#ccd6f6',
    fontSize: 15,
    lineHeight: 28,
  },
  authButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#e63946',
    paddingVertical: 16,
    paddingHorizontal: 40,
    borderRadius: 50,
    width: '100%',
    elevation: 6,
    shadowColor: '#e63946',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    gap: 10,
  },
  authButtonDisabled: {
    opacity: 0.7,
  },
  authButtonIcon: {
    fontSize: 22,
  },
  authButtonText: {
    color: '#ffffff',
    fontSize: 17,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  biometricStatus: {
    marginTop: 16,
    color: '#64748b',
    fontSize: 13,
  },
  footer: {
    color: '#334155',
    fontSize: 12,
    textAlign: 'center',
    paddingBottom: 20,
  },
});
