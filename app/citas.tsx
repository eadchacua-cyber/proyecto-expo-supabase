import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { supabase } from '../lib/supabase';

interface Cita {
  id: number;
  cliente_nombre: string;
  telefono: string;
  direccion: string;
  servicio: string;
  precio: number;
  fecha_hora: string;
  estado: string;
}

export default function CitasScreen() {
  const params = useLocalSearchParams<{
    servicioPreseleccionado?: string;
    precioPreseleccionado?: string;
  }>();

  const [citas, setCitas] = useState<Cita[]>([]);
  const [cargando, setCargando] = useState(true);
  const [editandoId, setEditandoId] = useState<number | null>(null);

  const [cliente, setCliente] = useState('');
  const [telefono, setTelefono] = useState('');
  const [direccion, setDireccion] = useState('');
  const [servicio, setServicio] = useState('Corte Clásico / Fade');
  const [precio, setPrecio] = useState('12');
  const [fechaHora, setFechaHora] = useState('');

  useEffect(() => {
    if (params.servicioPreseleccionado) {
      setServicio(params.servicioPreseleccionado);
    }
    if (params.precioPreseleccionado) {
      setPrecio(params.precioPreseleccionado);
    }
  }, [params.servicioPreseleccionado, params.precioPreseleccionado]);

  const cargarCitas = async () => {
    setCargando(true);
    const { data, error } = await supabase
      .from('citas_barberia')
      .select('*')
      .order('id', { ascending: false });

    if (!error) setCitas(data || []);
    setCargando(false);
  };

  useEffect(() => {
    cargarCitas();
  }, []);

  const limpiarFormulario = () => {
    setEditandoId(null);
    setCliente('');
    setTelefono('');
    setDireccion('');
    setFechaHora('');
  };

  const guardarCita = async () => {
    if (!cliente.trim() || !direccion.trim() || !fechaHora.trim()) {
      Alert.alert('Faltan datos', 'Ingresa tu nombre, dirección y fecha/hora de la cita.');
      return;
    }

    const payload = {
      cliente_nombre: cliente.trim(),
      telefono: telefono.trim(),
      direccion: direccion.trim(),
      servicio: servicio.trim(),
      precio: parseFloat(precio) || 12,
      fecha_hora: fechaHora.trim(),
    };

    if (editandoId !== null) {
      const { error } = await supabase
        .from('citas_barberia')
        .update(payload)
        .eq('id', editandoId);
      if (error) Alert.alert('Error', error.message);
      else {
        limpiarFormulario();
        cargarCitas();
      }
    } else {
      const { error } = await supabase
        .from('citas_barberia')
        .insert([{ ...payload, estado: 'Pendiente' }]);
      if (error) Alert.alert('Error', error.message);
      else {
        limpiarFormulario();
        cargarCitas();
      }
    }
  };

  const cambiarEstado = async (cita: Cita) => {
    const siguienteEstado =
      cita.estado === 'Pendiente'
        ? 'En camino'
        : cita.estado === 'En camino'
        ? 'Completada'
        : 'Pendiente';

    await supabase
      .from('citas_barberia')
      .update({ estado: siguienteEstado })
      .eq('id', cita.id);
    cargarCitas();
  };

  const editarCita = (cita: Cita) => {
    setEditandoId(cita.id);
    setCliente(cita.cliente_nombre);
    setTelefono(cita.telefono || '');
    setDireccion(cita.direccion);
    setServicio(cita.servicio);
    setPrecio(String(cita.precio));
    setFechaHora(cita.fecha_hora);
  };

  const eliminarCita = (cita: Cita) => {
    Alert.alert('Cancelar cita', `¿Eliminar la cita de ${cita.cliente_nombre}?`, [
      { text: 'No', style: 'cancel' },
      {
        text: 'Sí, eliminar',
        style: 'destructive',
        onPress: async () => {
          await supabase.from('citas_barberia').delete().eq('id', cita.id);
          cargarCitas();
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.form}>
        <Text style={styles.formTitulo}>
          {editandoId ? `Editando Cita #${editandoId}` : `Nueva Cita: ${servicio} ($${precio})`}
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Nombre del cliente"
          value={cliente}
          onChangeText={setCliente}
        />
        <TextInput
          style={styles.input}
          placeholder="Dirección exacta (ej. Av. Amazonas y Naciones Unidas)"
          value={direccion}
          onChangeText={setDireccion}
        />
        <View style={styles.fila}>
          <TextInput
            style={[styles.input, { flex: 1 }]}
            placeholder="Teléfono"
            keyboardType="phone-pad"
            value={telefono}
            onChangeText={setTelefono}
          />
          <TextInput
            style={[styles.input, { flex: 1 }]}
            placeholder="Día y hora (ej. Hoy 17:00)"
            value={fechaHora}
            onChangeText={setFechaHora}
          />
        </View>

        <View style={styles.fila}>
          <TouchableOpacity style={styles.btnGuardar} onPress={guardarCita}>
            <Text style={styles.txtBtnGuardar}>
              {editandoId ? 'Guardar Cambios' : 'Confirmar Cita a Domicilio'}
            </Text>
          </TouchableOpacity>
          {editandoId && (
            <TouchableOpacity style={styles.btnCancelar} onPress={limpiarFormulario}>
              <Text style={styles.txtCancelar}>Cancelar</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {cargando ? (
        <ActivityIndicator size="large" color="#F59E0B" />
      ) : (
        <FlatList
          data={citas}
          keyExtractor={(item) => String(item.id)}
          ListEmptyComponent={
            <Text style={styles.vacio}>Aún no hay citas agendadas.</Text>
          }
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.cardTop}>
                <Text style={styles.cliente}>{item.cliente_nombre}</Text>
                <TouchableOpacity
                  style={[
                    styles.badge,
                    item.estado === 'Completada' && styles.badgeCompletada,
                    item.estado === 'En camino' && styles.badgeCamino,
                  ]}
                  onPress={() => cambiarEstado(item)}
                >
                  <Text style={styles.badgeTxt}>{item.estado} ↻</Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.servicioTxt}>
                ✂️ {item.servicio} — ${Number(item.precio).toFixed(2)}
              </Text>
              <Text style={styles.detalle}>📍 {item.direccion}</Text>
              <Text style={styles.detalle}>
                🕒 {item.fecha_hora}  {item.telefono ? `• 📞 ${item.telefono}` : ''}
              </Text>

              <View style={styles.acciones}>
                <TouchableOpacity style={styles.btnEditar} onPress={() => editarCita(item)}>
                  <Text style={styles.txtAccion}>Editar</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.btnBorrar} onPress={() => eliminarCita(item)}>
                  <Text style={styles.txtAccion}>Eliminar</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6', padding: 14 },
  form: {
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 12,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  formTitulo: { fontSize: 15, fontWeight: 'bold', color: '#111827', marginBottom: 8 },
  input: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginBottom: 8,
    fontSize: 14,
  },
  fila: { flexDirection: 'row', gap: 8 },
  btnGuardar: {
    flex: 1,
    backgroundColor: '#111827',
    paddingVertical: 11,
    borderRadius: 8,
    alignItems: 'center',
  },
  txtBtnGuardar: { color: '#F59E0B', fontWeight: 'bold', fontSize: 14 },
  btnCancelar: {
    backgroundColor: '#E5E7EB',
    paddingHorizontal: 14,
    justifyContent: 'center',
    borderRadius: 8,
  },
  txtCancelar: { color: '#374151', fontWeight: 'bold' },
  vacio: { textAlign: 'center', color: '#6B7280', marginTop: 20 },
  card: {
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cliente: { fontSize: 16, fontWeight: 'bold', color: '#111827' },
  badge: { backgroundColor: '#FEF3C7', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  badgeCamino: { backgroundColor: '#DBEAFE' },
  badgeCompletada: { backgroundColor: '#D1FAE5' },
  badgeTxt: { fontSize: 12, fontWeight: 'bold', color: '#1F2937' },
  servicioTxt: { fontSize: 14, fontWeight: '600', color: '#059669', marginTop: 4 },
  detalle: { fontSize: 13, color: '#4B5563', marginTop: 2 },
  acciones: { flexDirection: 'row', gap: 8, marginTop: 10 },
  btnEditar: { backgroundColor: '#2563EB', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 6 },
  btnBorrar: { backgroundColor: '#DC2626', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 6 },
  txtAccion: { color: '#FFFFFF', fontSize: 12, fontWeight: 'bold' },
});