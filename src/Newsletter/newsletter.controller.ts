import { Request, Response } from "express";
import { createNewsletterService, getNewsletterListService } from "./newsletter.service";

export const createNewsletterController = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;

    if (!email || typeof email !== "string" || !email.trim()) {
      return res.status(400).json({
        success: false,
        message: "Email is required",
      });
    }

    const newsletter = await createNewsletterService(email);

    return res.status(201).json({
      success: true,
      message: "Subscribed to newsletter successfully",
      data: newsletter,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error?.message || "Failed to subscribe to newsletter",
    });
  }
};

export const getNewsletterListController = async (_req: Request, res: Response) => {
  try {
    const list = await getNewsletterListService();
    return res.status(200).json({
      success: true,
      data: list,
      total: list.length,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error?.message || "Failed to fetch newsletter list",
    });
  }
};
