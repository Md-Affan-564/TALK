const express = require("express");
const router = express.Router();
const { githubRedirect, githubCallback } = require("./github.controller");

router.get("/", githubRedirect);
router.get("/callback", githubCallback);

module.exports = router;
