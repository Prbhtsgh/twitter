import express from "express";
import authRouter from "./routes/auth.routes.ts";
export const app = express();

app.use("/api/v1/auth", authRouter);
app.use(express.json());