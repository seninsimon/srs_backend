import mongoose, { Document, Schema } from 'mongoose';

export interface IClient extends Document {
  sessionId: mongoose.Types.ObjectId;
  socketId: string;
  displayName: string;
  joinedAt: Date;
  lastSeen: Date;
  metadata?: Record<string, any>;
}

const clientSchema = new Schema<IClient>(
  {
    sessionId: {
      type: Schema.Types.ObjectId,
      ref: 'Session',
      required: true,
    },
    socketId: {
      type: String,
      required: true,
      unique: true,
    },
    displayName: {
      type: String,
      required: true,
      trim: true,
    },
    joinedAt: {
      type: Date,
      default: Date.now,
    },
    lastSeen: {
      type: Date,
      default: Date.now,
    },
    metadata: {
      type: Schema.Types.Mixed,
    },
  },
  {
    timestamps: true,
  }
);

clientSchema.index({ sessionId: 1, socketId: 1 });

export const Client = mongoose.model<IClient>('Client', clientSchema);