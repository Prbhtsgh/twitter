import jwt from "jsonwebtoken";
import type { Request, Response, NextFunction } from "express";

export const verifyJWT = (req: Request, res: Response, next: NextFunction) => {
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

    try{
        const payload = jwt.verify(token, secret);
        if(typeof payload === "string"){
            return res.status(401).json({ message: "Invalid token" });
        }
        res.locals.userId = payload.id;
        next();
    } catch {
        return res.status(401).json({ message: "Invalid or expired token" });
    }
};

