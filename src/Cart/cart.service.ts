import { Cart as CartModel } from "./cart.model";

const recalculateCart = (cart: any) => {
  let subtotal = 0;
  let totalDiscount = 0;

  for (const item of cart.items) {
    const lineTotal = item.price * item.quantity;
    item.total = lineTotal;
    subtotal += lineTotal;
    if (item.mrp && item.mrp > item.price) {
      totalDiscount += (item.mrp - item.price) * item.quantity;
    }
  }

  cart.subtotal = subtotal;
  cart.totalDiscount = totalDiscount;
  cart.deliveryFee = subtotal >= 999 || subtotal === 0 ? 0 : 79;
  cart.finalTotal = Math.max(
    0,
    subtotal + cart.deliveryFee - (cart.couponDiscount || 0)
  );
};

export const getAllAbandonedCartsService = async () => {
  const carts = await CartModel.find({ "items.0": { $exists: true } })
    .populate("user", "name email phone image")
    .populate("items.product", "name slug variants")
    .sort({ updatedAt: -1 })
    .lean();
  return carts;
};

export const getCartService = async (userId: string) => {
  let cart = await CartModel.findOne({ user: userId })
    .populate("items.product", "name slug variants")
    .lean();

  if (!cart) {
    cart = (await CartModel.create({ user: userId, items: [] })).toObject();
  }

  return cart;
};

export const addToCartService = async (
  userId: string,
  data: {
    productId: string;
    variant?: string;
    quantity?: number;
    price?: number;
    mrp?: number;
  }
) => {
  const { productId, variant = "", quantity = 1, price = 0, mrp = 0 } = data;
  let cart = await CartModel.findOne({ user: userId });

  if (!cart) {
    cart = new CartModel({ user: userId, items: [] });
  }

  const existingIndex = cart.items.findIndex(
    (item) =>
      item.product.toString() === productId &&
      (item.variant || "") === variant
  );

  if (existingIndex > -1) {
    cart.items[existingIndex].quantity += quantity;
  } else {
    cart.items.push({
      product: productId as any,
      variant,
      quantity,
      price,
      mrp,
      total: price * quantity,
    });
  }

  recalculateCart(cart);
  await cart.save();

  return await CartModel.findById(cart._id)
    .populate("items.product", "name slug variants")
    .lean();
};

export const removeFromCartService = async (
  userId: string,
  data: { productId: string; variant?: string }
) => {
  const { productId, variant = "" } = data;
  const cart = await CartModel.findOne({ user: userId });
  if (!cart) throw new Error("Cart not found");

  cart.items = cart.items.filter(
    (item) =>
      !(
        item.product.toString() === productId &&
        (item.variant || "") === variant
      )
  );

  recalculateCart(cart);
  await cart.save();

  return await CartModel.findById(cart._id)
    .populate("items.product", "name slug variants")
    .lean();
};

export const incrementCartItemService = async (
  userId: string,
  data: { productId: string; variant?: string; price?: number; mrp?: number }
) => {
  const { productId, variant = "", price = 0, mrp = 0 } = data;
  let cart = await CartModel.findOne({ user: userId });
  if (!cart) {
    cart = new CartModel({ user: userId, items: [] });
  }

  const idx = cart.items.findIndex(
    (item) =>
      item.product.toString() === productId &&
      (item.variant || "") === variant
  );

  if (idx === -1) {
    cart.items.push({
      product: productId as any,
      variant,
      quantity: 1,
      price,
      mrp,
      total: price,
    });
  } else {
    cart.items[idx].quantity += 1;
  }

  recalculateCart(cart);
  await cart.save();

  return await CartModel.findById(cart._id)
    .populate("items.product", "name slug variants")
    .lean();
};

export const decrementCartItemService = async (
  userId: string,
  data: { productId: string; variant?: string }
) => {
  const { productId, variant = "" } = data;
  const cart = await CartModel.findOne({ user: userId });
  if (!cart) throw new Error("Cart not found");

  const idx = cart.items.findIndex(
    (item) =>
      item.product.toString() === productId &&
      (item.variant || "") === variant
  );
  if (idx === -1) throw new Error("Item not found in cart");

  if (cart.items[idx].quantity <= 1) {
    cart.items.splice(idx, 1);
  } else {
    cart.items[idx].quantity -= 1;
  }

  recalculateCart(cart);
  await cart.save();

  return await CartModel.findById(cart._id)
    .populate("items.product", "name slug variants")
    .lean();
};
