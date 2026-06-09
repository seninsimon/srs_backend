import mongoose, { Document, Schema } from 'mongoose';

export interface IFlag extends Document {
  sessionId: mongoose.Types.ObjectId;
  clientId?: mongoose.Types.ObjectId;
  createdBy: mongoose.Types.ObjectId;
  type: 'manual';
  description: string;
  timestamp: Date;
  screenshotUrl?: string;
  metadata?: Record<string, any>;
}

const flagSchema = new Schema<IFlag>(
  {
    sessionId: {
      type: Schema.Types.ObjectId,
      ref: 'Session',
      required: true,
    },
    clientId: {
      type: Schema.Types.ObjectId,
      ref: 'Client',
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    type: {
      type: String,
      enum: ['manual'],
      default: 'manual',
    },
    description: {
      type: String,
      required: true,
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
    screenshotUrl: String,
    metadata: Schema.Types.Mixed,
  },
  {
    timestamps: true,
  }
);

// Future extension: Add indexes for analytics
flagSchema.index({ sessionId: 1, timestamp: -1 });

export const Flag = mongoose.model<IFlag>('Flag', flagSchema);