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