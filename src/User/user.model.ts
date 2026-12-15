import mongoose, { Document, Schema } from "mongoose";

interface IUser extends Document {
  userId: string;
  name: string;
  email: string;
  phone: string;
  password: string;
  image: string;
  imageFileId: string;
  totalOrders: number;
  totalSpent: number;
  status: "active" | "suspended" | "deleted";
}

const UserSchema = new Schema<IUser>(
  {
    userId: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
    },
    name: {
      type: String,
      default: "",
      trim: true,
    },
    email: {
      type: String,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    password: {
      type: String,
      trim: true,
    },
    image: {
      type: String,
    },
    imageFileId: {
      type: String,
    },
    totalOrders: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalSpent: {
      type: Number,
      default: 0,
      min: 0,
    },
    status: {
      type: String,
      enum: ["active", "suspended", "deleted"],
      default: "active",
    },
  },
  {
    timestamps: true,
  },
);

UserSchema.pre("save", async function () {
  if (this.isNew && !this.userId) {
    const lastUser = await mongoose
      .model<IUser>("User")
      .findOne({ userId: /^BU-\d+$/ })
      .sort({ userId: -1 })
      .lean();
    const lastNum = lastUser?.userId
      ? parseInt(lastUser.userId.replace("BU-", ""), 10) || 0
      : 0;
    this.userId = `BU-${String(lastNum + 1).padStart(4, "0")}`;
  }
});

const User = mongoose.model<IUser>("User", UserSchema);
export default User;
