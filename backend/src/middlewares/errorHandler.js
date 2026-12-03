export function errorHandler(err, req, res, next) {
  // Detalhes técnicos ficam no terminal do desenvolvedor, não na resposta da API.
  console.error('Erro interno:', err);

  if (res.headersSent) {
    return next(err);
  }

  return res.status(500).json({
    erro: 'Erro interno do servidor.'
  });
}
