import mongoose from "mongoose";
import WishlistModel from "./wishlist.model";

export const getWishlistService = async (userId: string) => {
  let wishlist = await WishlistModel.findOne({ user: userId }).populate({
    path: "products",
    populate: [
      { path: "category", select: "name slug" },
      { path: "subCategory", select: "name slug" },
    ],
  });

  if (!wishlist) {
    wishlist = await WishlistModel.create({ user: userId, products: [] });
  }

  return wishlist;
};

export const toggleWishlistService = async (
  userId: string,
  productId: string
) => {
  if (!mongoose.Types.ObjectId.isValid(productId)) {
    throw new Error("Invalid product ID");
  }

  let wishlist = await WishlistModel.findOne({ user: userId });
  if (!wishlist) {
    wishlist = await WishlistModel.create({ user: userId, products: [] });
  }

  const exists = wishlist.products.some(
    (id) => id.toString() === productId.toString()
  );

  if (exists) {
    wishlist.products = wishlist.products.filter(
      (id) => id.toString() !== productId.toString()
    );
  } else {
    wishlist.products.push(new mongoose.Types.ObjectId(productId));
  }

  await wishlist.save();

  const populated = await WishlistModel.findById(wishlist._id).populate({
    path: "products",
    populate: [
      { path: "category", select: "name slug" },
      { path: "subCategory", select: "name slug" },
    ],
  });

  return {
    wishlist: populated,
    added: !exists,
  };
};

export const removeFromWishlistService = async (
  userId: string,
  productId: string
) => {
  const wishlist = await WishlistModel.findOneAndUpdate(
    { user: userId },
    { $pull: { products: productId } },
    { new: true }
  ).populate({
    path: "products",
    populate: [
      { path: "category", select: "name slug" },
      { path: "subCategory", select: "name slug" },
    ],
  });

  return wishlist;
};

