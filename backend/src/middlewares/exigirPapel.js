export function exigirPapel(...papeisPermitidos) {
  return function (req, res, next) {
    // verificação de permissão após validar o token do usuário.
    if (!req.usuario) {
      return res.status(401).json({ erro: 'Autenticação necessária.' });
    }

    if (!papeisPermitidos.includes(req.usuario.papel)) {
      return res.status(403).json({ erro: 'Você não tem permissão para acessar este recurso.' });
    }

    return next();
  };
}
