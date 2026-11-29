require('dotenv').config();
const express = require('express');

const PORT = process.env.PORT || 8080;
const app = express();

app.use('/test', (req, res) => {
    res.send('Hello, World! from route');
});

// This route will match any path that starts with /hello - Orders matters a lot in express.js, so make sure to place this route before the /hello/2 route if you want it to be matched first.
// app.use('/hello', (req, res) => {
//     res.send('Hello, Hello Hello! from hello route');
// });

// app.use('/hello/2', (req, res) => {
//     res.send('Hello, xyz zyxy  Hello! from hello route');
// });

app.use('/hello/xyz', (req, res) => {
    res.send('Hello, xyz yzy Hello! from hello route');
});

// app.use will handle all get, post, put, delete requests to the /hello route. If you want to handle specific methods, you can use app.get, app.post, etc. instead of app.use.
app.use('/hello', (req, res) => {
    res.send('Hello, Hello Hello! from hello route');
});


app.use('/', (req, res) => {
    res.send('Hello, World!');
});

try {
    app.listen(PORT, () => {
        console.log(`Server is up and running on port ${PORT}`);
    });
} catch (error) {
    console.error('Error occurred while starting the server:', error);
}