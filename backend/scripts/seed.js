import 'dotenv/config';
import bcrypt from 'bcrypt';
import pool from '../src/config/database.js';

// Credenciais fictícias para o projeto.
const usuariosTeste = [
  {
    nome: 'Administrador',
    email: 'admin@email.com',
    senha: 'admin123',
    papel: 'admin'
  },
  {
    nome: 'Maria Silva',
    email: 'maria@email.com',
    senha: 'vendedor123',
    papel: 'vendedor'
  },
  {
    nome: 'Pedro Souza',
    email: 'pedro@email.com',
    senha: 'vendedor123',
    papel: 'vendedor'
  }
];

const vendasBase = [
  { cliente: 'Carlos Lima', valor: '500.00', data: '2026-11-10', vendedor: 'maria@email.com' },
  { cliente: 'Ana Costa', valor: '300.00', data: '2026-11-11', vendedor: 'maria@email.com' },
  { cliente: 'Marcos Alves', valor: '750.00', data: '2026-11-12', vendedor: 'pedro@email.com' },
  { cliente: 'Lucas Rocha', valor: '200.00', data: '2026-11-13', vendedor: 'maria@email.com' },
  { cliente: 'Fernanda Reis', valor: '900.00', data: '2026-11-14', vendedor: 'pedro@email.com' },
  { cliente: 'Rafael Martins', valor: '450.00', data: '2026-11-15', vendedor: 'maria@email.com' },
  { cliente: 'Juliana Gomes', valor: '600.00', data: '2026-11-16', vendedor: 'pedro@email.com' },
  { cliente: 'Roberto Dias', valor: '350.00', data: '2026-11-17', vendedor: 'maria@email.com' },
  { cliente: 'Camila Nunes', valor: '800.00', data: '2026-11-18', vendedor: 'pedro@email.com' },
  { cliente: 'Bruno Freitas', valor: '400.00', data: '2026-11-19', vendedor: 'pedro@email.com' }
];

async function obterOuCriarUsuario(connection, dados) {
  const senhaHash = await bcrypt.hash(dados.senha, 10);

  const [existentes] = await connection.execute(
    'SELECT id FROM usuarios WHERE email = ? LIMIT 1',
    [dados.email]
  );

  if (existentes.length > 0) {
    const id = existentes[0].id;

    await connection.execute(
      `UPDATE usuarios
       SET nome = ?, senha_hash = ?, papel = ?
       WHERE id = ?`,
      [dados.nome, senhaHash, dados.papel, id]
    );

    return id;
  }

  const [resultado] = await connection.execute(
    `INSERT INTO usuarios (nome, email, senha_hash, papel)
     VALUES (?, ?, ?, ?)`,
    [dados.nome, dados.email, senhaHash, dados.papel]
  );

  return resultado.insertId;
}

async function executarSeed() {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const idsUsuarios = {};

    for (const usuario of usuariosTeste) {
      idsUsuarios[usuario.email] = await obterOuCriarUsuario(connection, usuario);
    }

    // ATENÇÃO: para manter exatamente as 10 vendas de demonstração,
    // este seed apaga todas as vendas atuais antes de inserir as vendas de teste.
    await connection.execute('DELETE FROM vendas');

    for (const venda of vendasBase) {
      await connection.execute(
        `INSERT INTO vendas (cliente, valor, data, vendedor_id)
         VALUES (?, ?, ?, ?)`,
        [
          venda.cliente,
          venda.valor,
          venda.data,
          idsUsuarios[venda.vendedor]
        ]
      );
    }

    await connection.commit();

    console.log('Seed executado com sucesso.');
    console.log('Usuários criados/atualizados: 1 admin e 2 vendedores.');
    console.log('Vendas de demonstração inseridas: 10.');
  } catch (erro) {
    await connection.rollback();
    console.error('Erro ao executar seed:', erro.message);
    process.exitCode = 1;
  } finally {
    connection.release();
    await pool.end();
  }
}

executarSeed();
