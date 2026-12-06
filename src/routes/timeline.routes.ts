import {Router} from "express";
import {verifyJWT} from "../middlewares/auth.middleware.ts";
import {findTimeline} from "../models/tweet.ts";

const router = Router();

router.get("/", verifyJWT, async(req, res) => {
    const tweets = await findTimeline(res.locals.userId);
    return res.status(200).json({tweets});
});

export default router;