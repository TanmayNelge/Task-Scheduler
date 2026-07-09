
export default async function processVideoProcessor(job) {
  const { videoId = 'unknown', durationSeconds = 5 } = job.data;
  const steps = 10;
  const stepDelay = (durationSeconds * 1000) / steps;

  for (let i = 1; i <= steps; i++) {
    await sleep(stepDelay);
    await job.updateProgress(Math.round((i / steps) * 100));
  }

  // Simulate occasional transient failure to demonstrate retry/backoff
  if (Math.random() < 0.15) {
    throw new Error(`Transcoding service timeout for video ${videoId}`);
  }

  return { videoId, status: 'transcoded', resolution: '1080p' };
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}