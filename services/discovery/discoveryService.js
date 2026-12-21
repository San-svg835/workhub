import crypto from 'crypto';
import DiscoveredEvent from '../../models/DiscoveredEvent.js';
import EventSyncLog from '../../models/EventSyncLog.js';
import { gdgCommunityAdapter } from '../../adapters/gdgCommunityAdapter.js';
import { rssEventsAdapter } from '../../adapters/rssEventsAdapter.js';

const adapters = [gdgCommunityAdapter, rssEventsAdapter];

export function buildNormalizedKey(event) {
  if (event.externalEventId && event.sourceName) {
    return `${event.sourceName.toLowerCase()}::${event.externalEventId.toLowerCase()}`;
  }
  const datePart = event.startDate ? new Date(event.startDate).toISOString().slice(0, 10) : 'nodate';
  const raw = `${(event.title || '').trim().toLowerCase()}|${(event.organizer || '').trim().toLowerCase()}|${datePart}`;
  return crypto.createHash('sha256').update(raw).digest('hex').slice(0, 32);
}

export async function upsertDiscoveredEvent(rawEvent) {
  if (!rawEvent.title || !rawEvent.sourceUrl || !rawEvent.externalRegistrationUrl) {
    return { action: 'skipped' };
  }
  const normalizedKey = buildNormalizedKey(rawEvent);
  const existing = await DiscoveredEvent.findOne({
    $or: [
      { normalizedKey },
      { sourceUrl: rawEvent.sourceUrl }
    ]
  });

  if (existing) {
    existing.title = rawEvent.title;
    existing.description = rawEvent.description || existing.description;
    existing.organizer = rawEvent.organizer || existing.organizer;
    existing.category = rawEvent.category || existing.category;
    existing.startDate = rawEvent.startDate || existing.startDate;
    existing.endDate = rawEvent.endDate || existing.endDate;
    existing.venue = rawEvent.venue || existing.venue;
    existing.city = rawEvent.city || existing.city;
    existing.mode = rawEvent.mode || existing.mode;
    existing.price = rawEvent.price || existing.price;
    existing.imageUrl = rawEvent.imageUrl || existing.imageUrl;
    existing.lastSyncedAt = new Date();
    await existing.save();
    return { action: 'updated', event: existing };
  }

  const created = await DiscoveredEvent.create({
    ...rawEvent,
    normalizedKey,
    lastSyncedAt: new Date(),
    approvalStatus: 'pending',
    eventStatus: 'upcoming'
  });
  return { action: 'inserted', event: created };
}

export async function syncExternalEvents({ triggerType = 'manual', triggeredBy = null } = {}) {
  const startedAt = new Date();
  let fetchedCount = 0;
  let insertedCount = 0;
  let updatedCount = 0;
  let skippedCount = 0;
  const errors = [];

  // Mark past discovered events as expired
  const expireResult = await DiscoveredEvent.updateMany(
    { eventStatus: 'upcoming', startDate: { $lt: startedAt } },
    { $set: { eventStatus: 'expired' } }
  );
  const expiredCount = expireResult.modifiedCount || 0;

  for (const adapter of adapters) {
    try {
      const items = await adapter.fetchEvents();
      fetchedCount += items.length;
      for (const item of items) {
        try {
          const res = await upsertDiscoveredEvent(item);
          if (res.action === 'inserted') insertedCount++;
          else if (res.action === 'updated') updatedCount++;
          else skippedCount++;
        } catch (err) {
          skippedCount++;
          errors.push(`${adapter.name}: ${err.message}`);
        }
      }
    } catch (err) {
      errors.push(`${adapter.name}: ${err.message}`);
    }
  }

  const completedAt = new Date();
  const status = errors.length === 0 ? 'success' : (fetchedCount > 0 ? 'partial' : 'failed');

  const log = await EventSyncLog.create({
    sourceName: adapters.map(a => a.name).join(', '),
    triggerType,
    triggeredBy,
    status,
    fetchedCount,
    insertedCount,
    updatedCount,
    skippedCount,
    expiredCount,
    errorMessage: errors.join('; ').slice(0, 1000),
    durationMs: completedAt.getTime() - startedAt.getTime(),
    startedAt,
    completedAt
  });

  return log;
}
