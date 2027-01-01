const express = require("express");
const validator = require("validator");
const bcrypt = require("bcrypt");
const jwt = require('jsonwebtoken');

const User = require('../models/user'); // Import the User model
const { validateUserSignupData } = require('../utils/validateUserSignupData'); // Import the validateUserSignupData function
const { sendSuccess, sendError } = require('../utils/apiResponse');

const authRouter = express.Router();

const jwtSecretKey = process.env.JWT_SECRET_KEY;

// /signup API
authRouter.post('/signup', async (req, res) => {

    const { firstName, lastName, email, password, age, gender, photoUrl, about, skills } = req.body;

    try {
        validateUserSignupData(req);
    } catch (error) {
        return sendError(res, 400, error.message);
    }

    try {
        // Encrypt password
        // Hash the password using bcrypt with a salt rounds of 10. This will generate a hashed version of the password that can be stored in the database securely.
        const hashedPassword = await bcrypt.hash(password, saltRounds = 10);

        // Create a new user instance with the data from the request body
        const newUser = new User({
            firstName,
            lastName,
            email,
            password: hashedPassword,
            age,
            gender,
            photoUrl,
            about,
            skills
        });
        // Save the user to the database

        const savedUser = await newUser.save();
        const token = jwt.sign({ _id: savedUser.id }, jwtSecretKey, { expiresIn: "1d" });
        res.cookie('token', token);
        return sendSuccess(res, 201, "User created successfully", savedUser);
    } catch (error) {
        if (error.code === 11000) {
            return sendError(res, 409, 'An account with this email already exists.');
        }

        if (error.name === 'ValidationError') {
            return sendError(res, 400, 'Please check the signup details and try again.');
        }

        console.error('Error creating user:', error);
        return sendError(res, 500, 'Unable to create your account. Please try again later.');
    }
});

// Login API
authRouter.post('/login', async (req, res) => {

    try {
        const { email, password } = req.body;

        if (!validator.isEmail(email)) {
            throw new Error("Invalid email");
        }
        const user = await User.findOne({ email });
        if (!user) {
            throw new Error("Invalid Credentials");
        }
        const hashPassword = user.password;
        const isPasswordValid = await bcrypt.compare(password, hashPassword);

        if (!isPasswordValid) {
            throw new Error("Invalid Credentials");
        }

        // Generate JWT token
        const token = jwt.sign({ _id: user.id }, jwtSecretKey, { expiresIn: "1d" });
        res.cookie('token', token);
        return sendSuccess(res, 200, "Login successful", user);
    } catch (err) {
        return sendError(res, 400, err.message);
    }
});

// Logout API
authRouter.post('/logout', (req, res) => {
    try {
        res.clearCookie('token', { path: '/' });
        return sendSuccess(res, 200, "Logout successful");
    } catch (err) {
        return sendError(res, 400, err.message);
    }
});

module.exports = authRouter;