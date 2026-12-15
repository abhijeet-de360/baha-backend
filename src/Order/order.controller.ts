import { Response } from "express";
import { UserRequest } from "../middleware/userId";
import {
  placeOrderService,
  verifyRazorpayPaymentService,
  getMyOrdersService,
  getOrderByIdService,
  getAllOrdersAdminService,
  updateOrderStatusAdminService,
  generateThermalInvoiceHtmlService,
} from "./order.service";

export const placeOrderController = async (req: UserRequest, res: Response) => {
  try {
    const result = await placeOrderService(req.userId as string, req.body);
    return res.status(201).json({
      success: true,
      message: "Order placed successfully",
      data: result.order,
      razorpayOrder: result.razorpayOrder,
      razorpayKey: result.razorpayKey,
    });
  } catch (error: any) {
    return res.status(400).json({
      success: false,
      message: error?.message || "Failed to place order",
    });
  }
};

export const verifyPaymentController = async (
  req: UserRequest,
  res: Response
) => {
  try {
    const order = await verifyRazorpayPaymentService(
      req.userId as string,
      req.body
    );
    return res.status(200).json({
      success: true,
      message: "Payment verified successfully",
      data: order,
    });
  } catch (error: any) {
    return res.status(400).json({
      success: false,
      message: error?.message || "Payment verification failed",
    });
  }
};

export const getMyOrdersController = async (
  req: UserRequest,
  res: Response
) => {
  try {
    const orders = await getMyOrdersService(req.userId as string);
    return res.status(200).json({
      success: true,
      data: orders,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error?.message || "Failed to fetch orders",
    });
  }
};

export const getOrderByIdController = async (
  req: UserRequest,
  res: Response
) => {
  try {
    const order = await getOrderByIdService(
      req.userId as string,
      String(req.params.id)
    );
    return res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error: any) {
    return res.status(404).json({
      success: false,
      message: error?.message || "Order not found",
    });
  }
};

export const getAllOrdersAdminController = async (
  _req: UserRequest,
  res: Response
) => {
  try {
    const orders = await getAllOrdersAdminService();
    return res.status(200).json({
      success: true,
      data: orders,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error?.message || "Failed to fetch orders",
    });
  }
};

export const updateOrderStatusAdminController = async (
  req: UserRequest,
  res: Response
) => {
  try {
    const { orderStatus } = req.body;
    if (!orderStatus) {
      return res.status(400).json({
        success: false,
        message: "Order status is required",
      });
    }
    const order = await updateOrderStatusAdminService(
      String(req.params.id),
      orderStatus
    );
    return res.status(200).json({
      success: true,
      message: "Order status updated",
      data: order,
    });
  } catch (error: any) {
    return res.status(400).json({
      success: false,
      message: error?.message || "Failed to update order status",
    });
  }
};

export const getOrderInvoiceController = async (
  req: UserRequest,
  res: Response
) => {
  try {
    const html = await generateThermalInvoiceHtmlService(String(req.params.id));
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    return res.status(200).send(html);
  } catch (error: any) {
    return res.status(404).json({
      success: false,
      message: error?.message || "Invoice not found",
    });
  }
};

