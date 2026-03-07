const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const blogRoutes = require('./routes/blogRoutes');
const userRoutes = require('./routes/userRoutes');
const notificationRoutes = require('./routes/notificationRoutes');

// --- 1. Initialization ---
dotenv.config();
connectDB();

const app = express();

// --- 2. THE BULLETPROOF CORS SETUP ---
const corsOptions = {
    origin: 'https://blogify-frontend-o7zy.onrender.com', // Your frontend URL
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
    optionsSuccessStatus: 200
};

/**
 * FIXED: Removed the app.options('*', ...) line.
 * The app.use(cors(corsOptions)) middleware automatically handles 
 * preflight (OPTIONS) requests for all routes defined below it.
 * The '*' wildcard was causing a PathError in newer Node/Express versions.
 */
app.use(cors(corsOptions));

app.use(express.json());

// --- 3. Routes ---
app.get("/", (req, res) => {
    res.json({ message: "Hello from the Blogify backend! API is Live." });
});

app.use('/api/blogs', blogRoutes);
app.use('/api/users', userRoutes);
app.use('/api/notifications', notificationRoutes);

// --- 4. Start the Server ---
const PORT = process.env.PORT || 10000;

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server is running successfully on port ${PORT}`);
});