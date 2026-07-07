import mongoose, { Schema, model, Document } from "mongoose";

// ── TypeScript interfaces ─────────────────────────────────────────────────────
export interface ICompanyAddress {
  street: string;
  city: string;
  state: string;
  pincode: string;
}

export interface IBankDetails {
  bankname: string;
  accountnumber: string;
  ifsc: string;
  branch: string;
  accountholdername: string;
}

export interface ICompany extends Document {
  name: string;
  email: string;
  phonenumber: string;
  website?: string;
  hsnnumber?: string;
  gstnumber?: string;
  address: ICompanyAddress;
  bankdetails: IBankDetails;
  createdAt: Date;
  updatedAt: Date;
}

// ── Address sub-schema ────────────────────────────────────────────────────────
const addressSchema = new Schema(
  {
    street:  { type: String, default: "", trim: true },
    city:    { type: String, default: "", trim: true },
    state:   { type: String, default: "", trim: true },
    pincode: { type: String, default: "", trim: true },
  },
  { _id: false },
);

// ── Bank details sub-schema ───────────────────────────────────────────────────
const bankDetailsSchema = new Schema(
  {
    bankname:      { type: String, default: "", trim: true },
    accountnumber: { type: String, default: "", trim: true },
    ifsc:          { type: String, default: "", trim: true, uppercase: true },
    branch:        { type: String, default: "", trim: true },
    accountholdername: { type: String, default: "", trim: true },
  },
  { _id: false },
);

// ── Schema ───────────────────────────────────────────────────────────────────
const companySchema = new Schema<ICompany>(
  {
    name:        { type: String, required: [true, "Company name is required"], trim: true },
    email:       { type: String, required: [true, "Email is required"], lowercase: true, trim: true },
    phonenumber: { type: String, default: "", trim: true },
    website:     { type: String, default: "", trim: true },
    hsnnumber:   { type: String, default: "", trim: true },
    gstnumber:   { type: String, default: "", trim: true, uppercase: true },
    address:     { type: addressSchema, default: () => ({}) },
    bankdetails: { type: bankDetailsSchema, default: () => ({}) },
  },
  { timestamps: true },
);


// ── Safe model export ─────────────────────────────────────────────────────────
export const Company =
  (mongoose.models.Company as mongoose.Model<ICompany>) ||
  model<ICompany>("Company", companySchema);
