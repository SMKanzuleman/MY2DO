const User = require("../models/user.model.js");
const Session = require("../models/session.model.js");
const Otp = require("../models/otp.model.js");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { generateOTP, getOTPhtml } = require("../utils/utils.js");
const { sendEmail } = require("../services/email.service.js");
require("dotenv").config();

const JWT_SECRET = process.env.JWT_SECRET;

// Get Me
const getMe = async (req, res) => {
  try {
    const token = req.headers.authorization.split(" ")[1];
    const decoded = jwt.verify(token, JWT_SECRET);
    if (decoded) {
      const founded = await User.findById(decoded.id).select("-Password");
      res.json({
        message: "User found successfully!!!",
        user: founded
      });
    } else {
      res.json({ message: "token not found!!!" });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Register
const registerUser = async (req, res) => {
  try {
    const { Name, Email, Password } = req.body;
    const isExist = await User.findOne({ Email });

    if (isExist) {
      res.json({ message: "User already exists" });
    } else {
      const hashedPass = await bcrypt.hash(Password, 10);
      const newUser = new User({ Name, Email, Password: hashedPass });
      await newUser.save();

      // Verify Email with OTP
      const otp = generateOTP();
      const html = getOTPhtml(otp);
      const otpHash = await bcrypt.hash(otp, 10);

      const newOtp = new Otp({
        email: Email,
        userId: newUser._id,
        otp: otpHash,
      });

      await newOtp.save();
      console.log("sending otp to Email", Email);
      sendEmail(Email, "Verify your Account", " ", html);
      console.log("OTP sent to Email successfully!!!");
      
      res.status(201).json({ message: "User registered successfully", user: newUser });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Login
const loginUser = async (req, res) => {
  try {
    const { Email, Password } = req.body;
    const user = await User.findOne({ Email });

    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    if (!user.verified) {
      return res.status(400).json({ message: "Create & verify your account first" });
    }

    const isMatch = await bcrypt.compare(Password, user.Password);

    if (isMatch) {
      const refreshToken = await jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: "7d" });
      const session = new Session({
        userId: user._id,
        rereshtokenHash: await bcrypt.hash(refreshToken, 10),
        iP: req.ip,
        userAgent: req.headers["user-agent"],
      });
      
      const accessToken = await jwt.sign(
        { id: user._id, sessionId: session._id },
        JWT_SECRET,
        { expiresIn: "1m" }
      );

      res.cookie("refreshToken", refreshToken, { httpOnly: true, secure: false, sameSite: "strict", maxAge: 7 * 24 * 60 * 60 * 1000 });
      await session.save();

      res.status(200).json({
        message: "User logged in successfully",
        username: user.Name,
        accessToken,
      });
    } else {
      res.status(400).json({ message: "Invalid credentials" });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Refresh Token
const refreshTokenHandler = async (req, res) => {
  try {
    const refreshToken = req.cookies ? req.cookies.refreshToken : null;
    if (!refreshToken) {
      return res.status(401).json({ message: "Refresh token not found" });
    }

    const decoded = jwt.verify(refreshToken, JWT_SECRET);
    if (!decoded) {
      return res.status(401).json({ message: "Invalid refresh token" });
    }

    const session = await Session.findOne({ userId: decoded.id, revoked: false });
    if (!session) {
      return res.status(401).json({ message: "Invalid session" });
    }

    const accessToken = jwt.sign({ id: decoded.id }, JWT_SECRET, { expiresIn: "1m" });
    const newRefreshToken = jwt.sign({ id: decoded.id }, JWT_SECRET, { expiresIn: "7d" });
    const newRTH = await bcrypt.hash(newRefreshToken, 10);

    session.rereshtokenHash = newRTH;
    await session.save();

    res.cookie("refreshToken", newRefreshToken, { httpOnly: true, secure: false, sameSite: "strict", maxAge: 7 * 24 * 60 * 60 * 1000 });
    res.json({ accessToken });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Logout
const logoutUser = async (req, res) => {
  try {
    const refreshToken = req.cookies ? req.cookies.refreshToken : null;
    if (refreshToken) {
      const decoded = jwt.verify(refreshToken, JWT_SECRET);
      if (decoded) {
        await Session.findOneAndUpdate({ userId: decoded.id, revoked: false }, { revoked: true });
        res.clearCookie("refreshToken");
        res.json({ message: "Logged out successfully" });
      } else {
        res.status(401).json({ message: "Invalid refresh token" });
      }
    } else {
      res.status(400).json({ message: "Refresh token not found" });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Logout All Devices
const logoutAll = async (req, res) => {
  try {
    const refreshToken = req.cookies ? req.cookies.refreshToken : null;
    if (refreshToken) {
      const decoded = jwt.verify(refreshToken, JWT_SECRET);
      if (decoded) {
        await Session.updateMany({ userId: decoded.id, revoked: false }, { revoked: true });
        res.clearCookie("refreshToken");
        res.json({ message: "Logged out from all devices successfully" });
      } else {
        res.status(401).json({ message: "Invalid refresh token" });
      }
    } else {
      res.status(400).json({ message: "Refresh token not found" });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Verify OTP
const verifyOtp = async (req, res) => {
  try {
    const { Email, otp } = req.body;
    const foundedOtp = await Otp.findOne({ email: Email });

    if (!foundedOtp) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    const isMatch = await bcrypt.compare(otp, foundedOtp.otp);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    const user = await User.findByIdAndUpdate(foundedOtp.userId, { IsVerified: true }, { new: true });
    res.json({ message: "Email verified successfully", user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getMe,
  registerUser,
  loginUser,
  refreshTokenHandler,
  logoutUser,
  logoutAll,
  verifyOtp
};