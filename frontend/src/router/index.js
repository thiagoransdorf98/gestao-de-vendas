import { createRouter, createWebHistory } from 'vue-router';
import LoginView from '../views/LoginView.vue';
import VendasView from '../views/VendasView.vue';
import VendaDetalhesView from '../views/VendaDetalhesView.vue';
import { obterToken, obterUsuario } from '../services/session.js';

const routes = [
  {
    path: '/login',
    name: 'login',
    component: LoginView,
    meta: { guestOnly: true }
  },
  {
    path: '/vendas',
    name: 'vendas',
    component: VendasView,
    meta: {
      requiresAuth: true,
      papeis: ['vendedor', 'admin']
    }
  },
  {
    path: '/vendas/:id',
    name: 'venda-detalhes',
    component: VendaDetalhesView,
    meta: {
      requiresAuth: true,
      papeis: ['admin']
    }
  },
  {
    path: '/',
    redirect: '/vendas'
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/login'
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

// Guarda de navegação do frontend. É uma proteção de interface;
// a segurança real também é verificada pelo backend.
router.beforeEach((to) => {
  const token = obterToken();
  const usuario = obterUsuario();
  const autenticado = Boolean(token && usuario);

  if (to.meta.requiresAuth && !autenticado) {
    return { name: 'login' };
  }

  if (to.meta.guestOnly && autenticado) {
    return { name: 'vendas' };
  }

  if (to.meta.papeis && !to.meta.papeis.includes(usuario?.papel)) {
    return {
      name: 'vendas',
      query: { acesso: 'negado' }
    };
  }

  return true;
});

export default router;
