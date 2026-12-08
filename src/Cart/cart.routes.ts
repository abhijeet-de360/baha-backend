import { Router } from "express";
import {
  getCartController,
  addToCartController,
  updateCartItemController,
  removeFromCartController,
  incrementCartItemController,
  decrementCartItemController,
} from "./cart.controller";
import { getCurrentCustomer } from "../middleware/userId";

const cartRouter = Router();

cartRouter.get("/", getCurrentCustomer, getCartController);
cartRouter.post("/add", getCurrentCustomer, addToCartController);
cartRouter.put("/update", getCurrentCustomer, updateCartItemController);
cartRouter.put("/increment", getCurrentCustomer, incrementCartItemController);
cartRouter.put("/decrement", getCurrentCustomer, decrementCartItemController);
cartRouter.delete("/remove", getCurrentCustomer, removeFromCartController);

export default cartRouter;
