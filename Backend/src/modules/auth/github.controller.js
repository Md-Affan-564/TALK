const jwt = require("jsonwebtoken");
const userModel = require("../../models/user.model");
const crypto = require("crypto");
const {
  exchangeCodeForToken,
  fetchGithubProfile,
} = require("./github.service");

const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:5173";
const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  path: "/",
};
async function githubRedirect(req, res) {
  const state = crypto.randomBytes(16).toString("hex");

  res.cookie("oauth_state", state, {
    ...cookieOptions,
    maxAge: 10 * 60 * 1000,
  });
  const params = new URLSearchParams({
    client_id: process.env.GITHUB_CLIENT_ID,
    redirect_uri: process.env.GITHUB_CALLBACK_URL,
    scope: "read:user user:email",
    state,
  });
  res.redirect(`https://github.com/login/oauth/authorize?${params}`);
}

async function githubCallback(req, res) {
  try {
    const { code, state, error } = req.query;

    if (error) {
      return res.redirect(`${FRONTEND_URL}/login?error=${error}`);
    }

    const storedState = req.cookies.oauth_state;
    if (!state || !storedState || state !== storedState) {
      return res.redirect(`${FRONTEND_URL}/login?error=state_mismatch`);
    }
    res.clearCookie("oauth_state", cookieOptions);

    if (!code) {
      return res.redirect(`${FRONTEND_URL}/login?error=no_code`);
    }

    const accessToken = await exchangeCodeForToken(code);
    const profile = await fetchGithubProfile(accessToken);

    // 1) match by GitHub ID
    let user = await userModel.findOne({ githubId: profile.githubId });

    // 2) match by email and link
    if (!user) {
      user = await userModel.findOne({ email: profile.email });
      if (user) {
        user.githubId = profile.githubId;
        if (!user.profilePic) user.profilePic = profile.profilePic;
        await user.save();
      }
    }

    // 3) create new
    if (!user) {
      user = await userModel.create({
        username: profile.username,
        email: profile.email,
        profilePic: profile.profilePic,
        githubId: profile.githubId,
      });
    }

    const token = jwt.sign({ user: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });
    res.cookie("token", token, cookieOptions);

    return res.redirect(FRONTEND_URL);
  } catch (err) {
    console.error("GitHub OAuth error:", err.message);
    return res.redirect(`${FRONTEND_URL}/login?error=oauth_failed`);
  }
}

module.exports = { githubRedirect, githubCallback };
