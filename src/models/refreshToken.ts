import {pool} from "../db/index.ts";

export const saveRefreshToken = async(userId: number, tokenHash: string, expiresAt: Date) => {
    await pool.query(
        `INSERT INTO refresh_tokens (user_id, token_hash, expires_at)
        VALUES ($1, $2, $3)`,
        [userId, tokenHash, expiresAt]
    );
};

export const consumeRefreshToken = async(
    tokenHash: string
) => {
    const result = await pool.query(
        `DELETE FROM refresh_tokens
        WHERE token_hash = $1
        RETURNING user_id, expires_at`,
        [tokenHash]
    );
    return result.rows[0];
};

export const deleteRefreshToken = async (tokenHash: string) => {
    await pool.query(
        `DELETE FROM refresh_tokens WHERE token_hash = $1`,
        [tokenHash]
    );
};