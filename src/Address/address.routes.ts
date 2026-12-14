import { Router } from "express";
import {
  createAddressController,
  deleteAddressController,
  getUserAddressesController,
  updateAddressController,
} from "./address.controller";
import { getCurrentCustomer } from "../middleware/userId";

const addressRouter = Router();

addressRouter.get("/", getCurrentCustomer, getUserAddressesController);
addressRouter.post("/create", getCurrentCustomer, createAddressController);
addressRouter.put("/:id", getCurrentCustomer, updateAddressController);
addressRouter.delete("/:id", getCurrentCustomer, deleteAddressController);

export default addressRouter;

