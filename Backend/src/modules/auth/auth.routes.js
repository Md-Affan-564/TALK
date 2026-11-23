const express = require("express");
const router = express.Router();
const { register, login, logout, getMe } = require("./auth.controller");
const protectRoute = require("../../middleware/auth.middleware");
const upload = require("../../middleware/upload.middleware");

router.post("/register", upload.single("profilePic"), register);
router.post("/login", login);
router.get("/me", protectRoute, getMe);
router.post("/logout", logout);
module.exports = router;
