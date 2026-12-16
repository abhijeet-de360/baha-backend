import crypto from "crypto";
import Razorpay from "razorpay";
import { Order as OrderModel, type IShippingAddress } from "./order.model";
import { Cart as CartModel } from "../Cart/cart.model";
import UserModel from "../User/user.model";
import { Coupon as CouponModel } from "../Coupon/coupon.model";
import { getUserSettingsService } from "../Settings/settings.service";

export interface PlaceOrderInput {
  shippingAddress: IShippingAddress;
  paymentMethod?:
    | "upi"
    | "creditCard"
    | "netBanking"
    | "cashOnDelivery"
    | "cod"
    | "online"
    | "card"
    | "wallet";
  couponCode?: string;
}

export const placeOrderService = async (
  userId: string,
  payload: PlaceOrderInput
) => {
  const { shippingAddress, paymentMethod = "cashOnDelivery", couponCode } = payload;

  if (
    !shippingAddress ||
    !shippingAddress.name ||
    !shippingAddress.phone ||
    !shippingAddress.addressLine1 ||
    !shippingAddress.city ||
    !shippingAddress.state ||
    !shippingAddress.pinCode
  ) {
    throw new Error("Complete shipping address is required");
  }

  const cart = await CartModel.findOne({ user: userId });
  if (!cart || !cart.items || cart.items.length === 0) {
    throw new Error("Your cart is empty");
  }

  const user = await UserModel.findById(userId).lean();

  const subtotal = cart.items.reduce(
    (sum: number, item: any) =>
      sum + (Number(item.price) || 0) * (Number(item.quantity) || 1),
    0
  );

  const deliveryFee = subtotal >= 499 || subtotal === 0 ? 0 : 79;
  const isCod = paymentMethod === "cashOnDelivery" || paymentMethod === "cod";
  const codFee = isCod ? 49 : 0;

  let couponDiscount = 0;
  let appliedCode = "";

  if (couponCode && couponCode.trim()) {
    const normalizedCode = couponCode.trim().toUpperCase();
    const coupon = await CouponModel.findOne({
      code: normalizedCode,
      status: "active",
    });

    if (coupon) {
      if (coupon.minOrderSpend > 0 && subtotal < coupon.minOrderSpend) {
        throw new Error(
          `Minimum order of ₹${coupon.minOrderSpend} required for ${coupon.code}`
        );
      }
      if (coupon.discountType === "percentage") {
        couponDiscount = Math.round((subtotal * coupon.discountValue) / 100);
        if (coupon.maxCapDiscount && coupon.maxCapDiscount > 0) {
          couponDiscount = Math.min(couponDiscount, coupon.maxCapDiscount);
        }
      } else if (coupon.discountType === "fixed") {
        couponDiscount = coupon.discountValue;
      } else if (coupon.discountType === "freeShipping") {
        couponDiscount = deliveryFee;
      }
      appliedCode = coupon.code;
    }
  }

  const totalAmount = Math.max(0, subtotal - couponDiscount + deliveryFee + codFee);
  const orderNumber = `BH-${Date.now().toString().slice(-6)}${Math.floor(
    100 + Math.random() * 900
  )}`;

  const settingsDoc = await getUserSettingsService();
  const paymentInfo = (settingsDoc as any)?.paymentInfo || {};
  const partialCodEnabled = Boolean(paymentInfo?.partialCodEnabled);
  const partialCodType = paymentInfo?.partialCodType || "percentage";
  const partialCodValue = Number(paymentInfo?.partialCodValue ?? 0);

  const payableNowAmount = !isCod
    ? totalAmount
    : partialCodEnabled && partialCodValue > 0
    ? partialCodType === "percentage"
      ? Math.round((totalAmount * partialCodValue) / 100)
      : Math.min(totalAmount, partialCodValue)
    : 0;

  let razorpayOrder: any = null;
  const razorpayKey = process.env.BH_RAZORPAY_KEY_ID || "";
  const razorpaySecret = process.env.BH_RAZORPAY_KEY_SECRET || "";

  if (payableNowAmount > 0 && razorpayKey && razorpaySecret) {
    const razorpay = new Razorpay({
      key_id: razorpayKey,
      key_secret: razorpaySecret,
    });
    razorpayOrder = await razorpay.orders.create({
      amount: Math.round(payableNowAmount * 100),
      currency: "INR",
      receipt: orderNumber,
    });
  }

  const order = await OrderModel.create({
    orderNumber,
    user: userId,
    customerName: user?.name || shippingAddress.name,
    customerEmail: user?.email || "customer@bahakids.com",
    customerPhone: user?.phone || shippingAddress.phone,
    shippingAddress,
    items: cart.items.map((item: any) => ({
      product: item.product,
      quantity: item.quantity,
      variantId: item.variantId,
      optionId: item.optionId,
    })),
    subtotal,
    deliveryFee: deliveryFee + codFee,
    couponCode: appliedCode,
    couponDiscount,
    totalAmount,
    paymentMethod,
    paymentStatus: "pending",
    orderStatus: isCod && payableNowAmount === 0 ? "confirmed" : "processing",
    razorpayOrderId: razorpayOrder?.id || "",
  });

  // Clear user's cart immediately for pure COD; for Razorpay, cleared on verify-payment
  if (!razorpayOrder) {
    cart.items = [];
    await cart.save();
    await UserModel.findByIdAndUpdate(userId, {
      $inc: { totalOrders: 1, totalSpent: totalAmount },
    });
  }

  return {
    order,
    razorpayOrder,
    razorpayKey,
  };
};

