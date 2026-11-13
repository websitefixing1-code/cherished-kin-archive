-- Payment diagnostics (friendly messages for customers, full details for admins)
alter table public.payments
  add column if not exists error_code text,
  add column if not exists error_message text,
  add column if not exists http_status integer,
  add column if not exists attempt_count integer not null default 0,
  add column if not exists verification_status text not null default 'unverified',
  add column if not exists callback_count integer not null default 0,
  add column if not exists last_callback_payload jsonb,
  add column if not exists last_callback_at timestamptz,
  add column if not exists last_checked_at timestamptz,
  add column if not exists request_metadata jsonb,
  add column if not exists order_status text;

create table if not exists public.payment_events (
  id uuid primary key default gen_random_uuid(),
  payment_order_id text not null,
  user_id uuid,
  source text not null,
  event_type text not null,
  status_before text,
  status_after text,
  http_status integer,
  error_code text,
  error_message text,
  request jsonb,
  response jsonb,
  created_at timestamptz not null default now()
);
create index if not exists payment_events_order_idx on public.payment_events (payment_order_id, created_at desc);
grant select on public.payment_events to authenticated;
grant all on public.payment_events to service_role;
alter table public.payment_events enable row level security;
drop policy if exists "Admins read payment events" on public.payment_events;
create policy "Admins read payment events" on public.payment_events for select to authenticated
  using (public.has_role(auth.uid(), 'admin'::app_role) or public.has_role(auth.uid(), 'super_admin'::app_role));

