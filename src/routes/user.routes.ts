import {app} from "../app.ts";

app.get("/profile", (req, res) => {
    res.status(200).json("Hi there");
});