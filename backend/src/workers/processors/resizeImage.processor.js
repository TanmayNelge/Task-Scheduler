export default async function resizeImageProcessor(job) {
  const { imageId = 'unknown', sizes = ['thumbnail', 'medium', 'large'] } = job.data;
  for (let i = 0; i < sizes.length; i++) {
    await sleep(400);
    await job.updateProgress(Math.round(((i + 1) / sizes.length) * 100));
  }
  return { imageId, generatedSizes: sizes };
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}