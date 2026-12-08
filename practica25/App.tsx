import { useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { TarjetaClase } from './src/componentes/TarjetaClase.tsx';
import { useClases } from './src/hooks/useClases.ts';
import { useDistancia } from './src/hooks/useDistancia.ts';

export default function App() {
  const { clases, cargando, error, reintentar } = useClases();
  const distancia = useDistancia();
  const [abierta, setAbierta] = useState<number | null>(null);

  return (
    <SafeAreaProvider>
      <SafeAreaView style={estilos.pantalla}>
        <StatusBar style="light" />
        <View style={estilos.encabezado}>
          <Text style={estilos.titulo}>Gimnasio Titanes</Text>
          <Text style={estilos.distancia} accessibilityLiveRegion="polite">
            {distancia.tipo === 'buscando' && 'Buscando tu ubicación…'}
            {distancia.tipo === 'sin-permiso' && 'Sin permiso de ubicación'}
            {distancia.tipo === 'error' && distancia.mensaje}
            {distancia.tipo === 'listo' && `Estás a ${distancia.km.toFixed(1)} km del gimnasio`}
          </Text>
        </View>

        {cargando && clases.length === 0 ? (
          <View style={estilos.cargando}>
            <ActivityIndicator size="large" color="#1fa8e0" />
            <Text>Cargando clases…</Text>
          </View>
        ) : error && clases.length === 0 ? (
          <View style={estilos.error}>
            <Text style={estilos.errorTexto}>{error}</Text>
            <Pressable onPress={reintentar} style={estilos.boton} accessibilityRole="button">
              <Text style={estilos.botonTexto}>Reintentar</Text>
            </Pressable>
          </View>
        ) : (
          <FlatList
            data={clases}
            extraData={abierta}
            keyExtractor={(clase) => String(clase.id)}
            contentContainerStyle={estilos.lista}
            refreshing={cargando}
            onRefresh={reintentar}
            ListHeaderComponent={error ? <Text style={estilos.errorTexto}>{error}</Text> : undefined}
            ListEmptyComponent={<Text style={estilos.vacio}>Todavía no hay clases disponibles.</Text>}
            renderItem={({ item }) => (
              <TarjetaClase
                clase={item}
                abierta={abierta === item.id}
                onPress={() => setAbierta((actual) => actual === item.id ? null : item.id)}
              />
            )}
          />
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: '#f4f7fa' },
  encabezado: { backgroundColor: '#0f2233', padding: 16, gap: 4 },
  titulo: { color: '#fff', fontSize: 22, fontWeight: '800' },
  distancia: { color: '#8cc63f', fontSize: 14, fontWeight: '600' },
  lista: { padding: 16 },
  cargando: { marginTop: 40, alignItems: 'center', gap: 12 },
  error: { padding: 24, alignItems: 'center', gap: 12 },
  errorTexto: { color: '#a8324a', textAlign: 'center', marginBottom: 12 },
  vacio: { color: '#6b7f93', textAlign: 'center', padding: 24 },
  boton: { backgroundColor: '#1fa8e0', paddingHorizontal: 18, paddingVertical: 10, borderRadius: 8 },
  botonTexto: { color: '#fff', fontWeight: '700' },
});
