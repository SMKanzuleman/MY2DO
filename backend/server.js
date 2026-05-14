const express = require("express");
const mongoose = require("mongoose");
const axios = require("axios");
const cors = require("cors");
const User= require("./models/user.model");
const Task = require("./models/task.model");
const taskRoute = require("./routes/task.route");
const userRoute = require("./routes/user.route");
const connectDB = require("./db/db");
const dotenv = require("dotenv").config();
const cookieParser = require("cookie-parser");


const app = express();
const PORT = process.env.BACKEND_PORT || 5000;

//!Middlewares
app.use(cors({
  origin: "http://localhost:3000",
  useCredentials: true
}));
app.use(cookieParser());
app.use(express.json());
app.use("/tasks", taskRoute);
app.use("/users", userRoute);
console.log("frontend conneted");

//! Database Connection
connectDB().then(() => {
  app.listen(PORT, (req, res) => {
    console.log(`Server is Running on port ${PORT}`);
  });
});

//!APIs
app.get("/", (req, res) => {
  res.send("Loading");
});
