require('dotenv').config();
const express = require('express');

const PORT = process.env.PORT || 8080;
const app = express();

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
app.get('/search', (req, res) => {
    const query = req.query.query;
    const sort = req.query.sort;
    res.send(`You searched for: ${query}, sorted by: ${sort}`);
});

// Dynamic routes allow you to capture values from the URL and use them in your application. For example, if you have a route like /user/:id, you can access the value of id using req.params.id. This is useful for creating routes that depend on specific values, such as user IDs or product IDs.
app.get('/user/:id', (req, res) => {
    const userId = req.params.id;
    res.send(`User ID: ${userId}`);
});
// Multiple dynamic parameters can be used in a single route. For example, if you have a route like /user/:userId/post/:postId, you can access the values of userId and postId using req.params.userId and req.params.postId respectively.
app.get('/user/:userId/post/:postId', (req, res) => {
    const userId = req.params.userId;
    const postId = req.params.postId;
    res.send(`User ID: ${userId}, Post ID: ${postId}`);
});

try {
    app.listen(PORT, () => {
        console.log(`Server is up and running on port ${PORT}`);
    });
} catch (error) {
    console.error('Error occurred while starting the server:', error);
}