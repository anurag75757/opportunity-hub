import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);
function parseDeadline(dateRange) {
  if (!dateRange || !dateRange.includes(' - ')) return null;
  const endPart = dateRange.split(' - ')[1].trim();
  const parsed = new Date(endPart);
  if (isNaN(parsed)) return null;
  return parsed.toISOString().split('T')[0]; // YYYY-MM-DD
}
// Starter feed sources (safe public JSON/API endpoints — easy to expand later)
async function fetchFromSources() {
  const discovered = [];

  // Example 1: Devpost public hackathons search API
  try {
    const res = await fetch('https://devpost.com/api/hackathons?status[]=open&per_page=10');
    if (res.ok) {
      const json = await res.json();
      for (const h of json.hackathons || []) {
        discovered.push({
          title: h.title?.trim(),
          organization: h.organization_name?.trim() || 'Devpost',
          category: 'Hackathons & Competitions',
          official_url: h.url,
          deadline: parseDeadline(h.submission_period_dates),
          description: `Submission period: ${h.submission_period_dates || 'Check official link'}`,
          status: 'approved',
        });
      }
    }
  } catch (err) {
    console.warn('Devpost fetch skipped:', err.message);
  }

  return discovered.filter((item) => item.title && item.official_url);
}

async function run() {
  const items = await fetchFromSources();
  console.log(`Fetched ${items.length} candidate opportunities.`);

  if (items.length === 0) return;

  // Fetch existing URLs so we don't insert duplicates
  const { data: existing, error: fetchError } = await supabase
    .from('opportunities')
    .select('official_url');

  if (fetchError) {
    console.error('Failed to read existing URLs:', fetchError);
    process.exit(1);
  }
const todayISO = new Date().toISOString().split('T')[0];

  const { error: cleanupError } = await supabase
    .from('opportunities')
    .update({ status: 'expired' })
    .lt('deadline', todayISO)
    .eq('status', 'approved');

  if (cleanupError) {
    console.error('Error marking expired opportunities:', cleanupError);
  } else {
    console.log(`Marked opportunities with deadlines before ${todayISO} as expired`);
  }
  const existingUrls = new Set((existing || []).map((r) => r.official_url));
  const newItems = items.filter((item) => !existingUrls.has(item.official_url));

  if (newItems.length === 0) {
    console.log('No new unique opportunities to insert.');
    return;
  }

  const { error: insertError } = await supabase
    .from('opportunities')
    .insert(newItems);

  if (insertError) {
    console.error('Insert failed:', insertError);
    process.exit(1);
  }

  console.log(`Inserted ${newItems.length} new approved opportunities!`);
}

run();