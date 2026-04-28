import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  SafeAreaView,
} from 'react-native';


const INITIAL_HISTORY = [
  {
    id: 'r1',
    type: '🕳️ Hueco',
    description: 'Hueco profundo en carril derecho, peligroso para motos',
    address: 'Cra 15 con Calle 100, Bogotá',
    date: '2025-04-16',
    time: '14:32',
    status: 'Pendiente',
    statusColor: '#e63946',
    lat: 4.6892,
    lng: -74.0494,
  },
  {
    id: 'r2',
    type: '🚦 Semáforo dañado',
    description: 'El semáforo peatonal no funciona desde hace 3 días',
    address: 'Av. Caracas con Calle 45, Bogotá',
    date: '2025-04-14',
    time: '09:15',
    status: 'En revisión',
    statusColor: '#facc15',
    lat: 4.6341,
    lng: -74.0643,
  },
  {
    id: 'r3',
    type: '🪧 Señal dañada',
    description: 'Señal de velocidad máxima caída en el separador',
    address: 'Autopista Norte km 5, Bogotá',
    date: '2025-04-10',
    time: '17:45',
    status: 'Resuelto',
    statusColor: '#4ade80',
    lat: 4.7516,
    lng: -74.0464,
  },
];

export default function HistoryScreen() {
  const [reports, setReports] = useState(INITIAL_HISTORY);
  const [selectedId, setSelectedId] = useState(null);

  const handleDelete = (id) => {
    Alert.alert(
      '¿Eliminar reporte?',
      'Esta acción no se puede deshacer. ¿Seguro que quieres eliminar este reporte?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => {
            setReports((prev) => prev.filter((r) => r.id !== id));
            if (selectedId === id) setSelectedId(null);
          },
        },
      ]
    );
  };

  const getStatusIcon = (status) => {
    const icons = {
      Pendiente: '⏳',
      'En revisión': '🔍',
      Resuelto: '✅',
    };
    return icons[status] || '📌';
  };

  const pendingCount = reports.filter((r) => r.status === 'Pendiente').length;
  const resolvedCount = reports.filter((r) => r.status === 'Resuelto').length;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>

    
        <View style={styles.summaryCard}>
          <Text style={styles.cardTitle}>📊 Resumen de tus Reportes</Text>
          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryNumber}>{reports.length}</Text>
              <Text style={styles.summaryLabel}>Total</Text>
            </View>
            <View style={[styles.summaryItem, styles.summaryDivider]}>
              <Text style={[styles.summaryNumber, { color: '#e63946' }]}>
                {pendingCount}
              </Text>
              <Text style={styles.summaryLabel}>Pendientes</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={[styles.summaryNumber, { color: '#4ade80' }]}>
                {resolvedCount}
              </Text>
              <Text style={styles.summaryLabel}>Resueltos</Text>
            </View>
          </View>
        </View>

    
        <Text style={styles.sectionTitle}>
          📋 Mis Reportes ({reports.length})
        </Text>

        {reports.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>📭</Text>
            <Text style={styles.emptyTitle}>Sin reportes aún</Text>
            <Text style={styles.emptyText}>
              Tus reportes aparecerán aquí una vez que los envíes desde la
              pestaña "Reportar".
            </Text>
          </View>
        ) : (
          reports.map((report) => (
            <View key={report.id} style={styles.reportCard}>
              <TouchableOpacity
                onPress={() =>
                  setSelectedId(selectedId === report.id ? null : report.id)
                }
                activeOpacity={0.85}
              >
          
                <View style={styles.reportHeader}>
                  <Text style={styles.reportType}>{report.type}</Text>
                  <View
                    style={[
                      styles.statusBadge,
                      {
                        backgroundColor: report.statusColor + '22',
                        borderColor: report.statusColor,
                      },
                    ]}
                  >
                    <Text style={styles.statusIcon}>
                      {getStatusIcon(report.status)}
                    </Text>
                    <Text style={[styles.statusText, { color: report.statusColor }]}>
                      {report.status}
                    </Text>
                  </View>
                </View>

                <Text style={styles.reportAddress} numberOfLines={1}>
                  📍 {report.address}
                </Text>

                <View style={styles.reportMeta}>
                  <Text style={styles.reportDate}>📅 {report.date}</Text>
                  <Text style={styles.reportTime}>🕐 {report.time}</Text>
                </View>

            
                {selectedId === report.id && (
                  <View style={styles.reportDetail}>
                    <Text style={styles.detailLabel}>Descripción:</Text>
                    <Text style={styles.detailText}>{report.description}</Text>
                    <Text style={styles.detailLabel}>Coordenadas GPS:</Text>
                    <Text style={styles.detailCoords}>
                      {report.lat}, {report.lng}
                    </Text>
                  </View>
                )}

                <Text style={styles.expandHint}>
                  {selectedId === report.id ? '▲ Ocultar' : '▼ Ver detalle'}
                </Text>
              </TouchableOpacity>

       
              <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => handleDelete(report.id)}
              >
                <Text style={styles.deleteButtonText}>🗑️ Eliminar</Text>
              </TouchableOpacity>
            </View>
          ))
        )}

     
        <View style={styles.reflectionCard}>
          <Text style={styles.reflectionTitle}>
            🐒 Reflexión: Monkey Testing
          </Text>
          <Text style={styles.reflectionText}>
            Durante las pruebas de caos identificamos y corregimos:{'\n\n'}
            ✅ Manejo de permisos denegados: la app no se cierra, muestra un
            mensaje explicativo.{'\n\n'}
            ✅ Botones deshabilitados mientras se procesa para evitar dobles
            envíos.{'\n\n'}
            ✅ Try/Catch en todas las llamadas al hardware (cámara, GPS,
            sensores).{'\n\n'}
            ✅ Validación del formulario antes del envío.{'\n\n'}
            ✅ Mensajes de error descriptivos que guían al usuario a solucionar
            el problema.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f0f23' },
  scroll: { padding: 16, paddingBottom: 30, gap: 14 },

  summaryCard: {
    backgroundColor: '#1a1a2e',
    borderRadius: 16,
    padding: 18,
    borderLeftWidth: 4,
    borderLeftColor: '#818cf8',
  },
  cardTitle: { color: '#ffffff', fontSize: 16, fontWeight: 'bold', marginBottom: 14 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-around' },
  summaryItem: { alignItems: 'center', flex: 1 },
  summaryDivider: {
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: '#1e293b',
  },
  summaryNumber: { color: '#818cf8', fontSize: 32, fontWeight: 'bold' },
  summaryLabel: { color: '#64748b', fontSize: 13, marginTop: 2 },

  sectionTitle: { color: '#ffffff', fontSize: 16, fontWeight: 'bold' },

  reportCard: {
    backgroundColor: '#1a1a2e',
    borderRadius: 14,
    padding: 16,
    gap: 8,
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  reportHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  reportType: { color: '#ffffff', fontSize: 15, fontWeight: 'bold' },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  statusIcon: { fontSize: 12 },
  statusText: { fontSize: 12, fontWeight: '600' },
  reportAddress: { color: '#94a3b8', fontSize: 13 },
  reportMeta: { flexDirection: 'row', gap: 16 },
  reportDate: { color: '#475569', fontSize: 12 },
  reportTime: { color: '#475569', fontSize: 12 },
  expandHint: { color: '#475569', fontSize: 11, textAlign: 'center' },

  reportDetail: {
    backgroundColor: '#16213e',
    borderRadius: 10,
    padding: 12,
    gap: 6,
    marginTop: 4,
  },
  detailLabel: { color: '#94a3b8', fontSize: 12, fontWeight: 'bold' },
  detailText: { color: '#cbd5e1', fontSize: 13, lineHeight: 20 },
  detailCoords: { color: '#4ade80', fontSize: 12, fontFamily: 'monospace' },

  deleteButton: {
    alignSelf: 'flex-end',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e63946',
    marginTop: 4,
  },
  deleteButtonText: { color: '#e63946', fontSize: 13 },

  emptyState: { alignItems: 'center', padding: 40, gap: 10 },
  emptyIcon: { fontSize: 56 },
  emptyTitle: { color: '#ffffff', fontSize: 18, fontWeight: 'bold' },
  emptyText: { color: '#64748b', fontSize: 14, textAlign: 'center', lineHeight: 22 },

  reflectionCard: {
    backgroundColor: '#16213e',
    borderRadius: 16,
    padding: 18,
    borderLeftWidth: 4,
    borderLeftColor: '#4ade80',
    marginTop: 6,
  },
  reflectionTitle: { color: '#ffffff', fontSize: 16, fontWeight: 'bold', marginBottom: 10 },
  reflectionText: { color: '#94a3b8', fontSize: 13, lineHeight: 22 },
});
