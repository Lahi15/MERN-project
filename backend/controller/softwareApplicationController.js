import { catchAsyncErrors } from "../middlewares/catchAsyncErrors.js";
import ErrorHandler from "../middlewares/error.js";
import { SoftwareApplication } from "../models/softwareApplicationSchema.js";
import { v2 as cloudinary } from "cloudinary";
import fs from "fs";

const hasCloudinaryConfig = process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET;

export const addNewApplication = catchAsyncErrors(async (req, res, next) => {
  if (!req.files || Object.keys(req.files).length === 0) {
    return next(
      new ErrorHandler("Software Application Icon/Image Required!", 404)
    );
  }
  const { svg } = req.files;
  const { name } = req.body;
  if (!name) {
    return next(new ErrorHandler("Please Provide Software's Name!", 400));
  }

  let svgData = {};

  if (hasCloudinaryConfig) {
    const cloudinaryResponse = await cloudinary.uploader.upload(
      svg.tempFilePath,
      { folder: "PORTFOLIO SOFTWARE APPLICATION IMAGES" }
    );
    if (!cloudinaryResponse || cloudinaryResponse.error) {
      console.error(
        "Cloudinary Error:",
        cloudinaryResponse.error || "Unknown Cloudinary error"
      );
      return next(new ErrorHandler("Failed to upload image to Cloudinary", 500));
    }
    svgData = {
      public_id: cloudinaryResponse.public_id,
      url: cloudinaryResponse.secure_url,
    };
  } else {
    const imageBuffer = fs.readFileSync(svg.tempFilePath);
    const base64Image = imageBuffer.toString("base64");
    const mimeType = svg.mimetype || "image/svg+xml";
    svgData = {
      public_id: `local_${Date.now()}`,
      url: `data:${mimeType};base64,${base64Image}`,
    };
  }

  const softwareApplication = await SoftwareApplication.create({
    name,
    svg: svgData,
  });
  res.status(201).json({
    success: true,
    message: "New Software Application Added!",
    softwareApplication,
  });
});

export const deleteApplication = catchAsyncErrors(async (req, res, next) => {
  const { id } = req.params;
  let softwareApplication = await SoftwareApplication.findById(id);
  if (!softwareApplication) {
    return next(new ErrorHandler("Already Deleted!", 404));
  }
  const softwareApplicationSvgId = softwareApplication.svg.public_id;
  if (hasCloudinaryConfig && softwareApplicationSvgId && !softwareApplicationSvgId.startsWith("local_")) {
    await cloudinary.uploader.destroy(softwareApplicationSvgId);
  }
  await softwareApplication.deleteOne();
  res.status(200).json({
    success: true,
    message: "Software Application Deleted!",
  });
});

export const getAllApplications = catchAsyncErrors(async (req, res, next) => {
  const softwareApplications = await SoftwareApplication.find();
  res.status(200).json({
    success: true,
    softwareApplications,
  });
});
