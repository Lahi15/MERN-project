import { v2 as cloudinary } from "cloudinary";
import { catchAsyncErrors } from "../middlewares/catchAsyncErrors.js";
import { User } from "../models/userSchema.js";
import ErrorHandler from "../middlewares/error.js";
import { generateToken } from "../utils/jwtToken.js";
import crypto from "crypto";
import { sendEmail } from "../utils/sendEmail.js";
import fs from "fs";

const hasCloudinaryConfig = process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET;

export const register = catchAsyncErrors(async (req, res, next) => {
  if (!req.files || Object.keys(req.files).length === 0) {
    return next(new ErrorHandler("Avatar Required!", 400));
  }
  const { avatar, resume } = req.files;

  let avatarData = {};
  let resumeData = {};

  if (hasCloudinaryConfig) {
    //POSTING AVATAR TO CLOUDINARY
    const cloudinaryResponseForAvatar = await cloudinary.uploader.upload(
      avatar.tempFilePath,
      { folder: "PORTFOLIO AVATAR" }
    );
    if (!cloudinaryResponseForAvatar || cloudinaryResponseForAvatar.error) {
      console.error(
        "Cloudinary Error:",
        cloudinaryResponseForAvatar.error || "Unknown Cloudinary error"
      );
      return next(new ErrorHandler("Failed to upload avatar to Cloudinary", 500));
    }

    //POSTING RESUME TO CLOUDINARY
    const cloudinaryResponseForResume = await cloudinary.uploader.upload(
      resume.tempFilePath,
      { folder: "PORTFOLIO RESUME" }
    );
    if (!cloudinaryResponseForResume || cloudinaryResponseForResume.error) {
      console.error(
        "Cloudinary Error:",
        cloudinaryResponseForResume.error || "Unknown Cloudinary error"
      );
      return next(new ErrorHandler("Failed to upload resume to Cloudinary", 500));
    }

    avatarData = {
      public_id: cloudinaryResponseForAvatar.public_id,
      url: cloudinaryResponseForAvatar.secure_url,
    };
    resumeData = {
      public_id: cloudinaryResponseForResume.public_id,
      url: cloudinaryResponseForResume.secure_url,
    };
  } else {
    // Fallback: Store images as base64
    const avatarBuffer = fs.readFileSync(avatar.tempFilePath);
    const avatarBase64 = avatarBuffer.toString("base64");
    const avatarMimeType = avatar.mimetype || "image/jpeg";
    avatarData = {
      public_id: `local_avatar_${Date.now()}`,
      url: `data:${avatarMimeType};base64,${avatarBase64}`,
    };

    const resumeBuffer = fs.readFileSync(resume.tempFilePath);
    const resumeBase64 = resumeBuffer.toString("base64");
    const resumeMimeType = resume.mimetype || "application/pdf";
    resumeData = {
      public_id: `local_resume_${Date.now()}`,
      url: `data:${resumeMimeType};base64,${resumeBase64}`,
    };
  }

  const {
    fullName,
    email,
    phone,
    aboutMe,
    password,
    portfolioURL,
    githubURL,
    instagramURL,
    twitterURL,
    facebookURL,
    linkedInURL,
  } = req.body;
  const user = await User.create({
    fullName,
    email,
    phone,
    aboutMe,
    password,
    portfolioURL,
    githubURL,
    instagramURL,
    twitterURL,
    facebookURL,
    linkedInURL,
    avatar: avatarData,
    resume: resumeData,
  });
  generateToken(user, "Registered!", 201, res);
});

export const login = catchAsyncErrors(async (req, res, next) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return next(new ErrorHandler("Provide Email And Password!", 400));
  }
  const user = await User.findOne({ email }).select("+password");
  if (!user) {
    return next(new ErrorHandler("Invalid Email Or Password!", 404));
  }
  const isPasswordMatched = await user.comparePassword(password);
  if (!isPasswordMatched) {
    return next(new ErrorHandler("Invalid Email Or Password", 401));
  }
  generateToken(user, "Login Successfully!", 200, res);
});

export const logout = catchAsyncErrors(async (req, res, next) => {
  res
    .status(200)
    .cookie("token", "", {
      httpOnly: true,
      expires: new Date(Date.now()),
    })
    .json({
      success: true,
      message: "Logged Out!",
    });
});

export const getUser = catchAsyncErrors(async (req, res, next) => {
  const user = await User.findById(req.user.id);
  res.status(200).json({
    success: true,
    user,
  });
});

