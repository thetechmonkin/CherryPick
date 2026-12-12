const express = require("express");

const ConnectionRequest = require("../models/connectionRequest");
const { isUserAuthenticated } = require("../middlewares/auth");

const userRouter = express.Router();

const USER_SAFE_FIELDS = "firstName lastName age gender skills about photoUrl";

// GET /user/requests/received 
// This route allows a user to view all received connection requests.
userRouter.get('/user/requests/received', isUserAuthenticated, async (req, res) => {
    try {
        const loggedInUser = req.user;
        const connectionsReceived = await ConnectionRequest.find({
            toUserId: loggedInUser._id,
            action: "interested"
        }).populate("fromUserId", USER_SAFE_FIELDS);

        res.status(200).json({
            message: "Success",
            data: connectionsReceived
        })
    } catch (error) {
        res.status(400).json({
            error: error.message
        })
    }
});

// GET /user/connections
// This route allows a user to view all their connections.
userRouter.get('/user/connections', isUserAuthenticated, async (req, res) => {
    try {
        const loggedInUser = req.user;

        const connectionsData = await ConnectionRequest.find({
            $or: [
                { fromUserId: loggedInUser._id, action: "accepted" },
                { toUserId: loggedInUser._id, action: "accepted" }
            ]
        })
            .populate("fromUserId", USER_SAFE_FIELDS)
            .populate("fromUserId", USER_SAFE_FIELDS);

        const connections = connectionsData.map((conn) => {
            if(conn.fromUserId.toString() === loggedInUser._id.toString()) {
                return conn.toUserId;
            }
            return conn.fromUserId;
        });
        res.status(200).json({
            message: "Success",
            data: connections
        })
    } catch (error) {
        res.status(400).json({
            error: error.message
        })
    }

});

module.exports = userRouter;