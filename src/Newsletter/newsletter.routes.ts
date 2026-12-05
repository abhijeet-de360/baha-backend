import { Router } from "express";
import { createNewsletterController, getNewsletterListController } from "./newsletter.controller";

const newsletterRouter = Router();

newsletterRouter.post("/create", createNewsletterController);
newsletterRouter.get("/list", getNewsletterListController);

export default newsletterRouter;
