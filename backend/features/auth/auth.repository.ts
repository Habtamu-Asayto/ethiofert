import pool from "../config/db";
import bcrypt from "bcrypt";

export const findUserByEmail = async (email: string) => {
  const res = await pool.query(
    `SELECT u.user_id, u.user_email, u.is_verified, ui.user_full_name, 
            up.user_password_hashed, ur.role_name, ui.profile_img, ui.user_phone
     FROM user_login u
     JOIN user_info ui ON u.user_id = ui.user_id
     JOIN user_pass up ON u.user_id = up.user_id
     JOIN user_role ur ON u.user_id = ur.user_id
     WHERE u.user_email = $1`,
    [email],
  );
  return res.rows[0];
};

export const createUser = async (user: {
  full_name: string;
  email: string;
  phone: string;
  password_hashed: string;
  role_id?: number;
}) => {
  const userInsert = await pool.query(
    `INSERT INTO user_login (user_email, is_verified, created_at)
     VALUES ($1, $2, now())
     RETURNING user_id, user_email`,
    [user.email, false],
  );
  const user_id = userInsert.rows[0].user_id;

  await pool.query(
    `INSERT INTO user_info (user_id, user_full_name, user_phone)
     VALUES ($1, $2, $3)`,
    [user_id, user.full_name, user.phone],
  );

  await pool.query(
    `INSERT INTO user_pass (user_id, user_password_hashed)
     VALUES ($1, $2)`,
    [user_id, user.password_hashed],
  );

  await pool.query(
    `INSERT INTO user_role (user_id, role_name)
     VALUES ($1, $2)`,
    [user_id, user.role_id || 1],
  );

  return user_id;
};

export const verifyPassword = async (plain: string, hashed: string) =>
  await bcrypt.compare(plain, hashed);
