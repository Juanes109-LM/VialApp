import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  SafeAreaView,
} from 'react-native';
import * as Location from 'expo-location';


const SAMPLE_REPORTS = [
  {
    id: '1',
    type: '🕳️ Hueco',
    description: 'Hueco grande en el carril derecho, aproximadamente 30cm de diámetro',
    lat: 4.7110,
    lng: -74.0721,
    address: 'Cra 7 con Calle 26, Bogotá',
    date: '2025-04-15',
    status: 'Pendiente',
    statusColor: '#e63946',
  },
  {
    id: '2',
    type: '🚦 Semáforo dañado',
    description: 'Semáforo sin funcionar, genera peligro en la intersección',
    lat: 4.6687,
    lng: -74.0560,
    address: 'Av. El Dorado con Cra 50, Bogotá',
    date: '2025-04-14',
    status: 'En revisión',
    statusColor: '#facc15',
  },
  {
    id: '3',
    type: '🚧 Obstrucción',
    description: 'Material de construcción invadiendo el carril de circulación',
    lat: 4.6534,
    lng: -74.0836,
    address: 'Calle 80 con Av. Suba, Bogotá',
    date: '2025-04-13',
    status: 'Resuelto',
    statusColor: '#4ade80',
  },
  {
    id: '4',
    type: '🌊 Inundación',
    description: 'Acumulación de agua impide el paso vehicular',
    lat: 4.6390,
    lng: -74.1038,
    address: 'Autopista Sur con Calle 40S, Bogotá',
    date: '2025-04-12',
    status: 'Pendiente',
    statusColor: '#e63946',
  },
];

