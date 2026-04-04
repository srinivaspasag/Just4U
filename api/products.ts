import { supabase } from './client';

export interface ProductFilters {
  categoryId?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  isActive?: boolean;
  influencerId?: string;
  vendorId?: string;
  limit?: number;
  offset?: number;
  sortBy?: 'created_at' | 'price' | 'name';
  sortOrder?: 'asc' | 'desc';
}

export async function fetchProducts(filters: ProductFilters = {}) {
  let query = supabase
    .from('products')
    .select(`
      *,
      product_variants (
        *,
        color:colors (*),
        size:sizes (*)
      ),
      category:categories (id, name, slug)
    `);

  if (filters.isActive !== false) query = query.eq('is_active', true);
  if (filters.categoryId) query = query.eq('category_id', filters.categoryId);
  if (filters.search) query = query.ilike('name', `%${filters.search}%`);
  if (filters.minPrice) query = query.gte('base_price', filters.minPrice);
  if (filters.maxPrice) query = query.lte('base_price', filters.maxPrice);
  if (filters.influencerId) query = query.eq('influencer_id', filters.influencerId);
  if (filters.vendorId) query = query.eq('vendor_id', filters.vendorId);
  if (filters.sortBy) query = query.order(filters.sortBy, { ascending: filters.sortOrder === 'asc' });
  if (filters.limit) query = query.limit(filters.limit);
  if (filters.offset) query = query.range(filters.offset, filters.offset + (filters.limit || 20) - 1);

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function fetchProduct(id: string) {
  const { data, error } = await supabase
    .from('products')
    .select(`
      *,
      product_variants (
        *,
        color:colors (*),
        size:sizes (*)
      ),
      category:categories (id, name, slug),
      vendor:vendors (id, name, logo_url)
    `)
    .eq('id', id)
    .single();

  if (error) throw error;
  return data;
}

export async function fetchCategories() {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('is_active', true)
    .order('sort_order', { ascending: true });

  if (error) throw error;
  return data || [];
}

export async function fetchFeaturedProducts(type: string, limit = 10) {
  const { data, error } = await supabase
    .from('products')
    .select(`
      *,
      product_variants (
        price,
        image_urls
      )
    `)
    .eq('is_active', true)
    .eq('featured_type', type)
    .limit(limit);

  if (error) throw error;
  return data || [];
}

export async function fetchTrendingProducts(limit = 20) {
  const { data, error } = await supabase
    .from('products')
    .select(`
      *,
      product_variants (
        price,
        image_urls,
        video_urls
      )
    `)
    .eq('is_active', true)
    .order('views', { ascending: false })
    .limit(limit);

  if (error) throw error;
  return data || [];
}

export async function fetchSimilarProducts(productId: string, categoryId: string, limit = 10) {
  const { data, error } = await supabase
    .from('products')
    .select(`
      *,
      product_variants (
        price,
        image_urls
      )
    `)
    .eq('is_active', true)
    .eq('category_id', categoryId)
    .neq('id', productId)
    .limit(limit);

  if (error) throw error;
  return data || [];
}
