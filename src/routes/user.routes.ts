import {Router} from "express";
import {verifyJWT} from "../middlewares/auth.middleware.ts";
import {findPublicProfile, updateProfile} from "../models/user.ts";
import {findTweetsByUserId} from "../models/tweet.ts";
import { findFollowers, findFollowing } from "../models/follow.ts";

const router = Router();

type UpdateProfileBody = {
    display_name?: unknown;
    bio?: unknown;
};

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

router.patch("/me", verifyJWT, async(req, res) => {
    const {display_name, bio} = req.body as UpdateProfileBody;
    if(display_name === undefined && bio === undefined){
        return res.status(400).json({message: "Nothing to update"});
    }

    if(display_name !== undefined){
        if(typeof display_name !== "string" || display_name.trim() === ""){
            return res.status(400).json({message: "Display name must be non empty"});
        }
        if(display_name.length > 50){
            return res.status(400).json({message: "Display name must be at most 50 characters"});
        }
    }

        if(bio !== undefined){
            if(typeof bio !== "string"){
                return res.status(400).json({message: "Bio must be a string"});
            }
            if(bio.length > 160){
                return res.status(400).json({message: "Bio must be at most 160 characters"});
            }
        }
    
    const user = await updateProfile(res.locals.userId, display_name ?? null, bio ?? null);
    return res.status(200).json({user});
});

router.post("/:username/follow", verifyJWT, async(req, res) => {
    const {username} = req.params;
})

export default router;