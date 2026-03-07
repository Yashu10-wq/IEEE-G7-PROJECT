// --- 1. Imports ---
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const blogRoutes = require('./routes/blogRoutes');
const userRoutes = require('./routes/userRoutes');
const notificationRoutes = require('./routes/notificationRoutes'); // <-- NEW IMPORT

// --- 2. Initialization ---
dotenv.config();
connectDB();

const app = express();
const PORT = process.env.PORT || 10000;

// --- 3. Middleware ---
const corsOptions = {
    origin: 'https://blogify-frontend-o7zy.onrender.com', // Your frontend URL
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
    optionsSuccessStatus: 200 // Some legacy browsers (IE11, various SmartTVs) choke on 204
};

// Apply CORS to all requests
app.use(cors(corsOptions));

// Explicitly handle preflight (OPTIONS) requests globally
app.options('*', cors(corsOptions));
app.use(express.json());

// --- 4. Routes ---
app.get("/", (req, res) => {
    res.json({ message: "Hello from the Blogify backend!" });
});

app.use('/api/blogs', blogRoutes);
app.use('/api/users', userRoutes);
app.use('/api/notifications', notificationRoutes); // <-- NEW ROUTE

// --- 5. Start the Server ---
app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server is running successfully on port ${PORT}`);
});

