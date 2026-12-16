import { deletefromBunny, uploadToBunny } from "../utils/bunnyUploader";
import { HeroSlider, IHeroSlider } from "./heroSlider.model";

export const getUserHeroSlidersService = async () => {
  const sliders = await HeroSlider.find({ status: "active" }).sort({ order: 1 });
  return { sliders, total: sliders.length };
};

// Create hero slider service function
export const createHeroSliderService = async (
  data: Partial<IHeroSlider>,
  file: Express.Multer.File,
  mobileFile?: Express.Multer.File,
) => {
  const {
    title,
    subTitle,
    buttonLabel,
    buttonLink,
    status,
    order,
  } = data;

  // Bunny CDN file upload
  const uploadResponse = await uploadToBunny(file.path, file.filename, "hero");

  if (!uploadResponse) {
    throw new Error("Hero slider image upload failed");
  }

  let mobileImageUrl = "";
  let mobileImageFileId = "";

  if (mobileFile) {
    const mobileUpload = await uploadToBunny(
      mobileFile.path,
      mobileFile.filename,
      "hero",
    );
    if (!mobileUpload) {
      throw new Error("Hero slider mobile image upload failed");
    }
    mobileImageUrl = mobileUpload.url;
    mobileImageFileId = mobileUpload.fileName;
  }

  const heroSlider = new HeroSlider({
    title,
    subTitle,
    image: uploadResponse.url,
    imageFileId: uploadResponse.fileName,
    ...(mobileImageUrl
      ? { mobileImage: mobileImageUrl, mobileImageFileId }
      : {}),
    buttonLabel,
    buttonLink,
    status: status || "active",
    order: order || 0,
  });

  await heroSlider.save();

  return heroSlider;
};

// Update hero slider service funtion
export const updateHeroSliderService = async (
  id: string,
  data: Partial<IHeroSlider>,
  file?: Express.Multer.File,
  mobileFile?: Express.Multer.File,
) => {
  const existHeroSlider = await HeroSlider.findById(id);

  if (!existHeroSlider) {
    throw new Error("Hero slider not found");
  }

  // If image file provider, upload it to bunny then delete the old one
  if (file) {
    // Bunny CDN file upload
    const uploadResponse = await uploadToBunny(
      file.path,
      file.filename,
      "hero",
    );

    if (!uploadResponse) {
      throw new Error("Hero slider image upload failed");
    }

    // Delete old image from BunnyCDN if it exists
    if (existHeroSlider.imageFileId) {
      await deletefromBunny(existHeroSlider.imageFileId, "hero");
    }

    // Update the image URL and file ID
    data.image = uploadResponse.url;
    data.imageFileId = uploadResponse.fileName;
  }

  if (mobileFile) {
    const mobileUpload = await uploadToBunny(
      mobileFile.path,
      mobileFile.filename,
      "hero",
    );

    if (!mobileUpload) {
      throw new Error("Hero slider mobile image upload failed");
    }

    if (existHeroSlider.mobileImageFileId) {
      await deletefromBunny(existHeroSlider.mobileImageFileId, "hero");
    }

    data.mobileImage = mobileUpload.url;
    data.mobileImageFileId = mobileUpload.fileName;
  }

  // Update other fields
  const updatedHeroSlider = await HeroSlider.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  });

  return updatedHeroSlider;
};

// Get all hero slider service function
export const getAllHeroSlidersService = async (
  keyword: string,
  limit: number,
  offset: number,
  status?: string,
) => {
  const filter: Record<string, unknown> = {
    status: { $ne: "deleted" },
  };

  if (keyword?.trim()) {
    filter.title = {
      $regex: keyword.trim(),
      $options: "i",
    };
  }

  if (status) {
    filter.status = status;
  }

  const result = await HeroSlider.find(filter).skip(offset).limit(limit);
  const total = await HeroSlider.countDocuments(filter);

  return {
    result,
    total,
  };
};

// Delete hero slider service function
export const deleteHeroSliderService = async (id: string) => {
  const deletedHeroSlider = await HeroSlider.findByIdAndUpdate(
    id,
    {
      status: "deleted",
    },
    { new: true },
  );

  if (!deletedHeroSlider) {
    throw new Error("Hero slider not found");
  }

  const desktopFileId =
    (deletedHeroSlider as any).imageFileId ||
    (deletedHeroSlider as any).desktopImageFileId;
  if (desktopFileId) {
    await deletefromBunny(desktopFileId, "hero").catch(() => {});
  }
  if (deletedHeroSlider.mobileImageFileId) {
    await deletefromBunny(deletedHeroSlider.mobileImageFileId, "hero").catch(() => {});
  }

  return deletedHeroSlider;
};

// Get hero slider by id service function
export const getHeroSliderByIdService = async (id: string) => {
  const heroSlider = await HeroSlider.findOne({
    _id: id,
    status: { $ne: "deleted" },
  });

  if (!heroSlider) {
    throw new Error("Hero slider not found");
  }

  return heroSlider;
};
