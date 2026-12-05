import { Router } from "express";
import { createContactUsController, getContactUsListController } from "./contactUs.controller";

const contactUsRouter = Router();

contactUsRouter.post("/create", createContactUsController);
contactUsRouter.get("/list", getContactUsListController);

export default contactUsRouter;
