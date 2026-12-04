import express from "express";
import authRouter from "./routes/auth.routes.ts";
import tweetsRouter from "./routes/tweets.routes.ts";
export const app = express();

app.use("/api/v1/tweets", tweetsRouter);
app.use("/api/v1/auth", authRouter);
app.use(express.json());