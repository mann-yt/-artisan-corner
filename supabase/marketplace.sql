-- Artisan's Corner: demo marketplace orders, stock reservation and commission ledger.
-- Run this once in Supabase SQL Editor after the existing products, product_reviews
-- and wishlists tables have been created. This is a coursework DEMO checkout only.
-- It does NOT connect to Razorpay/Stripe/UPI and does NOT move real money.

begin;

-- Inventory is maintained by each maker and locked during order placement.
alter table public.products
  add column if not exists stock_quantity integer not null default 10;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'products_stock_quantity_nonnegative'
      and conrelid = 'public.products'::regclass
  ) then
    alter table public.products
      add constraint products_stock_quantity_nonnegative
      check (stock_quantity >= 0);
  end if;
end $$;

create table if not exists public.marketplace_orders (
  id uuid primary key default gen_random_uuid(),
  buyer_id uuid not null references auth.users(id) on delete restrict,
  shipping_address jsonb not null,
  currency text not null default 'INR' check (currency = 'INR'),
  subtotal_paise bigint not null default 0 check (subtotal_paise >= 0),
  commission_paise bigint not null default 0 check (commission_paise >= 0),
  total_paise bigint not null default 0 check (total_paise >= 0),
  status text not null default 'pending_payment'
    check (status in ('pending_payment', 'paid', 'cancelled')),
  payment_method text not null default 'demo_sandbox'
    check (payment_method = 'demo_sandbox'),
  created_at timestamptz not null default now(),
  paid_at timestamptz
);

create table if not exists public.marketplace_vendor_orders (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.marketplace_orders(id) on delete cascade,
  maker_id uuid not null references auth.users(id) on delete restrict,
  subtotal_paise bigint not null default 0 check (subtotal_paise >= 0),
  commission_paise bigint not null default 0 check (commission_paise >= 0),
  vendor_amount_paise bigint not null default 0 check (vendor_amount_paise >= 0),
  status text not null default 'pending_payment'
    check (status in ('pending_payment', 'paid', 'cancelled')),
  created_at timestamptz not null default now(),
  unique (order_id, maker_id)
);

create table if not exists public.marketplace_order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.marketplace_orders(id) on delete cascade,
  vendor_order_id uuid not null references public.marketplace_vendor_orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  maker_id uuid not null references auth.users(id) on delete restrict,
  product_name text not null,
  unit_price_paise bigint not null check (unit_price_paise >= 0),
  quantity integer not null check (quantity between 1 and 50),
  line_subtotal_paise bigint not null check (line_subtotal_paise >= 0),
  commission_paise bigint not null check (commission_paise >= 0),
  vendor_amount_paise bigint not null check (vendor_amount_paise >= 0),
  created_at timestamptz not null default now()
);

create table if not exists public.marketplace_commission_ledger (
  id uuid primary key default gen_random_uuid(),
  order_item_id uuid not null unique references public.marketplace_order_items(id) on delete cascade,
  order_id uuid not null references public.marketplace_orders(id) on delete cascade,
  maker_id uuid not null references auth.users(id) on delete restrict,
  line_subtotal_paise bigint not null check (line_subtotal_paise >= 0),
  commission_paise bigint not null check (commission_paise >= 0),
  vendor_amount_paise bigint not null check (vendor_amount_paise >= 0),
  status text not null default 'pending'
    check (status in ('pending', 'earned', 'reversed')),
  created_at timestamptz not null default now()
);

create index if not exists marketplace_orders_buyer_created_idx
  on public.marketplace_orders (buyer_id, created_at desc);
create index if not exists marketplace_vendor_orders_maker_created_idx
  on public.marketplace_vendor_orders (maker_id, created_at desc);
create index if not exists marketplace_order_items_order_idx
  on public.marketplace_order_items (order_id);
create index if not exists marketplace_order_items_vendor_idx
  on public.marketplace_order_items (vendor_order_id);
create index if not exists marketplace_commission_maker_idx
  on public.marketplace_commission_ledger (maker_id, created_at desc);

alter table public.marketplace_orders enable row level security;
alter table public.marketplace_vendor_orders enable row level security;
alter table public.marketplace_order_items enable row level security;
alter table public.marketplace_commission_ledger enable row level security;

-- Buyers can read their orders; makers can read an order only if it contains their vendor order.
drop policy if exists "Buyers and makers read their marketplace orders" on public.marketplace_orders;
create policy "Buyers and makers read their marketplace orders"
  on public.marketplace_orders for select to authenticated
  using (
    buyer_id = auth.uid()
    or exists (
      select 1 from public.marketplace_vendor_orders vo
      where vo.order_id = marketplace_orders.id and vo.maker_id = auth.uid()
    )
  );

drop policy if exists "Makers read their vendor orders" on public.marketplace_vendor_orders;
create policy "Makers read their vendor orders"
  on public.marketplace_vendor_orders for select to authenticated
  using (maker_id = auth.uid());

