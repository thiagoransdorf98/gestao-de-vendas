import { Router } from 'express';
import { listarVendas, detalhesVenda } from '../controllers/vendas.controller.js';
import { autenticar } from '../middlewares/autenticar.js';
import { exigirPapel } from '../middlewares/exigirPapel.js';

const router = Router();

// Vendedor e admin podem listar; o controller aplica a consulta correta para cada perfil.
router.get('/', autenticar, listarVendas);

// Apenas admin pode acessar os detalhes de uma venda.
router.get('/:id', autenticar, exigirPapel('admin'), detalhesVenda);

export default router;
