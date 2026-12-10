const express = require("express");
const router = express.Router();
const {
  register,
  login,
  logout,
  getMe,
  googleRedirect,
  googleCallback,
} = require("./auth.controller");
const protectRoute = require("../../middleware/auth.middleware");
const upload = require("../../middleware/upload.middleware");

router.get("/google", googleRedirect);
router.get("/google/callback", googleCallback);
router.post("/register", upload.single("profilePic"), register);
router.post("/login", login);
router.get("/me", protectRoute, getMe);
router.post("/logout", logout);
module.exports = router;
