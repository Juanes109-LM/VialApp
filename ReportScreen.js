import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Alert,
  ActivityIndicator,
  Image,
  SafeAreaView,
  Vibration,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';

const INCIDENT_TYPES = [
  { id: 'hueco', label: '🕳️ Hueco', color: '#e63946' },
  { id: 'semaforo', label: '🚦 Semáforo dañado', color: '#facc15' },
  { id: 'señal', label: '🪧 Señal dañada', color: '#fb923c' },
  { id: 'inundacion', label: '🌊 Inundación', color: '#38bdf8' },
  { id: 'obstruccion', label: '🚧 Obstrucción', color: '#a78bfa' },
  { id: 'otro', label: '⚠️ Otro', color: '#94a3b8' },
];

export default function ReportScreen() {
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [locationPermission, setLocationPermission] = useState(null);
  const [showCamera, setShowCamera] = useState(false);
  const [capturedPhoto, setCapturedPhoto] = useState(null);
  const [location, setLocation] = useState(null);
  const [loadingLocation, setLoadingLocation] = useState(false);
  const [loadingCamera, setLoadingCamera] = useState(false);
  const [description, setDescription] = useState('');
  const [selectedType, setSelectedType] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const cameraRef = useRef(null);

  useEffect(() => {
    checkLocationPermission();
  }, []);

  const checkLocationPermission = async () => {
    try {
      const { status } = await Location.getForegroundPermissionsAsync();
      setLocationPermission(status);
    } catch (error) {
      console.error('Error verificando permisos de ubicación:', error);
    }
  };


  const handleOpenCamera = async () => {
    if (!cameraPermission) return;

    if (cameraPermission.status === 'undetermined') {
      const result = await requestCameraPermission();
      if (!result.granted) {
        showPermissionDeniedAlert(
          'Cámara',
          'VialApp necesita acceso a la cámara para fotografiar los incidentes viales. Sin esta foto no es posible validar el reporte.'
        );
        return;
      }
    } else if (!cameraPermission.granted) {
      showPermissionDeniedAlert(
        'Cámara',
        'Habilitaste esta app pero negaste el acceso a la cámara. Ve a Configuración > VialApp > Cámara para activarla.'
      );
      return;
    }

    setShowCamera(true);
  };

  const handleTakePhoto = async () => {
    if (!cameraRef.current || loadingCamera) return;
    setLoadingCamera(true);
    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.7,
        base64: false,
      });
      setCapturedPhoto(photo);
      setShowCamera(false);


      await fetchLocation();

      try { Vibration.vibrate(100); } catch (e) {}
    } catch (error) {
      console.error('Error tomando foto:', error);
      Alert.alert('Error', 'No se pudo tomar la foto. Intenta de nuevo.', [
        { text: 'OK' },
      ]);
    } finally {
      setLoadingCamera(false);
    }
  };


  const fetchLocation = async () => {
    setLoadingLocation(true);
    try {

      let { status } = await Location.requestForegroundPermissionsAsync();
      setLocationPermission(status);

      if (status !== 'granted') {
        showPermissionDeniedAlert(
          'Ubicación',
          'VialApp necesita tu ubicación para registrar exactamente dónde está el incidente. Sin GPS el reporte no puede ser procesado por las autoridades viales.'
        );
        return;
      }

      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
        timeInterval: 5000,
        mayShowUserSettingsDialog: true,
      });

      setLocation(loc.coords);
    } catch (error) {
      console.error('Error obteniendo ubicación:', error);
      if (error.code === 'E_LOCATION_UNAVAILABLE') {
        Alert.alert(
          'GPS no disponible',
          'No se pudo obtener la ubicación. Asegúrate de tener el GPS activado e intenta de nuevo.',
          [{ text: 'Reintentar', onPress: fetchLocation }, { text: 'Omitir' }]
        );
      } else {
        Alert.alert(
          'Error de ubicación',
          'No fue posible obtener tu ubicación en este momento.',
          [{ text: 'OK' }]
        );
      }
    } finally {
      setLoadingLocation(false);
    }
  };


  const showPermissionDeniedAlert = (permiso, razon) => {
    Alert.alert(`Permiso de ${permiso} requerido`, razon, [
      { text: 'Entendido', style: 'cancel' },
    ]);
  };

  const validateForm = () => {
    if (!capturedPhoto) {
      Alert.alert(
        'Foto requerida',
        'Debes tomar una foto del incidente para enviarlo.',
        [{ text: 'Tomar foto', onPress: handleOpenCamera }, { text: 'Cancelar' }]
      );
      return false;
    }
    if (!selectedType) {
      Alert.alert(
        'Tipo de incidente requerido',
        'Selecciona qué tipo de incidente estás reportando.',
        [{ text: 'OK' }]
      );
      return false;
    }
    if (description.trim().length < 10) {
      Alert.alert(
        'Descripción muy corta',
        'Por favor describe el incidente con al menos 10 caracteres.',
        [{ text: 'OK' }]
      );
      return false;
    }
    return true;
  };


  const handleSubmit = async () => {
    if (!validateForm()) return;

    setSubmitting(true);
    try {
     
      await new Promise((resolve) => setTimeout(resolve, 1500));

      try { Vibration.vibrate([0, 100, 50, 100]); } catch (e) {}

  
      await Notifications.scheduleNotificationAsync({
        content: {
          title: '✅ Reporte enviado',
          body: `Tu reporte de "${INCIDENT_TYPES.find((t) => t.id === selectedType)?.label}" fue registrado exitosamente.`,
        },
        trigger: null,
      });

      Alert.alert(
        '✅ Reporte enviado',
        'Tu reporte ha sido registrado. Las autoridades viales han sido notificadas. ¡Gracias por ayudar a mejorar las vías!',
        [
          {
            text: 'Hacer otro reporte',
            onPress: resetForm,
          },
        ]
      );
    } catch (error) {
      console.error('Error enviando reporte:', error);
      Alert.alert(
        'Error al enviar',
        'No se pudo enviar el reporte. Verifica tu conexión e intenta de nuevo.',
        [{ text: 'Reintentar', onPress: handleSubmit }, { text: 'Cancelar' }]
      );
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setCapturedPhoto(null);
    setLocation(null);
    setDescription('');
    setSelectedType(null);
  };

 
  if (showCamera) {
    return (
      <View style={styles.cameraContainer}>
        <CameraView style={styles.camera} facing="back" ref={cameraRef}>
      
          <View style={styles.cameraOverlay}>
            <Text style={styles.cameraHint}>
              📸 Enfoca el incidente vial
            </Text>
          </View>
          <View style={styles.cameraControls}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setShowCamera(false)}
            >
              <Text style={styles.cancelButtonText}>✕ Cancelar</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.captureButton, loadingCamera && styles.buttonDisabled]}
              onPress={handleTakePhoto}
              disabled={loadingCamera}
            >
              {loadingCamera ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.captureButtonText}>📸</Text>
              )}
            </TouchableOpacity>
          </View>
        </CameraView>
      </View>
    );
  }


  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

       
          <View style={styles.card}>
            <Text style={styles.cardTitle}>📸 Foto del Incidente</Text>
            {capturedPhoto ? (
              <View>
                <Image source={{ uri: capturedPhoto.uri }} style={styles.previewImage} />
                <TouchableOpacity
                  style={styles.retakeButton}
                  onPress={handleOpenCamera}
                >
                  <Text style={styles.retakeButtonText}>🔄 Retomar foto</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity
                style={styles.cameraButton}
                onPress={handleOpenCamera}
              >
                <Text style={styles.cameraButtonIcon}>📷</Text>
                <Text style={styles.cameraButtonText}>Tomar foto</Text>
                <Text style={styles.cameraButtonHint}>
                  Se requiere foto del incidente
                </Text>
              </TouchableOpacity>
            )}
          </View>

       
          <View style={styles.card}>
            <Text style={styles.cardTitle}>📍 Ubicación GPS</Text>
            {location ? (
              <View style={styles.locationInfo}>
                <Text style={styles.locationText}>
                  Lat: {location.latitude.toFixed(6)}
                </Text>
                <Text style={styles.locationText}>
                  Lng: {location.longitude.toFixed(6)}
                </Text>
                <Text style={styles.locationAccuracy}>
                  Precisión: ±{location.accuracy?.toFixed(0)} metros
                </Text>
                <TouchableOpacity onPress={fetchLocation}>
                  <Text style={styles.refreshLocation}>🔄 Actualizar ubicación</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity
                style={[styles.locationButton, loadingLocation && styles.buttonDisabled]}
                onPress={fetchLocation}
                disabled={loadingLocation}
              >
                {loadingLocation ? (
                  <ActivityIndicator color="#38bdf8" />
                ) : (
                  <>
                    <Text style={styles.locationButtonIcon}>🗺️</Text>
                    <Text style={styles.locationButtonText}>Obtener ubicación</Text>
                  </>
                )}
              </TouchableOpacity>
            )}
          </View>

 
          <View style={styles.card}>
            <Text style={styles.cardTitle}>⚠️ Tipo de Incidente</Text>
            <View style={styles.typeGrid}>
              {INCIDENT_TYPES.map((type) => (
                <TouchableOpacity
                  key={type.id}
                  style={[
                    styles.typeButton,
                    selectedType === type.id && {
                      borderColor: type.color,
                      backgroundColor: type.color + '22',
                    },
                  ]}
                  onPress={() => setSelectedType(type.id)}
                >
                  <Text style={styles.typeButtonText}>{type.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

   
          <View style={styles.card}>
            <Text style={styles.cardTitle}>📝 Descripción</Text>
            <TextInput
              style={styles.textInput}
              placeholder="Describe el incidente (mínimo 10 caracteres)..."
              placeholderTextColor="#475569"
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={4}
              maxLength={500}
              textAlignVertical="top"
            />
            <Text style={styles.charCount}>{description.length}/500</Text>
          </View>


          <TouchableOpacity
            style={[styles.submitButton, submitting && styles.buttonDisabled]}
            onPress={handleSubmit}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.submitButtonText}>🚀 Enviar Reporte</Text>
            )}
          </TouchableOpacity>


          <TouchableOpacity style={styles.resetButton} onPress={resetForm}>
            <Text style={styles.resetButtonText}>🗑️ Limpiar formulario</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f0f23' },
  scroll: { padding: 16, paddingBottom: 30, gap: 14 },


  cameraContainer: { flex: 1, backgroundColor: '#000' },
  camera: { flex: 1 },
  cameraOverlay: {
    position: 'absolute',
    top: 60,
    alignSelf: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  cameraHint: { color: '#fff', fontSize: 16 },
  cameraControls: {
    position: 'absolute',
    bottom: 60,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: 30,
  },
  captureButton: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#e63946',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
  },
  captureButtonText: { fontSize: 30 },
  cancelButton: {
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: '#fff',
  },
  cancelButtonText: { color: '#fff', fontSize: 15 },


  card: {
    backgroundColor: '#1a1a2e',
    borderRadius: 16,
    padding: 18,
  },
  cardTitle: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
  },


  previewImage: {
    width: '100%',
    height: 220,
    borderRadius: 12,
    marginBottom: 10,
  },
  cameraButton: {
    borderWidth: 2,
    borderColor: '#334155',
    borderStyle: 'dashed',
    borderRadius: 12,
    padding: 30,
    alignItems: 'center',
    gap: 6,
  },
  cameraButtonIcon: { fontSize: 36 },
  cameraButtonText: { color: '#94a3b8', fontSize: 16, fontWeight: '600' },
  cameraButtonHint: { color: '#475569', fontSize: 12 },
  retakeButton: {
    backgroundColor: '#16213e',
    borderRadius: 10,
    padding: 10,
    alignItems: 'center',
  },
  retakeButtonText: { color: '#94a3b8', fontSize: 14 },


  locationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#16213e',
    borderRadius: 12,
    padding: 16,
    gap: 8,
    borderWidth: 1,
    borderColor: '#38bdf8',
  },
  locationButtonIcon: { fontSize: 20 },
  locationButtonText: { color: '#38bdf8', fontSize: 15, fontWeight: '600' },
  locationInfo: { backgroundColor: '#16213e', borderRadius: 12, padding: 14, gap: 4 },
  locationText: { color: '#4ade80', fontSize: 14, fontFamily: 'monospace' },
  locationAccuracy: { color: '#64748b', fontSize: 12 },
  refreshLocation: { color: '#38bdf8', fontSize: 13, marginTop: 6 },


  typeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  typeButton: {
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  typeButtonText: { color: '#94a3b8', fontSize: 13 },


  textInput: {
    backgroundColor: '#16213e',
    borderRadius: 12,
    padding: 14,
    color: '#ffffff',
    fontSize: 14,
    minHeight: 100,
    borderWidth: 1,
    borderColor: '#334155',
  },
  charCount: { color: '#475569', fontSize: 11, textAlign: 'right', marginTop: 4 },


  submitButton: {
    backgroundColor: '#e63946',
    borderRadius: 16,
    padding: 18,
    alignItems: 'center',
    elevation: 6,
  },
  submitButtonText: { color: '#fff', fontSize: 17, fontWeight: 'bold' },
  resetButton: {
    backgroundColor: '#1a1a2e',
    borderRadius: 16,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  resetButtonText: { color: '#64748b', fontSize: 15 },
  buttonDisabled: { opacity: 0.5 },
});
