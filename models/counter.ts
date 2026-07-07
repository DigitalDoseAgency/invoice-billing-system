import mongoose, { Schema, model } from "mongoose";

export interface ICounter {
  id: string;
  seq: number;
}

const counterSchema = new Schema<ICounter>({
  id: { type: String, required: true, unique: true },
  seq: { type: Number, default: 0 },
});

export const Counter =
  (mongoose.models.Counter as mongoose.Model<ICounter>) ||
  model<ICounter>("Counter", counterSchema);