drop policy if exists "Buyers and makers read relevant order items" on public.marketplace_order_items;
create policy "Buyers and makers read relevant order items"
  on public.marketplace_order_items for select to authenticated
  using (
    maker_id = auth.uid()
    or exists (
      select 1 from public.marketplace_orders o
      where o.id = marketplace_order_items.order_id and o.buyer_id = auth.uid()
    )
  );

drop policy if exists "Makers read their commission ledger" on public.marketplace_commission_ledger;
create policy "Makers read their commission ledger"
  on public.marketplace_commission_ledger for select to authenticated
  using (maker_id = auth.uid());

revoke all on public.marketplace_orders from anon, authenticated;
revoke all on public.marketplace_vendor_orders from anon, authenticated;
revoke all on public.marketplace_order_items from anon, authenticated;
revoke all on public.marketplace_commission_ledger from anon, authenticated;
grant select on public.marketplace_orders to authenticated;
grant select on public.marketplace_vendor_orders to authenticated;
grant select on public.marketplace_order_items to authenticated;
grant select on public.marketplace_commission_ledger to authenticated;

-- Create an order using current database prices, reserve inventory under row locks,
-- take a 5% commission per line in integer paise, and snapshot vendor/item values.
create or replace function public.place_demo_order(
  p_shipping_address jsonb,
  p_items jsonb
)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_buyer_id uuid := auth.uid();
  v_order_id uuid := gen_random_uuid();
  v_item jsonb;
  v_product_id uuid;
  v_quantity integer;
  v_product record;
  v_vendor_order_id uuid;
  v_order_item_id uuid;
  v_unit_price_paise bigint;
  v_line_subtotal_paise bigint;
  v_line_commission_paise bigint;
  v_vendor_amount_paise bigint;
  v_subtotal_paise bigint := 0;
  v_commission_paise bigint := 0;
begin
  if v_buyer_id is null then
    raise exception 'Please sign in before checkout.';
  end if;

  if p_shipping_address is null or jsonb_typeof(p_shipping_address) <> 'object' then
    raise exception 'A valid delivery address is required.';
  end if;
  if coalesce(length(trim(p_shipping_address->>'full_name')), 0) not between 2 and 100
     or coalesce(length(trim(p_shipping_address->>'address_line1')), 0) not between 5 and 250
     or coalesce(length(trim(p_shipping_address->>'city')), 0) not between 2 and 80
     or coalesce(length(trim(p_shipping_address->>'state')), 0) not between 2 and 80
     or coalesce(length(trim(p_shipping_address->>'phone')), 0) not between 8 and 20
     or coalesce(length(trim(p_shipping_address->>'postal_code')), 0) not between 4 and 10 then
    raise exception 'Please complete all delivery address fields.';
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array'
     or jsonb_array_length(p_items) = 0 or jsonb_array_length(p_items) > 20 then
    raise exception 'Your cart must contain between 1 and 20 products.';
  end if;

  if exists (
    select 1
    from jsonb_array_elements(p_items) as item(value)
    group by item.value->>'product_id'
    having count(*) > 1
  ) then
    raise exception 'Duplicate product lines are not allowed. Update the quantity in your cart.';
  end if;

  insert into public.marketplace_orders (id, buyer_id, shipping_address)
  values (v_order_id, v_buyer_id, p_shipping_address);

  -- Stable ordering reduces the chance of deadlocks when two buyers order overlapping products.
  for v_item in
    select value
    from jsonb_array_elements(p_items) as items(value)
    order by value->>'product_id'
  loop
    begin
      v_product_id := (v_item->>'product_id')::uuid;
      v_quantity := (v_item->>'quantity')::integer;
    exception when others then
      raise exception 'Each cart item must contain a valid product ID and quantity.';
    end;

    if v_quantity is null or v_quantity < 1 or v_quantity > 50 then
      raise exception 'Product quantity must be between 1 and 50.';
    end if;

    select p.id, p.name, p.maker_id, p.price, p.stock_quantity
      into v_product
      from public.products p
      where p.id = v_product_id and p.is_published = true
      for update;

    if not found then
      raise exception 'A selected product is no longer published.';
    end if;
    if v_product.stock_quantity < v_quantity then
      raise exception 'Insufficient stock for product: %', v_product.name;
    end if;
    if v_product.price is null or v_product.price <= 0 then
      raise exception 'The selected product has an invalid price.';
    end if;

    v_unit_price_paise := round(v_product.price * 100)::bigint;
    v_line_subtotal_paise := v_unit_price_paise * v_quantity;
    v_line_commission_paise := round(v_line_subtotal_paise::numeric * 0.05)::bigint;
    v_vendor_amount_paise := v_line_subtotal_paise - v_line_commission_paise;

    update public.products
      set stock_quantity = stock_quantity - v_quantity
      where id = v_product.id;

    insert into public.marketplace_vendor_orders (
      order_id, maker_id, subtotal_paise, commission_paise, vendor_amount_paise
    ) values (
      v_order_id, v_product.maker_id, v_line_subtotal_paise,
      v_line_commission_paise, v_vendor_amount_paise
    )
    on conflict (order_id, maker_id) do update set
      subtotal_paise = marketplace_vendor_orders.subtotal_paise + excluded.subtotal_paise,
      commission_paise = marketplace_vendor_orders.commission_paise + excluded.commission_paise,
      vendor_amount_paise = marketplace_vendor_orders.vendor_amount_paise + excluded.vendor_amount_paise
    returning id into v_vendor_order_id;

    insert into public.marketplace_order_items (
      order_id, vendor_order_id, product_id, maker_id, product_name,
      unit_price_paise, quantity, line_subtotal_paise,
      commission_paise, vendor_amount_paise
    ) values (
      v_order_id, v_vendor_order_id, v_product.id, v_product.maker_id, v_product.name,
      v_unit_price_paise, v_quantity, v_line_subtotal_paise,
      v_line_commission_paise, v_vendor_amount_paise
    ) returning id into v_order_item_id;

    insert into public.marketplace_commission_ledger (
      order_item_id, order_id, maker_id, line_subtotal_paise,
      commission_paise, vendor_amount_paise
    ) values (
      v_order_item_id, v_order_id, v_product.maker_id, v_line_subtotal_paise,
      v_line_commission_paise, v_vendor_amount_paise
    );

    v_subtotal_paise := v_subtotal_paise + v_line_subtotal_paise;
    v_commission_paise := v_commission_paise + v_line_commission_paise;
  end loop;

  update public.marketplace_orders
    set subtotal_paise = v_subtotal_paise,
        commission_paise = v_commission_paise,
        total_paise = v_subtotal_paise
    where id = v_order_id;

  return v_order_id;
