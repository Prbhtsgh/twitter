import {createHash, randomBytes} from "node:crypto";
import jwt from "jsonwebtoken";
import {saveRefreshToken} from "../models/refreshToken.ts";

const ACCESS_TOKEN_TTL = "15m";
const REFRESH_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export const hashToken = (token: string) => 
    createHash("sha256").update(token).digest("hex");

export const issueTokens = async (userId: number) => {
    const secret = process.env.JWT_SECRET;
    if(!secret){
        throw new Error("JWT_SECRET is not set");
    }

    const accessToken = jwt.sign({id: userId}, secret, {expiresIn: ACCESS_TOKEN_TTL});
    const refreshToken = randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + REFRESH_TOKEN_TTL_MS);
    await saveRefreshToken(userId, hashToken(refreshToken), expiresAt);

    return {accessToken, refreshToken};
}