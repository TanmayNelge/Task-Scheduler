import mongoose from 'mongoose';

const jobLogSchema = new mongoose.Schema(
  {
    // BullMQ job id — links this document back to the actual queue job
    jobId: { type: String, required: true, index: true },
    queueName: { type: String, required: true },
    jobType: { type: String, required: true },
    payload: { type: mongoose.Schema.Types.Mixed, default: {} },
    status: {
      type: String,
      enum: ['waiting', 'active', 'completed', 'failed', 'delayed'],
      default: 'waiting',
      index: true,
    },
    progress: { type: Number, default: 0 },
    attemptsMade: { type: Number, default: 0 },
    result: { type: mongoose.Schema.Types.Mixed, default: null },
    failedReason: { type: String, default: null },
    startedAt: { type: Date, default: null },
    finishedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

jobLogSchema.index({ createdAt: -1 });

export default mongoose.model('JobLog', jobLogSchema);