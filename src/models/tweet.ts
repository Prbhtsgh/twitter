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


export const deleteOwnTweet = async (tweetId: number, userId: number) => {
    const result = await pool.query(
        `DELETE FROM tweets
        WHERE id = $1 AND user_id = $2`,
        [tweetId, userId]
    );
    return result.rowCount;
}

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

export const findTimeline = async(userId: number, limit: number, cursor: {createdAt: string; id: number} | null) => {
    const result = await pool.query(
        `SELECT tweets.id, tweets.content, tweets.parent_tweet_id, tweets.created_at,
        users.id AS user_id, users.username, users.display_name
        FROM tweets
        JOIN follows ON follows.following_id = tweets.user_id
        JOIN users ON users.id = tweets.user_id
        WHERE follows.follower_id = $1
        AND (
        $2::timestamptz IS NULL
        OR (date_trunc('milliseconds', tweets.created_at), tweets.id) < ($2::timestamptz, $3::int))
        ORDER BY date_trunc('milliseconds', tweets.created_at) DESC, tweets.id DESC LIMIT $4`,
        [userId, cursor?.createdAt ?? null, cursor?.id ?? null, limit + 1]
    );
    return result.rows;
};