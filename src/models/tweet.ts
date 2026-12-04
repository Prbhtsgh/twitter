import {pool} from "../db/index.ts";

export const createTweet = async (
    userId: number,
    content: string,
    parentTweetId: number | null
) => {
    const result = await pool.query(
        `INSERT INTO tweets (user_id, content, parent_tweet_id)
        VALUES ($1 $2 $3)
        RETURNING id, user_id, content, parent_tweet_id, created_at`,
        [userId, content, parentTweetId]
    );
    return result.rows[0];
}