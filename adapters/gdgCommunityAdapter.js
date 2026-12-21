import axios from 'axios';
import * as cheerio from 'cheerio';

const GDG_CHAPTER_SLUGS = [
  { slug: 'gdg-bangalore', city: 'Bengaluru', organizer: 'GDG Bangalore' },
  { slug: 'gdg-cloud-bengaluru', city: 'Bengaluru', organizer: 'GDG Cloud Bengaluru' }
];

function inferCategory(title = '', description = '') {
  const text = `${title} ${description}`.toLowerCase();
  if (text.includes('ai') || text.includes('gemini') || text.includes('llm')) return 'Artificial Intelligence';
  if (text.includes('ml') || text.includes('machine learning')) return 'Machine Learning';
  if (text.includes('cloud') || text.includes('kubernetes') || text.includes('gcp')) return 'Cloud Computing';
  if (text.includes('security') || text.includes('cyber')) return 'Cybersecurity';
  if (text.includes('web') || text.includes('angular') || text.includes('react')) return 'Web Development';
  if (text.includes('data')) return 'Data Science';
  if (text.includes('hack')) return 'Hackathons';
  return 'Developer Conferences';
}

export const gdgCommunityAdapter = {
  name: 'GDG Community',

  async fetchEvents() {
    const events = [];
    const now = new Date();

    for (const chapter of GDG_CHAPTER_SLUGS) {
      const url = `https://gdg.community.dev/api/event/?chapter__slug=${chapter.slug}&status=Live&fields=id,title,short_description,start_date,end_date,venue_name,venue_city,event_type_title,picture,url`;
      try {
        const res = await axios.get(url, {
          timeout: 8000,
          headers: { 'User-Agent': 'WorkshopHub-EventDiscovery/1.0 (+https://workshophub.local)' }
        });
        const results = Array.isArray(res.data?.results) ? res.data.results : [];
        for (const item of results) {
          const startDate = item.start_date ? new Date(item.start_date) : null;
          if (!startDate || Number.isNaN(startDate.getTime()) || startDate < now) continue;
          const eventUrl = item.url?.startsWith('http')
            ? item.url
            : `https://gdg.community.dev${item.url || ''}`;
          events.push({
            title: item.title,
            description: item.short_description || '',
            organizer: chapter.organizer,
            category: inferCategory(item.title, item.short_description),
            startDate,
            endDate: item.end_date ? new Date(item.end_date) : startDate,
            venue: item.venue_name || (item.event_type_title?.toLowerCase().includes('virtual') ? 'Online' : chapter.city),
            city: item.venue_city || chapter.city,
            mode: item.event_type_title?.toLowerCase().includes('virtual') ? 'Online' : 'Offline',
            price: 'Free',
            imageUrl: item.picture?.url || '',
            sourceName: 'GDG Community',
            sourceUrl: eventUrl,
            externalRegistrationUrl: eventUrl,
            externalEventId: String(item.id || ''),
            tags: ['GDG', chapter.city, 'Community']
          });
        }
      } catch {
        // Fallback: try public HTML page with Cheerio if API endpoint is unavailable
        try {
          const htmlRes = await axios.get(`https://gdg.community.dev/${chapter.slug}/`, {
            timeout: 8000,
            headers: { 'User-Agent': 'WorkshopHub-EventDiscovery/1.0' }
          });
          const $ = cheerio.load(htmlRes.data);
          $('a[href*="/events/details/"]').each((_, el) => {
            const href = $(el).attr('href');
            const title = $(el).text().trim();
            if (title && href && title.length > 5) {
              const fullUrl = href.startsWith('http') ? href : `https://gdg.community.dev${href}`;
              events.push({
                title,
                description: `Public community event hosted by ${chapter.organizer}`,
                organizer: chapter.organizer,
                category: inferCategory(title),
                startDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
                endDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
                venue: chapter.city,
                city: chapter.city,
                mode: 'Offline',
                price: 'Free',
                imageUrl: '',
                sourceName: 'GDG Community',
                sourceUrl: fullUrl,
                externalRegistrationUrl: fullUrl,
                externalEventId: fullUrl.split('/').filter(Boolean).pop() || '',
                tags: ['GDG', chapter.city]
              });
            }
          });
        } catch {
          // Respectful failure: skip unreachable source without crashing sync
        }
      }
    }

    return events;
  }
};
