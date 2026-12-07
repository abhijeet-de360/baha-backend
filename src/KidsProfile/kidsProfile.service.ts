import KidsProfileModel from "./kidsProfile.model";
import { uploadToBunny, deletefromBunny } from "../utils/bunnyUploader";

export const createKidProfileService = async (
  userId: string,
  data: {
    name: string;
    relation?: string;
    age: string;
    size?: string;
    gender?: "Girl" | "Boy";
  },
  file?: Express.Multer.File
) => {
  let avatar = "";
  let avatarFileId = "";

  if (file) {
    const uploaded = await uploadToBunny(
      file.path,
      file.filename,
      "kids-profiles"
    );
    if (uploaded) {
      avatar = uploaded.url;
      avatarFileId = uploaded.fileName;
    }
  }

  const kid = await KidsProfileModel.create({
    user: userId,
    name: data.name,
    relation: data.relation || "Daughter",
    age: data.age,
    size: data.size || "6-12M",
    gender: data.gender || "Girl",
    avatar,
    avatarFileId,
  });

  return kid;
};

export const getKidProfilesService = async (userId: string) => {
  const kids = await KidsProfileModel.find({ user: userId })
    .sort({ createdAt: -1 })
    .lean();
  return kids;
};

export const deleteKidProfileService = async (
  userId: string,
  kidId: string
) => {
  const kid = await KidsProfileModel.findOneAndDelete({
    _id: kidId,
    user: userId,
  });
  if (!kid) {
    throw new Error("Kid profile not found");
  }
  if (kid.avatarFileId) {
    await deletefromBunny(kid.avatarFileId, "kids-profiles").catch(() => {});
  }
  return kid;
};
