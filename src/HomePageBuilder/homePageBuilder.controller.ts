import { Request, Response } from "express";
import {
  getHomePageBuilderService,
  updateHomePageBuilderService,
  getUserHomePageBuilderService,
} from "./homePageBuilder.service";

export const getHomePageBuilderController = async (
  _req: Request,
  res: Response
) => {
  try {
    const data = await getHomePageBuilderService();
    return res.status(200).json({
      success: true,
      data,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error?.message || "Failed to fetch home page builder",
    });
  }
};

export const updateHomePageBuilderController = async (
  req: Request,
  res: Response
) => {
  try {
    const data = await updateHomePageBuilderService(req.body);
    return res.status(200).json({
      success: true,
      message: "Home page builder updated successfully",
      data,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error?.message || "Failed to update home page builder",
    });
  }
};

export const getUserHomePageBuilderController = async (
  _req: Request,
  res: Response
) => {
  try {
    const data = await getUserHomePageBuilderService();
    return res.status(200).json({
      success: true,
      data,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error?.message || "Failed to fetch user home page builder",
    });
  }
};
