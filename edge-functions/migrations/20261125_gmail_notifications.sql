-- Isolated email subsystem. No payment functions, callbacks or fulfilment logic are modified.
BEGIN;

CREATE TABLE public.email_settings (
  id smallint PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  enabled boolean NOT NULL DEFAULT false,
  enabled_types text[] NOT NULL DEFAULT ARRAY['new_order','pending_order','payment_failed','email_failed','system_alert'],
  reminder_after_hours integer NOT NULL DEFAULT 2 CHECK (reminder_after_hours BETWEEN 1 AND 168),
  reminder_interval_hours integer NOT NULL DEFAULT 6 CHECK (reminder_interval_hours BETWEEN 1 AND 168),
  activated_at timestamptz,
  last_test_at timestamptz,
  sender_email text,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.email_settings TO authenticated;
GRANT ALL ON public.email_settings TO service_role;
ALTER TABLE public.email_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY email_settings_admin_read ON public.email_settings FOR SELECT TO authenticated USING (public.is_admin());
INSERT INTO public.email_settings(id) VALUES (1);

CREATE TABLE public.email_recipients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE CHECK (email = lower(btrim(email)) AND email ~ '^[A-Za-z0-9.!#$%&''*+/=?^_`{|}~-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$' AND length(email) <= 254),
  name text NOT NULL DEFAULT '' CHECK (length(name) <= 100),
  types text[] NOT NULL DEFAULT ARRAY['new_order'],
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (types <@ ARRAY['new_order','pending_order','payment_failed','email_failed','system_alert']::text[])
);
GRANT SELECT,INSERT,UPDATE,DELETE ON public.email_recipients TO authenticated;
GRANT ALL ON public.email_recipients TO service_role;
ALTER TABLE public.email_recipients ENABLE ROW LEVEL SECURITY;
CREATE POLICY email_recipients_admin ON public.email_recipients TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE TABLE public.user_email_preferences (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  enabled boolean NOT NULL DEFAULT false,
  order_confirmation boolean NOT NULL DEFAULT false,
  order_status boolean NOT NULL DEFAULT false,
  payment_confirmation boolean NOT NULL DEFAULT false,
  delivery boolean NOT NULL DEFAULT false,
  account boolean NOT NULL DEFAULT false,
  promotions boolean NOT NULL DEFAULT false,
  announcements boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT,INSERT,UPDATE ON public.user_email_preferences TO authenticated;
GRANT ALL ON public.user_email_preferences TO service_role;
ALTER TABLE public.user_email_preferences ENABLE ROW LEVEL SECURITY;
CREATE POLICY email_preferences_owner ON public.user_email_preferences TO authenticated USING (user_id=auth.uid()) WITH CHECK (user_id=auth.uid());

CREATE TABLE public.email_outbox (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_key text NOT NULL,
  recipient_kind text NOT NULL CHECK (recipient_kind IN ('admin','customer')),
  recipient_email text NOT NULL,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  category text NOT NULL,
  order_id uuid,
  subject text NOT NULL CHECK (length(subject) <= 200),
  payload jsonb NOT NULL DEFAULT '{}',
  status text NOT NULL DEFAULT 'queued' CHECK (status IN ('queued','sending','sent','failed','suppressed','uncertain')),
  attempts integer NOT NULL DEFAULT 0,
  next_attempt_at timestamptz NOT NULL DEFAULT now(),
  lease_owner uuid,
  lease_until timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  sent_at timestamptz,
  provider_message_id text,
  error_message text,
  reviewed_at timestamptz,
  UNIQUE(event_key,recipient_email,category)
);
GRANT SELECT ON public.email_outbox TO authenticated;
GRANT ALL ON public.email_outbox TO service_role;
ALTER TABLE public.email_outbox ENABLE ROW LEVEL SECURITY;
CREATE POLICY email_outbox_admin_read ON public.email_outbox FOR SELECT TO authenticated USING (public.is_admin());
CREATE INDEX email_outbox_queue_idx ON public.email_outbox(next_attempt_at,created_at) WHERE status='queued';
CREATE INDEX email_outbox_admin_idx ON public.email_outbox(created_at DESC);
CREATE INDEX email_outbox_order_idx ON public.email_outbox(order_id,category,created_at DESC);

CREATE TABLE public.email_notification_logs (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  outbox_id uuid NOT NULL REFERENCES public.email_outbox(id) ON DELETE CASCADE,
  attempt integer NOT NULL,
  status text NOT NULL,
  http_status integer,
  error_message text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(outbox_id,attempt)
);
GRANT SELECT ON public.email_notification_logs TO authenticated;
GRANT ALL ON public.email_notification_logs TO service_role;
GRANT USAGE,SELECT ON SEQUENCE public.email_notification_logs_id_seq TO service_role;
ALTER TABLE public.email_notification_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY email_logs_admin_read ON public.email_notification_logs FOR SELECT TO authenticated USING (public.is_admin());

CREATE TABLE public.email_runtime (
  id smallint PRIMARY KEY CHECK (id=1),
  worker_secret_hash text,
  collected_at timestamptz NOT NULL DEFAULT now(),
  installed_at timestamptz NOT NULL DEFAULT now(),
  schedule_enabled boolean NOT NULL DEFAULT false,
  last_dispatch_at timestamptz
);
GRANT ALL ON public.email_runtime TO service_role;
ALTER TABLE public.email_runtime ENABLE ROW LEVEL SECURITY;
INSERT INTO public.email_runtime(id) VALUES(1);

CREATE FUNCTION public.email_customer_allowed(_user uuid,_category text) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public,pg_temp AS $$
 SELECT coalesce((SELECT ep.enabled AND coalesce((to_jsonb(ep)->>_category)::boolean,false)
   AND coalesce(p.notification_prefs->>'email','true') <> 'false'
   AND u.email_confirmed_at IS NOT NULL AND u.email IS NOT NULL AND p.deactivated_at IS NULL
 FROM public.user_email_preferences ep JOIN auth.users u ON u.id=ep.user_id
 JOIN public.profiles p ON p.id=ep.user_id WHERE ep.user_id=_user),false)
$$;
REVOKE ALL ON FUNCTION public.email_customer_allowed(uuid,text) FROM PUBLIC,anon,authenticated;

CREATE FUNCTION public.email_enqueue_admin(_key text,_category text,_subject text,_payload jsonb,_order uuid DEFAULT NULL) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_temp AS $$
BEGIN
 INSERT INTO public.email_outbox(event_key,recipient_kind,recipient_email,category,subject,payload,order_id)
 SELECT _key,'admin',r.email,_category,left(_subject,200),_payload,_order
 FROM public.email_recipients r JOIN public.email_settings s ON s.id=1
 WHERE r.active AND _category=ANY(r.types) AND _category=ANY(s.enabled_types) AND s.enabled
 ON CONFLICT(event_key,recipient_email,category) DO NOTHING;
END $$;
REVOKE ALL ON FUNCTION public.email_enqueue_admin(text,text,text,jsonb,uuid) FROM PUBLIC,anon,authenticated;

CREATE FUNCTION public.email_enqueue_customer(_key text,_category text,_subject text,_payload jsonb,_user uuid,_order uuid DEFAULT NULL) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_temp AS $$
BEGIN
 IF NOT public.email_customer_allowed(_user,_category) OR NOT (SELECT enabled FROM public.email_settings WHERE id=1) THEN RETURN; END IF;
 INSERT INTO public.email_outbox(event_key,recipient_kind,recipient_email,user_id,category,subject,payload,order_id)
 SELECT _key,'customer',u.email,u.id,_category,left(_subject,200),_payload,_order FROM auth.users u WHERE u.id=_user
 ON CONFLICT(event_key,recipient_email,category) DO NOTHING;
END $$;
REVOKE ALL ON FUNCTION public.email_enqueue_customer(text,text,text,jsonb,uuid,uuid) FROM PUBLIC,anon,authenticated;

CREATE FUNCTION public.email_capture_order(_order public.product_orders,_new boolean) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_temp AS $$
DECLARE details jsonb; key text; category text;
BEGIN
 IF NOT EXISTS(SELECT 1 FROM public.email_settings WHERE id=1 AND enabled AND _order.created_at>=activated_at) THEN RETURN; END IF;
 details:=jsonb_build_object('order_number',_order.order_number,'customer_name',_order.user_name,
   'customer_email',_order.user_email,'customer_phone',(SELECT phone FROM public.profiles WHERE id=_order.user_id),
   'product',_order.product_name,'package',_order.package_name,'quantity',_order.quantity,'amount',_order.price,
   'created_at',_order.created_at,'status',_order.status::text);
 IF _new THEN
   key:='order-new:'||_order.id;
   PERFORM public.email_enqueue_admin(key,'new_order','New order '||_order.order_number,details,_order.id);
   PERFORM public.email_enqueue_customer(key,'order_confirmation','Order received: '||_order.order_number,details,_order.user_id,_order.id);
   IF _order.credits_deducted>0 THEN
     PERFORM public.email_enqueue_customer('wallet-paid:'||_order.id,'payment_confirmation','Wallet purchase: '||_order.order_number,details,_order.user_id,_order.id);
   END IF;
 ELSE
   key:='order-status:'||_order.id||':'||_order.status::text||':'||_order.updated_at::text;
   PERFORM public.email_enqueue_customer(key,'order_status','Order '||_order.order_number||': '||_order.status::text,details,_order.user_id,_order.id);
   IF _order.status::text='completed' THEN
     PERFORM public.email_enqueue_customer(key,'delivery','Order complete: '||_order.order_number,details,_order.user_id,_order.id);
   END IF;
 END IF;
END $$;
REVOKE ALL ON FUNCTION public.email_capture_order(public.product_orders,boolean) FROM PUBLIC,anon,authenticated;

CREATE FUNCTION public.email_order_event_trigger() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_temp AS $$
BEGIN
 IF TG_OP='INSERT' THEN PERFORM public.email_capture_order(NEW,true);
 ELSIF OLD.status IS DISTINCT FROM NEW.status THEN PERFORM public.email_capture_order(NEW,false);
 END IF;
 RETURN NEW;
EXCEPTION WHEN OTHERS THEN
 -- Never fail an order/payment transaction because of optional email work.
 RAISE WARNING 'Email order capture failed: %',SQLSTATE;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.email_order_event_trigger() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER email_only_order_events AFTER INSERT OR UPDATE OF status ON public.product_orders FOR EACH ROW EXECUTE FUNCTION public.email_order_event_trigger();

CREATE FUNCTION public.email_admin_command(_action text,_payload jsonb DEFAULT '{}') RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_temp AS $$
DECLARE settings public.email_settings; message public.email_outbox; recipient public.email_recipients; new_enabled boolean;
BEGIN
 IF auth.uid() IS NULL OR NOT public.is_admin() THEN RAISE EXCEPTION 'Administrator access required' USING ERRCODE='42501'; END IF;
 IF _action='settings' THEN
   SELECT * INTO settings FROM public.email_settings WHERE id=1 FOR UPDATE;
   new_enabled:=coalesce((_payload->>'enabled')::boolean,false);
   IF new_enabled AND (settings.last_test_at IS NULL OR NOT EXISTS(SELECT 1 FROM public.email_recipients WHERE active)) THEN
     RAISE EXCEPTION 'Add an active recipient and send a successful test before enabling emails';
   END IF;
   IF NOT ARRAY(SELECT jsonb_array_elements_text(_payload->'enabled_types')) <@ ARRAY['new_order','pending_order','payment_failed','email_failed','system_alert']::text[] THEN RAISE EXCEPTION 'Invalid notification type'; END IF;
   UPDATE public.email_settings SET enabled=new_enabled,
     enabled_types=ARRAY(SELECT jsonb_array_elements_text(_payload->'enabled_types')),
     reminder_after_hours=(_payload->>'reminder_after_hours')::integer,
     reminder_interval_hours=(_payload->>'reminder_interval_hours')::integer,
     activated_at=CASE WHEN new_enabled AND NOT settings.enabled THEN now() ELSE settings.activated_at END,
     updated_at=now() WHERE id=1;
   IF new_enabled AND NOT settings.enabled THEN UPDATE public.email_runtime SET collected_at=now() WHERE id=1; END IF;
   RETURN jsonb_build_object('success',true);
 ELSIF _action='test' THEN
   SELECT * INTO recipient FROM public.email_recipients WHERE id=(_payload->>'recipient_id')::uuid AND active;
   IF NOT FOUND THEN RAISE EXCEPTION 'Choose an active recipient'; END IF;
   INSERT INTO public.email_outbox(event_key,recipient_kind,recipient_email,category,subject,payload)
   VALUES('test:'||gen_random_uuid(),'admin',recipient.email,'test','Baba Gaming — Gmail test',jsonb_build_object('reason','Your Gmail notification connection is working. Automated sending is controlled separately.')) RETURNING * INTO message;
   RETURN jsonb_build_object('id',message.id);
 ELSIF _action='retry' THEN
   UPDATE public.email_outbox SET status='queued',attempts=0,next_attempt_at=now(),error_message=NULL,
     event_key=event_key||':retry:'||gen_random_uuid()
   WHERE id=(_payload->>'id')::uuid AND status='failed' RETURNING * INTO message;
   IF NOT FOUND THEN RAISE EXCEPTION 'Only definitively failed messages can be retried; uncertain sends require review'; END IF;
   RETURN jsonb_build_object('success',true);
 ELSIF _action='review' THEN
   UPDATE public.email_outbox SET reviewed_at=now() WHERE id=(_payload->>'id')::uuid AND status='uncertain';
   RETURN jsonb_build_object('success',true);
 END IF;
 RAISE EXCEPTION 'Unknown email operation';
END $$;
REVOKE ALL ON FUNCTION public.email_admin_command(text,jsonb) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.email_admin_command(text,jsonb) TO authenticated;

CREATE FUNCTION public.email_worker(_secret text,_action text,_payload jsonb DEFAULT '{}') RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,extensions,pg_temp AS $$
DECLARE cfg public.email_settings; runtime public.email_runtime; msg public.email_outbox;
  ord public.product_orders; pay public.payments; err record; details jsonb;
  result jsonb; owner uuid; target uuid; new_status text; allowed boolean; from_time timestamptz; until_time timestamptz;
BEGIN
 SELECT * INTO runtime FROM public.email_runtime WHERE id=1;
 IF runtime.worker_secret_hash IS NULL OR _secret IS NULL OR length(_secret)<32 OR
   encode(extensions.digest(_secret,'sha256'),'hex')<>runtime.worker_secret_hash THEN
   RAISE EXCEPTION 'Unauthorized email worker' USING ERRCODE='42501';
 END IF;
 SELECT * INTO cfg FROM public.email_settings WHERE id=1;
 IF _action='collect' THEN
   IF NOT pg_try_advisory_xact_lock(251125,1) THEN RETURN '{"skipped":true}'::jsonb; END IF;
   IF NOT cfg.enabled THEN RETURN '{"disabled":true}'::jsonb; END IF;
   from_time:=greatest(coalesce(cfg.activated_at,now()),runtime.collected_at-interval '5 minutes');
   until_time:=least(now()-interval '2 seconds',runtime.collected_at+interval '1 hour');
   IF until_time<from_time THEN RETURN '{"waiting":true}'::jsonb; END IF;
   FOR ord IN SELECT * FROM public.product_orders WHERE created_at>=from_time AND created_at<=until_time ORDER BY created_at LOOP
     PERFORM public.email_capture_order(ord,true);
   END LOOP;
   FOR pay IN SELECT * FROM public.payments WHERE updated_at>=from_time AND updated_at<=until_time AND payment_status IN ('SUCCESS','FAILED') LOOP
     details:=jsonb_build_object('payment_reference',pay.order_id,'product',pay.product_name,'amount',pay.amount,'status',pay.payment_status,'reason',CASE WHEN pay.payment_status='FAILED' THEN 'Payment was not completed.' ELSE 'Payment confirmed.' END);
     IF pay.payment_status='FAILED' THEN
       PERFORM public.email_enqueue_admin('payment:'||pay.id||':failed','payment_failed','Payment not completed: '||pay.order_id,details);
     ELSIF pay.verification_status='verified' THEN
       PERFORM public.email_enqueue_customer('payment:'||pay.id||':success','payment_confirmation','Payment confirmed: '||pay.order_id,details,pay.user_id);
     END IF;
   END LOOP;
   FOR ord IN SELECT * FROM public.product_orders WHERE status::text='pending' AND created_at>=cfg.activated_at
     AND created_at<=now()-make_interval(hours=>cfg.reminder_after_hours) LOOP
     details:=jsonb_build_object('order_number',ord.order_number,'product',ord.product_name,'package',ord.package_name,'amount',ord.price,'status','pending','created_at',ord.created_at);
     INSERT INTO public.email_outbox(event_key,recipient_kind,recipient_email,category,subject,payload,order_id)
     SELECT 'pending:'||ord.id||':'||floor(extract(epoch FROM now())/(cfg.reminder_interval_hours*3600))::text,
       'admin',r.email,'pending_order','Action needed: '||ord.order_number,details,ord.id
     FROM public.email_recipients r WHERE r.active AND 'pending_order'=ANY(r.types) AND 'pending_order'=ANY(cfg.enabled_types)
       AND NOT EXISTS(SELECT 1 FROM public.email_outbox old WHERE old.order_id=ord.id AND old.recipient_email=r.email
         AND old.category='pending_order' AND old.created_at>now()-make_interval(hours=>cfg.reminder_interval_hours) AND old.status<>'suppressed')
     ON CONFLICT(event_key,recipient_email,category) DO NOTHING;
   END LOOP;
   FOR err IN SELECT source,reason,count(*) AS count FROM public.backend_errors
     WHERE created_at>=from_time AND created_at<=until_time GROUP BY source,reason LOOP
     PERFORM public.email_enqueue_admin('system:'||md5(err.source||err.reason||date_trunc('hour',now())::text),'system_alert',
       'Service alert: '||left(err.source,100),jsonb_build_object('source',err.source,'reason',left(err.reason,500)));
   END LOOP;
   FOR err IN SELECT category,count(*) AS count FROM public.email_outbox WHERE status IN ('failed','uncertain')
     AND category NOT IN ('email_failed','test') AND created_at>=from_time GROUP BY category LOOP
     PERFORM public.email_enqueue_admin('email-failure:'||err.category||':'||date_trunc('day',now())::text,'email_failed',
       'Email sending needs attention',jsonb_build_object('source',err.category,'reason',err.count||' email(s) need review in Email Settings.'));
   END LOOP;
   UPDATE public.email_runtime SET collected_at=until_time,last_dispatch_at=now() WHERE id=1;
   RETURN '{"collected":true}'::jsonb;
 ELSIF _action='claim' THEN
   UPDATE public.email_outbox SET status='uncertain',error_message='Worker lease expired; check Gmail before resending.',lease_owner=NULL,lease_until=NULL
   WHERE status='sending' AND lease_until<now();
   owner:=(_payload->>'owner')::uuid;
   WITH picked AS (
     SELECT id FROM public.email_outbox WHERE status='queued' AND next_attempt_at<=now()
       AND (cfg.enabled OR category='test')
       AND (NOT (_payload ? 'id') OR id=(_payload->>'id')::uuid)
     ORDER BY created_at FOR UPDATE SKIP LOCKED LIMIT least(greatest(coalesce((_payload->>'limit')::integer,5),1),10)
   ), claimed AS (
     UPDATE public.email_outbox q SET status='sending',attempts=attempts+1,lease_owner=owner,lease_until=now()+interval '5 minutes'
     FROM picked WHERE q.id=picked.id RETURNING q.*
   ) SELECT coalesce(jsonb_agg(to_jsonb(claimed)),'[]') INTO result FROM claimed;
   RETURN result;
 ELSIF _action='prepare' THEN
   SELECT * INTO msg FROM public.email_outbox WHERE id=(_payload->>'id')::uuid AND status='sending'
     AND lease_owner=(_payload->>'owner')::uuid AND lease_until>now() FOR UPDATE;
   IF NOT FOUND THEN RETURN '{"allowed":false}'::jsonb; END IF;
   allowed:=cfg.enabled OR msg.category='test';
   IF msg.recipient_kind='customer' THEN
     allowed:=allowed AND public.email_customer_allowed(msg.user_id,msg.category)
       AND EXISTS(SELECT 1 FROM auth.users WHERE id=msg.user_id AND email=msg.recipient_email);
   ELSE
     allowed:=allowed AND EXISTS(SELECT 1 FROM public.email_recipients r WHERE r.email=msg.recipient_email AND r.active
       AND (msg.category='test' OR (msg.category=ANY(r.types) AND msg.category=ANY(cfg.enabled_types))));
   END IF;
   IF msg.category='pending_order' THEN allowed:=allowed AND EXISTS(SELECT 1 FROM public.product_orders WHERE id=msg.order_id AND status::text='pending'); END IF;
   IF NOT allowed THEN
     UPDATE public.email_outbox SET status='suppressed',error_message='Current preferences or notification settings do not allow this email.',lease_owner=NULL,lease_until=NULL WHERE id=msg.id;
     INSERT INTO public.email_notification_logs(outbox_id,attempt,status) VALUES(msg.id,msg.attempts,'suppressed') ON CONFLICT DO NOTHING;
   END IF;
   RETURN jsonb_build_object('allowed',allowed);
 ELSIF _action='finish' THEN
   SELECT * INTO msg FROM public.email_outbox WHERE id=(_payload->>'id')::uuid AND status='sending'
     AND lease_owner=(_payload->>'owner')::uuid FOR UPDATE;
   IF NOT FOUND THEN RETURN '{"recorded":false}'::jsonb; END IF;
   new_status:=_payload->>'status';
   IF new_status NOT IN ('sent','queued','failed','uncertain') THEN RAISE EXCEPTION 'Invalid send result'; END IF;
   UPDATE public.email_outbox SET status=new_status,lease_owner=NULL,lease_until=NULL,
     sent_at=CASE WHEN new_status='sent' THEN now() ELSE NULL END,
     provider_message_id=left(_payload->>'provider_id',300),error_message=left(_payload->>'error',4000),
     next_attempt_at=now()+make_interval(secs=>least(greatest(coalesce((_payload->>'delay_seconds')::integer,0),0),86400)) WHERE id=msg.id;
   INSERT INTO public.email_notification_logs(outbox_id,attempt,status,http_status,error_message)
     VALUES(msg.id,msg.attempts,new_status,(_payload->>'http_status')::integer,left(_payload->>'error',4000));
   IF new_status='sent' AND msg.category='test' THEN
     UPDATE public.email_settings SET last_test_at=now(),sender_email=left(_payload->>'sender',254) WHERE id=1;
   END IF;
   IF (_payload->>'http_status')::integer IN (401,403) THEN UPDATE public.email_settings SET enabled=false,updated_at=now() WHERE id=1; END IF;
   RETURN '{"recorded":true}'::jsonb;
 ELSIF _action='heartbeat' THEN
   UPDATE public.email_runtime SET last_dispatch_at=now() WHERE id=1;
   RETURN jsonb_build_object('enabled',cfg.enabled,'schedule_enabled',runtime.schedule_enabled);
 END IF;
 RAISE EXCEPTION 'Unknown email worker operation';
END $$;
REVOKE ALL ON FUNCTION public.email_worker(text,text,jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.email_worker(text,text,jsonb) TO anon,authenticated,service_role;

NOTIFY pgrst,'reload schema';
COMMIT;