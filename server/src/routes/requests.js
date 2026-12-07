const express = require("express");
const { isUserAuthenticated } = require("../middlewares/auth");
const ConnectionRequest = require("../models/connectionRequest");

const requestsRouter = express.Router();

requestsRouter.post('/request/send/:action/:userId', isUserAuthenticated, async (req, res) => {
    try{
        const fromUserId = req.user._id;

        const request = new ConnectionRequest({
            fromUserId,
            toUserId: req.params.userId,
            status: req.params.action
        });

        const savedRequest = await request.save();

        res.status(201).json({
            message: "Success",
            data: savedRequest
        })

    } catch(error) {
        res.status(400).json({
            error: error.message
        })
    }
});


module.exports = requestsRouter;