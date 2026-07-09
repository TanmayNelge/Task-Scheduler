export default async function sendBatchEmailsProcessor(job) {
  const { recipients = [], template = 'default' } = job.data;
  const total = recipients.length || 50;

  for (let sent = 1; sent <= total; sent++) {
    await sleep(30);
    if (sent % Math.ceil(total / 10) === 0) {
      await job.updateProgress(Math.round((sent / total) * 100));
    }
  }

  if (Math.random() < 0.1) {
    throw new Error('SMTP relay rejected connection');
  }

  return { sentCount: total, template };
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}