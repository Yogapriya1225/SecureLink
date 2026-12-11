// Aggregates real visit records. Missing values are reported as "Unknown".
import LinkVisit from '../models/LinkVisit.js';
import ShortLink from '../models/ShortLink.js';

const groupBy = (linkId, field) =>
  LinkVisit.aggregate([
    { $match: { short_link_id: linkId } },
    { $group: { _id: { $ifNull: [`$${field}`, 'Unknown'] }, count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 20 },
  ]);

export async function linkAnalytics(link, { page, limit, days }) {
  const since = new Date(Date.now() - days * 86400000);
  const [browsers, devices, referrers, countries, byDate, history, recorded, top] = await Promise.all([
    groupBy(link._id, 'browser'),
    groupBy(link._id, 'device_type'),
    groupBy(link._id, 'referrer'),
    groupBy(link._id, 'country'),
    LinkVisit.aggregate([
      { $match: { short_link_id: link._id, visited_at: { $gte: since } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$visited_at' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
    LinkVisit.find({ short_link_id: link._id }).sort({ visited_at: -1 }).skip((page - 1) * limit).limit(limit),
    LinkVisit.countDocuments({ short_link_id: link._id }),
    ShortLink.find({ user_id: link.user_id }).sort({ click_count: -1 }).limit(5).select('short_code original_url click_count'),
  ]);
  return {
    total_clicks: link.click_count,
    browsers, devices, referrers, countries,
    clicks_by_date: byDate,
    visit_history: history,
    history_pagination: { page, limit, total: recorded, pages: Math.ceil(recorded / limit) },
    most_visited_links: top,
  };
}
