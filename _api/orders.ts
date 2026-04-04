import { supabase } from './client';

export interface CreateOrderPayload {
  user_id: string;
  status: string;
  payment_method: string;
  payment_status: string;
  payment_id?: string | null;
  total_amount: number;
  subtotal: number;
  shipping_amount: number;
  tax_amount: number;
  discount_amount: number;
  shipping_address: string;
  customer_name: string;
  customer_email?: string | null;
  customer_phone?: string | null;
  is_reseller_order?: boolean;
  reseller_margin_percentage?: number | null;
  reseller_margin_amount?: number | null;
  original_total?: number | null;
  reseller_profit?: number | null;
}

export interface CreateOrderItemPayload {
  order_id: string;
  product_id: string | null;
  product_name: string;
  product_image: string | null;
  quantity: number;
  unit_price: number;
  total_price: number;
  size: string | null;
  color: string | null;
}

export async function createOrder(payload: CreateOrderPayload) {
  const { data, error } = await supabase
    .from('orders')
    .insert([payload])
    .select('id, order_number')
    .single();

  if (error) throw error;
  return data;
}

export async function createOrderItems(items: CreateOrderItemPayload[]) {
  const { error } = await supabase
    .from('order_items')
    .insert(items);

  if (error) throw error;
}

export async function deleteOrder(orderId: string) {
  const { error } = await supabase
    .from('orders')
    .delete()
    .eq('id', orderId);

  if (error) throw error;
}

export async function fetchOrders(userId: string) {
  const { data, error } = await supabase
    .from('orders')
    .select(`
      id,
      order_number,
      status,
      total_amount,
      subtotal,
      discount_amount,
      shipping_amount,
      payment_method,
      payment_status,
      shipping_address,
      customer_name,
      customer_phone,
      created_at,
      updated_at,
      is_reseller_order,
      reseller_margin_amount,
      reseller_profit,
      order_items (
        id,
        product_id,
        product_name,
        product_image,
        quantity,
        unit_price,
        total_price,
        size,
        color
      )
    `)
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function fetchOrderDetails(orderId: string) {
  const { data, error } = await supabase
    .from('orders')
    .select(`
      id,
      order_number,
      status,
      total_amount,
      subtotal,
      discount_amount,
      shipping_amount,
      tax_amount,
      payment_method,
      payment_status,
      payment_id,
      shipping_address,
      customer_name,
      customer_email,
      customer_phone,
      created_at,
      updated_at,
      is_reseller_order,
      reseller_margin_percentage,
      reseller_margin_amount,
      original_total,
      reseller_profit,
      order_items (
        id,
        product_id,
        product_name,
        product_image,
        quantity,
        unit_price,
        total_price,
        size,
        color
      )
    `)
    .eq('id', orderId)
    .single();

  if (error) throw error;
  return data;
}

export async function createSupportTicket(ticket: {
  user_id: string;
  order_id: string;
  order_item_id?: string;
  issue_type: string;
  description: string;
  media_urls?: string[];
}) {
  const { data, error } = await supabase
    .from('order_support_tickets')
    .insert(ticket)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function fetchSupportTickets(userId: string) {
  const { data, error } = await supabase
    .from('order_support_tickets')
    .select(`
      id,
      order_id,
      order_item_id,
      issue_type,
      description,
      status,
      updates,
      media_urls,
      created_at,
      updated_at
    `)
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function createReturnRequest(request: {
  user_id: string;
  order_id: string;
  order_item_id: string;
  order_number: string;
  product_name: string;
  reason: string;
  description?: string;
  media_urls?: string[];
}) {
  const { data, error } = await supabase
    .from('order_return_requests')
    .insert(request)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function logCouponUsage(couponId: string, userId: string, orderId: string, discountAmount: number) {
  const { error } = await supabase
    .from('coupon_usage')
    .insert({
      coupon_id: couponId,
      user_id: userId,
      order_id: orderId,
      discount_amount: discountAmount,
    });

  if (error) throw error;
}
