import bcrypt from "bcryptjs";
import NodeCache from "node-cache";
import User from "./user.model";

const otpCache = new NodeCache({ stdTTL: 300 });
import { generateJWTToken } from "../utils/jwtToken";
import { uploadToBunny, deletefromBunny } from "../utils/bunnyUploader";

export const registerUserService = async (data: {
  name: string;
  email?: string;
  phone: string;
  password: string;
}) => {
  const { name, email, phone, password } = data;

  const existing = await User.findOne({
    $or: [{ phone }, ...(email ? [{ email }] : [])],
    status: { $ne: "deleted" },
  });

  if (existing) {
    throw new Error("User with this phone or email already exists");
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await User.create({
    name,
    email,
    phone,
    password: hashedPassword,
  });

  const token = generateJWTToken({ _id: user._id.toString(), type: "user" });
  const userObj = user.toObject();
  delete (userObj as any).password;

  return { user: userObj, token };
};

export const loginUserService = async (data: {
  email?: string;
  phone?: string;
  password: string;
}) => {
  const { email, phone, password } = data;

  const user = await User.findOne({
    $or: [...(email ? [{ email }] : []), ...(phone ? [{ phone }] : [])],
    status: "active",
  });

  if (!user) {
    throw new Error("Invalid credentials");
  }

  const isMatch = await bcrypt.compare(password, user.password || "");
  if (!isMatch) {
    throw new Error("Invalid credentials");
  }

  const token = generateJWTToken({ _id: user._id.toString(), type: "user" });
  const userObj = user.toObject();
  delete (userObj as any).password;

  return { user: userObj, token };
};

export const getMyProfileService = async (userId: string) => {
  const user = await User.findById(userId).select("-password").lean();
  if (!user) {
    throw new Error("User not found");
  }
  return user;
};

export const updateProfileService = async (
  userId: string,
  data: { name?: string; email?: string; phone?: string },
  file?: Express.Multer.File
) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new Error("User not found");
  }

  const updateData: any = {};
  if (data.name !== undefined) updateData.name = data.name;
  if (data.email !== undefined) updateData.email = data.email;
  if (data.phone !== undefined) updateData.phone = data.phone;

  if (file) {
    const uploaded = await uploadToBunny(file.path, file.filename, "users");
    if (uploaded) {
      if (user.imageFileId) {
        await deletefromBunny(user.imageFileId, "users").catch(() => {});
      }
      updateData.image = uploaded.url;
      updateData.imageFileId = uploaded.fileName;
    }
  }

  const updated = await User.findByIdAndUpdate(
    userId,
    { $set: updateData },
    { new: true }
  )
    .select("-password")
    .lean();

  return updated;
};

export const sendOtpService = async (phone: string) => {
  const otp = "123456";
  otpCache.set(`otp_${phone}`, otp);
  return { phone, message: "OTP sent successfully" };
};

export const verifyOtpService = async (phone: string, otp: string) => {
  const cachedOtp = otpCache.get<string>(`otp_${phone}`);
  if (!cachedOtp || cachedOtp !== otp) {
    throw new Error("Invalid or expired OTP");
  }

  otpCache.del(`otp_${phone}`);

  let user = await User.findOne({ phone, status: { $ne: "deleted" } });
  if (!user) {
    user = await User.create({
      name: "",
      phone,
    });
  }

  const token = generateJWTToken({ _id: user._id.toString(), type: "user" });
  const userObj = user.toObject();
  delete (userObj as any).password;

  return { user: userObj, token };
};