-- Wallet orders: recheck the price against the price list
CREATE OR REPLACE FUNCTION public.place_order(p_product_category product_category, p_product_name text, p_package_name text, p_quantity numeric, p_price numeric, p_product_details jsonb, p_payment_method text DEFAULT 'credit'::text, p_coupon_code text DEFAULT NULL::text)
 RETURNS product_orders
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  v_user_id uuid := auth.uid();
  v_profile record;
  v_username text;
  v_order product_orders%rowtype;
  v_attempts int := 0;
  v_order_number text;
  v_coupon record;
  v_discount numeric := 0;
  v_final_price numeric;
  v_coupon_metadata jsonb := '{}'::jsonb;
  v_qty numeric;
  v_list_price numeric;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  SELECT p.id, p.username, p.email, p.balance
  INTO v_profile
  FROM public.profiles p
  WHERE p.id = v_user_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'User profile not found';
  END IF;

  -- Server-side price check: never trust the price sent by the browser.
  IF EXISTS (SELECT 1 FROM public.game_product_prices g WHERE g.game = p_product_category::text) THEN
    v_qty := COALESCE(NULLIF(p_product_details->>'purchase_quantity','')::numeric, 1);
    IF v_qty IS NULL OR v_qty < 1 OR v_qty > 100 OR v_qty <> trunc(v_qty) THEN
      RAISE EXCEPTION 'Invalid quantity';
    END IF;
    SELECT g.price INTO v_list_price FROM public.game_product_prices g
     WHERE g.game = p_product_category::text AND g.is_active
       AND lower(btrim(g.package_name)) = lower(btrim(p_package_name))
     ORDER BY g.display_order LIMIT 1;
    IF v_list_price IS NULL THEN
      RAISE EXCEPTION 'This package is no longer available. Please refresh the page and choose again.';
    END IF;
    p_price := round(v_list_price * v_qty, 2);
  ELSIF p_price IS NULL OR p_price < 0 THEN
    RAISE EXCEPTION 'Invalid price';
  END IF;

  v_final_price := p_price;

  -- Validate and apply coupon if provided
  IF p_coupon_code IS NOT NULL AND p_coupon_code != '' THEN
    -- Try user-specific coupon first
    SELECT * INTO v_coupon
    FROM coupons
    WHERE code = p_coupon_code
      AND (user_id = v_user_id OR user_id IS NULL)
      AND is_used = false
      AND use_count < max_uses
      AND expires_at > NOW()
    FOR UPDATE;

    IF NOT FOUND THEN
      -- Try global coupon rule
      SELECT cr.id, cr.discount_type, cr.discount_value, cr.max_discount_amount,
             cr.min_order_amount, cr.max_uses_per_user, cr.max_total_uses, cr.total_used,
             cr.applicable_categories, cr.coupon_code as code
      INTO v_coupon
      FROM coupon_rules cr
      WHERE cr.coupon_code = p_coupon_code
        AND cr.is_active = true
        AND cr.rule_type = 'global_code'
        AND (cr.starts_at IS NULL OR cr.starts_at <= NOW())
        AND (cr.expires_at IS NULL OR cr.expires_at > NOW())
        AND (cr.max_total_uses IS NULL OR cr.total_used < cr.max_total_uses)
      FOR UPDATE;

      IF NOT FOUND THEN
        RAISE EXCEPTION 'Invalid or expired coupon code';
      END IF;

      -- Check per-user usage for global codes
      IF v_coupon.max_uses_per_user IS NOT NULL THEN
        IF (SELECT COUNT(*) FROM promotion_analytics
            WHERE coupon_rule_id = v_coupon.id AND user_id = v_user_id) >= v_coupon.max_uses_per_user THEN
          RAISE EXCEPTION 'You have already used this coupon the maximum number of times';
        END IF;
      END IF;

      -- Check min order amount
      IF v_coupon.min_order_amount IS NOT NULL AND p_price < v_coupon.min_order_amount THEN
        RAISE EXCEPTION 'Minimum order amount of % is required for this coupon', v_coupon.min_order_amount;
      END IF;

      -- Check category restriction
      IF v_coupon.applicable_categories IS NOT NULL AND array_length(v_coupon.applicable_categories, 1) > 0 THEN
        IF NOT (p_product_category::text = ANY(v_coupon.applicable_categories)) THEN
          RAISE EXCEPTION 'This coupon is not valid for this product category';
        END IF;
      END IF;

      -- Calculate discount for global rule
      IF v_coupon.discount_type = 'percent' THEN
        v_discount := ROUND(p_price * v_coupon.discount_value / 100, 2);
        IF v_coupon.max_discount_amount IS NOT NULL AND v_discount > v_coupon.max_discount_amount THEN
          v_discount := v_coupon.max_discount_amount;
        END IF;
      ELSIF v_coupon.discount_type = 'fixed' THEN
        v_discount := LEAST(v_coupon.discount_value, p_price);
      END IF;

      v_final_price := GREATEST(p_price - v_discount, 0);

      -- Increment global rule usage
      UPDATE coupon_rules SET total_used = total_used + 1, updated_at = NOW() WHERE id = v_coupon.id;

      v_coupon_metadata := jsonb_build_object(
        'coupon_code', p_coupon_code,
        'coupon_rule_id', v_coupon.id,
        'discount_type', v_coupon.discount_type,
        'discount_value', v_coupon.discount_value,
        'discount_amount', v_discount,
        'original_price', p_price
      );

    ELSE
      -- User-specific coupon found - validate
      IF v_coupon.min_order_amount > 0 AND p_price < v_coupon.min_order_amount THEN
        RAISE EXCEPTION 'Minimum order amount of % is required for this coupon', v_coupon.min_order_amount;
      END IF;

      IF v_coupon.applicable_categories IS NOT NULL AND array_length(v_coupon.applicable_categories, 1) > 0 THEN
        IF NOT (p_product_category::text = ANY(v_coupon.applicable_categories)) THEN
          RAISE EXCEPTION 'This coupon is not valid for this product category';
        END IF;
      END IF;

      -- Calculate discount for user coupon
      IF v_coupon.discount_type = 'percent' THEN
        v_discount := ROUND(p_price * v_coupon.discount_value / 100, 2);
        IF v_coupon.max_discount_amount IS NOT NULL AND v_discount > v_coupon.max_discount_amount THEN
          v_discount := v_coupon.max_discount_amount;
        END IF;
      ELSIF v_coupon.discount_type = 'fixed' THEN
        v_discount := LEAST(v_coupon.discount_value, p_price);
      ELSE
        -- fallback to discount_percent for legacy coupons
        v_discount := ROUND(p_price * v_coupon.discount_percent / 100, 2);
      END IF;

      v_final_price := GREATEST(p_price - v_discount, 0);

      -- Mark coupon as used
      UPDATE coupons SET is_used = true, used_at = NOW(), use_count = use_count + 1 WHERE id = v_coupon.id;

      v_coupon_metadata := jsonb_build_object(
        'coupon_code', p_coupon_code,
        'coupon_id', v_coupon.id,
        'discount_type', v_coupon.discount_type,
        'discount_value', v_coupon.discount_value,
        'discount_amount', v_discount,
        'original_price', p_price
      );
    END IF;
  END IF;

  -- Check sufficient balance
  IF v_profile.balance < v_final_price THEN
    RAISE EXCEPTION 'Insufficient credits. You have % credits, but need % credits. Please top up your account.',
      v_profile.balance, v_final_price;
  END IF;

  v_username := COALESCE(v_profile.username, SPLIT_PART(v_profile.email, '@', 1), 'user');

  LOOP
    v_attempts := v_attempts + 1;
    v_order_number := LOWER(v_username) || '-' || SUBSTR(MD5(gen_random_uuid()::text), 1, 3);

    BEGIN
      INSERT INTO public.product_orders (
        user_id, user_email, user_name, order_number,
        product_category, product_name, package_name,
        quantity, price, product_details, status, payment_method, credits_deducted,
        metadata
      )
      VALUES (
        v_user_id, v_profile.email, v_username, v_order_number,
        p_product_category, p_product_name, p_package_name,
        p_quantity, v_final_price, COALESCE(p_product_details, '{}'::jsonb),
        'pending', COALESCE(p_payment_method, 'credit'), v_final_price,
        CASE WHEN v_discount > 0 THEN v_coupon_metadata ELSE '{}'::jsonb END
      )
      RETURNING * INTO v_order;

      UPDATE public.profiles
      SET balance = balance - v_final_price
      WHERE id = v_user_id;

      -- Log promotion analytics if coupon was used
      IF v_discount > 0 THEN
        INSERT INTO promotion_analytics (
          coupon_id, coupon_rule_id, user_id, order_id,
          discount_amount, original_price, final_price, event_type
        ) VALUES (
          (v_coupon_metadata->>'coupon_id')::uuid,
          (v_coupon_metadata->>'coupon_rule_id')::uuid,
          v_user_id, v_order.id,
          v_discount, p_price, v_final_price, 'coupon_used'
        );

        -- Update coupon used_on_order_id if user coupon
        IF v_coupon_metadata->>'coupon_id' IS NOT NULL THEN
          UPDATE coupons SET used_on_order_id = v_order.id WHERE id = (v_coupon_metadata->>'coupon_id')::uuid;
        END IF;
      END IF;

      INSERT INTO public.activity_logs (
        actor_id, actor_email, activity_type, action, description, target_type, target_id, metadata
      )
      VALUES (
        v_user_id, v_profile.email, 'order_created', 'Order Placed',
        FORMAT('Order %s placed. %s credits deducted.%s', v_order_number, v_final_price,
          CASE WHEN v_discount > 0 THEN FORMAT(' Coupon %s applied, saved %s.', p_coupon_code, v_discount) ELSE '' END),
        'order', v_order.id,
        jsonb_build_object('order_number', v_order_number, 'price', v_final_price, 'product', p_product_name,
          'coupon_code', p_coupon_code, 'discount', v_discount, 'original_price', p_price)
      );

      RETURN v_order;

    EXCEPTION
      WHEN unique_violation THEN
        IF v_attempts < 5 THEN
          CONTINUE;
        ELSE
          RAISE EXCEPTION 'Failed to create order after 5 attempts due to duplicate order number.';
        END IF;
    END;
  END LOOP;
END;
$function$;
