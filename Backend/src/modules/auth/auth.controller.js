const bcrypt = require("bcrypt");
const userModel = require("../../models/user.model");
const jwt = require("jsonwebtoken");
const { uploadImage } = require("../../config/cloudinary");
const crypto = require("crypto");
const isProd = process.env.NODE_ENV === "production";
const cookieOptions = {
  httpOnly: true,
  secure: isProd,
  sameSite: isProd ? "none" : "lax",
};
async function logout(req, res) {
  res.clearCookie("token", cookieOptions);
  res.status(200).json({
    success: true,
    statusCode: 200,
    message: "logged out successfully",
  });
}

async function googleRedirect(req, res) {
  const state = jwt.sign(
    { nonce: crypto.randomBytes(16).toString("hex") },
    process.env.JWT_SECRET,
    { expiresIn: "10m" }
  );

  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.searchParams.set("client_id", process.env.GOOGLE_CLIENT_ID);
  url.searchParams.set("redirect_uri", process.env.GOOGLE_REDIRECT_URI);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", "openid email profile");
  url.searchParams.set("state", state);
  url.searchParams.set("access_type", "offline");

  return res.redirect(url.toString());
}

async function googleCallback(req, res) {
  const { code, state } = req.query;

  if (!code || !state) {
    return res.status(400).json({ message: "invalid oauth state" });
  }
  try {
    jwt.verify(state, process.env.JWT_SECRET); // validates signature + expiry
  } catch (err) {
    return res.status(400).json({ message: "invalid oauth state" });
  }

  // Exchange code for tokens
  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: process.env.GOOGLE_CLIENT_ID,
      client_secret: process.env.GOOGLE_CLIENT_SECRET,
      redirect_uri: process.env.GOOGLE_REDIRECT_URI,
      grant_type: "authorization_code",
    }),
  });
  const tokens = await tokenRes.json();
  if (!tokenRes.ok) {
    console.log("token exchange failed:", tokens);
    return res.status(400).json({ message: "token exchange failed" });
  }

  // Decode id_token (it's a JWT — for a learning project, decoding without verification is fine; production must verify signature)
  const payload = JSON.parse(
    Buffer.from(tokens.id_token.split(".")[1], "base64url").toString()
  );
  const { sub, email, name, picture } = payload;

  // Upsert user
  let user = await userModel.findOne({ providerId: sub, provider: "google" });
  if (!user) {
    user = await userModel.findOne({ email });
    if (user) {
      user.provider = "google";
      user.providerId = sub;
      await user.save();
    } else {
      user = await userModel.create({
        username: name,
        email,
        profilePic: picture,
        provider: "google",
        providerId: sub,
      });
    }
  }

  // Issue your own JWT (same as login)
  const token = jwt.sign({ user: user._id }, process.env.JWT_SECRET);
  res.cookie("token", token, cookieOptions);
  return res.redirect(process.env.GOOGLE_SUCCESS_REDIRECT);
}
async function register(req, res) {
  try {
    const { username, email, password } = req.body;
    let profilePic = "";
    if (req.file) {
      const result = await uploadImage(req.file.buffer);
      profilePic = result.secure_url;
    }
    let hashedPassword = await bcrypt.hash(password, 10);
    const user = await userModel.create({
      username,
      email,
      password: hashedPassword,
      profilePic,
    });
    let token = jwt.sign(
      { username: user.username, email: user.email, user: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );
    res.cookie("token", token, cookieOptions);
    return res.status(201).json({
      message: "registration successful",
      user: {
        _id: user._id,
        username: user.username,
        email: user.email,
        profilePic: user.profilePic,
      },
    });
  } catch (err) {
    console.log(err);
    if (err.code === 11000) {
      return res.status(409).json({
        success: true,
        statusCode: 409,
        message: "user already exists",
      });
    }
    return res.status(500).json({
      success: true,
      statusCode: 500,
      message: "something went wrong",
    });
  }
}

function getMe(req, res) {
  res.status(200).json({
    user: req.user,
    success: true,
    statusCode: 200,
  });
}

async function login(req, res) {
  try {
    const { email, password } = req.body;
    const user = await userModel.findOne({ email });

    if (!user)
      return res.status(401).json({
        message: "incorrect email and password",
      });

    const passCheck = await bcrypt.compare(password, user.password);
    if (!passCheck) {
      return res.status(401).json({
        message: "incorrect email and password",
      });
    }
    const token = jwt.sign({ user: user._id }, process.env.JWT_SECRET);
    res.cookie("token", token, cookieOptions);
    return res.status(200).json({
      message: "login successful",
      user: {
        _id: user._id,
        username: user.username,
        email: user.email,
        profilePic: user.profilePic,
      },
    });
  } catch (err) {
    return res.status(500).json({
      message: err.message,
    });
  }
}
module.exports = {
  register,
  login,
  logout,
  getMe,
  googleRedirect,
  googleCallback,
};
