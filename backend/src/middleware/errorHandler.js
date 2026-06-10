function notFound(req, res) {
  res.status(404).json({
    message: `Cannot ${req.method} ${req.originalUrl}`,
  });
}

function errorHandler(err, req, res, next) {
  const status = err.statusCode || err.status || 500;
  const message =
    status >= 500 && !err.exposeMessage
      ? 'Hệ thống đang bận. Vui lòng thử lại sau.'
      : err.message || 'Yêu cầu không hợp lệ';

  if (status >= 500) {
    console.error({
      method: req.method,
      url: req.originalUrl,
      message: err.message,
      name: err.name,
      status,
      stack: err.stack,
    });
  }

  res.status(status).json({
    message,
  });
}

module.exports = {
  errorHandler,
  notFound,
};