export default function MapScreen() {
  const [userLocation, setUserLocation] = useState(null);
  const [loadingLocation, setLoadingLocation] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);
  const [filterStatus, setFilterStatus] = useState('Todos');

  useEffect(() => {
    getUserLocation();
  }, []);

  const getUserLocation = async () => {
    setLoadingLocation(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permiso de ubicación requerido',
          'Para mostrarte los incidentes cercanos necesitamos saber tu ubicación. Sin este permiso solo verás los reportes en lista.',
          [{ text: 'Entendido' }]
        );
        return;
      }
      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      setUserLocation(loc.coords);
    } catch (error) {
      console.error('Error obteniendo ubicación en mapa:', error);
    
    } finally {
      setLoadingLocation(false);
    }
  };

  const getDistanceKm = (lat1, lng1, lat2, lng2) => {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLng = ((lng2 - lng1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLng / 2) ** 2;
    return (R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(1);
  };

  const filteredReports =
    filterStatus === 'Todos'
      ? SAMPLE_REPORTS
      : SAMPLE_REPORTS.filter((r) => r.status === filterStatus);

  const statusFilters = ['Todos', 'Pendiente', 'En revisión', 'Resuelto'];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>

 
        <View style={styles.locationCard}>
          <View style={styles.locationCardHeader}>
            <Text style={styles.cardTitle}>📍 Tu Ubicación Actual</Text>
            <TouchableOpacity onPress={getUserLocation} disabled={loadingLocation}>
              <Text style={styles.refreshText}>
                {loadingLocation ? '⏳' : '🔄'}
              </Text>
            </TouchableOpacity>
          </View>

          {loadingLocation ? (
            <ActivityIndicator color="#38bdf8" />
          ) : userLocation ? (
            <View style={styles.coordsBox}>
              <Text style={styles.coordText}>
                📌 Lat: {userLocation.latitude.toFixed(5)}
              </Text>
              <Text style={styles.coordText}>
                📌 Lng: {userLocation.longitude.toFixed(5)}
              </Text>
              <Text style={styles.accuracyText}>
                ✅ GPS activo · Precisión ±{userLocation.accuracy?.toFixed(0)}m
              </Text>
            </View>
          ) : (
            <TouchableOpacity style={styles.enableGpsButton} onPress={getUserLocation}>
              <Text style={styles.enableGpsText}>🗺️ Activar GPS</Text>
            </TouchableOpacity>
          )}
        </View>

   
        <View style={styles.statsRow}>
          {[
            { label: 'Total', count: SAMPLE_REPORTS.length, color: '#818cf8' },
            {
              label: 'Pendientes',
              count: SAMPLE_REPORTS.filter((r) => r.status === 'Pendiente').length,
              color: '#e63946',
            },
            {
              label: 'Resueltos',
              count: SAMPLE_REPORTS.filter((r) => r.status === 'Resuelto').length,
              color: '#4ade80',
            },
          ].map((stat) => (
            <View
              key={stat.label}
              style={[styles.statCard, { borderTopColor: stat.color }]}
            >
              <Text style={[styles.statNumber, { color: stat.color }]}>
                {stat.count}
              </Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </View>
          ))}
        </View>

        <View style={styles.filterContainer}>
          <Text style={styles.filterTitle}>Filtrar por estado:</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.filterRow}>
              {statusFilters.map((f) => (
                <TouchableOpacity
                  key={f}
                  style={[
                    styles.filterChip,
                    filterStatus === f && styles.filterChipActive,
                  ]}
                  onPress={() => setFilterStatus(f)}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      filterStatus === f && styles.filterChipTextActive,
                    ]}
                  >
                    {f}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>

       
        <Text style={styles.sectionTitle}>
          📋 Incidentes Reportados ({filteredReports.length})
        </Text>

        {filteredReports.map((report) => (
          <TouchableOpacity
            key={report.id}
            style={[
              styles.reportCard,
              selectedReport?.id === report.id && styles.reportCardSelected,
            ]}
            onPress={() =>
              setSelectedReport(selectedReport?.id === report.id ? null : report)
            }
            activeOpacity={0.85}
          >
            <View style={styles.reportHeader}>
              <Text style={styles.reportType}>{report.type}</Text>
              <View
                style={[
                  styles.statusBadge,
                  { backgroundColor: report.statusColor + '33', borderColor: report.statusColor },
                ]}
              >
                <Text style={[styles.statusText, { color: report.statusColor }]}>
                  {report.status}
                </Text>
              </View>
            </View>

            <Text style={styles.reportAddress}>📍 {report.address}</Text>
            <Text style={styles.reportDate}>📅 {report.date}</Text>

            {userLocation && (
              <Text style={styles.reportDistance}>
                🚗{' '}
                {getDistanceKm(
                  userLocation.latitude,
                  userLocation.longitude,
                  report.lat,
                  report.lng
                )}{' '}
                km de ti
              </Text>
            )}

 
            {selectedReport?.id === report.id && (
              <View style={styles.reportDetail}>
                <Text style={styles.reportDetailTitle}>Descripción:</Text>
                <Text style={styles.reportDetailText}>{report.description}</Text>
                <View style={styles.coordsSmall}>
                  <Text style={styles.coordsSmallText}>
                    Coordenadas: {report.lat}, {report.lng}
                  </Text>
                </View>
              </View>
            )}

            <Text style={styles.expandHint}>
              {selectedReport?.id === report.id ? '▲ Ocultar detalle' : '▼ Ver detalle'}
            </Text>
          </TouchableOpacity>
        ))}

        {filteredReports.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>🎉</Text>
            <Text style={styles.emptyText}>
              No hay incidentes con este estado
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f0f23' },
  scroll: { padding: 16, paddingBottom: 30, gap: 14 },

  locationCard: {
    backgroundColor: '#1a1a2e',
    borderRadius: 16,
    padding: 18,
    borderLeftWidth: 4,
    borderLeftColor: '#38bdf8',
  },
  locationCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardTitle: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  refreshText: { fontSize: 20 },
  coordsBox: { gap: 4 },
  coordText: { color: '#4ade80', fontSize: 13, fontFamily: 'monospace' },
  accuracyText: { color: '#64748b', fontSize: 12, marginTop: 4 },
  enableGpsButton: {
    backgroundColor: '#16213e',
    borderRadius: 10,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#38bdf8',
  },
  enableGpsText: { color: '#38bdf8', fontSize: 14, fontWeight: '600' },

  statsRow: { flexDirection: 'row', gap: 10 },
  statCard: {
    flex: 1,
    backgroundColor: '#1a1a2e',
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
    borderTopWidth: 3,
  },
  statNumber: { fontSize: 28, fontWeight: 'bold' },
  statLabel: { color: '#64748b', fontSize: 12, marginTop: 2 },

  filterContainer: { backgroundColor: '#1a1a2e', borderRadius: 12, padding: 14, gap: 10 },
  filterTitle: { color: '#94a3b8', fontSize: 13 },
  filterRow: { flexDirection: 'row', gap: 8 },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#334155',
  },
  filterChipActive: { backgroundColor: '#e63946', borderColor: '#e63946' },
  filterChipText: { color: '#64748b', fontSize: 13 },
  filterChipTextActive: { color: '#fff', fontWeight: 'bold' },

  sectionTitle: { color: '#ffffff', fontSize: 16, fontWeight: 'bold' },

  reportCard: {
    backgroundColor: '#1a1a2e',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#1e293b',
    gap: 6,
  },
  reportCardSelected: { borderColor: '#e63946' },
  reportHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  reportType: { color: '#ffffff', fontSize: 15, fontWeight: 'bold' },
  statusBadge: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  statusText: { fontSize: 12, fontWeight: '600' },
  reportAddress: { color: '#94a3b8', fontSize: 13 },
  reportDate: { color: '#475569', fontSize: 12 },
  reportDistance: { color: '#facc15', fontSize: 12 },
  reportDetail: {
    backgroundColor: '#16213e',
    borderRadius: 10,
    padding: 12,
    marginTop: 4,
    gap: 6,
  },
  reportDetailTitle: { color: '#94a3b8', fontSize: 13, fontWeight: 'bold' },
  reportDetailText: { color: '#cbd5e1', fontSize: 13, lineHeight: 20 },
  coordsSmall: {
    backgroundColor: '#0f0f23',
    borderRadius: 6,
    padding: 8,
  },
  coordsSmallText: { color: '#4ade80', fontSize: 11, fontFamily: 'monospace' },
  expandHint: { color: '#475569', fontSize: 11, textAlign: 'center', marginTop: 2 },

  emptyState: { alignItems: 'center', padding: 40, gap: 10 },
  emptyIcon: { fontSize: 48 },
  emptyText: { color: '#64748b', fontSize: 16 },
});
