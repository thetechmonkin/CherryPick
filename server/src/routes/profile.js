const express = require("express");
const { isUserAuthenticated } = require("../middlewares/auth");
const User = require("../models/user");
const validator = require("validator");
const bcrypt = require("bcrypt");
const { sendSuccess, sendError } = require("../utils/apiResponse");

const profileRouter = express.Router();
const ALLOWED_PROFILE_FIELDS = new Set([
    "firstName",
    "lastName",
    "photoUrl",
    "about",
    "skills"
]);

const toPublicProfile = (user) => {
    const profile = user.toObject();
    delete profile.password;
    delete profile.__v;
    return profile;
};

// Get user profile
profileRouter.get('/profile', isUserAuthenticated, async (req, res) => {
    try{
        const profile = req.user;
        if (!profile) {
            return sendError(res, 404, 'Profile not found');
        }

        return sendSuccess(res, 200, "Profile fetched successfully", toPublicProfile(profile));
    } catch(error) {
        console.error('Error fetching profile:', error);
        return sendError(res, 500, 'Internal Server Error');
    }
});

// Edit user profile

profileRouter.patch('/profile', isUserAuthenticated, async (req, res) => {
    const data = req.body;
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
        return sendError(res, 400, 'A JSON object is required');
    }

    const fields = Object.keys(data);
    if (fields.length === 0) {
        return sendError(res, 400, 'At least one field is required');
    }

    const disallowedFields = fields.filter((field) => !ALLOWED_PROFILE_FIELDS.has(field));
    if (disallowedFields.length > 0) {
        return sendError(res, 400, `Fields cannot be updated: ${disallowedFields.join(', ')}`);
    }

    if (!req.user) {
        return sendError(res, 404, 'Profile not found');
    }

    try {
        const updatedUser = await User.findByIdAndUpdate(
            req.user._id,
            { $set: data },
            { returnDocument: 'after', runValidators: true }
        );

        if (!updatedUser) {
            return sendError(res, 404, 'Profile not found');
        }

        return sendSuccess(res, 200, "Profile updated successfully", toPublicProfile(updatedUser));
    } catch (error) {
        if (error.name === 'ValidationError' || error.name === 'CastError') {
            return sendError(res, 400, error.message);
        }

        console.error('Error updating profile:', error);
        return sendError(res, 500, 'Internal Server Error');
    }
});

// Edit user password
profileRouter.patch('/profile/password', isUserAuthenticated, async (req, res) => {
    const { password } = req.body;

    if (!password || typeof password !== 'string') {
        return sendError(res, 400, 'Password is required and must be a string');
    }

    if(!validator.isStrongPassword(password)) {
        return sendError(res, 400, 'Weak password, Please enter a strong password');
    }

    try {
        req.user.password = await bcrypt.hash(password, 10);
        await req.user.save();

        return sendSuccess(res, 200, "Password updated successfully");
    } catch (error) {
        if (error.name === 'ValidationError') {
            return sendError(res, 400, error.message);
        }

        console.error('Error updating password:', error);
        return sendError(res, 500, 'Internal Server Error');
    }
});

module.exports = profileRouter;