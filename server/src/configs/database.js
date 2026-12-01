const mongoose = require('mongoose');

const connectDB = async () => {
    console.log('Connecting to database...');
    await mongoose.connect(process.env.DB_URL+process.env.DB_NAME);
}

module.exports = connectDB;