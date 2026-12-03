import { Router } from "express";
import {
  createHeroSliderController,
  deleteHeroSliderController,
  getAllHeroSlidersController,
  getUserHeroSlidersController,
  getHeroSliderByIdController,
  updateHeroSliderController,
} from "./heroSlider.controller";
import { isAdmin } from "../middleware/isAdmin";
import { upload } from "../utils/multer";

const heroSliderRouter = Router();

heroSliderRouter.get("/list", getAllHeroSlidersController);
heroSliderRouter.get("/user/list", getUserHeroSlidersController);

heroSliderRouter.post(
  "/create",
  isAdmin,
  upload.fields([
    { name: "image", maxCount: 1 },
    { name: "mobileImage", maxCount: 1 },
  ]),
  createHeroSliderController,
);

heroSliderRouter.patch(
  "/update/:id",
  isAdmin,
  upload.fields([
    { name: "image", maxCount: 1 },
    { name: "mobileImage", maxCount: 1 },
  ]),
  updateHeroSliderController,
);

heroSliderRouter.get("/:id", isAdmin, getHeroSliderByIdController);

heroSliderRouter.delete("/delete/:id", isAdmin, deleteHeroSliderController);

export default heroSliderRouter;
