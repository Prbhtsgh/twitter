import {Router} from "express";
import {verifyJWT} from "../middlewares/auth.middleware.ts";
import {findPublicProfile} from "../models/user.ts";
import {findTweetsByUserId} from "../models/tweet.ts";
import { findFollowers, findFollowing } from "../models/follow.ts";

const router = Router();

router.get("/:username", async(req, res) => {
    const {username} = req.params;
    const user = await findPublicProfile(username);
    if(!user){
        return res.status(404).json({message: "User not found"});
    }
    return res.status(200).json({user});
});

router.get("/:username/tweets", async(req, res) => {
    const {username} = req.params;
    const user = await findPublicProfile(username);
    if(!user){
        return res.status(404).json({message: "User not found"});
    }
    const tweets = await findTweetsByUserId(user.id);
    return res.status(200).json({tweets});
});

router.get("/:username/followers", async(req, res) => {
    const {username} = req.params;
    const user = await findPublicProfile(username);
    if(!user){
        return res.status(404).json({message: "User not found"});
    }
    const users = await findFollowers(user.id);
    return res.status(200).json({users});
});

router.get("/:username/following", async(req, res) => {
    const {username} = req.params;
    const user = await findPublicProfile(username);
    if(!user){
        return res.status(404).json({message: "User not found"})
    }
    const users = await findFollowing(user.id);
    return res.status(200).json({users});
});

export default router;