const express = require("express");
const { isUserAuthenticated } = require("../middlewares/auth");
const ConnectionRequest = require("../models/connectionRequest");
const User = require("../models/user");
const { sendSuccess, sendError } = require("../utils/apiResponse");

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
            return sendError(res, 400, "Invalid action");
        }
        if (fromUserId.toString() === toUserId) {
            return sendError(res, 400, "You cannot send a connection request to yourself");
        }

        // Check if toUserId exists in the database
        const isReceiverUserExists = await User.findById(toUserId);
        if (!isReceiverUserExists) {
            return sendError(res, 404, "Receiver not found");
        }
        // Check if does not have any existing request

        const isRequestAlreadyExists = await ConnectionRequest.findOne({
            $or: [
                { fromUserId, toUserId },
                { fromUserId: toUserId, toUserId: fromUserId }
            ]
        });
        if (isRequestAlreadyExists) {
            return sendError(res, 400, "Request already exists");
        }

        const request = new ConnectionRequest({
            fromUserId,
            toUserId,
            action
        });

        const savedRequest = await request.save();

        return sendSuccess(res, 201, `Connection request ${action} successfully`, savedRequest);

    } catch (error) {
        return sendError(res, 400, error.message);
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
            return sendError(res, 400, "Invalid action");
        }

        const request = await ConnectionRequest.findOne({
            _id: requestId,
            action: "interested",
            toUserId: loggedInUser
        });

        if (!request) {
            return sendError(res, 404, "Request not found");
        }

        request.action = action;
        const updatedConnectionRequest = await request.save();

        return sendSuccess(
            res,
            200,
            `Connection request ${action} successfully`,
            updatedConnectionRequest
        );
    } catch (error) {
        return sendError(res, 500, error.message);
    }

});
module.exports = requestsRouter;