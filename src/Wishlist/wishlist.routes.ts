import { Router } from "express";
import {
  getWishlistController,
  toggleWishlistController,
  removeFromWishlistController,
} from "./wishlist.controller";
import { getCurrentCustomer } from "../middleware/userId";

const wishlistRouter = Router();

wishlistRouter.get("/", getCurrentCustomer, getWishlistController);
wishlistRouter.post("/toggle", getCurrentCustomer, toggleWishlistController);
wishlistRouter.delete(
  "/remove/:productId",
  getCurrentCustomer,
  removeFromWishlistController
);

export default wishlistRouter;

