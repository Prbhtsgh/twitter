import {pool} from "../db/index.ts";

export const createUser = async (
    username: string,
    email: string,
    paswordHash: string,
    displayName: string
) => {
    const result = await pool.query(
        `INSERT INTO users (username, email, password_hash, display_name)
        VALUES ($1, $2, $3, $4)
        RETURNING id, username, email, display_name, bio, created_at`,
        [username, email, paswordHash, displayName]
    );
};

export const findByUsername = async (
    username: string
) => {
    const result = await pool.query(
        `SELECT id, username, email, display_name, password_hash
        FROM users
        WHERE username = $1`,
        [username]
    );
    return result.rows[0];
};

export const findPublicProfile = async (
    username: string
) => {
    const result = await pool.query(
        `SELECT id, username, display_name, bio
        FROM users
        WHERE username = $1`,
        [username]
    );
    return result.rows[0];
};