require("dotenv").config();
require("./config/database").connect();
const cors = require("cors");
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const User = require("./model/user");
const auth = require("./middleware/auth");

const app = express();

app.use(express.json({ limit: "50mb" }));
app.use(cors());

let refreshTokens = [];

// Public view of a user: never includes the password hash or other secret fields.
const publicUser = (user, tokens = {}) => ({ username: user.username, email: user.email, ...tokens });
const INVALID_LOGIN = { error: "Invalid username or password" };

app.post("/register", async (req, res) => {
    try {
        const { username, email, password } = req.body;
        if (!(email && password && username)) {
            return res.status(400).json({ error: "All input is required" });
        }
        if (await User.findOne({ username })) {
            return res.status(409).json({ error: "User Already Exist. Please Login" });
        }
        const user = await User.create({
            username,
            email: String(email).toLowerCase(),
            password: await bcrypt.hash(password, 10),
        });
        const accessToken = jwt.sign({ user_id: user.username, email: user.email }, process.env.ACCESS_TOKEN_KEY, {
            expiresIn: "2h",
        });
        return res.status(201).json(publicUser(user, { accessToken }));
    } catch (err) {
        console.log(err);
        return res.status(500).json({ error: "Internal server error" });
    }
});

app.post("/login", async (req, res) => {
    try {
        const { username, password } = req.body;
        if (!(username && password)) {
            return res.status(400).json({ error: "All input is required" });
        }
        const user = await User.findOne({ username });
        // Same answer for unknown user and wrong password, so usernames cannot be probed.
        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json(INVALID_LOGIN);
        }
        const accessToken = jwt.sign({ user_id: user.username }, process.env.ACCESS_TOKEN_KEY, { expiresIn: "30m" });
        const refreshToken = jwt.sign({ user_id: user.username }, process.env.REFRESH_TOKEN_KEY);
        refreshTokens.push(refreshToken);
        return res.status(200).json(publicUser(user, { accessToken, refreshToken }));
    } catch (err) {
        console.log(err);
        return res.status(500).json({ error: "Internal server error" });
    }
});

app.get("/health", (req, res) => res.json({ status: "ok", service: "3block-auth" }));

app.get("/welcome", auth, (req, res) => {
    res.status(200).send("Welcome 🙌 ");
});

app.post("/refresh", (req, res) => {
    const refreshToken = req.body.token;
    if (!refreshToken) return res.status(401).json({ error: "Refresh token required" });
    jwt.verify(refreshToken, process.env.REFRESH_TOKEN_KEY, (err, data) => {
        if (err) return res.status(403).json({ error: "Invalid refresh token" });
        const accessToken = jwt.sign({ user_id: data.user_id }, process.env.ACCESS_TOKEN_KEY, { expiresIn: "2h" });
        return res.json({ accessToken });
    });
});

// This should be the last route else any after it won't work
app.use("*", async (req, res) => {
    res.status(404).json({
        success: "false",
        message: "Page not found",
        error: {
            statusCode: 404,
            message: "You reached a route that is not defined on this server",
        },
    });
});

module.exports = app;
