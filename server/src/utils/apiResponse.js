const sendSuccess = (res, statusCode, message, data = null) =>
    res.status(statusCode).json({
        success: true,
        message,
        data
    });

const sendError = (res, statusCode, message) =>
    res.status(statusCode).json({
        success: false,
        message,
        data: null
    });

module.exports = { sendSuccess, sendError };
