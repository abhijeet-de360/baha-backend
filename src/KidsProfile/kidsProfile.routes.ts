import { Router } from "express";
import {
  createKidProfileController,
  getKidProfilesController,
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
kidsProfileRouter.delete(
  "/delete/:id",
  getCurrentCustomer,
  deleteKidProfileController
);

export default kidsProfileRouter;
