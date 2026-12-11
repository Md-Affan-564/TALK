const GITHUB_TOKEN_URL = "https://github.com/login/oauth/access_token";
const GITHUB_USER_URL = "https://api.github.com/user";
const GITHUB_EMAILS_URL = "https://api.github.com/user/emails";

async function exchangeCodeForToken(code) {
  const res = await fetch(GITHUB_TOKEN_URL, {
    method: "POST",
    headers: {
      Accept: "application/json", // ← critical, see gotcha #1
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      client_id: process.env.GITHUB_CLIENT_ID,
      client_secret: process.env.GITHUB_CLIENT_SECRET,
      code,
      redirect_uri: process.env.GITHUB_CALLBACK_URL,
    }),
  });

  const data = await res.json();
  if (data.error || !data.access_token) {
    throw new Error(
      data.error_description || data.error || "Token exchange failed"
    );
  }
  return data.access_token;
}

async function fetchGithubProfile(accessToken) {
  const headers = {
    Authorization: `Bearer ${accessToken}`,
    "User-Agent": "TALK-App",
  };

  const [userRes, emailsRes] = await Promise.all([
    fetch(GITHUB_USER_URL, { headers }),
    fetch(GITHUB_EMAILS_URL, { headers }),
  ]);

  const user = await userRes.json();
  const emails = await emailsRes.json();

  const primary = Array.isArray(emails)
    ? emails.find((e) => e.primary && e.verified) ||
      emails.find((e) => e.verified)
    : null;

  const email = primary?.email || user.email;
  if (!email) throw new Error("No verified email on GitHub account");

  return {
    githubId: String(user.id),
    username: user.login,
    email,
    profilePic: user.avatar_url,
  };
}

module.exports = { exchangeCodeForToken, fetchGithubProfile };
