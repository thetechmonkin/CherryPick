require('dotenv').config();
const express = require('express');
const connectDB = require('./configs/database'); // Import the database connection configuration
const cookieParser = require("cookie-parser");
const jwt = require('jsonwebtoken');

const PORT = process.env.PORT || 8080;
const app = express();

// Middleware to parse JSON request bodies - Very important to have this middleware before any route that needs to access req.body, otherwise req.body will be undefined.
app.use(express.json());
app.use(cookieParser());

const jwtSecretKey = process.env.JWT_SECRET_KEY;

// app.use('/test', (req, res) => {
//     res.send('Hello, World! from route');
// });

// // This route will match any path that starts with /hello - Orders matters a lot in express.js, so make sure to place this route before the /hello/2 route if you want it to be matched first.
// // app.use('/hello', (req, res) => {
// //     res.send('Hello, Hello Hello! from hello route');
// // });

// // app.use('/hello/2', (req, res) => {
// //     res.send('Hello, xyz zyxy  Hello! from hello route');
// // });

// app.use('/hello/xyz', (req, res) => {
//     res.send('Hello, xyz yzy Hello! from hello route');
// });

// // app.use will handle all get, post, put, delete requests to the /hello route. If you want to handle specific methods, you can use app.get, app.post, etc. instead of app.use.
// app.use('/hello', (req, res) => {
//     res.send('Hello, Hello Hello! from hello route');
// });


// app.use('/', (req, res) => {
//     res.send('Hello, World!');
// });

// Matches /ac and /abc - older patterns are not valid now with latest express versions. ex - /ab?c or /xy+z
// Basically they are regex patterns that match specific routes. The first one matches /ac and /abc, while the second one matches /xyz, /xyyz, /xyyyz, etc.
// Routes supports regex patterns, so you can use them to match specific routes.
// app.get(/^\/ab?c$/, (req, res) => {
//     res.send('Hello, World! from /ab?c route');
// });

// // Matches /xyz, /xyyz, /xyyyz, etc.
// app.get(/^\/xy+z$/, (req, res) => {
//     res.send('Hello, World! from /xy+z route');
// });

// Read query parameters from the URL. For example, if the URL is /search?query=hello, then req.query.query will be 'hello'.
// For multiple query parameters you can use '&', you can access them using req.query.paramName. For example, if the URL is /search?query=hello&sort=asc, then req.query.query will be 'hello' and req.query.sort will be 'asc'.
// app.get('/search', (req, res) => {
//     const query = req.query.query;
//     const sort = req.query.sort;
//     res.send(`You searched for: ${query}, sorted by: ${sort}`);
// });

// // Dynamic routes allow you to capture values from the URL and use them in your application. For example, if you have a route like /user/:id, you can access the value of id using req.params.id. This is useful for creating routes that depend on specific values, such as user IDs or product IDs.
// app.get('/user/:id', (req, res) => {
//     const userId = req.params.id;
//     res.send(`User ID: ${userId}`);
// });
// // Multiple dynamic parameters can be used in a single route. For example, if you have a route like /user/:userId/post/:postId, you can access the values of userId and postId using req.params.userId and req.params.postId respectively.
// app.get('/user/:userId/post/:postId', (req, res) => {
//     const userId = req.params.userId;
//     const postId = req.params.postId;
//     res.send(`User ID: ${userId}, Post ID: ${postId}`);
// });

// Routes Handling

// It will go on an infinite loop if we don't have a response for the request. So make sure to send a response for every request, otherwise it will keep on going in an infinite loop and eventually crash the server.
// app.use('/test', (req, res) => {
//     // Not sending any response
// })

// Handling multiple routes with the same path. 
// Middlewares - The functions that are executed in sequence for a specific route are called middlewares. In the example below, we have two middlewares for the /user route. The first middleware logs a message and sends a response, while the second middleware logs another message and sends another response. However, since the first middleware sends a response, the second middleware will not be executed. If you want to execute the second middleware, you need to call next() in the first middleware after sending the response. This will pass control to the next middleware function in the stack.

// The order of the routes matters, so make sure to place the more specific routes before the more general ones. For example, if you have a route like /user/:id and another route like /user/profile, the /user/profile route should be placed before the /user/:id route, otherwise the /user/:id route will match first and the /user/profile route will never be reached.
// app.use('/user', 
//     (req, res, next) => {
//         console.log('First middleware for /user route');
//         res.send('User route');
//         next(); // Call next() to pass control to the next middleware function
//     },
//     (req, res) => {
//         console.log('Second middleware for /user route');
//         // Will get executed only if the first middleware calls next() and does not send a response. Since the first middleware sends a response, 
//         // this second middleware will  be executed but will get the error in the console as 
//         // first middleware sent a response and connection is already closed.
//         res.send('User route - second middleware');
//     }
// );

