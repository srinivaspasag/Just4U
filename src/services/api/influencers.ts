import { supabase } from './client';

export async function fetchInfluencers() {
  const { data, error } = await supabase
    .from('influencer_profiles')
    .select('*')
    .eq('is_active', true)
    .order('total_followers', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function fetchInfluencerById(influencerId: string) {
  const { data, error } = await supabase
    .from('influencer_profiles')
    .select('*')
    .eq('id', influencerId)
    .single();

  if (error) throw error;
  return data;
}

export async function fetchInfluencerPosts(influencerId?: string) {
  let query = supabase
    .from('influencer_posts')
    .select('*')
    .eq('is_published', true)
    .order('published_at', { ascending: false });

  if (influencerId) {
    query = query.eq('influencer_id', influencerId);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function fetchFollowedInfluencers(userId: string) {
  const { data, error } = await supabase
    .from('influencer_follows')
    .select('influencer_id')
    .eq('follower_id', userId);

  if (error) throw error;
  return (data || []).map(f => f.influencer_id);
}

export async function followInfluencer(userId: string, influencerId: string) {
  const { error } = await supabase
    .from('influencer_follows')
    .insert({ follower_id: userId, influencer_id: influencerId });

  if (error) throw error;
}

export async function unfollowInfluencer(userId: string, influencerId: string) {
  const { error } = await supabase
    .from('influencer_follows')
    .delete()
    .eq('follower_id', userId)
    .eq('influencer_id', influencerId);

  if (error) throw error;
}

export async function checkPostLike(postId: string, userId: string) {
  const { data } = await supabase
    .from('influencer_post_likes')
    .select('id')
    .eq('post_id', postId)
    .eq('user_id', userId)
    .single();

  return !!data;
}

export async function likeInfluencerPost(userId: string, postId: string) {
  const { error } = await supabase
    .from('influencer_post_likes')
    .insert({ user_id: userId, post_id: postId });

  if (error) throw error;
}

export async function unlikeInfluencerPost(userId: string, postId: string) {
  const { error } = await supabase
    .from('influencer_post_likes')
    .delete()
    .eq('user_id', userId)
    .eq('post_id', postId);

  if (error) throw error;
}

export async function fetchInfluencerByProductId(productId: string) {
  const { data, error } = await supabase
    .from('products')
    .select('influencer_id')
    .eq('id', productId)
    .single();

  if (error || !data?.influencer_id) return null;
  return fetchInfluencerById(data.influencer_id);
}

export async function fetchInfluencerProducts(influencerId: string) {
  const { data, error } = await supabase
    .from('products')
    .select(`
      *,
      product_variants (
        price,
        image_urls
      )
    `)
    .eq('influencer_id', influencerId)
    .eq('is_active', true);

  if (error) throw error;
  return data || [];
}
