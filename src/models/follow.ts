import {pool} from "../db/index.ts";

export const findFollowers = async(userId: number) => {
    const result = await pool.query(
        `SELECT users.id, users.username, users.display_name
        FROM follows
        JOIN users ON users.id = follows.follower_id
        WHERE follows.following_id = $1
        ORDER BY follows.created_at DESC`,
        [userId]
    );
    return result.rows;
};

export const findFollowing = async (userId: number) => {
    const result = await pool.query(
        `SELECT users.id, users.username, users.display_name
        FROM follows
        JOIN users ON users.id = follows.following_id
        WHERE follows.follower_id = $1
        ORDER BY follows.created_at DESC`,
        [userId]
    );
    return result.rows;
};

export const createFollow = async (followerId: number, followingId: number) => {
    const result = await pool.query(
        `INSERT INTO follows (follower_id, following_id)
        VALUES ($1, $2)
        ON CONFLICT (follower_id, following_id) DO NOTHING
        RETURNING follower_id, following_id, created_at`,
        [followerId, followingId]
    );
    return result.rows[0];
};

export const findFollow = async(
    followerId: number, followingId: number
) => {
    const result = await pool.query(
        `SELECT follower_id, following_id
        FROM follows
        WHERE follower_id = $1 AND following_id = $2`,
        [followerId, followingId]
    );
    return result.rows[0];
};

export const deleteFollow = async(
    followerId: number, followingId: number
) => {
    const result = await pool.query(
        `DELETE FROM follows
        WHERE follower_id = $1 AND following_id = $2`,
        [followerId, followingId]
    );
    return result.rowCount;
};