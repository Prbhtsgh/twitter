import { Router } from "express";

const router = Router();

router.post("/signup", (req, res) => {
    res.json({
        message: "signup done"
    });
});

router.post("/login", (req, res) => {
    res.json({
        message: "login done"
    });
});

export default router;