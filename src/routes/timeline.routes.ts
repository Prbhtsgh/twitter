import {Router} from "express";
import {verifyJWT} from "../middlewares/auth.middleware.ts";
import {findTimeline} from "../models/tweet.ts";

const router = Router();

router.get("/", verifyJWT, async(req, res) => {
    const{limit: limitParam, cursor: cursorParam} = req.query;

    let limit = 20;
    if(limitParam !== undefined){
        if(typeof limitParam !== "string"){
            return res.status(400).json({message: "Invalid limit"});
        }
        limit = Number(limitParam);
        if(!Number.isInteger(limit) || limit < 1 || limit > 50){
            return res.status(400).json({message: "Invalid limit"});
        }
    }

    let cursor: {createdAt: string, id: number} | null = null;
    if(cursorParam !== undefined){
        if(typeof cursorParam !== "string"){
            return res.status(400).json({message: "Invalid cursor"});
        }
        const [createdAt, idPart] = cursorParam.split("_");
        const id = Number(idPart);
        if(!createdAt || Number.isNaN(new Date(createdAt).getTime()) || !Number.isInteger(id) || id <= 0){
            return res.status(400).json({message: "Invalid cursor"});
        }
        cursor = {createdAt, id};
    }
    const rows = await findTimeline(res.locals.userId, limit, cursor);

    const hasMore = rows.length > limit;
    const tweets = hasMore ? rows.slice(0, limit) : rows;
    const last = tweets[tweets.length - 1];

    const next_cursor = hasMore && last? `${last.created_at.toISOString()}_${last.id}` : null;

    return res.status(200).json({tweets, next_cursor});
});

export default router;