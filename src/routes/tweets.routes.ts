import {Router} from "express";
import {verifyJWT} from "../middlewares/auth.middleware.ts";
import {createTweet, deleteTweetById, findRepliesByTweetId, findTweetById} from "../models/tweet.ts"
import { findLike, createLike, deleteLike } from "../models/like.ts";

const router = Router();

type Tweet = {
        id: number,
        user_id: number,
        content: string,
        parent_tweet_id: number | null,
        created_at: Date
    };

type CreateTweetBody = {
    content?: unknown;
    parent_tweet_id?: unknown;
};

router.post("/", verifyJWT, async (req, res) => {
    const {content, parent_tweet_id} = req.body as CreateTweetBody;
    if(!content || typeof content !== "string" || content.trim() === ""){
        return res.status(400).json({ message: "Tweet content is required" });
    }
    if(content.length > 280){
        return res.status(400).json({message: "Tweet can have at most 280 characters"});
    }
    let parentId: number | null = null;
    if(parent_tweet_id !== undefined && parent_tweet_id !== null){
        if(
            typeof parent_tweet_id !== "number" ||
            !Number.isInteger(parent_tweet_id) ||
            parent_tweet_id <= 0 ||
            parent_tweet_id > 2500000000
        ){
            return res.status(400).json({message: "Invalid parent tweet id"});
        }
        const parent = await findTweetById(parent_tweet_id);
        if(!parent){
            return res.status(404).json({message: "Parent tweet not found"});
        }
        parentId = parent_tweet_id;
    }
    const tweet: object = await createTweet(res.locals.userId, content, parentId);
    return res.status(201).json({message: "Tweet posted", tweet});
});

router.get("/:id", async (req, res) => {
    const {id} = req.params;
    const tweetId = Number(id);
    if(!Number.isInteger(tweetId) || tweetId <= 0){
        return res.status(400).json({message: "Invalid tweet id"});
    }
    const tweet: object = await findTweetById(tweetId);
    if(!tweet){
        return res.status(404).json({ message: "Tweet not found" });
    }
    return res.status(200).json({ tweet });
});

router.get("/:id/replies", async (req, res) => {
    const {id} = req.params;
    const tweetId = Number(id);
    if(!Number.isInteger(tweetId) || tweetId <= 0){
        return res.status(400).json({message: "Invalid tweet id"});
    }
    const parent: Tweet | undefined = await findTweetById(tweetId);
    if(!parent){
        return res.status(404).json({message: "Tweet not found"})
    }
    const replies: Tweet[] = await findRepliesByTweetId(tweetId);
    return res.status(200).json({replies});
});

router.delete("/:id", verifyJWT,  async(req, res) => {
    const {id} = req.params;
    const tweetId = Number(id);
    if(!Number.isInteger(tweetId) || tweetId <= 0){
        return res.status(400).json({message: "Invalid tweet id"});
    }
    const tweet = await findTweetById(tweetId);
    if(!tweet){
        return res.status(404).json({ message: "Tweet not found" });
    }
    if(tweet.user_id !== res.locals.userId){
        return res.status(403).json({message: "You can only delete your own tweets"});
    }
    await deleteTweetById(tweetId);
    return res.status(204).send();
});

router.post("/:id/like", verifyJWT, async (req, res) => {
    const {id} = req.params;
    const tweetId = Number(id);
    if(!Number.isInteger(tweetId) || tweetId <= 0){
        return res.status(400).json({message: "Invalid tweet id"});
    }
    const tweet = await findTweetById(tweetId);
    if(!tweet){
        return res.status(404).json({message: "Tweet not found"});
    }
    const existingLike = await findLike(res.locals.userId, tweetId);
    if(existingLike){
        return res.status(409).json({message: "Already liked"});
    }
    const newLike = await createLike(res.locals.userId, tweetId);
    return res.status(201).json({message: "Tweet liked", liked: newLike});
});

router.delete("/:id/like", verifyJWT, async (req, res) => {
    const {id} = req.params;
    const tweetId = Number(id);
    if(!Number.isInteger(tweetId) || tweetId <= 0){
        return res.status(400).json({message: "Invalid tweet id"});
    }
    const deleted = await deleteLike(res.locals.userId, tweetId);
    if(!deleted){
        return res.status(404).json({message: "Like not found"});
    }
    return res.status(204).send();
});

export default router;