export const verifyRazorpayPaymentService = async (
  userId: string,
  payload: {
    orderId: string;
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }
) => {
  const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = payload;
  const secret = process.env.BH_RAZORPAY_KEY_SECRET || "";
  const expectedSignature = crypto
    .createHmac("sha256", secret)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest("hex");

  if (expectedSignature !== razorpay_signature) {
    throw new Error("Invalid payment signature");
  }

  const order = await OrderModel.findOneAndUpdate(
    { _id: orderId, user: userId },
    {
      paymentStatus: "paid",
      orderStatus: "confirmed",
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      razorpaySignature: razorpay_signature,
      transactionId: razorpay_payment_id,
    },
    { new: true }
  );

  if (!order) {
    throw new Error("Order not found");
  }

  await CartModel.findOneAndUpdate({ user: userId }, { items: [] });
  await UserModel.findByIdAndUpdate(userId, {
    $inc: { totalOrders: 1, totalSpent: Number(order.totalAmount ?? 0) },
  });

  return order;
};

export const getMyOrdersService = async (userId: string) => {
  return await OrderModel.find({ user: userId })
    .populate({
      path: "items.product",
      select: "name slug variants",
      populate: [
        { path: "variants.color", select: "name hexCode" },
        { path: "variants.options.size", select: "name" },
      ],
    })
    .sort({ createdAt: -1 })
    .lean();
};

export const getOrderByIdService = async (userId: string, orderId: string) => {
  const isObjectId = /^[a-fA-F0-9]{24}$/.test(orderId);
  const query = isObjectId
    ? { _id: orderId, user: userId }
    : { orderNumber: orderId, user: userId };
  const order = await OrderModel.findOne(query)
    .populate({
      path: "items.product",
      select: "name slug variants",
      populate: [
        { path: "variants.color", select: "name hexCode" },
        { path: "variants.options.size", select: "name" },
      ],
    })
    .lean();
  if (!order) {
    throw new Error("Order not found");
  }
  if (Array.isArray((order as any).items)) {
    (order as any).items = (order as any).items.map((item: any) => {
      const p = item?.product;
      if (p && Array.isArray(p.variants) && p.variants.length > 0) {
        const matchedVariant =
          p.variants.find(
            (v: any) => item.variantId && String(v._id) === String(item.variantId)
          ) || p.variants[0];
        if (matchedVariant && Array.isArray(matchedVariant.options)) {
          const matchedOption =
            matchedVariant.options.find(
              (opt: any) => item.optionId && String(opt._id) === String(item.optionId)
            ) || matchedVariant.options[0];
          return {
            ...item,
            product: {
              ...p,
              variants: [
                {
                  ...matchedVariant,
                  options: matchedOption ? [matchedOption] : [],
                },
              ],
            },
          };
        }
        return {
          ...item,
          product: {
            ...p,
            variants: matchedVariant ? [matchedVariant] : [],
          },
        };
      }
      return item;
    });
  }
  return order;
};

