import { connectDB } from "@/db/mongodb";
import { Admin } from "@/models/admin";
import bcrypt from "bcryptjs";

export interface UpdateAdminInput {
  adminname?: string;
  email?: string;
  phonenumber?: string;
  password?: string;
}

/** Update admin details. If password is provided, it hashes it. */
export async function updateAdmin(id: string, data: UpdateAdminInput) {
  await connectDB();

  const updateData: Record<string, unknown> = {};
  if (data.adminname) updateData.adminname = data.adminname;
  if (data.email) updateData.email = data.email.toLowerCase().trim();
  if (data.phonenumber) updateData.phonenumber = data.phonenumber;

  if (data.password && data.password.trim() !== "") {
    const salt = await bcrypt.genSalt(10);
    updateData.password = await bcrypt.hash(data.password, salt);
  }

  // Find by ID and update
  return Admin.findByIdAndUpdate(
    id,
    { $set: updateData },
    { new: true, runValidators: true }
  ).lean();
}

/** Fetch admin by id */
export async function getAdminById(id: string) {
  await connectDB();
  return Admin.findById(id).lean();
}
