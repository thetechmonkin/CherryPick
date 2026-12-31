// const isAdminAuthenticated = (req, res, next) => {
//     console.log('Admin route accessed');
//    const adminToken = "xyz";

//    isAdminAuthenticated = adminToken === "xyz";

//    if (!isAdminAuthenticated) {
//         res.status(401).send('Unauthorized: Admin authentication failed');
//    } else {
//         next(); // Proceed to the next middleware or route handler
//    }
// }

// const isUserAuthenticated = (req, res, next) => {
//     console.log('User route accessed');
//     const userToken = "abc";

//     isUserAuthenticated = userToken === "abc";

//     if (!isUserAuthenticated) {
//         res.status(401).send('Unauthorized: User authentication failed');
//     } else {
//         next(); // Proceed to the next middleware or route handler
//     }
// }

// module.exports = { isAdminAuthenticated, isUserAuthenticated };

const jwt = require("jsonwebtoken");
const User = require("../models/user");
const { sendError } = require("../utils/apiResponse");

const jwtSecret = process.env.JWT_SECRET_KEY;

const isUserAuthenticated = async (req, res, next) => {
    try {
        // Get token from cookie
        const { token } = req.cookies;
        if(!token) {
            return sendError(res, 401, "Unauthorized");
        }
        const { _id } = await jwt.verify(token, jwtSecret);
        // throw 401 error if jwt is expired or invalid

        if(!_id) {
            throw new Error("User not found")
        }
        const user = await User.findById(_id);
        req.user = user;
        next();
    } catch(error) {
        return sendError(res, 401, error.message);
    }
}

module.exports = {
    isUserAuthenticated
}