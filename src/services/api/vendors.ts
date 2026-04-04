import { supabase } from './client';

export async function fetchVendors() {
  const { data, error } = await supabase
    .from('vendors')
    .select('*')
    .order('follower_count', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function fetchVendorById(vendorId: string) {
  const { data, error } = await supabase
    .from('vendors')
    .select('*')
    .eq('id', vendorId)
    .single();

  if (error) throw error;
  return data;
}

export async function fetchVendorPosts(vendorId?: string) {
  let query = supabase
    .from('vendor_feed')
    .select('*')
    .order('created_at', { ascending: false });

  if (vendorId) {
    query = query.eq('vendor_id', vendorId);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function fetchVendorStories(vendorId?: string) {
  let query = supabase
    .from('vendor_stories')
    .select('*')
    .eq('is_active', true)
    .gt('expires_at', new Date().toISOString())
    .order('created_at', { ascending: false });

  if (vendorId) {
    query = query.eq('vendor_id', vendorId);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function fetchFollowedVendors(userId: string) {
  const { data, error } = await supabase
    .from('vendor_follows')
    .select('vendor_id')
    .eq('follower_id', userId);

  if (error) throw error;
  return (data || []).map(f => f.vendor_id);
}

export async function followVendor(userId: string, vendorId: string) {
  const { error } = await supabase
    .from('vendor_follows')
    .insert({ follower_id: userId, vendor_id: vendorId });

  if (error) throw error;
}

export async function unfollowVendor(userId: string, vendorId: string) {
  const { error } = await supabase
    .from('vendor_follows')
    .delete()
    .eq('follower_id', userId)
    .eq('vendor_id', vendorId);

  if (error) throw error;
}

export async function checkPostLike(postId: string, userId: string) {
  const { data } = await supabase
    .from('vendor_post_likes')
    .select('id')
    .eq('post_id', postId)
    .eq('user_id', userId)
    .single();

  return !!data;
}

export async function likeVendorPost(userId: string, postId: string) {
  const { error } = await supabase
    .from('vendor_post_likes')
    .insert({ user_id: userId, post_id: postId });

  if (error) throw error;
}

export async function unlikeVendorPost(userId: string, postId: string) {
  const { error } = await supabase
    .from('vendor_post_likes')
    .delete()
    .eq('user_id', userId)
    .eq('post_id', postId);

  if (error) throw error;
}

export async function viewVendorStory(userId: string, storyId: string) {
  const { error } = await supabase
    .from('vendor_story_views')
    .insert({ user_id: userId, story_id: storyId });

  if (error) throw error;
}

export async function fetchVendorByProductId(productId: string) {
  const { data, error } = await supabase
    .from('products')
    .select('vendor_id')
    .eq('id', productId)
    .single();

  if (error || !data?.vendor_id) return null;
  return fetchVendorById(data.vendor_id);
}

export async function fetchVendorProducts(vendorId: string) {
  const { data, error } = await supabase
    .from('products')
    .select(`
      *,
      product_variants (
        price,
        image_urls
      )
    `)
    .eq('vendor_id', vendorId)
    .eq('is_active', true);

  if (error) throw error;
  return data || [];
}
