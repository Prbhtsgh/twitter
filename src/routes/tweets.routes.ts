import {Router} from "express";
import {verifyJWT} from "../middlewares/auth.middleware.ts";
import {createTweet} from "../models/tweet.ts"

const router = Router();

router.post("/", verifyJWT, async (req, res) => {
    const {content, parent_tweet_id} = req.body;
    if(!content || typeof content !== "string" || content.trim() === ""){
        return res.status(400).json({ message: "Tweet content is required" });
    }
    if(content.length > 280){
        return res.status(400).json({message: "Tweet can have at most 280 characters"});
    }
    if(parent_tweet_id !== undefined && typeof parent_tweet_id !== "number"){
        return res.status(400).json({message: "parent_tweet_id must be a number"});
    }
    const tweet = await createTweet(res.locals.userId, content, parent_tweet_id ?? null);
    return res.status(201).json({message: "Tweet posted", tweet});
});

export default router;