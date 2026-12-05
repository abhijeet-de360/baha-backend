import { Router } from "express";
import {
  getHomePageBuilderController,
  updateHomePageBuilderController,
  getUserHomePageBuilderController,
} from "./homePageBuilder.controller";

const homePageBuilderRouter = Router();

homePageBuilderRouter.get("/get", getHomePageBuilderController);
homePageBuilderRouter.put("/update", updateHomePageBuilderController);
homePageBuilderRouter.get("/user", getUserHomePageBuilderController);

export default homePageBuilderRouter;
