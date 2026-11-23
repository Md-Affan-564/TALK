const bcrypt = require("bcrypt");
const userModel = require("../../models/user.model");
const jwt = require("jsonwebtoken");
const { uploadImage } = require("../../config/cloudinary");
const cookieOptions = {
  httpOnly: true,
  secure: true,
  sameSite: "none",
};
async function logout(req, res) {
  res.clearCookie("token", cookieOptions);
  res.status(200).json({
    success: true,
    statusCode: 200,
    message: "logged out successfully",
  });
}

async function register(req, res) {
  console.log(req.file);
  try {
    const { username, email, password } = req.body;
    let profilePic = "";
    if (req.file) {
      const result = await uploadImage(req.file.buffer);
      profilePic = result.secure_url;
    }
    console.log(profilePic);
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
    return res.status(201).json({ username, email });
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
      user: { username: user.username, profilePic: user.profilePic },
    });
  } catch (err) {
    return res.status(500).json({
      message: err.message,
    });
  }
}
module.exports = { register, login, logout, getMe };
