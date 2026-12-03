import express from "express";
import {app} from "./app.ts";

app.use(express.json());

const port = Number(process.env.PORT);

app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});