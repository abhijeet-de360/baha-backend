import { Request, Response } from "express";
import {
  createReelService,
  getAllReelsService,
  updateReelService,
  deleteReelService,
} from "./reel.service";

export const createReelController = async (req: Request, res: Response) => {
  try {
    let products: string[] = [];
    if (req.body.products) {
      products = Array.isArray(req.body.products)
        ? req.body.products
        : JSON.parse(req.body.products);
    }

    const files = req.files as {
      thumbnail?: Express.Multer.File[];
      video?: Express.Multer.File[];
    };

    const reel = await createReelService(products, files);

    return res.status(201).json({
      success: true,
      message: "Reel created successfully",
      data: reel,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error?.message || "Failed to create reel",
    });
  }
};

export const getAllReelsController = async (_req: Request, res: Response) => {
  try {
    const reels = await getAllReelsService();
    return res.status(200).json({
      success: true,
      data: reels,
      total: reels.length,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error?.message || "Failed to fetch reels",
    });
  }
};

export const updateReelController = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    let products: string[] = [];
    if (req.body.products) {
      products = Array.isArray(req.body.products)
        ? req.body.products
        : JSON.parse(req.body.products);
    }

    const files = req.files as {
      thumbnail?: Express.Multer.File[];
      video?: Express.Multer.File[];
    };

    const reel = await updateReelService(id as string, products, files);
    return res.status(200).json({
      success: true,
      message: "Reel updated successfully",
      data: reel,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error?.message || "Failed to update reel",
    });
  }
};

export const deleteReelController = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await deleteReelService(id as string);
    return res.status(200).json({
      success: true,
      message: "Reel deleted successfully",
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error?.message || "Failed to delete reel",
    });
  }
};
