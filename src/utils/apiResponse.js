export const sendResponse = (res, statusCode, message, data = null) => {
  const isError = statusCode >= 400;
  
  const response = {
    status: isError ? 'error' : 'success',
    message,
  };

  if (data !== null) {
    response.data = data;
  }

  return res.status(statusCode).json(response);
};

export const sendPaginatedResponse = (res, statusCode, message, data, meta) => {
  return res.status(statusCode).json({
    status: 'success',
    message,
    data,
    meta,
  });
};
