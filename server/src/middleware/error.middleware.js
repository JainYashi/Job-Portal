const errorMiddleware = (err, req, res, next) => {
  let statusCode = err.statusCode || 500
  let message = err.message || "Internal Server Error"

  // Handle Mongoose invalid ObjectId error
  // e.g. GET /jobs/invalid-id
  if (err.name === "CastError") {
    statusCode = 400
    message = `Invalid ID format: ${err.value}`
  }

  // Handle Mongoose duplicate key error
  // e.g. registering with an existing email
  if (err.code === 11000) {
    statusCode = 409
    const field = Object.keys(err.keyValue)[0]
    message = `${field} already exists.`
  }

  // Handle Mongoose validation error
  if (err.name === "ValidationError") {
    statusCode = 400
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(", ")
  }

  return res.status(statusCode).json({
    success: false,
    message,
    errors: err.errors || [],
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  })
}

export { errorMiddleware }