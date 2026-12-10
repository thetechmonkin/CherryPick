const express = require("express");
const { isUserAuthenticated } = require("../middlewares/auth");
const ConnectionRequest = require("../models/connectionRequest");
const User = require("../models/user")

const requestsRouter = express.Router();

// POST /request/send/:action/:userId
// This route allows a user to send a connection request to another user with a specified action (interested or ignore).
requestsRouter.post('/request/send/:action/:userId', isUserAuthenticated, async (req, res) => {
    try {
        const fromUserId = req.user._id;
        const toUserId = req.params.userId;
        const action = req.params.action;

        // Check if status is correct
        const allowedActions = new Set(["interested", "ignore"]);
        if (!allowedActions.has(action)) {
            return res.status(400).json({ error: "Invalid action" });
        }
        // fromUserId != toUserId - handled in the schema using pre

        // Check if toUserId exists in the database
        const isReceiverUserExists = await User.findById(toUserId);
        if (!isReceiverUserExists) {
            return res.status(404).json({
                error: "Receiver not found"
            })
        }
        // Check if does not have any existing request

        const isRequestAlreadyExists = await ConnectionRequest.findOne({
            $or: [
                { fromUserId, toUserId },
                { fromUserId: toUserId, toUserId: fromUserId }
            ]
        });
        if (isRequestAlreadyExists) {
            return res.status(400).json({
                error: "Request already exists"
            })
        }

        const request = new ConnectionRequest({
            fromUserId,
            toUserId,
            action
        });

        const savedRequest = await request.save();

        res.status(201).json({
            message: action + "action is performed",
            data: savedRequest
        })

    } catch (error) {
        res.status(400).json({
            error: error.message
        })
    }
});

// POST /request/review/:action/:requestId
// This route allows a user to review a connection request from another user with a specified action (accepted or rejected).

requestsRouter.post('/request/review/:action/:requestId', isUserAuthenticated, async (req, res) => {
    try {
        const loggedInUser = req.user._id;
        const { action, requestId } = req.params;

        const ALLOWED_ACTIONS = ["accepted", "rejected"];

        if (!ALLOWED_ACTIONS.includes(action)) {
            return res.status(400).json({ message: "Invalid action" });
        }

        const request = await ConnectionRequest.findOne({
            _id: requestId,
            action: "interested",
            toUserId: loggedInUser
        });

        if (!request) {
            return res.status(404).json({error: "Request not found"});
        }

        request.action = "accepted";
        const updatedConnectionRequest = await request.save();

        res.status(200).json({
            message: "Connection request " +action+ " successfully!",
            data: updatedConnectionRequest
        })
    } catch (error) {
        res.status(500).json({ error: error.message })
    }

});


// Show all incoming requests for the authenticated user
// GET /request/incoming
module.exports = requestsRouter;