import { Router } from "express";
import {
  placeOrderController,
  verifyPaymentController,
  getMyOrdersController,
  getOrderByIdController,
  getAllOrdersAdminController,
  getOrderByIdAdminController,
  updateOrderStatusAdminController,
  getOrderInvoiceController,
} from "./order.controller";
import { getCurrentCustomer } from "../middleware/userId";
import { isAdmin } from "../middleware/isAdmin";

const orderRouter = Router();

orderRouter.post("/create", getCurrentCustomer, placeOrderController);
orderRouter.post("/verify-payment", getCurrentCustomer, verifyPaymentController);
orderRouter.get("/my-orders", getCurrentCustomer, getMyOrdersController);
orderRouter.get("/admin/list", isAdmin, getAllOrdersAdminController);
orderRouter.get("/admin/:id", isAdmin, getOrderByIdAdminController);
orderRouter.patch("/admin/status/:id", isAdmin, updateOrderStatusAdminController);
orderRouter.get("/invoice/:id", getOrderInvoiceController);
orderRouter.get("/:id", getCurrentCustomer, getOrderByIdController);

export default orderRouter;

