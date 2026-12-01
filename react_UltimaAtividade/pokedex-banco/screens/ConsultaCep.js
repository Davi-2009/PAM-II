import React, { useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Keyboard,
  Pressable,
  StatusBar,
  Text,
  TextInput,
  View,
} from 'react-native';
import { consultarEndereco } from '../services/consultaCep';
import styles from './consultaCepStyles';

export default function ConsultaCep({ navigation }) {
  const [uf, setUf] = useState('');
  const [cidade, setCidade] = useState('');
  const [rua, setRua] = useState('');
  const [resultados, setResultados] = useState([]);
  const [carregando, setCarregando] = useState(false);
  const [mensagem, setMensagem] = useState('');

  async function pesquisar() {
    if (carregando) return;

    Keyboard.dismiss();
    setMensagem('');
    setResultados([]);
    setCarregando(true);

    try {
      const dados = await consultarEndereco(uf, cidade, rua);
      setResultados(dados);
      if (dados.length === 0) {
        setMensagem('Nenhum endereço encontrado.');
      }
    } catch (erro) {
      setMensagem(erro instanceof Error ? erro.message : 'Erro ao consultar o endereço.');
    } finally {
      setCarregando(false);
    }
  }

  function renderItem({ item }) {
    return (
      <View style={styles.card}>
        <Text style={styles.cep}>CEP: {item.cep}</Text>
        <Text style={styles.textoCard}>Logradouro: {item.logradouro}</Text>
        <Text style={styles.textoCard}>Bairro: {item.bairro || 'Não informado'}</Text>
        <Text style={styles.textoCard}>Cidade: {item.localidade}</Text>
        <Text style={styles.textoCard}>Estado: {item.uf}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#2563EB" />
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Voltar para a Pokédex"
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.voltar}>‹ Voltar</Text>
        </Pressable>
        <Text style={styles.titulo}>Consulta de CEP</Text>
        <Text style={styles.subtitulo}>Encontre CEPs através do nome da rua.</Text>
      </View>

      <View style={styles.conteudo}>
        <Text style={styles.label}>Estado (UF)</Text>
        <TextInput
          accessibilityLabel="Estado"
          style={styles.input}
          placeholder="Ex: SP"
          value={uf}
          onChangeText={setUf}
          maxLength={2}
          autoCapitalize="characters"
        />

        <Text style={styles.label}>Cidade</Text>
        <TextInput
          accessibilityLabel="Cidade"
          style={styles.input}
          placeholder="Ex: São Paulo"
          value={cidade}
          onChangeText={setCidade}
          autoCapitalize="words"
        />

        <Text style={styles.label}>Nome da rua</Text>
        <TextInput
          accessibilityLabel="Nome da rua"
          style={styles.input}
          placeholder="Ex: Avenida Paulista"
          value={rua}
          onChangeText={setRua}
          autoCapitalize="words"
          returnKeyType="search"
          onSubmitEditing={pesquisar}
        />

        <Pressable
          accessibilityRole="button"
          style={[styles.botao, carregando && styles.botaoDesabilitado]}
          onPress={pesquisar}
          disabled={carregando}
        >
          {carregando ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.textoBotao}>Pesquisar endereço</Text>
          )}
        </Pressable>

        {mensagem !== '' && <Text style={styles.mensagem}>{mensagem}</Text>}
        {resultados.length > 0 && (
          <Text style={styles.resultadoTitulo}>Endereços encontrados ({resultados.length})</Text>
        )}

        <FlatList
          style={{ flex: 1 }}
          data={resultados}
          keyExtractor={(item, index) => `${item.cep}-${index}`}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={
            !carregando && mensagem === '' ? (
              <Text style={styles.vazio}>Informe os dados para pesquisar.</Text>
            ) : null
          }
        />
      </View>
    </View>
  );
}
