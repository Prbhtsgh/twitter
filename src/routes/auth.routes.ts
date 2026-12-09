import { Router } from "express";
import {verifyJWT} from "../middlewares/auth.middleware.ts";
import jwt from "jsonwebtoken";
import { createUser } from "../models/user.ts";
import { findByUsername, findUserById, findByEmail } from "../models/user.ts";
import { loginIpLimiter, loginUsernameLimiter, signupLimiter } from "../middlewares/rateLimit.middleware.ts";

const router = Router();

type SignBody = {
    username: string;
    email: string;
    password: string;
    display_name: string;
};

router.post("/signup", signupLimiter, async (req, res) => {
    const { username, email, password, display_name } = req.body as SignBody;
    if(!username || typeof username !== "string" || !email || typeof email !== "string" || !password || typeof password !== "string" || !display_name || typeof display_name !== "string"){
        return res.status(400).json({ message: "All fields are required" });
    }    
    if(typeof password !== "string" || password.length < 8){
        return res.status(400).json({ message: "password need to have atleast 8 characters" });
    };

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await findByUsername(username);
    if (existingUser){
        return res.status(409).json({ message: "Username already exist" });
    }
    const existingEmail = await findByEmail(normalizedEmail);
    if(existingEmail){
        return res.status(409).json({message: "Email already registered"});
    }
    const passwordHash = await Bun.password.hash(password);
    const newUser = await createUser(username, normalizedEmail, passwordHash, display_name);
    if(!newUser){
        const usernameTaken = await findByUsername(username);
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
    const secret = process.env.JWT_SECRET;
    if (!secret){
        return res.status(500).json({ message: "Server problem" });
    }
    const token = jwt.sign({id: user.id}, secret, {expiresIn: "1d"});
    return res.status(200).json({ message: "Login successful", token });
});

router.get("/me", verifyJWT, async(req, res) => {
    const user = await findUserById(res.locals.userId);
    if(!user){
        return res.status(404).json({message: "User not found"});
    }
    return res.status(200).json({user});
});

export default router;