const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
require("dotenv").config();

const ExperienceRoutes = require("./routes/experienceRoutes");
const User = require("./models/User");

const app = express();

/* ---------------- SECURITY MIDDLEWARE ---------------- */

app.use(helmet());

const allowedOrigins = process.env.ALLOWED_ORIGINS
    ? process.env.ALLOWED_ORIGINS.split(",")
    : ["http://localhost:3000", "http://127.0.0.1:3000"];

app.use(cors({
    origin: function (origin, callback) {
        if (!origin) return callback(null, true);
        if (allowedOrigins.indexOf(origin) !== -1) {
            return callback(null, true);
        }
        return callback(new Error("Not allowed by CORS"));
    }
}));

app.use(express.json({ limit: "1mb" }));

/* ---------------- RATE LIMITING ---------------- */

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20,
    message: { message: "Too many attempts, please try again later" }
});

/* ---------------- DATABASE CONNECTION ---------------- */

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/travelDB";

mongoose.connect(MONGO_URI)
.then(() => {
    console.log("MongoDB Connected");
})
.catch((err) => {
    console.log("Database Error:", err);
});

/* ---------------- REGISTER ---------------- */

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return typeof email === "string" && emailRegex.test(email) && email.length <= 254;
}

function isValidPassword(password) {
    return typeof password === "string" && password.length >= 8 && password.length <= 128;
}

app.post("/register", authLimiter, async (req,res)=>{

try{

const {email,password} = req.body;

if (!email || !password) {
return res.status(400).json({message:"Email and password are required"});
}

if (!isValidEmail(email)) {
return res.status(400).json({message:"Invalid email format"});
}

if (!isValidPassword(password)) {
return res.status(400).json({message:"Password must be between 8 and 128 characters"});
}

const existingUser = await User.findOne({email});

if(existingUser){
return res.status(409).json({message:"User already exists"});
}

const hashedPassword = await bcrypt.hash(password,10);

const newUser = new User({
email,
password:hashedPassword
});

await newUser.save();

res.status(201).json({message:"Registration successful"});

}
catch(err){

console.error("Registration error:", err.message);
res.status(500).json({message:"Error registering user"});

}

});

/* ---------------- LOGIN ---------------- */

app.post("/login", authLimiter, async (req,res)=>{

try{

const {email,password} = req.body;

if (!email || !password) {
return res.status(400).json({message:"Email and password are required"});
}

const user = await User.findOne({email});

if(!user){
return res.status(401).json({message:"Invalid email or password"});
}

const match = await bcrypt.compare(password,user.password);

if(!match){
return res.status(401).json({message:"Invalid email or password"});
}

res.json({message:"Login successful"});

}
catch(err){

console.error("Login error:", err.message);
res.status(500).json({message:"Login error"});

}

});

/* ---------------- EXPERIENCE ROUTES ---------------- */

app.use("/experience", ExperienceRoutes);

/* ---------------- SERVER ---------------- */

const PORT = process.env.PORT || 5000;

app.listen(PORT, ()=>{

console.log("Server running on port " + PORT);

});
