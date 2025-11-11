// 1. Import mongoose, the tool we use to talk to MongoDB.
const mongoose = require('mongoose');

// 2. Create a function to connect to the database.
const connectDB = async () => {
  try {
    // We try to connect using the connection string from our .env file.
    // process.env.MONGO_URI is how Node.js reads the variable from your .env file.
    const conn = await mongoose.connect(process.env.MONGO_URI);

    // If the connection is successful, print a success message.
    console.log(`MongoDB Connected: successfully`);
  } catch (error) {
    // If the connection fails, print an error message and stop the server.
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

// 3. Export the function so we can use it in other files.
module.exports = connectDB;

