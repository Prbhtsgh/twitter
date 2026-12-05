import {pool} from "../db/index.ts";

export const createTweet = async (
    userId: number,
    content: string,
    parentTweetId: number | null
) => {
    const result = await pool.query(
        `INSERT INTO tweets (user_id, content, parent_tweet_id)
        VALUES ($1, $2, $3)
        RETURNING id, user_id, content, parent_tweet_id, created_at`,
        [userId, content, parentTweetId]
    );
    return result.rows[0];
};

export const findTweetById = async (
    id: number
) => {
    const result = await pool.query(
        `SELECT id, user_id, content, parent_tweet_id, created_at
        FROM tweets
        WHERE id = $1`,
        [id]
    );
    return result.rows[0];
};

export const findRepliesByTweetId = async (
    tweetId: number
) => {
    const result = await pool.query(
        `SELECT id, user_id, content, parent_tweet_id, created_at
        FROM tweets
        WHERE parent_tweet_id = $1
        ORDER BY created_at ASC`,
        [tweetId]
    );
    return result.rows;
};

export const deleteTweetById = async (
    tweetId: number
) => {
    const result = await pool.query(
        `DELETE FROM tweets
        WHERE id = $1`,
        [tweetId]
    );
    return result.rowCount;
};

export const findTweetsByUserId = async (
    userId: number
) => {
    const result = await pool.query(
        `SELECT id, user_id, content, parent_tweet_id, created_at
        FROM tweets
        WHERE user_id = $1
        ORDER BY created_at DESC`,
        [userId]
    );
    return result.rows;
};