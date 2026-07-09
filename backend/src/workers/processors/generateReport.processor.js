export default async function generateReportProcessor(job) {
  const { reportType = 'summary' } = job.data;
  await job.updateProgress(20);
  await sleep(800);
  await job.updateProgress(60);
  await sleep(800);
  await job.updateProgress(100);
  return { reportType, generatedAt: new Date().toISOString() };
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}