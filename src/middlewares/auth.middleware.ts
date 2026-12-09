import jwt from "jsonwebtoken";
import type { JwtPayload } from "jsonwebtoken";
import type { Request, Response, NextFunction } from "express";
import { findUserById } from "../models/user.ts";

export const verifyJWT = async (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    if(!authHeader || !authHeader.startsWith("Bearer ")){
        return res.status(401).json({ message: "Not logged in" });
    }
    const token = authHeader.split(" ")[1];
    if(!token){
        return res.status(401).json({ message: "Not logged in" });
    }

    const secret = process.env.JWT_SECRET;
    if(!secret){
        return res.status(500).json({ message: "Server problem" });
    }

    let payload: string | JwtPayload;
    try{
        payload = jwt.verify(token, secret);
    } catch {
        return res.status(401).json({message: "Invalid or expired token"});
    }

    if (typeof payload === "string"){
        return res.status(401).json({message: "Invalid token"});
    }

    const user = await findUserById(payload.id);
    if(!user){
        return res.status(401).json({message: "User no longer exists"});
    }

    res.locals.userId = payload.id;
    next();
}

