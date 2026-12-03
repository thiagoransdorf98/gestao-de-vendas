import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import pool from '../config/database.js';

export async function login(req, res) {
  const emailRecebido = req.body?.email;
  const senhaRecebida = req.body?.senha;

  // Erro 400 caso falte email e senha.
  if (
    typeof emailRecebido !== 'string' ||
    typeof senhaRecebida !== 'string' ||
    !emailRecebido.trim() ||
    !senhaRecebida
  ) {
    return res.status(400).json({ erro: 'E-mail e senha são obrigatórios.' });
  }

  const email = emailRecebido.trim().toLowerCase();

  const [usuarios] = await pool.execute(
    `SELECT id, nome, email, senha_hash, papel
     FROM usuarios
     WHERE email = ?
     LIMIT 1`,
    [email]
  );

  const usuario = usuarios[0];

  // A mesma mensagem é usada para e-mail inexistente e senha incorreta.
  if (!usuario) {
    return res.status(401).json({ erro: 'E-mail ou senha inválidos.' });
  }

  const senhaConfere = await bcrypt.compare(senhaRecebida, usuario.senha_hash);

  if (!senhaConfere) {
    return res.status(401).json({ erro: 'E-mail ou senha inválidos.' });
  }

  const token = jwt.sign(
    { papel: usuario.papel },
    process.env.JWT_SECRET,
    {
      subject: String(usuario.id),
      expiresIn: '1h',
      issuer: 'gestao-vendas-api'
    }
  );

  // Informações enviadas através do token de verificação.
  return res.status(200).json({
    token,
    usuario: {
      id: usuario.id,
      nome: usuario.nome,
      papel: usuario.papel
    }
  });
}
