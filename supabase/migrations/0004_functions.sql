-- Dulce Capricho — RPC privadas de pedidos

CREATE OR REPLACE FUNCTION public.register_order_attempt(p_ip_hash text)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_window timestamptz := date_trunc('hour', now());
  v_count integer;
BEGIN
  IF p_ip_hash IS NULL OR char_length(p_ip_hash) < 1 OR char_length(p_ip_hash) > 64 THEN
    RAISE EXCEPTION 'ip_hash inválido';
  END IF;

  INSERT INTO public.rate_limits (ip_hash, window_start, count)
  VALUES (p_ip_hash, v_window, 1)
  ON CONFLICT (ip_hash, window_start)
  DO UPDATE SET count = public.rate_limits.count + 1
  RETURNING count INTO v_count;

  RETURN v_count;
END;
$$;

CREATE OR REPLACE FUNCTION public.create_order(p_payload jsonb)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_key text;
  v_existing public.orders%ROWTYPE;
  v_order public.orders%ROWTYPE;
  v_reference text;
  v_total numeric(12,2);
  v_item jsonb;
  v_product public.products%ROWTYPE;
  v_items jsonb := '[]'::jsonb;
  v_quantity integer;
  v_product_id uuid;
  v_duplicate_count integer;
  v_attempt integer := 0;
BEGIN
  IF p_payload IS NULL OR jsonb_typeof(p_payload) <> 'object' THEN
    RAISE EXCEPTION 'payload inválido';
  END IF;

  v_key := p_payload->>'idempotencyKey';
  IF v_key IS NULL OR char_length(v_key) < 1 OR char_length(v_key) > 64 THEN
    RAISE EXCEPTION 'idempotencyKey inválida';
  END IF;

  SELECT * INTO v_existing
  FROM public.orders
  WHERE idempotency_key = v_key;

  IF FOUND THEN
    SELECT COALESCE(jsonb_agg(jsonb_build_object(
      'productId', oi.product_id,
      'productName', oi.product_name,
      'unitPrice', oi.unit_price,
      'quantity', oi.quantity
    ) ORDER BY oi.created_at), '[]'::jsonb)
    INTO v_items
    FROM public.order_items oi
    WHERE oi.order_id = v_existing.id;

    RETURN jsonb_build_object(
      'id', v_existing.id,
      'reference', v_existing.reference,
      'status', v_existing.status,
      'totalAmount', v_existing.total_amount,
      'desiredDate', v_existing.desired_date,
      'customerName', v_existing.customer_name,
      'fulfillment', v_existing.fulfillment,
      'customerNotes', v_existing.customer_notes,
      'items', v_items
    );
  END IF;

  IF char_length(COALESCE(p_payload->>'customerName', '')) NOT BETWEEN 2 AND 120 THEN
    RAISE EXCEPTION 'nombre de cliente inválido';
  END IF;
  IF char_length(COALESCE(p_payload->>'customerPhone', '')) NOT BETWEEN 7 AND 30 THEN
    RAISE EXCEPTION 'teléfono de cliente inválido';
  END IF;
  IF (p_payload->>'desiredDate') IS NULL THEN
    RAISE EXCEPTION 'fecha deseada inválida';
  END IF;

  IF jsonb_typeof(p_payload->'items') <> 'array'
    OR jsonb_array_length(p_payload->'items') < 1
    OR jsonb_array_length(p_payload->'items') > 20 THEN
    RAISE EXCEPTION 'items inválidos';
  END IF;

  SELECT count(DISTINCT item->>'productId')
  INTO v_duplicate_count
  FROM jsonb_array_elements(p_payload->'items') item;
  IF v_duplicate_count <> jsonb_array_length(p_payload->'items') THEN
    RAISE EXCEPTION 'productos duplicados';
  END IF;

  v_total := 0;
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_payload->'items')
  LOOP
    v_product_id := (v_item->>'productId')::uuid;
    v_quantity := (v_item->>'quantity')::integer;

    IF v_quantity IS NULL OR v_quantity NOT BETWEEN 1 AND 999 THEN
      RAISE EXCEPTION 'cantidad inválida';
    END IF;

    SELECT * INTO v_product
    FROM public.products
    WHERE id = v_product_id;

    IF NOT FOUND OR NOT v_product.is_active THEN
      RAISE EXCEPTION 'producto inexistente';
    END IF;

    IF v_product.availability = 'no_disponible' THEN
      RAISE EXCEPTION 'producto no disponible';
    END IF;

    IF v_product.price IS NULL THEN
      v_total := NULL;
    ELSIF v_total IS NOT NULL THEN
      v_total := v_total + (v_product.price * v_quantity);
    END IF;

    v_items := v_items || jsonb_build_object(
      'productId', v_product.id,
      'productName', v_product.name,
      'unitPrice', v_product.price,
      'quantity', v_quantity
    );
  END LOOP;

  LOOP
    v_reference := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12));
    BEGIN
      INSERT INTO public.orders (
        reference,
        status,
        customer_name,
        customer_phone,
        customer_email,
        desired_date,
        fulfillment,
        customer_notes,
        total_amount,
        idempotency_key,
        ip_hash
      ) VALUES (
        v_reference,
        'pendiente',
        p_payload->>'customerName',
        p_payload->>'customerPhone',
        NULLIF(p_payload->>'customerEmail', ''),
        (p_payload->>'desiredDate')::date,
        NULLIF(p_payload->>'fulfillment', '')::public.fulfillment_method,
        NULLIF(p_payload->>'customerNotes', ''),
        v_total,
        v_key,
        NULLIF(p_payload->>'ipHash', '')
      )
      RETURNING * INTO v_order;
      EXIT;
    EXCEPTION WHEN unique_violation THEN
      v_attempt := v_attempt + 1;
      IF v_attempt >= 5 THEN
        RAISE;
      END IF;
    END;
  END LOOP;

  FOR v_item IN SELECT * FROM jsonb_array_elements(p_payload->'items')
  LOOP
    v_product_id := (v_item->>'productId')::uuid;
    v_quantity := (v_item->>'quantity')::integer;

    SELECT * INTO v_product
    FROM public.products
    WHERE id = v_product_id;

    INSERT INTO public.order_items (
      order_id,
      product_id,
      product_name,
      unit_price,
      quantity
    ) VALUES (
      v_order.id,
      v_product.id,
      v_product.name,
      v_product.price,
      v_quantity
    );
  END LOOP;

  RETURN jsonb_build_object(
    'id', v_order.id,
    'reference', v_order.reference,
    'status', v_order.status,
    'totalAmount', v_order.total_amount,
    'desiredDate', v_order.desired_date,
    'customerName', v_order.customer_name,
    'fulfillment', v_order.fulfillment,
    'customerNotes', v_order.customer_notes,
    'items', v_items
  );
END;
$$;

REVOKE ALL ON FUNCTION public.register_order_attempt(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.register_order_attempt(text) TO service_role;

REVOKE ALL ON FUNCTION public.create_order(jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_order(jsonb) TO service_role;
