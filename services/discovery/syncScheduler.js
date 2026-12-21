import cron from 'node-cron';
import PlatformSettings from '../../models/PlatformSettings.js';
import { syncExternalEvents } from './discoveryService.js';
import { expireWaitlistOffers } from '../booking/waitlistService.js';

let syncTask = null;
let waitlistTask = null;

export async function startSchedulers() {
  // Check expired waitlist offers every minute
  if (!waitlistTask) {
    waitlistTask = cron.schedule('* * * * *', async () => {
      try {
        await expireWaitlistOffers();
      } catch (err) {
        console.error('Waitlist expiration job error:', err.message);
      }
    });
  }

  const settings = await PlatformSettings.findOne({ key: 'default' });
  const cronExpr = settings?.syncCronExpression || process.env.DISCOVERY_CRON || '0 */6 * * *';
  const enabled = settings ? settings.syncEnabled : true;

  if (syncTask) {
    syncTask.stop();
    syncTask = null;
  }

  if (enabled && cron.validate(cronExpr)) {
    syncTask = cron.schedule(cronExpr, async () => {
      try {
        await syncExternalEvents({ triggerType: 'scheduled' });
      } catch (err) {
        console.error('Scheduled discovery sync error:', err.message);
      }
    });
    console.log(`Discovery sync scheduler active (${cronExpr})`);
  }
}
