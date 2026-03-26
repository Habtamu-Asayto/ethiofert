import { Request, Response } from "express";
import { loginUser, registerUser } from "./auth.service";
import jwt from "jsonwebtoken";

export const loginController = async (req: Request, res: Response) => {
  try {
    const { user_email, user_password } = req.body;
    const user = await loginUser(user_email, user_password);
    const token = jwt.sign({ user_id: user.user_id }, "secretkey", {
      expiresIn: "1h",
    });
    res.cookie("token", token, { httpOnly: true });
    res.status(200).json({ token, data: user, message: "Login successful" });
  } catch (err) {
    res.status(400).json({ message: (err as Error).message });
  }
};

export const registerController = async (req: Request, res: Response) => {
  try {
    const {
      user_full_name,
      user_email,
      user_phone,
      user_password,
      user_role_id,
    } = req.body;
    const user = await registerUser({
      full_name: user_full_name,
      email: user_email,
      phone: user_phone,
      password: user_password,
      role_id: user_role_id,
    });
    res
      .status(201)
      .json({
        status: "pending_verification",
        user,
        message: "Check your email",
      });
  } catch (err) {
    res.status(400).json({ message: (err as Error).message });
  }
};
