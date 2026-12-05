const express = require("express");
const { isUserAuthenticated } = require("../middlewares/auth");

const requestsRouter = express.Router();



module.exports = requestsRouter;