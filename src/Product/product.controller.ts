import { Request, Response } from "express";
import {
  createProductService,
  deleteProductService,
  getAllProductService,
  getProductByIdService,
  updateProductService,
  getProductBySlugService,
  getUserProductListService,
} from "./product.service";

// Create Product controller
// Create Product controller function
export const createProductController = async (req: Request, res: Response) => {
  try {
    const data = JSON.parse(req.body.data);

    const files = (req.files as Express.Multer.File[]) || [];

    const result = await createProductService(data, files);

    return res.status(201).json(result);
  } catch (error: any) {
    return res
      .status(500)
      .json({ message: error.message || "Failed to create product" });
  }
};

// Get all products controller function
export const getAllProductController = async (req: Request, res: Response) => {
  try {
    const {
      keyword = "",
      limit = 10,
      offset = 0,
      status,
      category,
      size,
    } = req.query;

    const result = await getAllProductService(
      keyword as string,
      Number(limit),
      Number(offset),
      status as string,
      category as string,
      size as string,
    );
    return res.status(200).json(result);
  } catch (error: any) {
    return res
      .status(500)
      .json({ message: error.message || "Failed to get all products" });
  }
};

// Get product by id controller function
export const getProductByIdController = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await getProductByIdService(id as string);
    return res.status(200).json(result);
  } catch (error: any) {
    return res
      .status(500)
      .json({ message: error.message || "Failed to get product by id" });
  }
};

// Update product controller function
export const updateProductController = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const data = JSON.parse(req.body.data);

    const files = (req.files as Express.Multer.File[]) || [];

    const result = await updateProductService(id as string, data, files);

    return res.status(200).json(result);
  } catch (error: any) {
    return res
      .status(500)
      .json({ message: error.message || "Failed to update product" });
  }
};

// Delete product controller function
export const deleteProductController = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await deleteProductService(id as string);
    return res.status(200).json(result);
  } catch (error: any) {
    return res
      .status(500)
      .json({ message: error.message || "Failed to delete product" });
  }
};

export const getProductBySlugController = async (req: Request, res: Response) => {
  try {
    const { slug } = req.params;
    const product = await getProductBySlugService(slug as string);
    return res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error: any) {
    return res.status(error?.message === "Product not found" ? 404 : 500).json({
      success: false,
      message: error?.message || "Failed to fetch product",
    });
  }
};

export const getUserProductsController = async (_req: Request, res: Response) => {
  try {
    const products = await getUserProductListService({});
    return res.status(200).json({
      success: true,
      data: products.products,
      total: products.total,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error?.message || "Failed to fetch products",
    });
  }
};

export const getUserProductListController = async (req: Request, res: Response) => {
  try {
    const { category, subCategory, size, color, sort, keyword, limit, offset } =
      req.query as Record<string, string>;
    const result = await getUserProductListService({
      category,
      subCategory,
      size,
      color,
      sort,
      keyword,
      limit: limit ? Number(limit) : undefined,
      offset: offset ? Number(offset) : undefined,
    });
    return res.status(200).json({
      success: true,
      data: result.products,
      total: result.total,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error?.message || "Failed to fetch products",
    });
  }
};
