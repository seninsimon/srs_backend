import mongoose, { Document, Schema } from 'mongoose';

// Placeholder for future cloud recording feature
export interface IRecording extends Document {
  sessionId: mongoose.Types.ObjectId;
  clientId?: mongoose.Types.ObjectId;
  startedAt: Date;
  endedAt?: Date;
  s3Key?: string;
  s3Url?: string;
  status: 'recording' | 'processing' | 'completed' | 'failed';
  duration?: number;
}

const recordingSchema = new Schema<IRecording>(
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
    startedAt: {
      type: Date,
      default: Date.now,
    },
    endedAt: Date,
    s3Key: String,
    s3Url: String,
    status: {
      type: String,
      enum: ['recording', 'processing', 'completed', 'failed'],
      default: 'recording',
    },
    duration: Number,
  },
  {
    timestamps: true,
  }
);

// FUTURE: When implementing cloud recording with AWS S3 and Redis/BullMQ,
// uncomment and extend this model with necessary fields.

export const Recording = mongoose.model<IRecording>('Recording', recordingSchema);