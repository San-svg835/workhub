import axios from 'axios';
import * as cheerio from 'cheerio';

const PUBLIC_FEEDS = [
  {
    name: 'FOSS United Events',
    url: 'https://fossunited.org/api/method/fossunited.api.events.get_events',
    type: 'json',
    defaultCity: 'Bengaluru',
    defaultOrganizer: 'FOSS United'
  },
  {
    name: 'CNCF Community Bengaluru',
    url: 'https://community.cncf.io/bengaluru/',
    type: 'html',
    defaultCity: 'Bengaluru',
    defaultOrganizer: 'CNCF Bengaluru'
  }
];

function mapCategory(text = '') {
  const t = text.toLowerCase();
  if (t.includes('kubernetes') || t.includes('cloud') || t.includes('devops')) return 'Cloud Computing';
  if (t.includes('ai') || t.includes('llm')) return 'Artificial Intelligence';
  if (t.includes('security')) return 'Cybersecurity';
  if (t.includes('web') || t.includes('js')) return 'Web Development';
  if (t.includes('hack')) return 'Hackathons';
  return 'Developer Conferences';
}

export const rssEventsAdapter = {
  name: 'Public Tech Communities',

  async fetchEvents() {
    const events = [];
    const now = new Date();

    for (const feed of PUBLIC_FEEDS) {
      try {
        const res = await axios.get(feed.url, {
          timeout: 8000,
          headers: { 'User-Agent': 'WorkshopHub-EventDiscovery/1.0' }
        });

        if (feed.type === 'json' && Array.isArray(res.data?.message)) {
          for (const item of res.data.message) {
            const startDate = item.starts_on ? new Date(item.starts_on) : null;
            if (!startDate || Number.isNaN(startDate.getTime()) || startDate < now) continue;
            const eventUrl = item.route ? `https://fossunited.org/${item.route.replace(/^\//, '')}` : 'https://fossunited.org/events';
            events.push({
              title: item.title || item.name,
              description: item.short_description || '',
              organizer: feed.defaultOrganizer,
              category: mapCategory(item.title),
              startDate,
              endDate: item.ends_on ? new Date(item.ends_on) : startDate,
              venue: item.venue || feed.defaultCity,
              city: item.city || feed.defaultCity,
              mode: item.type === 'Online' ? 'Online' : 'Offline',
              price: item.is_paid ? 'Paid' : 'Free',
              imageUrl: item.cover_image ? `https://fossunited.org${item.cover_image}` : '',
              sourceName: feed.name,
              sourceUrl: eventUrl,
              externalRegistrationUrl: eventUrl,
              externalEventId: String(item.name || item.route || ''),
              tags: ['Open Source', item.city || feed.defaultCity]
            });
          }
        } else if (feed.type === 'html' && typeof res.data === 'string') {
          const $ = cheerio.load(res.data);
          $('a[href*="/events/details/"]').slice(0, 10).each((_, el) => {
            const href = $(el).attr('href');
            const title = $(el).text().trim();
            if (title && href && title.length > 5) {
              const fullUrl = href.startsWith('http') ? href : `https://community.cncf.io${href}`;
              events.push({
                title,
                description: `Public event from ${feed.defaultOrganizer}`,
                organizer: feed.defaultOrganizer,
                category: mapCategory(title),
                startDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000),
                endDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000),
                venue: feed.defaultCity,
                city: feed.defaultCity,
                mode: 'Offline',
                price: 'Free',
                imageUrl: '',
                sourceName: feed.name,
                sourceUrl: fullUrl,
                externalRegistrationUrl: fullUrl,
                externalEventId: fullUrl.split('/').filter(Boolean).pop() || '',
                tags: ['Cloud Native', feed.defaultCity]
              });
            }
          });
        }
      } catch {
        // Skip unreachable external feed gracefully
      }
    }

    return events;
  }
};