export const updateProfile = catchAsyncErrors(async (req, res, next) => {
  const newUserData = {
    fullName: req.body.fullName,
    email: req.body.email,
    phone: req.body.phone,
    aboutMe: req.body.aboutMe,
    githubURL: req.body.githubURL,
    instagramURL: req.body.instagramURL,
    portfolioURL: req.body.portfolioURL,
    facebookURL: req.body.facebookURL,
    twitterURL: req.body.twitterURL,
    linkedInURL: req.body.linkedInURL,
  };
  if (req.files && req.files.avatar) {
    const avatar = req.files.avatar;
    const user = await User.findById(req.user.id);
    const profileImageId = user.avatar.public_id;
    
    if (hasCloudinaryConfig && profileImageId && !profileImageId.startsWith("local_")) {
      await cloudinary.uploader.destroy(profileImageId);
    }

    if (hasCloudinaryConfig) {
      const newProfileImage = await cloudinary.uploader.upload(
        avatar.tempFilePath,
        {
          folder: "PORTFOLIO AVATAR",
        }
      );
      newUserData.avatar = {
        public_id: newProfileImage.public_id,
        url: newProfileImage.secure_url,
      };
    } else {
      const avatarBuffer = fs.readFileSync(avatar.tempFilePath);
      const avatarBase64 = avatarBuffer.toString("base64");
      const avatarMimeType = avatar.mimetype || "image/jpeg";
      newUserData.avatar = {
        public_id: `local_avatar_${Date.now()}`,
        url: `data:${avatarMimeType};base64,${avatarBase64}`,
      };
    }
  }

  if (req.files && req.files.resume) {
    const resume = req.files.resume;
    const user = await User.findById(req.user.id);
    const resumeFileId = user.resume.public_id;
    
    if (hasCloudinaryConfig && resumeFileId && !resumeFileId.startsWith("local_")) {
      if (resumeFileId) {
        await cloudinary.uploader.destroy(resumeFileId);
      }
    }

    if (hasCloudinaryConfig) {
      const newResume = await cloudinary.uploader.upload(resume.tempFilePath, {
        folder: "PORTFOLIO RESUME",
      });
      newUserData.resume = {
        public_id: newResume.public_id,
        url: newResume.secure_url,
      };
    } else {
      const resumeBuffer = fs.readFileSync(resume.tempFilePath);
      const resumeBase64 = resumeBuffer.toString("base64");
      const resumeMimeType = resume.mimetype || "application/pdf";
      newUserData.resume = {
        public_id: `local_resume_${Date.now()}`,
        url: `data:${resumeMimeType};base64,${resumeBase64}`,
      };
    }
  }

  const user = await User.findByIdAndUpdate(req.user.id, newUserData, {
    new: true,
    runValidators: true,
    useFindAndModify: false,
  });
  res.status(200).json({
    success: true,
    message: "Profile Updated!",
    user,
  });
});

export const updatePassword = catchAsyncErrors(async (req, res, next) => {
  const { currentPassword, newPassword, confirmNewPassword } = req.body;
  const user = await User.findById(req.user.id).select("+password");
  if (!currentPassword || !newPassword || !confirmNewPassword) {
    return next(new ErrorHandler("Please Fill All Fields.", 400));
  }
  const isPasswordMatched = await user.comparePassword(currentPassword);
  if (!isPasswordMatched) {
    return next(new ErrorHandler("Incorrect Current Password!"));
  }
  if (newPassword !== confirmNewPassword) {
    return next(
      new ErrorHandler("New Password And Confirm New Password Do Not Match!")
    );
  }
  user.password = newPassword;
  await user.save();
  res.status(200).json({
    success: true,
    message: "Password Updated!",
  });
});

export const getUserForPortfolio = catchAsyncErrors(async (req, res, next) => {
  // Return the most recently created/updated user for the public portfolio.
  // Sort by createdAt descending to get the latest user, so profile updates are reflected.
  const user = await User.findOne().sort({ createdAt: -1 });
  if (!user) {
    return res.status(404).json({ success: false, message: "No user found" });
  }
  res.status(200).json({
    success: true,
    user,
  });
});

//FORGOT PASSWORD
export const forgotPassword = catchAsyncErrors(async (req, res, next) => {
  const user = await User.findOne({ email: req.body.email });
  if (!user) {
    return next(new ErrorHandler("User Not Found!", 404));
  }
  const resetToken = user.getResetPasswordToken();

  await user.save({ validateBeforeSave: false });

  const resetPasswordUrl = `${process.env.DASHBOARD_URL}/password/reset/${resetToken}`;

  const message = `Your Reset Password Token is:- \n\n ${resetPasswordUrl}  \n\n If 
  You've not requested this email then, please ignore it.`;

  try {
    await sendEmail({
      email: user.email,
      subject: `Personal Portfolio Dashboard Password Recovery`,
      message,
    });
    res.status(201).json({
      success: true,
      message: `Email sent to ${user.email} successfully`,
    });
  } catch (error) {
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save({ validateBeforeSave: false });
    return next(new ErrorHandler(error.message, 500));
  }
});

//RESET PASSWORD
export const resetPassword = catchAsyncErrors(async (req, res, next) => {
  const { token } = req.params;
  const resetPasswordToken = crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");
  const user = await User.findOne({
    resetPasswordToken,
    resetPasswordExpire: { $gt: Date.now() },
  });
  if (!user) {
    return next(
      new ErrorHandler(
        "Reset password token is invalid or has been expired.",
        400
      )
    );
  }

  if (req.body.password !== req.body.confirmPassword) {
    return next(new ErrorHandler("Password & Confirm Password do not match"));
  }
  // assign the new password (no need to await a primitive)
  user.password = req.body.password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;

  await user.save();

  generateToken(user, "Reset Password Successfully!", 200, res);
});
