export class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    Error.captureStackTrace(this, this.constructor);
  }
}

export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

export const successResponse = (res, data, message = 'Success', statusCode = 200) => {
  res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

export const errorResponse = (res, message = 'Error', statusCode = 500, data = null) => {
  res.status(statusCode).json({
    success: false,
    message,
    data,
  });
};

export const paginateResults = async (query, page = 1, limit = 10) => {
  const skip = (page - 1) * limit;
  const total = await query.constructor.countDocuments(query.getQuery());
  const items = await query.skip(skip).limit(limit);

  return {
    items,
    pagination: {
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      pages: Math.ceil(total / limit),
    },
  };
};
