import { supabase } from './client';

export interface SubmitReviewPayload {
  user_id: string;
  product_id: string;
  order_id: string;
  order_item_id?: string;
  rating: number;
  title?: string;
  comment?: string;
  media?: string[] | null;
}

export async function submitReview(payload: SubmitReviewPayload) {
  const { data, error } = await supabase
    .from('product_reviews')
    .insert(payload)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function fetchProductReviews(productId: string, limit = 20, offset = 0) {
  const { data, error } = await supabase
    .from('product_reviews')
    .select('*')
    .eq('product_id', productId)
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) throw error;
  return data || [];
}

export async function fetchUserReviews(userId: string) {
  const { data, error } = await supabase
    .from('product_reviews')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}