// We can write this way also, but the above way is more readable and maintainable.

// app.use('/user', (req, res, next) => {
//     console.log('First middleware for /user route');
//     res.send('User route');
//     next(); // Call next() to pass control to the next middleware function
// });

// app.use('/user', (req, res) => {
//     console.log('Second middleware for /user route');
//     // Will get executed only if the first middleware calls next() and does not send a response. Since the first middleware sends a response, 
//     // this second middleware will  be executed but will get the error in the console as 
//     // first middleware sent a response and connection is already closed.
//     res.send('User route - second middleware');
// });

// Middlewares are usually written in app.use() so that they can be applied to multiple routes. For example, if you have a middleware that logs the request method and URL, you can apply it to all routes by using app.use() without specifying a path. This way, the middleware will be executed for every incoming request, regardless of the route.
// Example of Middleware

// Middleware for all admin routes

// const { isAdminAuthenticated, isUserAuthenticated } = require('./middlewares/auth');

// app.use('/admin', isAdminAuthenticated);

// // Middleware will be automatically applied to all routes that start with /admin. So, if you have a route like /admin/getALLData, the isAdminAuthenticated middleware will be executed before the route handler. If the admin is not authenticated, they will receive a 401 Unauthorized response. If they are authenticated, they will receive a 200 OK response with the data.
// app.post('/admin/getALLData', (req, res) => {
//     // Simulating a database operation that may throw an error
//     try {
//         // Simulate a successful database operation
//         const data = { message: 'Data retrieved successfully' };
//         res.status(200).json(data);
//     } catch (error) {
//         console.error('Error occurred while retrieving data:', error);
//         res.status(500).json({ error: 'Internal Server Error' });
//     }

//     app.delete('/admin/deleteData', (req, res) => {
//         // Simulating a database operation that may throw an error
//         try {
//             // Simulate a successful database operation
//             const data = { message: 'Data deleted successfully' };
//             res.status(200).json(data);
//         } catch (error) {
//             console.error('Error occurred while deleting data:', error);
//             res.status(500).json({ error: 'Internal Server Error' });
//         }
//     });
// });

// // No authentication middleware is applied to this route, so it will be accessible to anyone. If you want to protect this route, you can apply the isUserAuthenticated middleware to it as well.
// app.get('user/login', (req, res) => {
//     // Simulating a database operation that may throw an error
//     try {
//         // Simulate a successful database operation
//         const data = { message: 'User logged in successfully' };
//         res.status(200).json(data);
//     } catch (error) {
//         console.error('Error occurred while logging in:', error);
//         res.status(500).json({ error: 'Internal Server Error' });
//     }
// });
// // This route will be protected by the isUserAuthenticated middleware. If the user is not authenticated, they will receive a 401 Unauthorized response. If they are authenticated, they will receive a 200 OK response with the user data.
// app.get('/user/getData', isUserAuthenticated, (req, res) => {
//     // Simulating a database operation that may throw an error
//     try {
//         // Simulate a successful database operation
//         const data = { message: 'User data retrieved successfully' };
//         res.status(200).json(data);
//     } catch (error) {
//         console.error('Error occurred while retrieving user data:', error);
//         res.status(500).json({ error: 'Internal Server Error' });
//     }
// });

// Error Handling
// Always write your code inside try catch block to handle any errors that may occur during the execution of your code. This will prevent your application from crashing and allow you to send a proper error response to the client. You can also use a global error handling middleware to catch any unhandled errors and send a generic error response to the client.

// Throwing an error
// app.get('/error', (req, res) => {
//     try {
//         throw new Error('This is a test error');
//         res.send('Sending an error');
//     } catch (error) {
//         console.error('Error occurred:', error);
//         res.status(500).json({ error: 'Internal Server Error' });
//     }

// });
const validator = require("validator");
const bcrypt = require("bcrypt");
const User = require('./models/user'); // Import the User model
const { validateUserSignupData } = require('./utils/validateUserSignupData'); // Import the validateUserSignupData function
const { isUserAuthenticated } = require("./middlewares/auth");

// Pushing data into database
// /signup API
app.post('/signup', async (req, res) => {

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
        res.status(201).send("User Created Successfully")
    } catch (error) {
        res.status(400).send("ERROR : " + error.message);
    }
});

// Login API
app.post('/login', async (req, res) => {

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
        const token = await jwt.sign({_id: user.id}, jwtSecretKey, {expiresIn: "1d"})
        res.cookie('token', token);
        res.status(200).json({ message: "Login Successful" })
    } catch (err) {
        res.status(400).json({ error: err.message })
    }
})

