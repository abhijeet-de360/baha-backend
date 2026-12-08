import ReelModel from "./reel.model";
import { uploadToBunny, deletefromBunny } from "../utils/bunnyUploader";

export const createReelService = async (
  products: string[],
  files?: {
    thumbnail?: Express.Multer.File[];
    video?: Express.Multer.File[];
  }
) => {
  const thumbFile = files?.thumbnail?.[0];
  const videoFile = files?.video?.[0];

  if (!thumbFile || !videoFile) {
    throw new Error("Both thumbnail and video are required");
  }

  const [thumbUpload, videoUpload] = await Promise.all([
    uploadToBunny(thumbFile.path, thumbFile.filename, "reels/thumbnails"),
    uploadToBunny(videoFile.path, videoFile.filename, "reels/videos"),
  ]);

  if (!thumbUpload || !videoUpload) {
    throw new Error("Failed to upload reel media");
  }

  const reel = await ReelModel.create({
    products,
    thumbnail: thumbUpload.url,
    thumbnailFileId: thumbUpload.fileName,
    video: videoUpload.url,
    videoFileId: videoUpload.fileName,
  });

  return reel;
};

export const getAllReelsService = async () => {
  const reels = await ReelModel.find()
    .populate("products", "name slug variants")
    .sort({ createdAt: -1 })
    .lean();
  return reels;
};

export const updateReelService = async (
  id: string,
  products: string[],
  files?: {
    thumbnail?: Express.Multer.File[];
    video?: Express.Multer.File[];
  }
) => {
  const existing = await ReelModel.findById(id);
  if (!existing) {
    throw new Error("Reel not found");
  }

  const updateData: any = { products };
  const thumbFile = files?.thumbnail?.[0];
  const videoFile = files?.video?.[0];

  if (thumbFile) {
    const thumbUpload = await uploadToBunny(
      thumbFile.path,
      thumbFile.filename,
      "reels/thumbnails"
    );
    if (thumbUpload) {
      if (existing.thumbnailFileId) {
        await deletefromBunny(existing.thumbnailFileId, "reels/thumbnails").catch(() => {});
      }
      updateData.thumbnail = thumbUpload.url;
      updateData.thumbnailFileId = thumbUpload.fileName;
    }
  }

  if (videoFile) {
    const videoUpload = await uploadToBunny(
      videoFile.path,
      videoFile.filename,
      "reels/videos"
    );
    if (videoUpload) {
      if (existing.videoFileId) {
        await deletefromBunny(existing.videoFileId, "reels/videos").catch(() => {});
      }
      updateData.video = videoUpload.url;
      updateData.videoFileId = videoUpload.fileName;
    }
  }

  const updated = await ReelModel.findByIdAndUpdate(
    id,
    { $set: updateData },
    { new: true }
  );
  return updated;
};

export const deleteReelService = async (id: string) => {
  const reel = await ReelModel.findByIdAndDelete(id);
  if (!reel) {
    throw new Error("Reel not found");
  }
  if (reel.thumbnailFileId) {
    await deletefromBunny(reel.thumbnailFileId, "reels/thumbnails").catch(() => {});
  }
  if (reel.videoFileId) {
    await deletefromBunny(reel.videoFileId, "reels/videos").catch(() => {});
  }
  return reel;
};
