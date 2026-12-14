import { Response } from "express";
import { UserRequest } from "../middleware/userId";
import {
  getWishlistService,
  toggleWishlistService,
  removeFromWishlistService,
} from "./wishlist.service";

export const getWishlistController = async (
  req: UserRequest,
  res: Response
) => {
  try {
    const wishlist = await getWishlistService(req.userId as string);
    return res.status(200).json({
      success: true,
      data: wishlist,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error?.message || "Failed to fetch wishlist",
    });
  }
};

export const toggleWishlistController = async (
  req: UserRequest,
  res: Response
) => {
  try {
    const { productId } = req.body;
    if (!productId) {
      return res.status(400).json({
        success: false,
        message: "Product ID is required",
      });
    }

    const result = await toggleWishlistService(
      req.userId as string,
      String(productId)
    );

    return res.status(200).json({
      success: true,
      message: result.added
        ? "Added to wishlist"
        : "Removed from wishlist",
      added: result.added,
      data: result.wishlist,
    });
  } catch (error: any) {
    return res.status(400).json({
      success: false,
      message: error?.message || "Failed to update wishlist",
    });
  }
};

export const removeFromWishlistController = async (
  req: UserRequest,
  res: Response
) => {
  try {
    const { productId } = req.params;
    const wishlist = await removeFromWishlistService(
      req.userId as string,
      String(productId)
    );

    return res.status(200).json({
      success: true,
      message: "Removed from wishlist",
      data: wishlist,
    });
  } catch (error: any) {
    return res.status(400).json({
      success: false,
      message: error?.message || "Failed to remove from wishlist",
    });
  }
};

