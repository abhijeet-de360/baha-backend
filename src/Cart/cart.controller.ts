import { Response } from "express";
import { UserRequest } from "../middleware/userId";
import {
  getCartService,
  addToCartService,
  removeFromCartService,
  incrementCartItemService,
  decrementCartItemService,
  getAllAbandonedCartsService,
} from "./cart.service";

export const getAllAbandonedCartsController = async (
  req: UserRequest,
  res: Response
) => {
  try {
    const carts = await getAllAbandonedCartsService();
    return res.status(200).json({
      success: true,
      data: carts,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error?.message || "Failed to fetch abandoned carts",
    });
  }
};

export const getCartController = async (req: UserRequest, res: Response) => {
  try {
    const cart = await getCartService(req.userId as string);
    return res.status(200).json({ success: true, data: cart });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error?.message || "Failed to fetch cart",
    });
  }
};

export const addToCartController = async (req: UserRequest, res: Response) => {
  try {
    const { productId, variant, variantId, optionId, quantity, price, mrp } = req.body;
    if (!productId) {
      return res
        .status(400)
        .json({ success: false, message: "productId is required" });
    }
    const cart = await addToCartService(req.userId as string, {
      productId,
      variant,
      variantId,
      optionId,
      quantity,
      price,
      mrp,
    });
    return res.status(200).json({
      success: true,
      message: "Added to cart",
      data: cart,
    });
  } catch (error: any) {
    return res.status(400).json({
      success: false,
      message: error?.message || "Failed to add to cart",
    });
  }
};

export const updateCartItemController = async (
  req: UserRequest,
  res: Response
) => {
  const { productId, variant, quantity } = req.body;
  return quantity > 0
    ? incrementCartItemController(req, res)
    : removeFromCartController(req, res);
};

export const removeFromCartController = async (
  req: UserRequest,
  res: Response
) => {
  try {
    const { productId, variant } = req.body;
    const cart = await removeFromCartService(req.userId as string, {
      productId,
      variant,
    });
    return res.status(200).json({
      success: true,
      message: "Removed from cart",
      data: cart,
    });
  } catch (error: any) {
    return res.status(400).json({
      success: false,
      message: error?.message || "Failed to remove item",
    });
  }
};

export const incrementCartItemController = async (
  req: UserRequest,
  res: Response
) => {
  try {
    const { productId, variant, price, mrp } = req.body;
    const cart = await incrementCartItemService(req.userId as string, {
      productId,
      variant,
      price,
      mrp,
    });
    return res.status(200).json({
      success: true,
      message: "Quantity incremented",
      data: cart,
    });
  } catch (error: any) {
    return res.status(400).json({
      success: false,
      message: error?.message || "Failed to increment quantity",
    });
  }
};

export const decrementCartItemController = async (
  req: UserRequest,
  res: Response
) => {
  try {
    const { productId, variant } = req.body;
    const cart = await decrementCartItemService(req.userId as string, {
      productId,
      variant,
    });
    return res.status(200).json({
      success: true,
      message: "Quantity decremented",
      data: cart,
    });
  } catch (error: any) {
    return res.status(400).json({
      success: false,
      message: error?.message || "Failed to decrement quantity",
    });
  }
};
