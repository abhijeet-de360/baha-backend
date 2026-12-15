import { Request, Response } from "express";
import { UserRequest } from "../middleware/userId";
import {
  registerUserService,
  loginUserService,
  getMyProfileService,
  updateProfileService,
  sendOtpService,
  verifyOtpService,
  getAllUsersAdminService,
  getUserDetailsByIdAdminService,
} from "./user.service";

export const getAllUsersAdminController = async (
  req: UserRequest,
  res: Response
) => {
  try {
    const { keyword, sort, limit, offset } = req.query;
    const data = await getAllUsersAdminService({
      keyword: keyword ? String(keyword) : "",
      sort: sort ? String(sort) : "highest_spent",
      limit: limit ? Number(limit) : 10,
      offset: offset ? Number(offset) : 0,
    });
    return res.status(200).json({
      success: true,
      data: data.result,
      total: data.total,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error?.message || "Failed to fetch users",
    });
  }
};

export const getUserDetailsByIdAdminController = async (
  req: UserRequest,
  res: Response
) => {
  try {
    const data = await getUserDetailsByIdAdminService(String(req.params.id));
    return res.status(200).json({
      success: true,
      data,
    });
  } catch (error: any) {
    return res.status(404).json({
      success: false,
      message: error?.message || "Failed to fetch user details",
    });
  }
};

export const registerUserController = async (req: Request, res: Response) => {
  try {
    const { name, email, phone, password } = req.body;
    if (!name || !phone || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, phone, and password are required",
      });
    }

    const result = await registerUserService({ name, email, phone, password });
    return res.status(201).json({
      success: true,
      message: "Registered successfully",
      data: result,
    });
  } catch (error: any) {
    return res.status(400).json({
      success: false,
      message: error?.message || "Failed to register",
    });
  }
};

export const loginUserController = async (req: Request, res: Response) => {
  try {
    const { email, phone, password } = req.body;
    if ((!email && !phone) || !password) {
      return res.status(400).json({
        success: false,
        message: "Email or phone and password are required",
      });
    }

    const result = await loginUserService({ email, phone, password });
    return res.status(200).json({
      success: true,
      message: "Logged in successfully",
      data: result,
    });
  } catch (error: any) {
    return res.status(401).json({
      success: false,
      message: error?.message || "Invalid credentials",
    });
  }
};

export const getMyProfileController = async (
  req: UserRequest,
  res: Response
) => {
  try {
    const user = await getMyProfileService(req.userId as string);
    return res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error: any) {
    return res.status(404).json({
      success: false,
      message: error?.message || "User not found",
    });
  }
};

export const updateProfileController = async (
  req: UserRequest,
  res: Response
) => {
  try {
    const { name, email, phone } = req.body;
    const user = await updateProfileService(
      req.userId as string,
      { name, email, phone },
      req.file
    );
    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: user,
    });
  } catch (error: any) {
    return res.status(400).json({
      success: false,
      message: error?.message || "Failed to update profile",
    });
  }
};

export const sendOtpController = async (req: Request, res: Response) => {
  try {
    const { phone } = req.body;
    if (!phone) {
      return res.status(400).json({
        success: false,
        message: "Phone number is required",
      });
    }
    const result = await sendOtpService(phone);
    return res.status(200).json({
      success: true,
      message: result.message,
      data: result,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error?.message || "Failed to send OTP",
    });
  }
};

export const verifyOtpController = async (req: Request, res: Response) => {
  try {
    const { phone, otp } = req.body;
    if (!phone || !otp) {
      return res.status(400).json({
        success: false,
        message: "Phone and OTP are required",
      });
    }
    const result = await verifyOtpService(phone, otp);
    return res.status(200).json({
      success: true,
      message: "OTP verified successfully",
      data: result,
    });
  } catch (error: any) {
    return res.status(400).json({
      success: false,
      message: error?.message || "Invalid or expired OTP",
    });
  }
};
