import { Request, Response } from "express";
import { createContactUsService, getContactUsListService } from "./contactUs.service";

export const createContactUsController = async (req: Request, res: Response) => {
  try {
    const { name, email, phone, orderId, subject, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({
        success: false,
        message: "Name, email, and message are required",
      });
    }

    const contact = await createContactUsService({
      name,
      email,
      phone,
      orderId,
      subject: subject || "General Inquiry",
      message,
    });

    return res.status(201).json({
      success: true,
      message: "Message sent successfully",
      data: contact,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error?.message || "Failed to submit contact form",
    });
  }
};

export const getContactUsListController = async (_req: Request, res: Response) => {
  try {
    const list = await getContactUsListService();
    return res.status(200).json({
      success: true,
      data: list,
      total: list.length,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error?.message || "Failed to fetch contact us list",
    });
  }
};
