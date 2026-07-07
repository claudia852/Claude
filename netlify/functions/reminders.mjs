// Dagelijkse reminder-cron op Netlify (equivalent van vercel.json crons).
// Roept de interne cron-route aan met het CRON_SECRET.
export default async () => {
  const base = process.env.NEXT_PUBLIC_APP_URL || process.env.URL;
  const res = await fetch(`${base}/api/cron/reminders`, {
    headers: { Authorization: `Bearer ${process.env.CRON_SECRET}` },
  });
  console.log('reminders cron:', res.status, await res.text());
};

export const config = {
  schedule: '0 7 * * *',
};
