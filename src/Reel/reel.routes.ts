import { Router } from "express";
import {
  createReelController,
  getAllReelsController,
  updateReelController,
  deleteReelController,
} from "./reel.controller";
import { upload } from "../utils/multer";

const reelRouter = Router();

reelRouter.post(
  "/create",
  upload.fields([
    { name: "thumbnail", maxCount: 1 },
    { name: "video", maxCount: 1 },
  ]),
  createReelController
);
reelRouter.get("/list", getAllReelsController);
reelRouter.get("/user/list", getAllReelsController);
reelRouter.put(
  "/update/:id",
  upload.fields([
    { name: "thumbnail", maxCount: 1 },
    { name: "video", maxCount: 1 },
  ]),
  updateReelController
);
reelRouter.delete("/delete/:id", deleteReelController);

export default reelRouter;
