<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import api from '../services/api.js';
import { salvarSessao } from '../services/session.js';

const router = useRouter();
const email = ref('');
const senha = ref('');
const erro = ref('');
const carregando = ref(false);

async function entrar() {
  erro.value = '';

  if (!email.value.trim() || !senha.value) {
    erro.value = 'Preencha o e-mail e a senha.';
    return;
  }

  carregando.value = true;

  try {
    const resposta = await api.post('/auth/login', {
      email: email.value,
      senha: senha.value
    });

    salvarSessao(resposta.data.token, resposta.data.usuario);
    await router.push({ name: 'vendas' });
  } catch (error) {
    if (error.response?.status === 401) {
      erro.value = 'E-mail ou senha inválidos.';
    } else if (error.response?.status === 400) {
      erro.value = error.response.data?.erro || 'Confira os campos informados.';
    } else {
      erro.value = 'Não foi possível conectar ao servidor. Tente novamente.';
    }
  } finally {
    carregando.value = false;
  }
}
</script>

<template>
  <main class="login-page">
    <section class="login-card">
      <div class="brand-mark">GV</div>
      <p class="eyebrow">SISTEMA FULL-STACK</p>
      <h1>Gestão de Vendas</h1>
      <p class="subtitle">Entre com seu e-mail e sua senha para continuar.</p>

      <form class="form" @submit.prevent="entrar">
        <label for="email">E-mail</label>
        <input
          id="email"
          v-model.trim="email"
          type="email"
          placeholder="seuemail@exemplo.com"
          autocomplete="username"
          required
        />

        <label for="senha">Senha</label>
        <input
          id="senha"
          v-model="senha"
          type="password"
          placeholder="Digite sua senha"
          autocomplete="current-password"
          required
        />

        <p v-if="erro" class="alert alert-error" role="alert">{{ erro }}</p>

        <button class="button button-primary button-full" type="submit" :disabled="carregando">
          {{ carregando ? 'Entrando...' : 'Entrar' }}
        </button>
      </form>

      <p class="login-footnote">Acesso destinado a usuários cadastrados.</p>
    </section>
  </main>
</template>
