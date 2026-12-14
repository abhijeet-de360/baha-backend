import { Router } from "express";
import {
  createKidProfileController,
  getKidProfilesController,
  updateKidProfileController,
  deleteKidProfileController,
} from "./kidsProfile.controller";
import { getCurrentCustomer } from "../middleware/userId";
import { upload } from "../utils/multer";

const kidsProfileRouter = Router();

kidsProfileRouter.post(
  "/create",
  getCurrentCustomer,
  upload.single("avatar"),
  createKidProfileController
);
kidsProfileRouter.get("/list", getCurrentCustomer, getKidProfilesController);
kidsProfileRouter.put(
  "/update/:id",
  getCurrentCustomer,
  upload.single("avatar"),
  updateKidProfileController
);
kidsProfileRouter.delete(
  "/delete/:id",
  getCurrentCustomer,
  deleteKidProfileController
);

export default kidsProfileRouter;
