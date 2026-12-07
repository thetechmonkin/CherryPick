const express = require("express");
const { isUserAuthenticated } = require("../middlewares/auth");
const User = require("../models/user");
const validator = require("validator");
const bcrypt = require("bcrypt");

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
            return res.status(404).json({ error: 'Profile not found' });
        }

        res.status(200).json({
            message: "Profile fetched successfully",
            data: toPublicProfile(profile)
        })
    } catch(error) {
        console.error('Error fetching profile:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Edit user profile

profileRouter.patch('/profile', isUserAuthenticated, async (req, res) => {
    const data = req.body;
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
        return res.status(400).json({ error: 'A JSON object is required' });
    }

    const fields = Object.keys(data);
    if (fields.length === 0) {
        return res.status(400).json({ error: 'At least one field is required' });
    }

    const disallowedFields = fields.filter((field) => !ALLOWED_PROFILE_FIELDS.has(field));
    if (disallowedFields.length > 0) {
        return res.status(400).json({
            error: `Fields cannot be updated: ${disallowedFields.join(', ')}`
        });
    }

    if (!req.user) {
        return res.status(404).json({ error: 'Profile not found' });
    }

    try {
        const updatedUser = await User.findByIdAndUpdate(
            req.user._id,
            { $set: data },
            { returnDocument: 'after', runValidators: true }
        );

        if (!updatedUser) {
            return res.status(404).json({ error: 'Profile not found' });
        }

        return res.status(200).json({
            message: "Update Successful",
            data: toPublicProfile(updatedUser)
        });
    } catch (error) {
        if (error.name === 'ValidationError' || error.name === 'CastError') {
            return res.status(400).json({ error: error.message });
        }

        console.error('Error updating profile:', error);
        return res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Edit user password
profileRouter.patch('/profile/password', isUserAuthenticated, async (req, res) => {
    const { password } = req.body;

    if (!password || typeof password !== 'string') {
        return res.status(400).json({ error: 'Password is required and must be a string' });
    }

    if(!validator.isStrongPassword(password)) {
        return res.status(400).json({ error: 'Weak password, Please enter a strong password' });
    }

    try {
        req.user.password = await bcrypt.hash(password, 10);
        await req.user.save();

        return res.status(200).json({
            message: "Password updated successfully"
        });
    } catch (error) {
        if (error.name === 'ValidationError') {
            return res.status(400).json({ error: error.message });
        }

        console.error('Error updating password:', error);
        return res.status(500).json({ error: 'Internal Server Error' });
    }
});

module.exports = profileRouter;