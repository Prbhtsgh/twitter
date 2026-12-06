import express from "express";
import authRouter from "./routes/auth.routes.ts";
import tweetsRouter from "./routes/tweets.routes.ts";
import usersRouter from "./routes/user.routes.ts";
import timelineRouter from "./routes/timeline.routes.ts";

export const app = express();
app.use(express.json());

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/tweets", tweetsRouter);
app.use("/api/v1/users", usersRouter);
app.use("/api/v1/timeline", timelineRouter);