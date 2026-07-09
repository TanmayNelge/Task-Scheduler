import { JOB_TYPES } from '../queues/queue.constants.js';
import processVideoProcessor from './processors/processVideo.processor.js';
import sendBatchEmailsProcessor from './processors/sendBatchEmails.processor.js';
import generateReportProcessor from './processors/generateReport.processor.js';
import resizeImageProcessor from './processors/resizeImage.processor.js';

const dispatchMap = {
  [JOB_TYPES.PROCESS_VIDEO]: processVideoProcessor,
  [JOB_TYPES.SEND_BATCH_EMAILS]: sendBatchEmailsProcessor,
  [JOB_TYPES.GENERATE_REPORT]: generateReportProcessor,
  [JOB_TYPES.RESIZE_IMAGE]: resizeImageProcessor,
};

export async function dispatchJob(job) {
  const processor = dispatchMap[job.name];
  if (!processor) {
    throw new Error(`No processor registered for job type: ${job.name}`);
  }
  return processor(job);
}