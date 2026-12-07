import express from "express";
import type {Request, Response, NextFunction} from "express";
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
app.use((_req: Request, res: Response) => {
    res.status(404).json({message: "Route not found"});
});

app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    if(err.type === "entity.parse.failed"){
        return res.status(400).json({message: "Invalid JSON"});
    }
    console.error(err);
    return res.status(500).json({message: "Something went wrong"});
});