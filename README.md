# 🚦 VialApp — Reporte de Incidentes Viales

Aplicación móvil desarrollada en **React Native (Expo)** para reportar incidentes viales como huecos, semáforos dañados y obstrucciones en la vía pública.

Desarrollado como parte del **Taller Práctico: Hardware-Native Challenge & Chaos Testing** — SENA 2025.

---

## 📱 Funcionalidades

### Sensores y Hardware integrados

| Sensor/Capacidad | Librería | Uso |
|---|---|---|
| 🔐 Autenticación biométrica | `expo-local-authentication` | Gate de entrada a la app |
| 📸 Cámara | `expo-camera` | Fotografiar incidentes viales |
| 📍 Geolocalización | `expo-location` | Registrar coordenadas GPS del incidente |
| 📳 Acelerómetro | `expo-sensors` | Detectar movimientos bruscos (huecos) |
| 🔔 Notificaciones locales | `expo-notifications` | Alertas de movimiento brusco y confirmación de reporte |
| 💥 Vibración | `react-native` Vibration | Feedback háptico al capturar foto o detectar impacto |

### Pantallas (Navegación Bottom Tabs)

1. **🏠 Inicio** — Dashboard con acelerómetro en tiempo real y detector de huecos
2. **📸 Reportar** — Formulario completo: foto + GPS + tipo + descripción
3. **🗺️ Mapa** — Lista de incidentes con filtros y coordenadas
4. **📋 Historial** — Reportes enviados por el usuario + reflexión de Monkey Testing

---

## 🚀 Instalación y Ejecución

### Prerrequisitos

- Node.js 18 o superior
- npm o yarn
- Expo Go instalado en tu dispositivo ([Android](https://play.google.com/store/apps/details?id=host.exp.exponent) / [iOS](https://apps.apple.com/app/expo-go/id982107779))

### Pasos

```bash
# 1. Clonar el repositorio
git clone https://github.com/TU_USUARIO/VialApp.git
cd VialApp

# 2. Instalar dependencias
npm install

# 3. Iniciar el servidor de desarrollo
npx expo start

# 4. Escanear el QR con Expo Go en tu teléfono
```

> **Nota:** Para probar la biometría y sensores se recomienda un **dispositivo físico**. En emuladores, algunos sensores pueden no estar disponibles.

---

## 📂 Estructura del Proyecto

```
VialApp/
├── App.js                    # Navegación principal (Stack + Bottom Tabs)
├── index.js                  # Punto de entrada
├── app.json                  # Configuración de Expo y permisos
├── package.json              # Dependencias
├── babel.config.js
├── assets/                   # Íconos y splash
└── src/
    └── screens/
        ├── AuthScreen.js     # 🔐 Autenticación biométrica
        ├── HomeScreen.js     # 🏠 Dashboard + Acelerómetro
        ├── ReportScreen.js   # 📸 Cámara + GPS + Formulario
        ├── MapScreen.js      # 🗺️ Mapa de incidentes
        └── HistoryScreen.js  # 📋 Historial + Reflexión Monkey Testing
```

---

## 🏗️ Decisiones Técnicas

### Hooks utilizados
- `useState` — Estado de permisos, fotos, ubicación, formulario
- `useEffect` — Inicialización de sensores, verificación de permisos
- `useRef` — Referencia a la cámara para `takePictureAsync()`

### Manejo de asincronismo
Todas las llamadas a hardware están envueltas en `try/catch`:

```javascript
const handleTakePhoto = async () => {
  setLoadingCamera(true);
  try {
    const photo = await cameraRef.current.takePictureAsync({ quality: 0.7 });
    setCapturedPhoto(photo);
  } catch (error) {
    Alert.alert('Error', 'No se pudo tomar la foto. Intenta de nuevo.');
  } finally {
    setLoadingCamera(false);
  }
};
```

### Manejo de permisos denegados
La app **nunca se cierra** si el usuario niega un permiso. En su lugar:
- Muestra un `Alert` explicando **por qué** se necesita el permiso
- Ofrece una opción para seguir sin ese permiso cuando es posible
- En el caso de la cámara o GPS, explica que el reporte no puede completarse sin ellos

---

## 🐒 Fase 3 — Monkey Testing

Ver documento `MAPA_DE_BUGS.md` para el reporte completo de bugs encontrados durante el intercambio entre equipos.

---

## 📋 Entregables del Taller

- [x] Repositorio con código fuente completo
- [x] README con instrucciones de instalación
- [x] Al menos 3 pantallas con navegación
- [x] Gate de seguridad con `expo-local-authentication`
- [x] Mínimo 3 sensores/capacidades de hardware
- [x] Manejo de permisos denegados
- [x] Hooks correctamente utilizados
- [x] Try/Catch en llamadas a hardware
- [x] Estructura de carpetas organizada
- [x] Documento `MAPA_DE_BUGS.md`

---

## 🛠️ Dependencias principales

| Paquete | Versión | Uso |
|---|---|---|
| expo | ~54.0.33 | Framework base |
| expo-camera | ~17.0.10 | Cámara del dispositivo |
| expo-local-authentication | ~17.0.8 | Biometría |
| expo-location | ~19.0.8 | GPS |
| expo-sensors | ~14.0.2 | Acelerómetro |
| expo-notifications | ~0.31.3 | Notificaciones locales |
| @react-navigation/bottom-tabs | ^7.2.0 | Navegación por tabs |
| @react-navigation/native-stack | ^7.14.11 | Navegación en stack |
