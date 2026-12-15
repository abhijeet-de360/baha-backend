import bcrypt from "bcryptjs";
import NodeCache from "node-cache";
import User from "./user.model";
import { Address } from "../Address/address.model";
import KidsProfileModel from "../KidsProfile/kidsProfile.model";
import { Order } from "../Order/order.model";

const otpCache = new NodeCache({ stdTTL: 300 });
import { generateJWTToken } from "../utils/jwtToken";
import { uploadToBunny, deletefromBunny } from "../utils/bunnyUploader";

export const getAllUsersAdminService = async (params?: {
  keyword?: string;
  sort?: string;
  limit?: number;
  offset?: number;
}) => {
  const keyword = (params?.keyword || "").trim();
  const sort = params?.sort || "highest_spent";
  const limit = Math.max(1, Number(params?.limit) || 10);
  const offset = Math.max(0, Number(params?.offset) || 0);

  const filter: Record<string, any> = { status: { $ne: "deleted" } };
  if (keyword) {
    const regex = new RegExp(keyword, "i");
    filter.$or = [
      { name: regex },
      { email: regex },
      { phone: regex },
      { userId: regex },
    ];
  }

  const sortMap: Record<string, Record<string, 1 | -1>> = {
    highest_spent: { totalSpent: -1, createdAt: -1 },
    most_orders: { totalOrders: -1, createdAt: -1 },
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    name_asc: { name: 1 },
  };
  const sortObj = sortMap[sort] || { totalSpent: -1, createdAt: -1 };

  const [result, total] = await Promise.all([
    User.find(filter).sort(sortObj).skip(offset).limit(limit).lean(),
    User.countDocuments(filter),
  ]);

  return { result, total };
};

export const getUserDetailsByIdAdminService = async (id: string) => {
  const user = await User.findById(id).lean();
  if (!user) {
    throw new Error("User not found");
  }

  const [addresses, kids, orders] = await Promise.all([
    Address.find({ user: id, status: { $ne: "deleted" } }).lean(),
    KidsProfileModel.find({ user: id }).sort({ createdAt: -1 }).lean(),
    Order.find({ user: id })
      .populate("items.product", "name slug variants")
      .sort({ createdAt: -1 })
      .lean(),
  ]);

  return { user, addresses, kids, orders };
};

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
