import { Router } from "express";
import {verifyJWT} from "../middlewares/auth.middleware.ts";
import { createUser } from "../models/user.ts";
import { findByUsername, findUserById, findByEmail } from "../models/user.ts";
import { loginIpLimiter, loginUsernameLimiter, signupLimiter } from "../middlewares/rateLimit.middleware.ts";
import { issueTokens, hashToken } from "../utils/token.ts";
import { consumeRefreshToken, deleteRefreshToken } from "../models/refreshToken.ts";

const router = Router();

type SignupBody = {
    username?: string;
    email?: string;
    password?: string;
    display_name?: string;
};

const USERNAME_REGEX = /^[a-zA-Z0-9_]{3,15}$/;

router.post("/signup", signupLimiter, async (req, res) => {
    const { username, email, password, display_name } = req.body as SignupBody;
    if(!username || typeof username !== "string" || !email || typeof email !== "string" || !password || typeof password !== "string" || !display_name || typeof display_name !== "string"){
        return res.status(400).json({ message: "All fields are required" });
    };
    const cleanUsername = username.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanDisplayName = display_name.trim();
    if(!USERNAME_REGEX.test(cleanUsername)){
        return res.status(400).json({message: "Username must be 3-15 characters, letters, numbers or _",});
    };
    if(cleanEmail === "" || cleanEmail.length > 254){
        return res.status(400).json({message: "Email must be 1-254 characters"});
    };
    if(cleanDisplayName === "" || cleanDisplayName.length > 50){
        return res.status(400).json({message: "Display name must be 1-50 characters"});
    }    
    if(password.length < 8 || password.length > 128){
        return res.status(400).json({ message: "password must have 8 to 128 characters" });
    };

    const existingUser = await findByUsername(cleanUsername);
    if (existingUser){
        return res.status(409).json({ message: "Username already taken" });
    }
    const existingEmail = await findByEmail(cleanEmail);
    if(existingEmail){
        return res.status(409).json({message: "Email already registered"});
    }
    const passwordHash = await Bun.password.hash(password);
    const newUser = await createUser(cleanUsername, cleanEmail, passwordHash, cleanDisplayName);
    if(!newUser){
        const usernameTaken = await findByUsername(cleanUsername);
        return res.status(409).json({message: usernameTaken? "Username already taken" : "Email already registered",});
    }
    return res.status(201).json({ message: "User created", user: newUser });
});

router.post("/login", loginIpLimiter, loginUsernameLimiter, async (req, res) => {
    type LoginBody = {
        username: string;
        password: string;
    }
    const {username, password} = req.body as LoginBody;
    if(typeof username !== "string" || !username || typeof password !== "string" || !password){
        return res.status(400).json({ message: "Username and password are required" });
    }
    const user = await findByUsername(username);
    if(!user){
        return res.status(401).json({ message: "Invalid username" });
    }
    const isPasswordValid = await Bun.password.verify(password, user.password_hash);
    if(!isPasswordValid){
        return res.status(401).json({ message: "Invalid password" });
    };
    const { accessToken, refreshToken } = await issueTokens(user.id);
    return res.status(200).json({message: "Login successful", accessToken, refreshToken});
});

router.post("/refresh", async (req, res) => {
    const {refreshToken} = req.body as {refreshToken?: unknown};
    if(typeof refreshToken !== "string" || refreshToken === ""){
        return res.status(400).json({message: "Refresh token is required"});
    }
    const stored = await consumeRefreshToken(hashToken(refreshToken));
    if(!stored || stored.expires_at.getTime() < Date.now()){
        return res.status(401).json({message: "Invalid or expired refresh token"});
    }
    const tokens = await issueTokens(stored.user_id);
    return res.status(200).json(tokens);
});

router.get("/me", verifyJWT, async(req, res) => {
    const user = await findUserById(res.locals.userId);
    if(!user){
        return res.status(404).json({message: "User not found"});
    }
    return res.status(200).json({user});
});

router.post("/logout", async(req, res) => {
    const {refreshToken} = req.body as {refreshToken ?: unknown};
    if(typeof refreshToken !== "string" || refreshToken === ""){
        return res.status(400).json({message: "Refresh token is required"});
    }
    await deleteRefreshToken(hashToken(refreshToken));
    return res.status(204).send();
});

export default router;