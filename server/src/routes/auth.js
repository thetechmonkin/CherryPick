const express = require("express");
const validator = require("validator");
const bcrypt = require("bcrypt");
const jwt = require('jsonwebtoken');

const User = require('../models/user'); // Import the User model
const { validateUserSignupData } = require('../utils/validateUserSignupData'); // Import the validateUserSignupData function

const authRouter = express.Router();

const jwtSecretKey = process.env.JWT_SECRET_KEY;

// /signup API
authRouter.post('/signup', async (req, res) => {

    const { firstName, lastName, email, password, age, gender, photoUrl, about, skills } = req.body;
    try {
        // Validate the data
        validateUserSignupData(req);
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
        return res.status(201).json({ message: "User Created Successfully" });
    } catch (error) {
        res.status(400).send("ERROR : " + error.message);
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
        return res.status(200).json({ message: "Login Successful" });
    } catch (err) {
        res.status(400).json({ error: err.message })
    }
});

// Logout API
authRouter.post('/logout', (req, res) => {
    try {
        res.clearCookie('token');
        return res.status(200).json({ message: "Logout Successful" });
    } catch (err) {
        res.status(400).json({ error: err.message })
    }
});

module.exports = authRouter;