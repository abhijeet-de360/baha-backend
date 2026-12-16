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
    .populate({
      path: "items.product",
      select: "name slug variants",
      populate: [
        { path: "variants.color", select: "name hexCode" },
        { path: "variants.options.size", select: "name" },
      ],
    })
    .sort({ updatedAt: -1 })
    .lean();

  return carts.map((cart: any) => ({
    ...cart,
    items: (cart.items || []).map((item: any) => {
      const p = item?.product;
      if (p && Array.isArray(p.variants) && p.variants.length > 0) {
        const matchedVariant =
          p.variants.find(
            (v: any) => item.variantId && String(v._id) === String(item.variantId)
          ) || p.variants[0];
        const matchedOption =
          matchedVariant && Array.isArray(matchedVariant.options)
            ? matchedVariant.options.find(
                (opt: any) =>
                  item.optionId && String(opt._id) === String(item.optionId)
              ) || matchedVariant.options[0]
            : null;
        return {
          ...item,
          product: {
            ...p,
            variants: matchedVariant
              ? [
                  {
                    ...matchedVariant,
                    options: matchedOption ? [matchedOption] : [],
                  },
                ]
              : [],
          },
        };
      }
      return item;
    }),
  }));
};

export const getCartService = async (userId: string) => {
  let cart = await CartModel.findOne({ user: userId })
    .populate({
      path: "items.product",
      select: "name slug variants",
      populate: [
        { path: "variants.color", select: "name hexCode" },
        { path: "variants.options.size", select: "name" },
      ],
    })
    .lean();

  if (!cart) {
    cart = (await CartModel.create({ user: userId, items: [] })).toObject();
  } else if (Array.isArray(cart.items)) {
    cart.items = cart.items.map((item: any) => {
      const p = item?.product;
      if (p && Array.isArray(p.variants) && p.variants.length > 0) {
        const matchedVariant =
          p.variants.find(
            (v: any) => item.variantId && String(v._id) === String(item.variantId)
          ) ||
          p.variants.find((v: any) =>
            Array.isArray(v.options) &&
            v.options.some(
              (opt: any) =>
                (item.optionId && String(opt._id) === String(item.optionId)) ||
                (Number(opt.discountPrice ?? opt.price) === Number(item.price) &&
                  Number(opt.price) === Number(item.mrp))
            )
          ) ||
          p.variants[0];
        const matchedOption =
          matchedVariant && Array.isArray(matchedVariant.options)
            ? matchedVariant.options.find(
                (opt: any) =>
                  (item.optionId && String(opt._id) === String(item.optionId)) ||
                  (Number(opt.discountPrice ?? opt.price) === Number(item.price) &&
                    Number(opt.price) === Number(item.mrp))
              ) || matchedVariant.options[0]
            : null;
        return {
          ...item,
          product: {
            ...p,
            variants: matchedVariant
              ? [
                  {
                    ...matchedVariant,
                    options: matchedOption ? [matchedOption] : [],
                  },
                ]
              : [],
          },
        };
      }
      return item;
    });
  }

  return cart;
};

export const addToCartService = async (
  userId: string,
  data: {
    productId: string;
    variant?: string;
    variantId?: string;
    optionId?: string;
    quantity?: number;
    price?: number;
    mrp?: number;
  }
) => {
  const { productId, variant = "", variantId, optionId, quantity = 1, price = 0, mrp = 0 } = data;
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
      variantId,
      optionId,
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
