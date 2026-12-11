const express = require("express");

const ConnectionRequest = require("../models/connectionRequest");
const { isUserAuthenticated } = require("../middlewares/auth");

const userRouter = express.Router();

// GET /user/requests/received 
// This route allows a user to view all received connection requests.
userRouter.get('/user/requests/received', isUserAuthenticated, async (req, res) => {
    try {
        const loggedInUser = req.user;
        console.log('Authenticated user ID:', req.user?._id?.toString());
        const connectionsReceived = await ConnectionRequest.find({
            toUserId: loggedInUser._id,
            action: "interested"
        });

        res.status(200).json({
            message: "Success",
            data: connectionsReceived
        })
    } catch(error) {
        res.status(400).json({
            error: error.message
        })
    }
} );

// GET /user/connections
// This route allows a user to view all their connections.
userRouter.get('/user/connections', isUserAuthenticated, async (req, res) => {
    
} );

module.exports = userRouter;