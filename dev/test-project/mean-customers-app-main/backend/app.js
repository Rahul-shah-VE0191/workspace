require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const foodbankRoutes = require('./routes/foodbank.routes'); 
const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/auth", require("./routes/auth.routes"));
app.use("/api/customers", require("./routes/customers"));


app.use("/api/foodbanks", foodbankRoutes);
// Default Route
app.get("/", (req, res) => {
    res.send("Welcome to Customers + Auth API !");
});

// Start Server
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

// MongoDB Connection
async function connectDB() {
    try {
        const connectionString = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/customersdb";

        mongoose.set("strictQuery", true);
        await mongoose.connect(connectionString);

        console.log("MongoDB connected successfully");
    } catch (error) {
        console.error("MongoDB connection failed:", error);
        process.exit(1);
    }
}

connectDB();
