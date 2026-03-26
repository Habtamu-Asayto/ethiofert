import { findUserByEmail, createUser, verifyPassword } from "./auth.repository";
import bcrypt from "bcrypt";
import crypto from "crypto";
import { sendVerificationEmail } from "../utils/mailer";
import pool from "../config/db";

export const loginUser = async (email: string, password: string) => {
  const user = await findUserByEmail(email);
  if (!user) throw new Error("User does not exist");
  if (!user.is_verified) throw new Error("Please verify your email first");
  const passwordMatch = await verifyPassword(
    password,
    user.user_password_hashed,
  );
  if (!passwordMatch) throw new Error("Incorrect password");
  return user;
};

export const registerUser = async (user: {
  full_name: string;
  email: string;
  phone: string;
  password: string;
  role_id?: number;
}) => {
  const hashedPassword = await bcrypt.hash(user.password, 10);
  const user_id = await createUser({
    full_name: user.full_name,
    email: user.email,
    phone: user.phone,
    password_hashed: hashedPassword,
    role_id: user.role_id,
  });

  const token = crypto.randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + 24 * 3600 * 1000);
  await pool.query(
    `UPDATE user_login SET verification_token = $1, verification_token_expires = $2 WHERE user_id = $3`,
    [token, expires, user_id],
  );

  await sendVerificationEmail(user.email, user.full_name, token);
  return { user_id, email: user.email, full_name: user.full_name };
};
