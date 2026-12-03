import pool from '../config/database.js';

export async function listarVendas(req, res) {
  let vendas;

  if (req.usuario.papel === 'admin') {
    // Admin recebe todas as vendas e o nome do vendedor responsável.
    const [linhas] = await pool.execute(
      `SELECT
         v.id,
         v.cliente,
         v.valor,
         v.data,
         u.nome AS vendedor
       FROM vendas v
       INNER JOIN usuarios u ON u.id = v.vendedor_id
       ORDER BY v.data DESC, v.id DESC`
    );
    vendas = linhas;
  } else {
    // O ID vem do token validado, nunca de um parâmetro enviado pelo Vue.
    const [linhas] = await pool.execute(
      `SELECT v.id, v.cliente, v.valor, v.data
       FROM vendas v
       WHERE v.vendedor_id = ?
       ORDER BY v.data DESC, v.id DESC`,
      [req.usuario.id]
    );
    vendas = linhas;
  }

  return res.status(200).json({ vendas });
}

export async function detalhesVenda(req, res) {
  const idRecebido = req.params.id;

  // Aceita apenas números inteiros positivos, sem letras ou sinais.
  if (!/^[1-9]\d*$/.test(idRecebido)) {
    return res.status(400).json({ erro: 'ID da venda inválido.' });
  }

  const [linhas] = await pool.execute(
    `SELECT
       v.id,
       v.cliente,
       v.valor,
       DATE_FORMAT(v.data, '%Y-%m-%d') AS data,
       u.id AS vendedor_id,
       u.nome AS vendedor_nome,
       u.email AS vendedor_email
     FROM vendas v
     INNER JOIN usuarios u ON u.id = v.vendedor_id
     WHERE v.id = ?
     LIMIT 1`,
    [Number(idRecebido)]
  );

  const linha = linhas[0];

  if (!linha) {
    return res.status(404).json({ erro: 'Venda não encontrada.' });
  }

  return res.status(200).json({
    venda: {
      id: linha.id,
      cliente: linha.cliente,
      valor: linha.valor,
      data: linha.data,
      vendedor: {
        id: linha.vendedor_id,
        nome: linha.vendedor_nome,
        email: linha.vendedor_email
      }
    }
  });
}