end;
$$;

-- Simulated sandbox callback. This marks the coursework demo order as paid;
-- it is not a payment-provider webhook and must not be used for real payments.
create or replace function public.confirm_demo_payment(p_order_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_buyer_id uuid;
  v_status text;
begin
  select buyer_id, status into v_buyer_id, v_status
    from public.marketplace_orders
    where id = p_order_id
    for update;

  if not found or v_buyer_id <> auth.uid() then
    raise exception 'Order not found.';
  end if;
  if v_status = 'paid' then
    return true;
  end if;
  if v_status <> 'pending_payment' then
    raise exception 'This order cannot be marked as paid.';
  end if;

  update public.marketplace_orders
    set status = 'paid', paid_at = now()
    where id = p_order_id;
  update public.marketplace_vendor_orders
    set status = 'paid'
    where order_id = p_order_id;
  update public.marketplace_commission_ledger
    set status = 'earned'
    where order_id = p_order_id;

  return true;
end;
$$;

-- Cancel an unpaid demo order and return its reserved units to inventory.
create or replace function public.cancel_demo_order(p_order_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_buyer_id uuid;
  v_status text;
  v_line record;
begin
  select buyer_id, status into v_buyer_id, v_status
    from public.marketplace_orders
    where id = p_order_id
    for update;

  if not found or v_buyer_id <> auth.uid() then
    raise exception 'Order not found.';
  end if;
  if v_status = 'cancelled' then
    return true;
  end if;
  if v_status <> 'pending_payment' then
    raise exception 'Only unpaid demo orders can be cancelled.';
  end if;

  for v_line in
    select product_id, quantity
    from public.marketplace_order_items
    where order_id = p_order_id and product_id is not null
  loop
    update public.products
      set stock_quantity = stock_quantity + v_line.quantity
      where id = v_line.product_id;
  end loop;

  update public.marketplace_orders set status = 'cancelled' where id = p_order_id;
  update public.marketplace_vendor_orders set status = 'cancelled' where order_id = p_order_id;
  update public.marketplace_commission_ledger set status = 'reversed' where order_id = p_order_id;

  return true;
end;
$$;

revoke all on function public.place_demo_order(jsonb, jsonb) from public;
revoke all on function public.confirm_demo_payment(uuid) from public;
revoke all on function public.cancel_demo_order(uuid) from public;
grant execute on function public.place_demo_order(jsonb, jsonb) to authenticated;
grant execute on function public.confirm_demo_payment(uuid) to authenticated;
grant execute on function public.cancel_demo_order(uuid) to authenticated;

-- New reviews are accepted only from the buyer of a paid order containing that product.
create or replace function public.enforce_verified_marketplace_review()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if auth.uid() is null or new.user_id is distinct from auth.uid() then
    raise exception 'Please sign in with the account that placed the order.';
  end if;

  if not exists (
    select 1
    from public.marketplace_order_items oi
    join public.marketplace_orders mo on mo.id = oi.order_id
    where oi.product_id::text = new.product_id
      and mo.buyer_id = new.user_id
      and mo.status = 'paid'
  ) then
    raise exception 'A verified paid order for this product is required before leaving a review.';
  end if;

  if exists (
    select 1 from public.product_reviews pr
    where pr.user_id = new.user_id and pr.product_id = new.product_id
  ) then
    raise exception 'You have already reviewed this product.';
  end if;

  return new;
end;
$$;

drop trigger if exists verify_marketplace_purchase_before_review on public.product_reviews;
create trigger verify_marketplace_purchase_before_review
  before insert on public.product_reviews
  for each row execute function public.enforce_verified_marketplace_review();

commit;
