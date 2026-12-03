<script setup>
import { ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import api from '../services/api.js';

const route = useRoute();
const router = useRouter();
const venda = ref(null);
const carregando = ref(true);
const erro = ref('');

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

async function carregarDetalhes() {
  venda.value = null;
  erro.value = '';
  carregando.value = true;

  try {
    const resposta = await api.get(`/vendas/${route.params.id}`);
    venda.value = resposta.data.venda;
  } catch (error) {
    if (error.response?.status === 404) {
      erro.value = 'Venda não encontrada.';
    } else if (error.response?.status === 403) {
      erro.value = 'Você não tem permissão para consultar esta venda.';
    } else if (error.response?.status !== 401) {
      erro.value = 'Não foi possível carregar os detalhes da venda.';
    }
  } finally {
    carregando.value = false;
  }
}

watch(() => route.params.id, carregarDetalhes, { immediate: true });
</script>

<template>
  <main class="app-page narrow-page">
    <header class="topbar">
      <div>
        <p class="eyebrow">ADMINISTRAÇÃO</p>
        <h1>Detalhes da venda</h1>
      </div>
      <button class="button button-outline" type="button" @click="router.push({ name: 'vendas' })">
        Voltar
      </button>
    </header>

    <section class="content-card">
      <div v-if="carregando" class="state-message">Carregando detalhes...</div>
      <p v-else-if="erro" class="alert alert-error">{{ erro }}</p>

      <div v-else-if="venda" class="details-content">
        <div class="detail-heading">
          <div>
            <p class="eyebrow">VENDA #{{ venda.id }}</p>
            <h2>{{ venda.cliente }}</h2>
          </div>
          <span class="detail-value">{{ formatarMoeda(venda.valor) }}</span>
        </div>

        <div class="detail-grid">
          <div class="detail-item">
            <span>Data da venda</span>
            <strong>{{ formatarData(venda.data) }}</strong>
          </div>
          <div class="detail-item">
            <span>Vendedor responsável</span>
            <strong>{{ venda.vendedor.nome }}</strong>
          </div>
          <div class="detail-item detail-item-wide">
            <span>E-mail do vendedor</span>
            <strong>{{ venda.vendedor.email }}</strong>
          </div>
        </div>
      </div>
    </section>
  </main>
</template>
