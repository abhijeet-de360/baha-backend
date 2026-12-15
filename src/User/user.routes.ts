import { Router } from "express";
import {
    loginUserController,
    getMyProfileController,
    updateProfileController,
    sendOtpController,
    verifyOtpController,
    getAllUsersAdminController,
    getUserDetailsByIdAdminController,
} from "./user.controller";
import { getCurrentCustomer } from "../middleware/userId";
import { isAdmin } from "../middleware/isAdmin";
import { upload } from "../utils/multer";

const userRouter = Router();

userRouter.post("/login", loginUserController);
userRouter.post("/send-otp", sendOtpController);
userRouter.post("/verify-otp", verifyOtpController);
userRouter.get("/admin/list", isAdmin, getAllUsersAdminController);
userRouter.get("/admin/:id", isAdmin, getUserDetailsByIdAdminController);
userRouter.get("/profile", getCurrentCustomer, getMyProfileController);
userRouter.put(
    "/profile",
    getCurrentCustomer,
    upload.single("image"),
    updateProfileController
);

export default userRouter;