// Get user profile
app.get('/profile', isUserAuthenticated, async (req, res) => {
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

// Send connection request API
app.post('/sendConnectionRequest', isUserAuthenticated, (req, res) => {
    try {
        const user = req.user;
        res.status(200).json({message: `Connection request is sent by ${user.firstName}`})
    } catch(error) {
        res.status(400).json({error: error.message})
    }
});


// Feed API - Show all users in the database except the current user
app.get('/feed', async (req, res) => {
    try {
        const users = await User.find({});
        res.send(users);
    } catch (error) {
        console.error('Error occurred while fetching feed:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// // Get user - fetch the user with user email₹
// app.get('/user', async (req, res) => {
//     const email = req.body.email;

//     try {
//         // Find by email
//         const user = await User.findOne({ email: email });
//         // Find by id 
//         // const user = await User.findById("6b0e8636269685f883453d6d")
//         if (!user) {
//             return res.status(404).json({ error: 'User not found' });
//         } else {
//             res.status(200).json(user);
//         }
//     } catch (error) {
//         console.error('Error occurred while fetching user:', error);
//         res.status(500).json({ error: 'Internal Server Error' });
//     }
// });

// Delete user - delete the user with user email
// app.delete('/user', async (req, res) => {
//     const email = req.body.email;
//     try {
//         const user = await User.findOne({email});
//         await User.findByIdAndDelete(user._id);

//         res.status(200).send("user deleted Successfully...")
//     } catch(error) {
//         console.log(error);
//         res.status(500).json({error: "internal Server Error" });
//     }  
// });
// More efficient way
// app.delete('/user', async (req, res) => {
//     const email = req.body?.email;

//     if (typeof email !== 'string' || !email.trim()) {
//         return res.status(400).json({ error: 'Email is required' });
//     }

//     try {
//         const deletedUser = await User.findOneAndDelete({
//             email: email.trim()
//         });

//         if (!deletedUser) {
//             return res.status(404).json({ error: 'User not found' });
//         }

//         return res.status(200).json({ message: 'User deleted successfully' });
//     } catch (error) {
//         console.error('Error deleting user:', error);
//         return res.status(500).json({ error: 'Internal Server Error' });
//     }
// });

// Update user - Update the user with user email
// app.patch('/user', async (req, res) => {
//     const email = req.body?.email;
//     const data = req?.body
//     console.log("email", email);
//     console.log("Data", data);
//     if(typeof email !== 'string' || !email.trim()) {
//         return res.status(400).json({error: "Email is required"})
//     }

//     try {
//         const updatedUser = await User.findOneAndUpdate({email: email.trim()}, data)

//         if(!updatedUser) {
//             return res.status(404).json({error: "User not found"});
//         }
//         return res.status(200).json({message: "User updated successfully"});
//     } catch(error) {
//         console.error('Error deleting user:', error);
//         return res.status(500).json({ error: 'Internal Server Error' });
//     }
// });
//Using query
// app.patch('/user', async (req, res) => {
//     const email = req.query?.email;
//     const data = req?.body
//     console.log("email", email);
//     console.log("Data", data);
//     if(typeof email !== 'string' || !email.trim()) {
//         return res.status(400).json({error: "Email is required"})
//     }

//     try {
//         const updatedUser = await User.findOneAndUpdate({email: email.trim()}, data, {runValidators: true})

//         if(!updatedUser) {
//             return res.status(404).json({error: "User not found"});
//         }
//         return res.status(200).json({message: "User updated successfully"});
//     } catch(error) {
//         console.error('Error deleting user:', error);
//         return res.status(500).json({ error: 'Internal Server Error' });
//     }
// });
// Update user using id
// app.patch('/user/:id', async (req, res) => {
//     const userId = req.params.id;
//     const data = req.body;

//     try {
//         const ALLOWED_UPDATES = ["firstName", "lastName", "password", "photoUrl", "about", "skills"];
//         const isUpdateAllowed = Object.keys(data).every(key => ALLOWED_UPDATES.includes(key));
//         if (!isUpdateAllowed) {
//             throw new Error("Update not allowed")
//         }
//         if (data?.skills && data?.skills?.length > 10) {
//             throw new Error("Max 10 skills are allowed")
//         }

//         const updatedUser = await User.findByIdAndUpdate(userId, data, { runValidators: true });
//         res.status(200).json({
//             message: "User Updated Successfully,",
//             data: updatedUser
//         })
//     } catch (error) {
//         res.status(400).json({ error: `${error}` });
//     }
// });


app.use('/', (err, req, res, next) => {
    if (err) {
        // Log your error
        console.error('Error occurred:', err);
        res.status(500).json({ error: 'Something went wrong' });
    }
});


connectDB().then(() => {
    console.log('Database connected successfully');
    console.log('Starting the server...');
    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
}).catch((err) => {
    console.log('Error connecting to database:', err);
});