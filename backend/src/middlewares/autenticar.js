import jwt from 'jsonwebtoken';

export function autenticar(req, res, next) {
  const authorization = req.headers.authorization;

  if (!authorization || !authorization.startsWith('Bearer ')) {
    return res.status(401).json({ erro: 'Token não informado.' });
  }

  const token = authorization.slice('Bearer '.length).trim();

  if (!token) {
    return res.status(401).json({ erro: 'Token não informado.' });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET, {
      issuer: 'gestao-vendas-api'
    });

    const id = Number(payload.sub);
    const papel = payload.papel;

    // Confere também se o conteúdo esperado existe no token.
    if (
      !Number.isInteger(id) ||
      id <= 0 ||
      !['vendedor', 'admin'].includes(papel)
    ) {
      return res.status(401).json({ erro: 'Token inválido ou expirado.' });
    }

    // req.usuario fica disponível nos próximos middlewares e controllers.
    req.usuario = { id, papel };
    return next();
  } catch {
    // jwt.verify lança erro para token inválido, malformado ou expirado.
    return res.status(401).json({ erro: 'Token inválido ou expirado.' });
  }
}