export const getAllOrdersAdminService = async (limit = 20, offset = 0) => {
  const orders = await OrderModel.find()
    .populate("user", "name email phone")
    .populate({
      path: "items.product",
      select: "name slug variants",
      populate: [
        { path: "variants.color", select: "name hexCode" },
        { path: "variants.options.size", select: "name" },
      ],
    })
    .sort({ createdAt: -1 })
    .skip(offset)
    .limit(limit)
    .lean();

  const [agg] = await OrderModel.aggregate([
    {
      $group: {
        _id: null,
        totalOrders: { $sum: 1 },
        totalRevenue: {
          $sum: {
            $cond: [{ $eq: ["$paymentStatus", "paid"] }, "$totalAmount", 0],
          },
        },
        activeOrders: {
          $sum: {
            $cond: [
              { $in: ["$orderStatus", ["pending", "processing", "shipped"]] },
              1,
              0,
            ],
          },
        },
        deliveredOrders: {
          $sum: {
            $cond: [{ $eq: ["$orderStatus", "delivered"] }, 1, 0],
          },
        },
      },
    },
  ]);

  const metrics = {
    totalRevenue: Number(agg?.totalRevenue ?? 0),
    totalOrders: Number(agg?.totalOrders ?? 0),
    activeOrders: Number(agg?.activeOrders ?? 0),
    deliveredOrders: Number(agg?.deliveredOrders ?? 0),
  };

  return { orders, metrics };
};

export const getOrderByIdAdminService = async (orderId: string) => {
  const isObjectId = /^[a-fA-F0-9]{24}$/.test(orderId);
  const query = isObjectId ? { _id: orderId } : { orderNumber: orderId };
  const order = await OrderModel.findOne(query)
    .populate("user", "name email phone image")
    .populate({
      path: "items.product",
      select: "name slug variants",
      populate: [
        { path: "variants.color", select: "name hexCode" },
        { path: "variants.options.size", select: "name" },
      ],
    })
    .lean();
  if (!order) {
    throw new Error("Order not found");
  }
  if (Array.isArray((order as any).items)) {
    (order as any).items = (order as any).items.map((item: any) => {
      const p = item?.product;
      if (p && Array.isArray(p.variants) && p.variants.length > 0) {
        const matchedVariant =
          p.variants.find(
            (v: any) => item.variantId && String(v._id) === String(item.variantId)
          ) || p.variants[0];
        if (matchedVariant && Array.isArray(matchedVariant.options)) {
          const matchedOption =
            matchedVariant.options.find(
              (opt: any) => item.optionId && String(opt._id) === String(item.optionId)
            ) || matchedVariant.options[0];
          return {
            ...item,
            product: {
              ...p,
              variants: [
                {
                  ...matchedVariant,
                  options: matchedOption ? [matchedOption] : [],
                },
              ],
            },
          };
        }
        return {
          ...item,
          product: {
            ...p,
            variants: matchedVariant ? [matchedVariant] : [],
          },
        };
      }
      return item;
    });
  }
  return order;
};

export const updateOrderStatusAdminService = async (
  orderId: string,
  orderStatus: string
) => {
  const updated = await OrderModel.findByIdAndUpdate(
    orderId,
    {
      orderStatus,
      ...(orderStatus === "delivered" ? { deliveredAt: new Date() } : {}),
      ...(orderStatus === "cancelled" ? { cancelledAt: new Date() } : {}),
    },
    { new: true }
  );
  if (!updated) {
    throw new Error("Order not found");
  }
  return updated;
};

