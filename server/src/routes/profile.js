const express = require("express");
const { isUserAuthenticated } = require("../middlewares/auth");

const profileRouter = express.Router();

// Get user profile
profileRouter.get('/profile', isUserAuthenticated, async (req, res) => {
    try{
        // Get Profile from MW
        const profile = req.user;
        res.status(200).json({
            message: "Profile fetched successfully",
            data: profile
        })
    } catch(error) {
        res.status(400).json({error: error.message});
    }
})

module.exports = profileRouter;