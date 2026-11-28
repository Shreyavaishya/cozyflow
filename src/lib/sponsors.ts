// The Supabase library is imported on demand so the landing, legal and sponsor pages stay light.
const getClient = async () => (await import('@/lib/supabase')).supabase;

export interface Sponsor {
  id: string;
  name: string;
  tagline: string;
  cta: string;
  url: string;
  emoji: string;
}

export interface PublicStats {
  users: number;
  weekly_active: number;
  sessions: number;
  minutes: number;
  impressions: number;
  clicks: number;
}

export const fetchSponsors = async (): Promise<Sponsor[]> => {
  const supabase = await getClient();
  if (!supabase) return [];
  const { data, error } = await supabase.from('sponsors').select('id, name, tagline, cta, url, emoji');
  return error || !data ? [] : (data as Sponsor[]);
};

export const trackSponsorEvent = (sponsorId: string, event: 'impression' | 'click') => {
  void getClient().then(supabase => supabase?.from('sponsor_events').insert({ sponsor_id: sponsorId, event }).then(() => {}));
};

export const fetchPublicStats = async (): Promise<PublicStats | null> => {
  const supabase = await getClient();
  if (!supabase) return null;
  const { data, error } = await supabase.rpc('public_stats');
  return error ? null : (data as PublicStats);
};