export const generateThermalInvoiceHtmlService = async (orderId: string) => {
  const isObjectId = /^[a-fA-F0-9]{24}$/.test(orderId);
  const query = isObjectId ? { _id: orderId } : { orderNumber: orderId };
  const order: any = await OrderModel.findOne(query)
    .populate("items.product", "name variants")
    .lean();

  if (!order) {
    throw new Error("Order not found");
  }

  const addr = order.shippingAddress || {};
  const createdDate = order.createdAt
    ? new Date(order.createdAt).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "";

  const deliveryFee = Number(order.deliveryFee ?? 0);
  const couponDiscount = Number(order.couponDiscount ?? 0);
  let totalGross = 0;
  let totalDiscount = 0;
  let totalTaxable = 0;
  let totalCgst = 0;
  let totalSgst = 0;

  const itemRows = (order.items || [])
    .map((item: any) => {
      const p = item?.product || {};
      const firstOpt = p?.variants?.[0]?.options?.[0];
      const mrp = Number(firstOpt?.price ?? firstOpt?.discountPrice ?? 0);
      const unitPrice = Number(firstOpt?.discountPrice ?? firstOpt?.price ?? 0);
      const qty = Number(item?.quantity ?? 1);
      const gross = mrp * qty;
      const itemDisc = Math.max(0, (mrp - unitPrice) * qty);
      const lineTotal = unitPrice * qty;
      const taxable = lineTotal / 1.05;
      const gst = lineTotal - taxable;
      const cgst = gst / 2;
      const sgst = gst / 2;

      totalGross += gross;
      totalDiscount += itemDisc;
      totalTaxable += taxable;
      totalCgst += cgst;
      totalSgst += sgst;

      return `
        <tr>
          <td colspan="9" class="item-title">
            <strong>${p?.name || "Item"}</strong>
            <div class="hsn">SKU: ${firstOpt?.sku || "-"}, 2.5% CGST, 2.5% SGST/UGST</div>
          </td>
        </tr>
        <tr class="item-nums">
          <td>${qty}</td>
          <td class="num">Rs ${gross.toFixed(2)}</td>
          <td class="num">Rs ${itemDisc.toFixed(2)}</td>
          <td class="num">Rs 0.00</td>
          <td class="num">Rs ${taxable.toFixed(2)}</td>
          <td class="num">Rs ${cgst.toFixed(2)}</td>
          <td class="num">Rs ${sgst.toFixed(2)}</td>
          <td class="num"></td>
          <td class="num">Rs ${lineTotal.toFixed(2)}</td>
        </tr>
      `;
    })
    .join("");

  const grandTotal = Number(order.totalAmount ?? 0);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Tax Invoice #${order.orderNumber}</title>
  <style>
    @page { size: A4; margin: 12mm; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      width: 100%;
      max-width: 210mm;
      margin: 0 auto;
      padding: 10mm;
      font-family: Georgia, 'Times New Roman', Times, serif;
      font-size: 11px;
      line-height: 1.45;
      color: #111;
      background: #fff;
    }
    .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 14px; }
    .title { font-size: 20px; font-weight: 700; }
    .barcode-box { text-align: center; font-family: 'Courier New', monospace; font-size: 10px; }
    .barcode-bars { height: 34px; width: 170px; background: repeating-linear-gradient(90deg, #000 0 2px, #fff 2px 4px, #000 4px 7px, #fff 7px 9px); margin-bottom: 2px; }
    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 10px; }
    .right { text-align: right; }
    .section { border-top: 1px solid #bbb; padding-top: 8px; margin-top: 8px; }
    table { width: 100%; border-collapse: collapse; margin-top: 10px; border-top: 1.5px solid #222; border-bottom: 1.5px solid #222; }
    th { text-align: left; font-size: 10px; font-weight: 700; border-bottom: 1px solid #222; padding: 6px 4px; }
    th.num, td.num { text-align: right; white-space: nowrap; }
    td { padding: 4px; font-size: 10px; vertical-align: top; }
    .item-title { padding-top: 8px; font-size: 10.5px; }
    .hsn { font-size: 9.5px; color: #333; margin-top: 2px; }
    .item-nums td { padding-bottom: 8px; border-bottom: 1px solid #ddd; }
    .total-row td { font-weight: 700; padding: 7px 4px; border-top: 1px solid #222; font-size: 10.5px; }
    .sign-area { display: flex; justify-content: space-between; align-items: flex-end; margin-top: 24px; padding-bottom: 14px; border-bottom: 1px solid #bbb; }
    .sign-line { width: 140px; border-top: 1px solid #555; margin-top: 34px; padding-top: 4px; font-size: 10px; }
    .footer-note { margin-top: 12px; font-size: 9.5px; color: #444; display: flex; justify-content: space-between; align-items: center; }
    @media print { .no-print { display: none; } }
  </style>
</head>
<body>
  <div class="header">
    <div class="title">Tax Invoice</div>
    <div class="barcode-box">
      <div class="barcode-bars"></div>
      <div>${order.orderNumber}</div>
    </div>
  </div>

  <div class="grid-2">
    <div>
      <p><strong>Invoice Number:</strong> INV-${order.orderNumber}</p>
      <p><strong>Order Number:</strong> ${order.orderNumber}</p>
      <p><strong>Nature of Transaction:</strong> Intra-State</p>
      <p><strong>Place of Supply:</strong> ${(addr.state || "INDIA").toUpperCase()}</p>
    </div>
    <div class="right">
      <p><strong>Payment:</strong> ${String(order.paymentMethod || "").toUpperCase()} (${String(order.paymentStatus || "").toUpperCase()})</p>
      <p><strong>Invoice Date:</strong> ${createdDate}</p>
      <p><strong>Order Date:</strong> ${createdDate}</p>
      <p><strong>Nature of Supply:</strong> Goods</p>
    </div>
  </div>

  <div class="section grid-2">
    <div>
      <p><strong>Bill to / Ship to:</strong></p>
      <p><strong>${addr.name || order.customerName || "Customer"}</strong></p>
      <p>${[addr.addressLine1, addr.addressLine2, addr.city, addr.state].filter(Boolean).join(", ")}${addr.pinCode ? " - " + addr.pinCode : ""}</p>
      <p>Phone: ${addr.phone || order.customerPhone || ""}</p>
    </div>
    <div class="right">
      <p><strong>Customer Type:</strong> Unregistered</p>
    </div>
  </div>

  <div class="section grid-2">
    <div>
      <p><strong>Bill From:</strong></p>
      <p>Baha Kids Retail Pvt Ltd</p>
      <p>New Delhi, India</p>
    </div>
    <div>
      <p><strong>Ship From:</strong></p>
      <p>Baha Kids Fulfillment Center</p>
      <p>New Delhi, India</p>
    </div>
  </div>

  <table>
    <thead>
      <tr>
        <th>Qty</th>
        <th class="num">Gross Amount</th>
        <th class="num">Discount</th>
        <th class="num">Other Charges</th>
        <th class="num">Taxable Amount</th>
        <th class="num">CGST</th>
        <th class="num">SGST/UGST</th>
        <th class="num">IGST</th>
        <th class="num">Total Amount</th>
      </tr>
    </thead>
    <tbody>
      ${itemRows}
      <tr class="total-row">
        <td>TOTAL</td>
        <td class="num">Rs ${totalGross.toFixed(2)}</td>
        <td class="num">Rs ${(totalDiscount + couponDiscount).toFixed(2)}</td>
        <td class="num">Rs ${deliveryFee.toFixed(2)}</td>
        <td class="num">Rs ${totalTaxable.toFixed(2)}</td>
        <td class="num">Rs ${totalCgst.toFixed(2)}</td>
        <td class="num">Rs ${totalSgst.toFixed(2)}</td>
        <td class="num"></td>
        <td class="num">Rs ${grandTotal.toFixed(2)}</td>
      </tr>
    </tbody>
  </table>

  <div class="sign-area">
    <div>
      <p><strong>Baha Kids Retail Pvt Ltd</strong></p>
      <div class="sign-line">Authorized Signatory</div>
    </div>
    <div class="right">
      <p style="font-size: 10px; color: #555;">Thank you for shopping with Baha Kids</p>
    </div>
  </div>

  <div class="footer-note">
    <span>If you have any questions, contact Baha Kids support via your Orders page.</span>
    <strong>BAHA KIDS</strong>
  </div>
</body>
</html>`;
};
