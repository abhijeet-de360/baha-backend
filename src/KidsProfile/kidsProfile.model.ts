import mongoose, { Document, Schema, Types } from "mongoose";

export interface IKidsProfile extends Document {
  user: Types.ObjectId;
  name: string;
  relation: string;
  age: string;
  size: string;
  gender: "Girl" | "Boy";
  avatar: string;
  avatarFileId: string;
}

const kidsProfileSchema = new Schema<IKidsProfile>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    relation: {
      type: String,
      default: "Daughter",
      trim: true,
    },
    age: {
      type: String,
      required: true,
      trim: true,
    },
    size: {
      type: String,
      default: "6-12M",
      trim: true,
    },
    gender: {
      type: String,
      enum: ["Girl", "Boy"],
      default: "Girl",
    },
    avatar: {
      type: String,
      default: "",
    },
    avatarFileId: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

const KidsProfileModel = mongoose.model<IKidsProfile>(
  "KidsProfile",
  kidsProfileSchema
);

export default KidsProfileModel;
