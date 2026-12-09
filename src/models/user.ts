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
        ON CONFLICT DO NOTHING
        RETURNING id, username, email, display_name, bio, created_at`,
        [username, email, paswordHash, displayName]
    );
    return result.rows[0];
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

export const findByEmail = async (
    email: string
) => {
    const result = await pool.query(
        `SELECT id
        FROM users
        WHERE email = $1`,
        [email]
    );
    return result.rows[0];
}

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

export const updateProfile = async (
    userId: number,
    displayName: string | null,
    bio: string | null,
    bioProvided: boolean
) => {
    const result = await pool.query(
        `UPDATE users
        SET display_name = COALESCE($1, display_name),
        bio = CASE WHEN $3 THEN $2 ELSE bio END
        WHERE id = $4
        RETURNING id, username, display_name, bio, created_at`,
        [displayName, bio, bioProvided, userId]
    );
    return result.rows[0];
};

export const findUserById = async(id: number) => {
    const result = await pool.query(
        `SELECT id, username, email, display_name, bio, created_at
        FROM users
        WHERE id = $1`,
        [id]
    );
    return result.rows[0];
};

export const deleteUser = async(id: number) => {
    const result = await pool.query(
        `DELETE FROM users WHERE id = $1`,
        [id]
    );
    return result.rowCount;
}