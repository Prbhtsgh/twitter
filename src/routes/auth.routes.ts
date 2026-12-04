import { Router } from "express";
import { createUser } from "../models/user.ts";

const router = Router();

type SignBody = {
    username: string;
    email: string;
    password: string;
    display_name: string;
};

router.post("/signup", async (req, res) => {
    const { username, email, password, display_name } = req.body as SignBody;
        if(!username || typeof username !== "string" || !email || typeof email !== "string" || !password || typeof password !== "string" || !display_name || typeof display_name !== "string"){
        return res.status(400).json({ message: "All fields are required" });
    }
    else if(typeof password !== "string" || password.length < 8){
        return res.status(400).json({ message: "password need to have atleast 8 characters" });
    }
    else{
        const passwordHash = await Bun.password.hash(password);
        const newUser = await createUser(username, email, passwordHash, display_name);
        return res.status(201).json({ message: "User created", user: newUser });
    }
});

router.post("/login", (req, res) => {
    res.json({
        message: "login done"
    });
});

export default router;