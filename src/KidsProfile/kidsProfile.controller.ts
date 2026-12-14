import { Response } from "express";
import { UserRequest } from "../middleware/userId";
import {
  createKidProfileService,
  getKidProfilesService,
  updateKidProfileService,
  deleteKidProfileService,
} from "./kidsProfile.service";

export const createKidProfileController = async (
  req: UserRequest,
  res: Response
) => {
  try {
    const { name, relation, age, size, gender } = req.body;
    if (!name || !age) {
      return res.status(400).json({
        success: false,
        message: "Name and age are required",
      });
    }

    const kid = await createKidProfileService(
      req.userId as string,
      { name, relation, age, size, gender },
      req.file
    );

    return res.status(201).json({
      success: true,
      message: "Kid profile added successfully",
      data: kid,
    });
  } catch (error: any) {
    return res.status(400).json({
      success: false,
      message: error?.message || "Failed to add kid profile",
    });
  }
};

export const getKidProfilesController = async (
  req: UserRequest,
  res: Response
) => {
  try {
    const kids = await getKidProfilesService(req.userId as string);
    return res.status(200).json({
      success: true,
      data: kids,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error?.message || "Failed to fetch kids profiles",
    });
  }
};

export const updateKidProfileController = async (
  req: UserRequest,
  res: Response
) => {
  try {
    const { id } = req.params;
    const { name, relation, age, size, gender } = req.body;
    const kid = await updateKidProfileService(
      req.userId as string,
      id as string,
      { name, relation, age, size, gender },
      req.file
    );
    return res.status(200).json({
      success: true,
      message: "Kid profile updated successfully",
      data: kid,
    });
  } catch (error: any) {
    return res.status(400).json({
      success: false,
      message: error?.message || "Failed to update kid profile",
    });
  }
};

export const deleteKidProfileController = async (
  req: UserRequest,
  res: Response
) => {
  try {
    const { id } = req.params;
    await deleteKidProfileService(req.userId as string, id as string);
    return res.status(200).json({
      success: true,
      message: "Kid profile deleted successfully",
    });
  } catch (error: any) {
    return res.status(404).json({
      success: false,
      message: error?.message || "Failed to delete kid profile",
    });
  }
};
