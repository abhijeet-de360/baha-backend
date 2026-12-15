import { Router } from "express";
import {
  getCartController,
  addToCartController,
  updateCartItemController,
  removeFromCartController,
  incrementCartItemController,
  decrementCartItemController,
  getAllAbandonedCartsController,
} from "./cart.controller";
import { getCurrentCustomer } from "../middleware/userId";
import { isAdmin } from "../middleware/isAdmin";

const cartRouter = Router();

cartRouter.get("/", getCurrentCustomer, getCartController);
cartRouter.get("/abandoned", isAdmin, getAllAbandonedCartsController);
cartRouter.post("/add", getCurrentCustomer, addToCartController);
cartRouter.put("/update", getCurrentCustomer, updateCartItemController);
cartRouter.put("/increment", getCurrentCustomer, incrementCartItemController);
cartRouter.put("/decrement", getCurrentCustomer, decrementCartItemController);
cartRouter.delete("/remove", getCurrentCustomer, removeFromCartController);

export default cartRouter;
