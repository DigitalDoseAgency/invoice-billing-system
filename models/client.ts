import mongoose, { Schema, model } from "mongoose";
export interface IClient {
  name: string;
  email: string;
  pannumber: string;
  gstnumber: string;
  phonenumber: string;
  address: IAddress;
}
export interface IAddress {
  street: string;
  city: string;
  state: string;
  pincode: string;
}
const addressSchema = {
  street: { type: String, required: true, trim: true },
  city: { type: String, required: true, trim: true },
  state: { type: String, required: true, trim: true },
  pincode: { type: String, required: true, trim: true },
};

const clientSchema = new Schema<IClient>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, lowercase: true },
    pannumber: { type: String, unique: true, sparse: true },
    gstnumber: { type: String, unique: true, sparse: true },
    phonenumber: { type: String, required: true, trim: true },
    address: { type: addressSchema, required: true },
  },
  { timestamps: true },
);
export const Client = (mongoose.models.Client as mongoose.Model<IClient>) || model<IClient>("Client", clientSchema);

