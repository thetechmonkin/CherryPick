const express = require("express");

const ConnectionRequest = require("../models/connectionRequest");
const { isUserAuthenticated } = require("../middlewares/auth");
const User = require("../models/user");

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
            .populate("fromUserId", USER_SAFE_FIELDS) // populate - This method is used to populate the referenced fields in the result set of a query. In this case, it is used to populate the fromUserId field with the corresponding user data, allowing you to access the user's details directly in the response.
            .populate("fromUserId", USER_SAFE_FIELDS);

        const connections = connectionsData.map((conn) => {
            if (conn.fromUserId.toString() === loggedInUser._id.toString()) {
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

// GET /user/feed
// This route shows the list of users in available for the connection request
// Show all available user expect user, already connected connections, action already performed
userRouter.get('/feed', isUserAuthenticated, async (req, res) => {
    try {
        const loggedInUser = req.user;
        const page = parseInt(req.query.page) || 1;
        let limit = parseInt(req.query.limit) || 10;
        limit = limit >= 50 ? 50 : limit;

        const connectionRequests = await ConnectionRequest.find({
            $or: [
                { toUserId: loggedInUser._id },
                { fromUserId: loggedInUser._id }
            ]
        }).select("fromUserId toUserId");

        const hiddenUsers = new Set();
        connectionRequests.forEach(req => {
            hiddenUsers.add(req.fromUserId.toString());
            hiddenUsers.add(req.toUserId.toString())
        });

        const availableUsers = await User.find({
            $and: [
                { _id: { $nin: Array.from(hiddenUsers) } },
                { _id: { $ne: loggedInUser._id } }
            ]
        }).select(USER_SAFE_FIELDS) // select - This method is used to specify which fields should be included or excluded in the result set of a query. In this case, it is used to include only the safe fields defined in USER_SAFE_FIELDS, ensuring that sensitive information like passwords is not exposed in the response.
            .skip(page * limit)
            .limit(limit);

        res.status(200).json({
            message: "Success",
            data: availableUsers
        })
    } catch (error) {
        res.status(400).json({
            error: error.message
        })
    }
});

// skip() and limit() are methods provided by Mongoose to implement pagination in database queries.
// skip() is used to skip a specified number of documents in the result set. It allows you to "skip" over a certain number of documents before returning the remaining results. This is useful for implementing pagination, where you want to retrieve a specific page of results.

// limit() is used to limit the number of documents returned in the result set. It allows you to specify the maximum number of documents to retrieve. This is also useful for pagination, as it allows you to control the number of results displayed per page.

module.exports = userRouter;