// backend/database/connection.js
import mongoose from "mongoose";
import { User } from "../models/userSchema.js";

export const dbConnection = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      dbName: "MERN_STACK_PERSONAL_PORTFOLIO",
    });
    console.log("Connected to database!");

    const existing = await User.findOne({ email: "admin@example.com" });
    if (!existing) {
      await User.create({
        fullName: "Admin User",
        email: "admin@example.com",
        phone: "9999999999",
        aboutMe: "Default admin user",
        password: "admin123",
        portfolioURL: "https://example.com",
        githubURL: "https://github.com/",
        instagramURL: "https://instagram.com/",
        twitterURL: "https://twitter.com/",
        facebookURL: "https://facebook.com/",
        linkedInURL: "https://linkedin.com/",
        avatar: {
          public_id: "dummy-avatar-id",
          url: "https://via.placeholder.com/150",
        },
        resume: {
          public_id: "dummy-resume-id",
          url: "https://example.com/dummy-resume.pdf",
        },
      });
      console.log(
        "Default admin created: admin@example.com / admin123"
      );
    } else {
      console.log("Default admin already exists");
    }
  } catch (err) {
    console.log("Some error occured while connecting to database:", err);
  }
};
