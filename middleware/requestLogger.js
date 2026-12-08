module.exports = function requestLogger(request, response, next) {
  const start_time = Date.now();
  response.on('finish', () => {
    const response_time = Date.now() - start_time;
    console.log(`[${request.method}] [${request.originalUrl}] [${response.statusCode}] [${response_time} ms]`);
  });
  next();
};

