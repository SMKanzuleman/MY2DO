const express = require("express");
const router = express.Router();


const {
  getMe,
  registerUser,
  loginUser,
  refreshTokenHandler,
  logoutUser,
  logoutAll,
  verifyOtp
} = require("../controllers/user.controllers");

// Define routes
router.get("/getme", getMe);
router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/refresh", refreshTokenHandler);
router.post("/logout", logoutUser);
router.post("/logout-all", logoutAll);
router.post("/verify-otp", verifyOtp);

module.exports = router;



