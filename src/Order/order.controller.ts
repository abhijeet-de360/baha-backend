import { Response } from "express";
import PDFDocument from "pdfkit";
import { UserRequest } from "../middleware/userId";
import {
  placeOrderService,
  verifyRazorpayPaymentService,
  getMyOrdersService,
  getOrderByIdService,
  getAllOrdersAdminService,
  getOrderByIdAdminService,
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
  req: UserRequest,
  res: Response
) => {
  try {
    const limit = Number(req.query.limit ?? 20);
    const offset = Number(req.query.offset ?? 0);
    const { orders, metrics } = await getAllOrdersAdminService(limit, offset);
    return res.status(200).json({
      success: true,
      data: orders,
      metrics,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error?.message || "Failed to fetch orders",
    });
  }
};

export const getOrderByIdAdminController = async (
  req: UserRequest,
  res: Response
) => {
  try {
    const order = await getOrderByIdAdminService(String(req.params.id));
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
    const order: any = await getOrderByIdAdminService(String(req.params.id));
    const orderNum = order.orderNumber || String(order._id);
    const doc = new PDFDocument({ size: "A4", margin: 40 });

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=invoice-${orderNum}.pdf`
    );
    doc.pipe(res);

    // Header
    doc.fontSize(20).font("Helvetica-Bold").text("BAHA KIDS CLOTHING", { align: "left" });
    doc.fontSize(10).font("Helvetica").fillColor("#555555").text("Tax Invoice / Official Sales Receipt");
    doc.moveDown(0.5);

    doc
      .fontSize(10)
      .fillColor("#000000")
      .text(`Invoice / Order #: ${orderNum}`, { align: "right" })
      .text(
        `Order Date: ${new Date(order.createdAt || Date.now()).toLocaleDateString("en-IN")}`,
        { align: "right" }
      )
      .text(
        `Payment: ${(order.paymentMethod || "online").toUpperCase()} (${(order.paymentStatus || "pending").toUpperCase()})`,
        { align: "right" }
      );

    doc.moveDown(1);
    doc.moveTo(40, doc.y).lineTo(555, doc.y).stroke("#dddddd");
    doc.moveDown(0.8);

    // Bill To / Ship To
    const addr = order.shippingAddress || {};
    const custName = order.customerName || order.user?.name || addr.name || "Customer";
    const custEmail = order.customerEmail || order.user?.email || "";
    const custPhone = order.customerPhone || order.user?.phone || addr.phone || "";

    doc.fontSize(10).font("Helvetica-Bold").text("Billed & Shipped To:");
    doc.font("Helvetica").text(custName);
    if (custEmail) doc.text(custEmail);
    if (custPhone) doc.text(`Phone: ${custPhone}`);
    const street = [addr.addressLine1, addr.addressLine2].filter(Boolean).join(", ");
    if (street) doc.text(street);
    const cityLine = [addr.city, addr.state].filter(Boolean).join(", ");
    if (cityLine || addr.pinCode) {
      doc.text(`${cityLine}${addr.pinCode ? ` - ${addr.pinCode}` : ""}`);
    }

    doc.moveDown(1.2);

    // Table Header
    const tableTop = doc.y;
    doc.fontSize(9).font("Helvetica-Bold");
    doc.text("ITEM", 40, tableTop, { width: 260 });
    doc.text("QTY", 310, tableTop, { width: 50, align: "center" });
    doc.text("RATE", 370, tableTop, { width: 85, align: "right" });
    doc.text("AMOUNT", 465, tableTop, { width: 90, align: "right" });
    doc.moveDown(0.4);
    doc.moveTo(40, doc.y).lineTo(555, doc.y).stroke("#cccccc");
    doc.moveDown(0.5);

    // Table Rows
    doc.font("Helvetica").fontSize(9);
    for (const item of order.items || []) {
      const p = item.product || {};
      const variants = Array.isArray(p?.variants) ? p.variants : [];
      const matchedVariant =
        variants.find((v: any) => String(v._id) === String(item.variantId)) || variants[0];
      const options = Array.isArray(matchedVariant?.options) ? matchedVariant.options : [];
      const matchedOption =
        options.find((opt: any) => String(opt._id) === String(item.optionId)) || options[0];
      const name = p.name || item.name || "Product";
      const size = matchedOption?.size?.name || "Free Size";
      const color = matchedVariant?.color?.name || "";
      const sku = matchedOption?.sku || "";
      const qty = Number(item.quantity ?? 1);
      const unitPrice = Number(
        item.unitPrice ?? item.price ?? matchedOption?.discountPrice ?? matchedOption?.price ?? 0
      );

      const y = doc.y;
      const desc = `${name}${color ? ` (${color}, ${size})` : ` (${size})`}${sku ? ` | SKU: ${sku}` : ""}`;
      doc.text(desc, 40, y, { width: 260 });
      doc.text(String(qty), 310, y, { width: 50, align: "center" });
      doc.text(`Rs. ${unitPrice.toFixed(2)}`, 370, y, { width: 85, align: "right" });
      doc.text(`Rs. ${(unitPrice * qty).toFixed(2)}`, 465, y, { width: 90, align: "right" });
      doc.moveDown(0.6);
    }

    doc.moveDown(0.5);
    doc.moveTo(40, doc.y).lineTo(555, doc.y).stroke("#dddddd");
    doc.moveDown(0.8);

    // Totals
    const subtotal = Number(order.subtotal ?? 0);
    const deliveryFee = Number(order.deliveryFee ?? 0);
    const discount = Number(order.couponDiscount ?? 0);
    const total = Number(order.totalAmount ?? 0);

    doc.fontSize(10).font("Helvetica");
    doc.text(`Subtotal: Rs. ${subtotal.toFixed(2)}`, { align: "right" });
    doc.text(`Shipping: Rs. ${deliveryFee.toFixed(2)}`, { align: "right" });
    if (discount > 0) {
      doc.text(`Discount: -Rs. ${discount.toFixed(2)}`, { align: "right" });
    }
    doc.moveDown(0.3);
    doc.fontSize(12).font("Helvetica-Bold").text(`Grand Total: Rs. ${total.toFixed(2)}`, { align: "right" });

    doc.end();
  } catch (error: any) {
    return res.status(404).json({
      success: false,
      message: error?.message || "Invoice not found",
    });
  }
};

