import {pool} from "../db/index.ts";

export const findLike = async (
    userId: number,
    tweetId: number
) => {
    const result = await pool.query(
        `SELECT user_id, tweet_id
        FROM likes
        WHERE user_id = $1 AND tweet_id = $2`,
        [userId, tweetId]
    );
    return result.rows[0];
};

export const createLike = async(
    userId: number,
    tweetId: number
) => {
    const result = await pool.query(
        `INSERT INTO likes (user_id, tweet_id)
        VALUES ($1, $2)
        ON CONFLICT (user_id, tweet_id) DO NOTHING
        RETURNING user_id, tweet_id`,
        [userId, tweetId]
    );
    return result.rows[0];
};

export const deleteLike = async (
    userId: number,
    tweetId: number
) => {
    const result = await pool.query(
        `DELETE FROM likes
        WHERE user_id = $1 AND tweet_id = $2`,
        [userId, tweetId]
    );
    return result.rowCount;
};