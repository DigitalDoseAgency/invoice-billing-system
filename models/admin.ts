import mongoose, { Schema, model } from "mongoose";

interface IAdmin {
  adminname: string;
  email: string;
  password: string;
  phonenumber: string;
}

const adminSchema = new Schema<IAdmin>(
  {
    adminname:   { type: String, required: true, trim: true },
    email:       { type: String, required: true, unique: true, lowercase: true, trim: true },
    password:    { type: String, required: true },
    phonenumber: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

export const Admin =
  (mongoose.models.Admin as mongoose.Model<IAdmin>) ||
  model<IAdmin>("Admin", adminSchema);
