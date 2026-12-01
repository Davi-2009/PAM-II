const cache = new Map();
let ultimaConsulta = 0;
const INTERVALO_MINIMO = 2000;

export async function consultarEndereco(uf, cidade, rua) {
  const estado = uf.trim().toUpperCase();
  const municipio = cidade.trim();
  const logradouro = rua.trim();

  if (!estado || !municipio || !logradouro) {
    throw new Error('Preencha todos os campos.');
  }

  if (!/^[A-Z]{2}$/.test(estado)) {
    throw new Error('Digite uma UF válida. Exemplo: SP.');
  }

  const chave = `${estado}-${municipio}-${logradouro}`.toLocaleLowerCase('pt-BR');
  if (cache.has(chave)) {
    return cache.get(chave);
  }

  const agora = Date.now();
  if (agora - ultimaConsulta < INTERVALO_MINIMO) {
    throw new Error('Aguarde um instante antes de realizar outra consulta.');
  }
  ultimaConsulta = agora;

  const url = `https://viacep.com.br/ws/${encodeURIComponent(estado)}/${encodeURIComponent(municipio)}/${encodeURIComponent(logradouro)}/json/`;

  try {
    const resposta = await fetch(url);
    if (!resposta.ok) {
      throw new Error(`Não foi possível acessar a API (HTTP ${resposta.status}).`);
    }

    const dados = await resposta.json();
    if (!Array.isArray(dados)) {
      if (dados?.erro) {
        return [];
      }
      throw new Error('A API retornou uma resposta inválida.');
    }

    const resultados = dados.filter((item) => !item.erro);
    cache.set(chave, resultados);
    return resultados;
  } catch (erro) {
    if (erro instanceof Error) {
      throw erro;
    }
    throw new Error('Erro ao consultar o endereço.');
  }
}
