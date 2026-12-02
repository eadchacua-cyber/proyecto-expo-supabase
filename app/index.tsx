import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { supabase } from '../lib/supabase';

interface Servicio {
  id: number;
  nombre: string;
  descripcion: string;
  duracion_min: number;
  precio: number;
}

export default function ServiciosScreen() {
  const router = useRouter();
  const [servicios, setServicios] = useState<Servicio[]>([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const cargarServicios = async () => {
      const { data } = await supabase
        .from('servicios_barberia')
        .select('*')
        .order('id', { ascending: true });
      setServicios(data || []);
      setCargando(false);
    };
    cargarServicios();
  }, []);

  if (cargando) {
    return (
      <View style={styles.centrado}>
        <ActivityIndicator size="large" color="#F59E0B" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.banner}>
        <Text style={styles.bannerTitulo}>Tu Barbero en Casa</Text>
        <Text style={styles.bannerSub}>
          Elige un servicio y agenda tu turno a domicilio en segundos.
        </Text>
      </View>

      <FlatList
        data={servicios}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.nombre}>{item.nombre}</Text>
              <Text style={styles.precio}>${Number(item.precio).toFixed(2)}</Text>
            </View>
            <Text style={styles.descripcion}>{item.descripcion}</Text>
            <View style={styles.cardFooter}>
              <Text style={styles.duracion}>⏱ {item.duracion_min} min</Text>
              <TouchableOpacity
                style={styles.botonAgendar}
                onPress={() =>
                  router.push({
                    pathname: '/citas',
                    params: {
                      servicioPreseleccionado: item.nombre,
                      precioPreseleccionado: String(item.precio),
                    },
                  })
                }
              >
                <Text style={styles.textoBoton}>Agendar a Domicilio</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6', padding: 16 },
  centrado: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  banner: {
    backgroundColor: '#1F2937',
    padding: 18,
    borderRadius: 12,
    marginBottom: 16,
  },
  bannerTitulo: { color: '#F59E0B', fontSize: 22, fontWeight: 'bold' },
  bannerSub: { color: '#D1D5DB', fontSize: 14, marginTop: 4 },
  card: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  nombre: { fontSize: 17, fontWeight: 'bold', color: '#111827', flex: 1 },
  precio: { fontSize: 18, fontWeight: 'bold', color: '#059669' },
  descripcion: { color: '#4B5563', fontSize: 14, marginTop: 6 },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 14,
  },
  duracion: { color: '#6B7280', fontSize: 13, fontWeight: '600' },
  botonAgendar: {
    backgroundColor: '#111827',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
  },
  textoBoton: { color: '#F59E0B', fontWeight: 'bold', fontSize: 13 },
});