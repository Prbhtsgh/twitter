import express from "express";
const app = express();
const port = Number(process.env.PORT);

app.use(express.json());

app.get("/profile", (req, res) => {
    res.status(200).json("Hi there");
});

app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});