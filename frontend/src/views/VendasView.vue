<script setup>
import { onMounted, ref, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import api from '../services/api.js';
import { limparSessao, obterUsuario } from '../services/session.js';

const route = useRoute();
const router = useRouter();
const usuario = ref(obterUsuario());
const vendas = ref([]);
const carregando = ref(true);
const erro = ref('');

const ehAdmin = computed(() => usuario.value?.papel === 'admin');
const acessoNegado = computed(() => route.query.acesso === 'negado');

function formatarMoeda(valor) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(Number(valor));
}

function formatarData(data) {
  if (!data) return '-';
  const [ano, mes, dia] = String(data).slice(0, 10).split('-');
  return `${dia}/${mes}/${ano}`;
}

async function carregarVendas() {
  carregando.value = true;
  erro.value = '';

  try {
    const resposta = await api.get('/vendas');
    vendas.value = resposta.data.vendas;
  } catch (error) {
    if (error.response?.status !== 401) {
      erro.value = 'Não foi possível carregar as vendas.';
    }
  } finally {
    carregando.value = false;
  }
}

function sair() {
  limparSessao();
  router.replace({ name: 'login' });
}

onMounted(carregarVendas);
</script>

<template>
  <main class="app-page">
    <header class="topbar">
      <div>
        <p class="eyebrow">PAINEL</p>
        <h1>Gestão de Vendas</h1>
      </div>
      <div class="user-area">
        <div class="user-copy">
          <strong>{{ usuario?.nome }}</strong>
          <span class="role-tag" :class="ehAdmin ? 'role-admin' : 'role-vendedor'">
            {{ usuario?.papel }}
          </span>
        </div>
        <button class="button button-outline" type="button" @click="sair">Sair</button>
      </div>
    </header>

    <section class="content-card">
      <div class="section-heading">
        <div>
          <p class="eyebrow">CONSULTA</p>
          <h2>Lista de vendas</h2>
          <p class="subtitle">
            {{ ehAdmin ? 'Você está visualizando todas as vendas.' : 'Você está visualizando somente suas próprias vendas.' }}
          </p>
        </div>
        <span class="count-pill">{{ vendas.length }} registro(s)</span>
      </div>

      <p v-if="acessoNegado" class="alert alert-warning">
        Acesso negado: somente administradores podem consultar os detalhes de uma venda.
      </p>

      <div v-if="carregando" class="state-message">Carregando vendas...</div>
      <p v-else-if="erro" class="alert alert-error">{{ erro }}</p>
      <div v-else-if="vendas.length === 0" class="state-message">
        Nenhuma venda encontrada para este usuário.
      </div>

      <div v-else class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Código</th>
              <th>Cliente</th>
              <th>Valor</th>
              <th>Data</th>
              <th v-if="ehAdmin">Vendedor</th>
              <th v-if="ehAdmin">Ação</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="venda in vendas" :key="venda.id">
              <td>#{{ venda.id }}</td>
              <td>{{ venda.cliente }}</td>
              <td>{{ formatarMoeda(venda.valor) }}</td>
              <td>{{ formatarData(venda.data) }}</td>
              <td v-if="ehAdmin">{{ venda.vendedor }}</td>
              <td v-if="ehAdmin">
                <RouterLink class="table-link" :to="{ name: 'venda-detalhes', params: { id: venda.id } }">
                  Ver detalhes
                </RouterLink>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <p class="page-note">As permissões de acesso também são verificadas pela API.</p>
  </main>
</template>
