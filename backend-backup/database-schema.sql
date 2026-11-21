--
-- PostgreSQL database dump
--

\restrict E4hBo32sn1CouF0WZFS0WdxDyFbKpGvcbeoBTLUoperqOycVnBSu2jemhWI5aVg

-- Dumped from database version 17.6
-- Dumped by pg_dump version 17.12

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: auth; Type: SCHEMA; Schema: -; Owner: -
--

CREATE SCHEMA auth;


--
-- Name: pg_cron; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA pg_catalog;


--
-- Name: extensions; Type: SCHEMA; Schema: -; Owner: -
--

CREATE SCHEMA extensions;


--
-- Name: graphql; Type: SCHEMA; Schema: -; Owner: -
--

CREATE SCHEMA graphql;


--
-- Name: graphql_public; Type: SCHEMA; Schema: -; Owner: -
--

CREATE SCHEMA graphql_public;


--
-- Name: pg_net; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA public;


--
-- Name: pgbouncer; Type: SCHEMA; Schema: -; Owner: -
--

CREATE SCHEMA pgbouncer;


--
-- Name: realtime; Type: SCHEMA; Schema: -; Owner: -
--

CREATE SCHEMA realtime;


--
-- Name: storage; Type: SCHEMA; Schema: -; Owner: -
--

CREATE SCHEMA storage;


--
-- Name: supabase_migrations; Type: SCHEMA; Schema: -; Owner: -
--

CREATE SCHEMA supabase_migrations;


--
-- Name: vault; Type: SCHEMA; Schema: -; Owner: -
--

CREATE SCHEMA vault;


--
-- Name: pg_stat_statements; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS pg_stat_statements WITH SCHEMA extensions;


--
-- Name: pgcrypto; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;


--
-- Name: supabase_vault; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS supabase_vault WITH SCHEMA vault;


--
-- Name: uuid-ossp; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA extensions;


--
-- Name: aal_level; Type: TYPE; Schema: auth; Owner: -
--

CREATE TYPE auth.aal_level AS ENUM (
    'aal1',
    'aal2',
    'aal3'
);


--
-- Name: code_challenge_method; Type: TYPE; Schema: auth; Owner: -
--

CREATE TYPE auth.code_challenge_method AS ENUM (
    's256',
    'plain'
);


--
-- Name: factor_status; Type: TYPE; Schema: auth; Owner: -
--

CREATE TYPE auth.factor_status AS ENUM (
    'unverified',
    'verified'
);


--
-- Name: factor_type; Type: TYPE; Schema: auth; Owner: -
--

CREATE TYPE auth.factor_type AS ENUM (
    'totp',
    'webauthn',
    'phone',
    'recovery_code'
);


--
-- Name: oauth_authorization_status; Type: TYPE; Schema: auth; Owner: -
--

CREATE TYPE auth.oauth_authorization_status AS ENUM (
    'pending',
    'approved',
    'denied',
    'expired'
);


--
-- Name: oauth_client_type; Type: TYPE; Schema: auth; Owner: -
--

CREATE TYPE auth.oauth_client_type AS ENUM (
    'public',
    'confidential'
);


--
-- Name: oauth_registration_type; Type: TYPE; Schema: auth; Owner: -
--

CREATE TYPE auth.oauth_registration_type AS ENUM (
    'dynamic',
    'manual'
);


--
-- Name: oauth_response_type; Type: TYPE; Schema: auth; Owner: -
--

CREATE TYPE auth.oauth_response_type AS ENUM (
    'code'
);


--
-- Name: one_time_token_type; Type: TYPE; Schema: auth; Owner: -
--

CREATE TYPE auth.one_time_token_type AS ENUM (
    'confirmation_token',
    'reauthentication_token',
    'recovery_token',
    'email_change_token_new',
    'email_change_token_current',
    'phone_change_token'
);


--
-- Name: activity_type; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.activity_type AS ENUM (
    'payment_approved',
    'payment_rejected',
    'order_confirmed',
    'order_canceled',
    'credit_added',
    'credit_deducted',
    'user_created',
    'role_changed',
    'admin_action',
    'system_action',
    'order_created'
);


--
-- Name: app_role; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.app_role AS ENUM (
    'admin',
    'user',
    'super_admin',
    'sub_admin',
    'developer'
);


--
-- Name: notification_target_type; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.notification_target_type AS ENUM (
    'all',
    'specific'
);


--
-- Name: order_status; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.order_status AS ENUM (
    'pending',
    'confirmed',
    'canceled',
    'processing',
    'completed'
);


--
-- Name: participant_result; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.participant_result AS ENUM (
    'pending',
    'won',
    'lost'
);


--
-- Name: payment_status; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.payment_status AS ENUM (
    'pending',
    'confirmed',
    'rejected'
);


--
-- Name: product_category; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.product_category AS ENUM (
    'freefire',
    'tiktok',
    'netflix',
    'garena',
    'youtube',
    'smilecoin',
    'chatgpt',
    'unipin',
    'other',
    'mobile_legends',
    'roblox',
    'design',
    'pubg'
);


--
-- Name: report_status; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.report_status AS ENUM (
    'review',
    'resolved',
    'rejected'
);


--
-- Name: tournament_status; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.tournament_status AS ENUM (
    'upcoming',
    'live',
    'finished',
    'canceled'
);


--
-- Name: withdrawal_status; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.withdrawal_status AS ENUM (
    'pending',
    'processed',
    'rejected'
);


--
-- Name: action; Type: TYPE; Schema: realtime; Owner: -
--

CREATE TYPE realtime.action AS ENUM (
    'INSERT',
    'UPDATE',
    'DELETE',
    'TRUNCATE',
    'ERROR'
);


--
-- Name: equality_op; Type: TYPE; Schema: realtime; Owner: -
--

CREATE TYPE realtime.equality_op AS ENUM (
    'eq',
    'neq',
    'lt',
    'lte',
    'gt',
    'gte',
    'in',
    'like',
    'ilike',
    'is',
    'match',
    'imatch',
    'isdistinct'
);


--
-- Name: user_defined_filter; Type: TYPE; Schema: realtime; Owner: -
--

CREATE TYPE realtime.user_defined_filter AS (
	column_name text,
	op realtime.equality_op,
	value text,
	negate boolean
);


--
-- Name: wal_column; Type: TYPE; Schema: realtime; Owner: -
--

CREATE TYPE realtime.wal_column AS (
	name text,
	type_name text,
	type_oid oid,
	value jsonb,
	is_pkey boolean,
	is_selectable boolean
);


--
-- Name: wal_rls; Type: TYPE; Schema: realtime; Owner: -
--

CREATE TYPE realtime.wal_rls AS (
	wal jsonb,
	is_rls_enabled boolean,
	subscription_ids uuid[],
	errors text[]
);


--
-- Name: buckettype; Type: TYPE; Schema: storage; Owner: -
--

CREATE TYPE storage.buckettype AS ENUM (
    'STANDARD',
    'ANALYTICS',
    'VECTOR'
);


--
-- Name: email(); Type: FUNCTION; Schema: auth; Owner: -
--

CREATE FUNCTION auth.email() RETURNS text
    LANGUAGE sql STABLE
    AS $$
  select 
  coalesce(
    nullif(current_setting('request.jwt.claim.email', true), ''),
    (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'email')
  )::text
$$;


--
-- Name: jwt(); Type: FUNCTION; Schema: auth; Owner: -
--

CREATE FUNCTION auth.jwt() RETURNS jsonb
    LANGUAGE sql STABLE
    AS $$
  select 
    coalesce(
        nullif(current_setting('request.jwt.claim', true), ''),
        nullif(current_setting('request.jwt.claims', true), '')
    )::jsonb
$$;


--
-- Name: role(); Type: FUNCTION; Schema: auth; Owner: -
--

CREATE FUNCTION auth.role() RETURNS text
    LANGUAGE sql STABLE
    AS $$
  select 
  coalesce(
    nullif(current_setting('request.jwt.claim.role', true), ''),
    (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role')
  )::text
$$;


--
-- Name: uid(); Type: FUNCTION; Schema: auth; Owner: -
--

CREATE FUNCTION auth.uid() RETURNS uuid
    LANGUAGE sql STABLE
    AS $$
  select 
  coalesce(
    nullif(current_setting('request.jwt.claim.sub', true), ''),
    (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub')
  )::uuid
$$;


--
-- Name: grant_pg_cron_access(); Type: FUNCTION; Schema: extensions; Owner: -
--

CREATE FUNCTION extensions.grant_pg_cron_access() RETURNS event_trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
BEGIN
  IF EXISTS (
    SELECT
    FROM pg_event_trigger_ddl_commands() AS ev
    JOIN pg_extension AS ext
    ON ev.objid = ext.oid
    WHERE ext.extname = 'pg_cron'
  )
  THEN
    grant usage on schema cron to postgres with grant option;

    alter default privileges in schema cron grant all on tables to postgres with grant option;
    alter default privileges in schema cron grant all on functions to postgres with grant option;
    alter default privileges in schema cron grant all on sequences to postgres with grant option;

    alter default privileges for user supabase_admin in schema cron grant all
        on sequences to postgres with grant option;
    alter default privileges for user supabase_admin in schema cron grant all
        on tables to postgres with grant option;
    alter default privileges for user supabase_admin in schema cron grant all
        on functions to postgres with grant option;

    grant all privileges on all tables in schema cron to postgres with grant option;
    revoke all on table cron.job from postgres;
    grant select on table cron.job to postgres with grant option;
    revoke trigger on cron.job_run_details from postgres;
  END IF;
END;
$$;


--
-- Name: grant_pg_graphql_access(); Type: FUNCTION; Schema: extensions; Owner: -
--

CREATE FUNCTION extensions.grant_pg_graphql_access() RETURNS event_trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $_$
begin
    if not exists (
        select 1
        from pg_catalog.pg_event_trigger_ddl_commands() ev
        join pg_catalog.pg_extension e on ev.objid = e.oid
        where e.extname = 'pg_graphql'
    ) then
        return;
    end if;

    drop function if exists graphql_public.graphql;
    create or replace function graphql_public.graphql(
        "operationName" text default null,
        query text default null,
        variables jsonb default null,
        extensions jsonb default null
    )
        returns jsonb
        language sql
    as $$
        select graphql.resolve(
            query := query,
            variables := coalesce(variables, '{}'),
            "operationName" := "operationName",
            extensions := extensions
        );
    $$;

    -- Attach the wrapper to the extension so DROP EXTENSION cascades to it,
    -- which in turn triggers set_graphql_placeholder to reinstall the "not enabled" stub.
    alter extension pg_graphql add function graphql_public.graphql(text, text, jsonb, jsonb);

    grant usage on schema graphql to postgres, anon, authenticated, service_role;
    grant execute on function graphql.resolve to postgres, anon, authenticated, service_role;
    grant usage on schema graphql to postgres with grant option;
    grant usage on schema graphql_public to postgres with grant option;
end;
$_$;


--
-- Name: grant_pg_net_access(); Type: FUNCTION; Schema: extensions; Owner: -
--

CREATE FUNCTION extensions.grant_pg_net_access() RETURNS event_trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM pg_event_trigger_ddl_commands() AS ev
    JOIN pg_extension AS ext
    ON ev.objid = ext.oid
    WHERE ext.extname = 'pg_net'
  )
  THEN
    IF NOT EXISTS (
      SELECT 1
      FROM pg_roles
      WHERE rolname = 'supabase_functions_admin'
    )
    THEN
      CREATE USER supabase_functions_admin NOINHERIT CREATEROLE LOGIN NOREPLICATION;
    END IF;

    GRANT USAGE ON SCHEMA net TO supabase_functions_admin, postgres, anon, authenticated, service_role;

    IF EXISTS (
      SELECT FROM pg_extension
      WHERE extname = 'pg_net'
      -- all versions in use on existing projects as of 2025-02-20
      -- version 0.12.0 onwards don't need these applied
      AND extversion IN ('0.2', '0.6', '0.7', '0.7.1', '0.8.0', '0.10.0', '0.11.0')
    ) THEN
      ALTER function net.http_get(url text, params jsonb, headers jsonb, timeout_milliseconds integer) SECURITY DEFINER;
      ALTER function net.http_post(url text, body jsonb, params jsonb, headers jsonb, timeout_milliseconds integer) SECURITY DEFINER;

      ALTER function net.http_get(url text, params jsonb, headers jsonb, timeout_milliseconds integer) SET search_path = net;
      ALTER function net.http_post(url text, body jsonb, params jsonb, headers jsonb, timeout_milliseconds integer) SET search_path = net;

      REVOKE ALL ON FUNCTION net.http_get(url text, params jsonb, headers jsonb, timeout_milliseconds integer) FROM PUBLIC;
      REVOKE ALL ON FUNCTION net.http_post(url text, body jsonb, params jsonb, headers jsonb, timeout_milliseconds integer) FROM PUBLIC;

      GRANT EXECUTE ON FUNCTION net.http_get(url text, params jsonb, headers jsonb, timeout_milliseconds integer) TO supabase_functions_admin, postgres, anon, authenticated, service_role;
      GRANT EXECUTE ON FUNCTION net.http_post(url text, body jsonb, params jsonb, headers jsonb, timeout_milliseconds integer) TO supabase_functions_admin, postgres, anon, authenticated, service_role;
    END IF;
  END IF;
END;
$$;


--
-- Name: pgrst_ddl_watch(); Type: FUNCTION; Schema: extensions; Owner: -
--

CREATE FUNCTION extensions.pgrst_ddl_watch() RETURNS event_trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
DECLARE
  cmd record;
BEGIN
  FOR cmd IN SELECT * FROM pg_event_trigger_ddl_commands()
  LOOP
    IF cmd.command_tag IN (
      'CREATE SCHEMA', 'ALTER SCHEMA'
    , 'CREATE TABLE', 'CREATE TABLE AS', 'SELECT INTO', 'ALTER TABLE'
    , 'CREATE FOREIGN TABLE', 'ALTER FOREIGN TABLE'
    , 'CREATE VIEW', 'ALTER VIEW'
    , 'CREATE MATERIALIZED VIEW', 'ALTER MATERIALIZED VIEW'
    , 'CREATE FUNCTION', 'ALTER FUNCTION'
    , 'CREATE TRIGGER'
    , 'CREATE TYPE', 'ALTER TYPE'
    , 'CREATE RULE'
    , 'COMMENT'
    )
    -- don't notify in case of CREATE TEMP table or other objects created on pg_temp
    AND cmd.schema_name is distinct from 'pg_temp'
    THEN
      NOTIFY pgrst, 'reload schema';
    END IF;
  END LOOP;
END; $$;


--
-- Name: pgrst_drop_watch(); Type: FUNCTION; Schema: extensions; Owner: -
--

CREATE FUNCTION extensions.pgrst_drop_watch() RETURNS event_trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
DECLARE
  obj record;
BEGIN
  FOR obj IN SELECT * FROM pg_event_trigger_dropped_objects()
  LOOP
    IF obj.object_type IN (
      'schema'
    , 'table'
    , 'foreign table'
    , 'view'
    , 'materialized view'
    , 'function'
    , 'trigger'
    , 'type'
    , 'rule'
    )
    AND obj.is_temporary IS false -- no pg_temp objects
    THEN
      NOTIFY pgrst, 'reload schema';
    END IF;
  END LOOP;
END; $$;


--
-- Name: set_graphql_placeholder(); Type: FUNCTION; Schema: extensions; Owner: -
--

CREATE FUNCTION extensions.set_graphql_placeholder() RETURNS event_trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $_$
    DECLARE
    graphql_is_dropped bool;
    BEGIN
    graphql_is_dropped = (
        SELECT ev.schema_name = 'graphql_public'
        FROM pg_event_trigger_dropped_objects() AS ev
        WHERE ev.schema_name = 'graphql_public'
    );

    IF graphql_is_dropped
    THEN
        create or replace function graphql_public.graphql(
            "operationName" text default null,
            query text default null,
            variables jsonb default null,
            extensions jsonb default null
        )
            returns jsonb
            language plpgsql
            set search_path to ''
        as $$
            DECLARE
                server_version float;
            BEGIN
                server_version = (SELECT (SPLIT_PART((select version()), ' ', 2))::float);

                IF server_version >= 14 THEN
                    RETURN jsonb_build_object(
                        'errors', jsonb_build_array(
                            jsonb_build_object(
                                'message', 'pg_graphql extension is not enabled.'
                            )
                        )
                    );
                ELSE
                    RETURN jsonb_build_object(
                        'errors', jsonb_build_array(
                            jsonb_build_object(
                                'message', 'pg_graphql is only available on projects running Postgres 14 onwards.'
                            )
                        )
                    );
                END IF;
            END;
        $$;
    END IF;

    END;
$_$;


--
-- Name: graphql(text, text, jsonb, jsonb); Type: FUNCTION; Schema: graphql_public; Owner: -
--

CREATE FUNCTION graphql_public.graphql("operationName" text DEFAULT NULL::text, query text DEFAULT NULL::text, variables jsonb DEFAULT NULL::jsonb, extensions jsonb DEFAULT NULL::jsonb) RETURNS jsonb
    LANGUAGE plpgsql
    AS $$
            DECLARE
                server_version float;
            BEGIN
                server_version = (SELECT (SPLIT_PART((select version()), ' ', 2))::float);

                IF server_version >= 14 THEN
                    RETURN jsonb_build_object(
                        'errors', jsonb_build_array(
                            jsonb_build_object(
                                'message', 'pg_graphql extension is not enabled.'
                            )
                        )
                    );
                ELSE
                    RETURN jsonb_build_object(
                        'errors', jsonb_build_array(
                            jsonb_build_object(
                                'message', 'pg_graphql is only available on projects running Postgres 14 onwards.'
                            )
                        )
                    );
                END IF;
            END;
        $$;


--
-- Name: get_auth(text); Type: FUNCTION; Schema: pgbouncer; Owner: -
--

CREATE FUNCTION pgbouncer.get_auth(p_usename text) RETURNS TABLE(username text, password text)
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $_$
  BEGIN
      RAISE DEBUG 'PgBouncer auth request: %', p_usename;

      RETURN QUERY
      SELECT
          rolname::text,
          CASE WHEN rolvaliduntil < now()
              THEN null
              ELSE rolpassword::text
          END
      FROM pg_authid
      WHERE rolname=$1 and rolcanlogin;
  END;
  $_$;


--
-- Name: _ai_allowed_cols(text); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public._ai_allowed_cols(p_table text) RETURNS text[]
    LANGUAGE plpgsql IMMUTABLE
    AS $$
BEGIN
  RETURN CASE p_table
    WHEN 'banners' THEN ARRAY['title','subtitle','image_url','link_url','is_active','display_order']
    WHEN 'game_product_prices' THEN ARRAY['price','is_active','stock','package_name','label','display_order']
    WHEN 'product_orders' THEN ARRAY['status','admin_remarks','cancellation_reason']
    WHEN 'payment_requests' THEN ARRAY['status','admin_remarks']
    WHEN 'coupons' THEN ARRAY['is_used','expires_at','discount_percent','discount_value','max_uses']
    WHEN 'coupon_rules' THEN ARRAY['is_active','discount_value','discount_type','expires_at','min_order_amount','max_total_uses','max_uses_per_user','coupon_code']
    WHEN 'offers' THEN ARRAY['is_active','title','description','discount_percent','starts_at','ends_at','display_order']
    WHEN 'announcements' THEN ARRAY['is_active','title','content','priority','starts_at','ends_at']
    WHEN 'notifications' THEN ARRAY['is_active','title','message','notification_type']
    WHEN 'dynamic_products' THEN ARRAY['is_active','display_order','title','subtitle','image_url','link_url']
    WHEN 'product_categories' THEN ARRAY['is_active','display_order','title','icon_url']
    WHEN 'reward_milestones' THEN ARRAY['is_active','order_count','discount_percent','coupon_validity_days']
    WHEN 'referral_settings' THEN ARRAY['is_enabled','referrer_discount_percent','referee_discount_percent','min_order_amount','reward_after']
    WHEN 'game_page_descriptions' THEN ARRAY['title','content','is_active']
    WHEN 'page_descriptions' THEN ARRAY['title','content','is_active']
    ELSE NULL
  END;
END;
$$;


--
-- Name: apply_ai_write(jsonb); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.apply_ai_write(p_action jsonb) RETURNS jsonb
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public', 'pg_temp'
    AS $_$
DECLARE
  v_table text := p_action->>'table';
  v_record_id text := p_action->>'record_id';
  v_new jsonb := COALESCE(p_action->'new_value', '{}'::jsonb);
  v_action_type text := COALESCE(p_action->>'action_type','update');
  v_old jsonb;
  v_changelog_id uuid;
  v_email text;
  v_allowed_cols text[];
  v_col text;
  v_cols_csv text := '';
  v_sel_csv text := '';
  v_sql text;
  v_result jsonb;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Only admins can apply AI writes';
  END IF;

  v_allowed_cols := public._ai_allowed_cols(v_table);
  IF v_allowed_cols IS NULL THEN
    RAISE EXCEPTION 'Table % is not allowed for AI writes', v_table;
  END IF;

  SELECT email INTO v_email FROM auth.users WHERE id = auth.uid();

  IF v_action_type = 'update' OR v_action_type = 'rollback' THEN
    EXECUTE format('SELECT to_jsonb(t) FROM public.%I t WHERE id::text = $1', v_table)
      INTO v_old USING v_record_id;
    IF v_old IS NULL THEN
      RAISE EXCEPTION 'Record % not found in %', v_record_id, v_table;
    END IF;

    FOREACH v_col IN ARRAY v_allowed_cols LOOP
      IF v_new ? v_col THEN
        IF length(v_cols_csv) > 0 THEN
          v_cols_csv := v_cols_csv || ', ';
          v_sel_csv := v_sel_csv || ', ';
        END IF;
        v_cols_csv := v_cols_csv || quote_ident(v_col);
        v_sel_csv := v_sel_csv || 'r.' || quote_ident(v_col);
      END IF;
    END LOOP;

    IF length(v_cols_csv) = 0 THEN
      RAISE EXCEPTION 'No allowed columns to update';
    END IF;

    -- Use jsonb_populate_record to preserve column types
    v_sql := format(
      'UPDATE public.%I t SET (%s) = (SELECT %s FROM jsonb_populate_record(NULL::public.%I, $1) r) WHERE t.id::text = $2 RETURNING to_jsonb(t.*)',
      v_table, v_cols_csv, v_sel_csv, v_table
    );
    EXECUTE v_sql INTO v_result USING v_new, v_record_id;

  ELSIF v_action_type = 'soft_delete' THEN
    EXECUTE format('SELECT to_jsonb(t) FROM public.%I t WHERE id::text = $1', v_table)
      INTO v_old USING v_record_id;
    IF v_old IS NULL THEN RAISE EXCEPTION 'Record not found'; END IF;
    IF NOT ('is_active' = ANY(v_allowed_cols)) THEN
      RAISE EXCEPTION 'Soft delete not supported on %', v_table;
    END IF;
    EXECUTE format('UPDATE public.%I SET is_active = false WHERE id::text = $1 RETURNING to_jsonb(%I.*)', v_table, v_table)
      INTO v_result USING v_record_id;

  ELSE
    RAISE EXCEPTION 'Unsupported action_type: %', v_action_type;
  END IF;

  INSERT INTO public.ai_changelogs(action_type, table_name, record_id, old_value, new_value, performed_by, performed_by_email)
  VALUES (v_action_type, v_table, v_record_id, v_old, v_result, auth.uid(), v_email)
  RETURNING id INTO v_changelog_id;

  RETURN jsonb_build_object('success', true, 'changelog_id', v_changelog_id, 'old_value', v_old, 'new_value', v_result);
END;
$_$;


--
-- Name: apply_referral(text); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.apply_referral(p_referral_code text) RETURNS json
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public', 'pg_temp'
    AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_referrer_id uuid;
  v_existing uuid;
BEGIN
  IF v_user_id IS NULL THEN
    RETURN json_build_object('success', false, 'message', 'Not authenticated');
  END IF;

  IF p_referral_code IS NULL OR length(trim(p_referral_code)) = 0 THEN
    RETURN json_build_object('success', false, 'message', 'Empty referral code');
  END IF;

  -- Don't overwrite an existing referral
  SELECT referred_by INTO v_existing FROM public.profiles WHERE id = v_user_id;
  IF v_existing IS NOT NULL THEN
    RETURN json_build_object('success', false, 'message', 'Referral already set');
  END IF;

  SELECT id INTO v_referrer_id
  FROM public.profiles
  WHERE UPPER(referral_code) = UPPER(trim(p_referral_code))
  LIMIT 1;

  IF v_referrer_id IS NULL THEN
    RETURN json_build_object('success', false, 'message', 'Invalid referral code');
  END IF;

  IF v_referrer_id = v_user_id THEN
    RETURN json_build_object('success', false, 'message', 'You cannot refer yourself');
  END IF;

  UPDATE public.profiles SET referred_by = v_referrer_id, updated_at = NOW()
  WHERE id = v_user_id;

  INSERT INTO public.referrals (referrer_id, referee_id)
  VALUES (v_referrer_id, v_user_id)
  ON CONFLICT (referrer_id, referee_id) DO NOTHING;

  RETURN json_build_object('success', true, 'message', 'Referral applied');
END;
$$;


--
-- Name: approve_payment_request(uuid, text); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.approve_payment_request(request_id uuid, admin_remarks_text text DEFAULT NULL::text) RETURNS json
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
  request_record payment_requests%ROWTYPE;
  old_balance numeric;
  new_balance numeric;
BEGIN
  -- Check if user is admin
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Only admins can approve payment requests';
  END IF;
  
  -- Get the payment request
  SELECT * INTO request_record
  FROM public.payment_requests
  WHERE id = request_id
  FOR UPDATE;
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Payment request not found';
  END IF;
  
  IF request_record.status != 'pending' THEN
    RAISE EXCEPTION 'Payment request is not pending (current status: %)', request_record.status;
  END IF;
  
  -- Get current balance
  SELECT balance INTO old_balance
  FROM public.profiles
  WHERE id = request_record.user_id;
  
  -- Add credits to user balance
  UPDATE public.profiles
  SET balance = COALESCE(balance, 0) + request_record.credits
  WHERE id = request_record.user_id
  RETURNING balance INTO new_balance;
  
  -- Update payment request status
  UPDATE public.payment_requests
  SET 
    status = 'confirmed',
    reviewed_by = auth.uid(),
    reviewed_at = now(),
    admin_remarks = admin_remarks_text
  WHERE id = request_id;
  
  -- Log the change in history
  INSERT INTO public.payment_request_history (
    payment_request_id,
    old_status,
    new_status,
    changed_by,
    remarks
  ) VALUES (
    request_id,
    'pending',
    'confirmed',
    auth.uid(),
    admin_remarks_text
  );
  
  RETURN json_build_object(
    'success', true,
    'message', 'Payment request approved',
    'old_balance', old_balance,
    'new_balance', new_balance,
    'credits_added', request_record.credits
  );
END;
$$;


--
-- Name: assign_bg_order_number(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.assign_bg_order_number() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public', 'pg_temp'
    AS $_$
declare v text; i int := 0;
begin
  if new.order_number ~ '^BG[0-9]{6}$' then return new; end if;
  loop
    i := i + 1;
    v := 'BG' || lpad((100000 + floor(random() * 900000))::int::text, 6, '0');
    exit when not exists (select 1 from product_orders where order_number = v)
          and not exists (select 1 from payments where order_id = v);
    if i > 50 then return new; end if;
  end loop;
  new.order_number := v;
  return new;
end $_$;


--
-- Name: assign_voucher_code(uuid, text, text); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.assign_voucher_code(p_order_id uuid, p_game text, p_package_id text) RETURNS text
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public', 'pg_temp'
    AS $$
DECLARE
  v_code text;
  v_voucher_id uuid;
BEGIN
  SELECT id, code INTO v_voucher_id, v_code
  FROM voucher_codes
  WHERE game = p_game
    AND (p_package_id IS NULL OR package_id = p_package_id)
    AND status = 'available'
  ORDER BY added_at ASC
  LIMIT 1
  FOR UPDATE SKIP LOCKED;

  IF v_voucher_id IS NULL THEN
    RETURN NULL;
  END IF;

  UPDATE voucher_codes
  SET status = 'used',
      order_id = p_order_id,
      used_at = now()
  WHERE id = v_voucher_id;

  RETURN v_code;
END;
$$;


--
-- Name: backup_codes_status(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.backup_codes_status() RETURNS json
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
  select json_build_object('total', count(*), 'remaining', count(*) filter (where used_at is null), 'created_at', max(created_at))
  from public.backup_codes where user_id = auth.uid()
$$;


--
-- Name: cancel_order(uuid, text); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.cancel_order(order_id uuid, cancellation_reason_text text) RETURNS json
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
  order_record product_orders%ROWTYPE;
  v_refund_amount numeric;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Only admins can cancel orders';
  END IF;
  IF cancellation_reason_text IS NULL OR cancellation_reason_text = '' THEN
    RAISE EXCEPTION 'Cancellation reason is required';
  END IF;
  SELECT * INTO order_record FROM product_orders WHERE id = order_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found';
  END IF;
  IF order_record.status NOT IN ('pending', 'processing') THEN
    RAISE EXCEPTION 'Only pending/processing orders can be canceled (current status: %)', order_record.status;
  END IF;
  v_refund_amount := COALESCE(order_record.credits_deducted, order_record.price, 0);
  IF v_refund_amount > 0 THEN
    UPDATE public.profiles SET balance = balance + v_refund_amount WHERE id = order_record.user_id;
  END IF;
  UPDATE product_orders SET status = 'canceled', reviewed_by = auth.uid(), canceled_at = NOW(), updated_at = NOW(), cancellation_reason = cancellation_reason_text WHERE id = cancel_order.order_id;
  INSERT INTO activity_logs (actor_id, actor_email, activity_type, action, description, target_type, target_id, metadata) VALUES (auth.uid(), (SELECT email FROM auth.users WHERE id = auth.uid()), 'order_canceled', 'Order Canceled', FORMAT('Order %s canceled. %s credits refunded.', order_record.order_number, v_refund_amount), 'order', cancel_order.order_id, jsonb_build_object('order_number', order_record.order_number, 'reason', cancellation_reason_text, 'product', order_record.product_name, 'credits_refunded', v_refund_amount));
  PERFORM create_user_notification(order_record.user_id, 'Order Canceled - Credits Refunded', 'Your order ' || order_record.order_number || ' has been canceled. Rs.' || v_refund_amount || ' credits have been refunded to your account. Reason: ' || COALESCE(cancellation_reason_text, 'Not specified'), 'order');
  RETURN json_build_object('success', true, 'message', 'Order canceled and credits refunded', 'order_number', order_record.order_number, 'credits_refunded', v_refund_amount);
END;
$$;


--
-- Name: check_milestone_rewards(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.check_milestone_rewards() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public', 'pg_temp'
    AS $$
DECLARE
  v_completed_count integer;
  v_milestone record;
  v_coupon_code text;
  v_existing_count integer;
BEGIN
  IF NEW.status != 'completed' OR OLD.status = 'completed' THEN
    RETURN NEW;
  END IF;
  SELECT COUNT(*) INTO v_completed_count
  FROM product_orders WHERE user_id = NEW.user_id AND status = 'completed';
  FOR v_milestone IN
    SELECT * FROM reward_milestones WHERE is_active = true ORDER BY order_count ASC
  LOOP
    IF v_completed_count >= v_milestone.order_count THEN
      SELECT COUNT(*) INTO v_existing_count
      FROM coupons WHERE user_id = NEW.user_id AND source = 'milestone' AND source_id = v_milestone.id;
      IF v_existing_count = 0 THEN
        v_coupon_code := 'MST-' || UPPER(SUBSTR(MD5(NEW.user_id::text || v_milestone.id::text), 1, 8));
        INSERT INTO coupons (user_id, code, discount_percent, source, source_id, expires_at)
        VALUES (NEW.user_id, v_coupon_code, v_milestone.discount_percent, 'milestone', v_milestone.id,
          NOW() + (v_milestone.coupon_validity_days || ' days')::interval);
        PERFORM create_user_notification(NEW.user_id, '🎉 Milestone Reward!',
          'Congratulations! You completed ' || v_milestone.order_count || ' orders and earned a ' || v_milestone.discount_percent || '% OFF coupon! Code: ' || v_coupon_code, 'general');
      END IF;
    END IF;
  END LOOP;
  RETURN NEW;
END;
$$;


--
-- Name: check_referral_rewards(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.check_referral_rewards() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public', 'pg_temp'
    AS $$
DECLARE
  v_referral record;
  v_settings record;
  v_referrer_code text;
  v_referee_code text;
BEGIN
  IF NEW.status != 'completed' OR OLD.status = 'completed' THEN
    RETURN NEW;
  END IF;
  SELECT * INTO v_settings FROM referral_settings LIMIT 1;
  IF NOT FOUND OR NOT v_settings.is_enabled THEN
    RETURN NEW;
  END IF;
  SELECT * INTO v_referral FROM referrals
  WHERE referee_id = NEW.user_id AND rewarded = false AND status = 'pending'
  FOR UPDATE;
  IF NOT FOUND THEN
    RETURN NEW;
  END IF;
  IF v_settings.reward_after = 'first_order' THEN
    IF (SELECT COUNT(*) FROM product_orders WHERE user_id = NEW.user_id AND status = 'completed') > 1 THEN
      RETURN NEW;
    END IF;
  END IF;
  IF NEW.price < v_settings.min_order_amount THEN
    RETURN NEW;
  END IF;
  v_referrer_code := 'REF-' || UPPER(SUBSTR(MD5(v_referral.referrer_id::text || NOW()::text), 1, 8));
  INSERT INTO coupons (user_id, code, discount_percent, source, source_id, expires_at)
  VALUES (v_referral.referrer_id, v_referrer_code, v_settings.referrer_discount_percent, 'referral', v_referral.id,
    NOW() + (v_settings.referrer_coupon_validity_days || ' days')::interval);
  IF v_settings.referee_discount_percent > 0 THEN
    v_referee_code := 'WEL-' || UPPER(SUBSTR(MD5(v_referral.referee_id::text || NOW()::text), 1, 8));
    INSERT INTO coupons (user_id, code, discount_percent, source, source_id, expires_at)
    VALUES (v_referral.referee_id, v_referee_code, v_settings.referee_discount_percent, 'referral_welcome', v_referral.id,
      NOW() + (v_settings.referee_coupon_validity_days || ' days')::interval);
  END IF;
  UPDATE referrals SET status = 'completed', rewarded = true, rewarded_at = NOW(), referee_first_order_id = NEW.id
  WHERE id = v_referral.id;
  PERFORM create_user_notification(v_referral.referrer_id, '🎁 Referral Reward!',
    'Your friend made their first purchase! You earned a ' || v_settings.referrer_discount_percent || '% OFF coupon. Code: ' || v_referrer_code, 'general');
  RETURN NEW;
END;
$$;


--
-- Name: claim_payment_recovery(text, uuid); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.claim_payment_recovery(p_name text, p_owner uuid) RETURNS boolean
    LANGUAGE sql SECURITY DEFINER
    SET search_path TO 'public', 'pg_temp'
    AS $$
  with claimed as (
    insert into payment_recovery_leases(name, owner, expires_at)
    values (p_name, p_owner, now() + interval '10 minutes')
    on conflict (name) do update set owner = excluded.owner, expires_at = excluded.expires_at
      where payment_recovery_leases.expires_at < now()
    returning name
  ) select exists(select 1 from claimed);
$$;


--
-- Name: complete_ez_payment(text, text, jsonb); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.complete_ez_payment(p_order_id text, p_provider_reference text DEFAULT NULL::text, p_response jsonb DEFAULT NULL::jsonb) RETURNS jsonb
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public', 'pg_temp'
    AS $_$
declare p public.payments; ref text; paid numeric; result jsonb;
begin
  select * into p from payments where order_id=p_order_id for update;
  if not found then return jsonb_build_object('ok',false,'error','not_found'); end if;
  if p.credited then return jsonb_build_object('ok',true,'already',true); end if;
  if p_response is null or p_response->>'paymentStatus' is distinct from '1'
     or not coalesce((p_response->>'amount') ~ '^[0-9]+([.][0-9]+)?$',false) then
    return jsonb_build_object('ok',false,'error','unverified_provider_response');
  end if;
  paid := (p_response->>'amount')::numeric;
  if paid<=0 or abs(paid-p.amount)>0.01 then return jsonb_build_object('ok',false,'error','amount_mismatch'); end if;
  ref := coalesce(nullif(p_response->>'rrn',''),nullif(p_provider_reference,''));
  if ref is null then return jsonb_build_object('ok',false,'error','missing_provider_reference'); end if;
  begin
    insert into payment_settlements(provider,reference,order_id) values('ez2topup',ref,p_order_id);
    result := complete_ez_payment_core(p_order_id,ref,p_response);
    if result->>'ok' is distinct from 'true' then
      delete from payment_settlements where order_id=p_order_id;
    end if;
    return result;
  exception when unique_violation then
    return jsonb_build_object('ok',false,'error','duplicate_provider_reference');
  end;
end $_$;


--
-- Name: complete_ez_payment_core(text, text, jsonb); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.complete_ez_payment_core(p_order_id text, p_provider_reference text DEFAULT NULL::text, p_response jsonb DEFAULT NULL::jsonb) RETURNS jsonb
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $_$
declare
  p public.payments;
  v_paid numeric;
  v_ml int := 0;
  v_credit boolean := false;
  v_order jsonb;
  v_prof record;
  v_new_id uuid;
begin
  select * into p from payments where order_id = p_order_id for update;
  if not found then return jsonb_build_object('ok', false, 'error', 'not_found'); end if;
  if p.credited then return jsonb_build_object('ok', true, 'already', true); end if;

  if p_response is not null and p_response ? 'amount' and (p_response->>'amount') ~ '^[0-9.]+$' then
    v_paid := (p_response->>'amount')::numeric;
    if abs(v_paid - p.amount) > 0.01 then
      update payments set payment_status = 'FAILED', failure_reason = 'amount_mismatch: paid ' || v_paid,
        payment_response = p_response, updated_at = now() where id = p.id;
      return jsonb_build_object('ok', false, 'error', 'amount_mismatch');
    end if;
  end if;

  v_order := p.request_metadata -> 'order';

  if p.purpose = 'mlbb' then
    update ug_mlbb_orders set status = 'pending', paid_at = now(), payment_reference = p_provider_reference,
      updated_at = now(),
      timeline = timeline || jsonb_build_array(jsonb_build_object('at', now(), 'status', 'paid', 'note', 'Payment ' || p.order_id || ' confirmed'))
    where payment_order_id = p.order_id and status = 'awaiting_payment' and paid_at is null;
    get diagnostics v_ml = row_count;
    if v_ml = 0 and not exists (select 1 from ug_mlbb_orders where payment_order_id = p.order_id and paid_at is not null) then
      v_credit := true;
    end if;
  elsif p.purpose = 'product' and v_order is not null and p.user_id is not null then
    if not exists (select 1 from product_orders where order_number = p.order_id) then
      select id, username, email into v_prof from profiles where id = p.user_id;
      insert into product_orders (
        user_id, user_email, user_name, order_number, product_category, product_name, package_name,
        quantity, price, product_details, status, payment_method, credits_deducted, transaction_id, metadata)
      values (
        p.user_id, v_prof.email, coalesce(v_prof.username, split_part(v_prof.email, '@', 1)), p.order_id,
        (v_order->>'product_category')::product_category, v_order->>'product_name', v_order->>'package_name',
        (v_order->>'quantity')::numeric, p.amount, coalesce(v_order->'product_details', '{}'::jsonb),
        'pending', 'direct', 0, coalesce(p_provider_reference, p.provider_reference),
        jsonb_build_object('payment_order_id', p.order_id, 'paid_directly', true,
          'coupon_code', v_order->>'coupon_code', 'provider_reference', coalesce(p_provider_reference, p.provider_reference)))
      returning id into v_new_id;
    end if;
  else
    v_credit := true;
  end if;

  if v_credit and p.user_id is not null then
    update profiles set balance = coalesce(balance, 0) + p.amount where id = p.user_id;
    begin
      perform create_user_notification(p.user_id, 'Payment Successful',
        format('Rs %s received. %s credits added to your wallet.', p.amount, p.amount), 'payment');
    exception when others then null;
    end;
  end if;

  update payments set payment_status = 'SUCCESS', provider_payment_status = 1,
    credited = (v_ml > 0) or (v_credit and p.user_id is not null) or (p.purpose = 'product' and v_order is not null and p.user_id is not null),
    order_status = case when p.purpose = 'product' and v_order is not null then 'placed' else order_status end,
    provider_reference = coalesce(p_provider_reference, provider_reference),
    payment_response = coalesce(p_response, payment_response), failure_reason = null,
    completed_at = now(), updated_at = now()
  where id = p.id;
  return jsonb_build_object('ok', true, 'credited', v_credit and p.user_id is not null,
    'mlbb', v_ml > 0, 'order_placed', v_new_id is not null);
end $_$;


--
-- Name: confirm_order(uuid, text); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.confirm_order(order_id uuid, admin_remarks_text text DEFAULT NULL::text) RETURNS json
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
  order_record product_orders%ROWTYPE;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Only admins can confirm orders';
  END IF;
  
  SELECT * INTO order_record
  FROM product_orders
  WHERE id = order_id
  FOR UPDATE;
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found';
  END IF;
  
  IF order_record.status != 'pending' THEN
    RAISE EXCEPTION 'Order is not pending (current status: %)', order_record.status;
  END IF;
  
  -- ONLY update order status to confirmed (credits already deducted at placement)
  UPDATE product_orders
  SET 
    status = 'confirmed',
    reviewed_by = auth.uid(),
    confirmed_at = NOW(),
    updated_at = NOW(),
    admin_remarks = admin_remarks_text
  WHERE id = order_id;
  
  -- Log activity
  INSERT INTO activity_logs (
    actor_id, actor_email, activity_type, action, description, target_type, target_id, metadata
  ) VALUES (
    auth.uid(),
    (SELECT email FROM auth.users WHERE id = auth.uid()),
    'order_confirmed',
    'Order Confirmed',
    FORMAT('Order %s confirmed by admin', order_record.order_number),
    'order',
    order_id,
    jsonb_build_object(
      'order_number', order_record.order_number,
      'product', order_record.product_name
    )
  );
  
  RETURN json_build_object(
    'success', true,
    'message', 'Order confirmed successfully',
    'order_number', order_record.order_number
  );
END;
$$;


--
-- Name: create_user_notification(uuid, text, text, text); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.create_user_notification(p_user_id uuid, p_title text, p_message text, p_notification_type text DEFAULT 'general'::text) RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
  v_notification_id uuid;
  v_user_email text;
BEGIN
  -- Get user email
  SELECT email INTO v_user_email FROM profiles WHERE id = p_user_id;
  
  IF v_user_email IS NULL THEN
    RETURN;
  END IF;
  
  -- Create notification targeted to specific user
  INSERT INTO notifications (title, message, target_type, target_emails, notification_type, is_active)
  VALUES (p_title, p_message, 'specific', ARRAY[v_user_email], p_notification_type, true)
  RETURNING id INTO v_notification_id;
  
  -- The deliver_notification trigger will auto-create user_notification
END;
$$;


--
-- Name: delete_my_account(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.delete_my_account() RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public', 'auth'
    AS $$
declare last_in timestamptz;
begin
  if auth.uid() is null then raise exception 'Not authenticated'; end if;
  select last_sign_in_at into last_in from auth.users where id = auth.uid();
  if last_in is null or last_in < now() - interval '15 minutes' then
    raise exception 'Please sign in again before deleting your account';
  end if;
  delete from auth.users where id = auth.uid();
end $$;


--
-- Name: delete_payment_request(uuid); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.delete_payment_request(request_id uuid) RETURNS json
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
  request_record payment_requests%ROWTYPE;
BEGIN
  -- Check admin permission
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Only admins can delete payment requests';
  END IF;
  
  -- Get the payment request
  SELECT * INTO request_record
  FROM public.payment_requests
  WHERE id = request_id;
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Payment request not found';
  END IF;
  
  -- Delete the record
  DELETE FROM public.payment_requests
  WHERE id = request_id;
  
  -- Log the deletion
  INSERT INTO public.activity_logs (
    actor_id, actor_email, activity_type, action, description, target_type, target_id, metadata
  ) VALUES (
    auth.uid(),
    (SELECT email FROM auth.users WHERE id = auth.uid()),
    'admin_action',
    'Payment Request Deleted',
    FORMAT('Payment request from %s deleted (Amount: %s, Credits: %s, Status: %s)', 
      request_record.user_email, request_record.amount, request_record.credits, request_record.status),
    'payment_request',
    request_id,
    jsonb_build_object(
      'user_email', request_record.user_email,
      'amount', request_record.amount,
      'credits', request_record.credits,
      'status', request_record.status,
      'screenshot_path', request_record.screenshot_path
    )
  );
  
  RETURN json_build_object(
    'success', true,
    'message', 'Payment request deleted successfully',
    'screenshot_path', request_record.screenshot_path
  );
END;
$$;


--
-- Name: deliver_notification(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.deliver_notification() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public', 'pg_temp'
    AS $$
BEGIN
  IF NEW.target_type = 'all' THEN
    INSERT INTO public.user_notifications (notification_id, user_id)
    SELECT NEW.id, id FROM public.profiles;
  ELSE
    INSERT INTO public.user_notifications (notification_id, user_id)
    SELECT NEW.id, id FROM public.profiles WHERE email = ANY(NEW.target_emails);
  END IF;
  RETURN NEW;
END;
$$;


--
-- Name: dry_run_wallet_order(text, text); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.dry_run_wallet_order(p_game text, p_package_name text) RETURNS jsonb
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public', 'pg_temp'
    AS $_$
declare
  v_actor uuid := auth.uid();
  v_res jsonb;
  v_order product_orders;
  v_before numeric; v_after numeric; v_list numeric;
begin
  if not (coalesce(auth.role(), '') = 'service_role' or session_user in ('postgres','supabase_admin') or public.is_admin()) then
    raise exception 'Admins only';
  end if;
  if v_actor is null then
    select ur.user_id into v_actor from user_roles ur join profiles p on p.id = ur.user_id
     where ur.role in ('admin','super_admin') order by ur.created_at limit 1;
  end if;
  if v_actor is null then return jsonb_build_object('ok', false, 'error', 'No admin profile to test with'); end if;
  select price into v_list from game_product_prices where game = p_game and is_active
     and lower(btrim(package_name)) = lower(btrim(p_package_name)) order by display_order limit 1;
  begin
    perform set_config('request.jwt.claims', jsonb_build_object('sub', v_actor, 'role', 'authenticated')::text, true);
    perform set_config('request.jwt.claim.sub', v_actor::text, true);
    update profiles set balance = coalesce(balance, 0) + 1000000 where id = v_actor returning balance into v_before;
    v_order := public.place_order(p_game::product_category, 'Health check', p_package_name, 1, 0,
      jsonb_build_object('uid', '123456789', 'zone_id', '1234', 'purchase_quantity', 1, 'health_check', true), 'credit', null);
    select balance into v_after from profiles where id = v_actor;
    v_res := jsonb_build_object('ok', v_order.status = 'pending' and v_order.order_number ~ '^BG[0-9]{6}$'
                                        and v_list is not null and v_order.price = v_list and (v_before - v_after) = v_order.price,
      'order_number', v_order.order_number, 'status', v_order.status, 'price', v_order.price,
      'list_price', v_list, 'charged', v_before - v_after);
    raise exception using errcode = 'P0099', message = 'rollback';
  exception
    when sqlstate 'P0099' then null;
    when others then v_res := jsonb_build_object('ok', false, 'error', sqlerrm, 'list_price', v_list);
  end;
  perform set_config('request.jwt.claims', '', true);
  perform set_config('request.jwt.claim.sub', '', true);
  return v_res;
end $_$;


--
-- Name: enforce_winnings_withdrawal(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.enforce_winnings_withdrawal() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public', 'pg_temp'
    AS $$
DECLARE
  v_winnings numeric;
BEGIN
  SELECT winnings_balance INTO v_winnings FROM public.profiles WHERE id = NEW.user_id FOR UPDATE;
  IF v_winnings IS NULL THEN RAISE EXCEPTION 'Profile not found'; END IF;
  IF NEW.amount_coins <= 0 THEN RAISE EXCEPTION 'Withdrawal amount must be positive'; END IF;
  IF NEW.amount_coins > v_winnings THEN
    RAISE EXCEPTION 'You can only withdraw tournament winnings. Available: % coins (deposited credits cannot be withdrawn).', v_winnings;
  END IF;
  -- Deduct from winnings immediately to lock the amount
  UPDATE public.profiles SET winnings_balance = winnings_balance - NEW.amount_coins WHERE id = NEW.user_id;
  RETURN NEW;
END;
$$;


--
-- Name: generate_backup_codes(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.generate_backup_codes() RETURNS text[]
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public', 'extensions'
    AS $$
declare codes text[] := '{}'; c text; i int;
begin
  if auth.uid() is null then raise exception 'Not authenticated'; end if;
  delete from public.backup_codes where user_id = auth.uid();
  for i in 1..10 loop
    c := upper(substr(encode(gen_random_bytes(4),'hex'),1,5) || '-' || substr(encode(gen_random_bytes(4),'hex'),1,5));
    insert into public.backup_codes(user_id, code_hash) values (auth.uid(), crypt(c, gen_salt('bf')));
    codes := codes || c;
  end loop;
  return codes;
end $$;


--
-- Name: generate_referral_code(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.generate_referral_code() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public', 'pg_temp'
    AS $$
BEGIN
  IF NEW.referral_code IS NULL THEN
    NEW.referral_code := UPPER(SUBSTR(MD5(NEW.id::text || NOW()::text), 1, 8));
  END IF;
  RETURN NEW;
END;
$$;


--
-- Name: get_dashboard_stats(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.get_dashboard_stats() RETURNS TABLE(total_users bigint, new_users_last_month bigint, total_credits_added numeric, total_credits_spent numeric, total_balance_remaining numeric, pending_payment_requests bigint, confirmed_payment_requests bigint, rejected_payment_requests bigint, total_orders bigint, pending_orders bigint, confirmed_orders bigint, canceled_orders bigint, total_revenue numeric, last_updated timestamp with time zone)
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
BEGIN
  -- Only admins can access dashboard stats
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Only admins can view dashboard statistics';
  END IF;
  
  RETURN QUERY SELECT * FROM admin_dashboard_stats;
END;
$$;


--
-- Name: get_payment_analytics(timestamp with time zone, timestamp with time zone); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.get_payment_analytics(p_start timestamp with time zone, p_end timestamp with time zone) RETURNS jsonb
    LANGUAGE plpgsql STABLE SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
  v_result jsonb;
BEGIN
  IF NOT (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin')) THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;

  SELECT jsonb_build_object(
    'total_revenue', COALESCE(SUM(amount) FILTER (WHERE payment_status = 'SUCCESS'), 0),
    'total_transactions', COUNT(*),
    'successful_payments', COUNT(*) FILTER (WHERE payment_status = 'SUCCESS'),
    'pending_payments', COUNT(*) FILTER (WHERE payment_status IN ('PENDING','SCANNED')),
    'failed_payments', COUNT(*) FILTER (WHERE payment_status = 'FAILED'),
    'pending_amount', COALESCE(SUM(amount) FILTER (WHERE payment_status IN ('PENDING','SCANNED')), 0),
    'failed_amount', COALESCE(SUM(amount) FILTER (WHERE payment_status = 'FAILED'), 0),
    'average_payment', CASE WHEN COUNT(*) FILTER (WHERE payment_status = 'SUCCESS') > 0
      THEN ROUND(COALESCE(SUM(amount) FILTER (WHERE payment_status = 'SUCCESS'), 0)
        / COUNT(*) FILTER (WHERE payment_status = 'SUCCESS'), 2) ELSE 0 END,
    'success_rate', CASE WHEN COUNT(*) FILTER (WHERE payment_status IN ('SUCCESS','FAILED')) > 0
      THEN ROUND(100.0 * COUNT(*) FILTER (WHERE payment_status = 'SUCCESS')
        / COUNT(*) FILTER (WHERE payment_status IN ('SUCCESS','FAILED')), 2) ELSE 0 END,
    'qr_scanned_payments', COUNT(*) FILTER (WHERE qr_scanned),
    'qr_scan_rate', CASE WHEN COUNT(*) > 0
      THEN ROUND(100.0 * COUNT(*) FILTER (WHERE qr_scanned) / COUNT(*), 2) ELSE 0 END,
    'scan_conversion', CASE WHEN COUNT(*) FILTER (WHERE qr_scanned) > 0
      THEN ROUND(100.0 * COUNT(*) FILTER (WHERE payment_status = 'SUCCESS')
        / COUNT(*) FILTER (WHERE qr_scanned), 2) ELSE 0 END,
    'daily', COALESCE((
      SELECT jsonb_agg(d ORDER BY d->>'day')
      FROM (
        SELECT jsonb_build_object(
          'day', to_char(date_trunc('day', created_at), 'YYYY-MM-DD'),
          'revenue', COALESCE(SUM(amount) FILTER (WHERE payment_status = 'SUCCESS'), 0),
          'count', COUNT(*)
        ) AS d
        FROM public.payments
        WHERE created_at >= p_start AND created_at < p_end
        GROUP BY date_trunc('day', created_at)
      ) s
    ), '[]'::jsonb)
  ) INTO v_result
  FROM public.payments
  WHERE created_at >= p_start AND created_at < p_end;

  RETURN v_result;
END;
$$;


--
-- Name: get_storage_usage(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.get_storage_usage() RETURNS json
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public', 'storage'
    AS $$
DECLARE
  result json;
BEGIN
  -- Check admin permission
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Only admins can view storage usage';
  END IF;
  
  -- Query storage.objects for payment-screenshots bucket
  SELECT json_build_object(
    'total_bytes', COALESCE(SUM((metadata->>'size')::bigint), 0),
    'file_count', COUNT(*)
  ) INTO result
  FROM storage.objects
  WHERE bucket_id = 'payment-screenshots';
  
  RETURN result;
END;
$$;


--
-- Name: handle_new_user(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.handle_new_user() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
BEGIN
  INSERT INTO public.profiles (id, email, username, full_name, avatar_url, provider)
  VALUES (
    new.id,
    new.email,
    COALESCE(new.raw_user_meta_data->>'username', SPLIT_PART(new.email, '@', 1)),
    COALESCE(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'),
    COALESCE(new.raw_user_meta_data->>'avatar_url', new.raw_user_meta_data->>'picture'),
    CASE 
      WHEN new.raw_user_meta_data->>'provider' = 'google' THEN 'google'
      ELSE 'email'
    END
  );
  RETURN new;
END;
$$;


--
-- Name: handle_products_updated_at(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.handle_products_updated_at() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;


--
-- Name: handle_updated_at(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.handle_updated_at() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
BEGIN
  new.updated_at = NOW();
  RETURN new;
END;
$$;


--
-- Name: has_permission(uuid, text); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.has_permission(_user_id uuid, _permission text) RETURNS boolean
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO 'public', 'pg_temp'
    AS $$
  SELECT EXISTS (
    SELECT 1
    FROM user_roles ur
    JOIN role_permissions rp ON ur.role = rp.role
    WHERE ur.user_id = _user_id
    AND rp.permission = _permission
  )
$$;


--
-- Name: has_role(uuid, public.app_role); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.has_role(_user_id uuid, _role public.app_role) RETURNS boolean
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO 'public', 'pg_temp'
    AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;


--
-- Name: is_admin(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.is_admin() RETURNS boolean
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO 'public', 'pg_temp'
    AS $$
  SELECT public.has_role(auth.uid(), 'admin')
      OR public.has_role(auth.uid(), 'super_admin')
      OR public.has_role(auth.uid(), 'sub_admin');
$$;


--
-- Name: is_developer(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.is_developer() RETURNS boolean
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO 'public', 'pg_temp'
    AS $$
  SELECT public.has_role(auth.uid(), 'developer'::app_role);
$$;


--
-- Name: is_super_admin(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.is_super_admin() RETURNS boolean
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO 'public', 'pg_temp'
    AS $$
  SELECT public.has_role(auth.uid(), 'super_admin');
$$;


--
-- Name: link_direct_order(text, public.product_category, text, text, numeric, jsonb, text); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.link_direct_order(p_payment_order_id text, p_product_category public.product_category, p_product_name text, p_package_name text, p_quantity numeric, p_product_details jsonb, p_coupon_code text DEFAULT NULL::text) RETURNS jsonb
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public', 'pg_temp'
    AS $$
declare
  v_uid uuid := auth.uid();
  p public.payments;
begin
  if v_uid is null then raise exception 'Please sign in to continue.'; end if;
  select * into p from payments where order_id = p_payment_order_id for update;
  if not found or p.user_id is distinct from v_uid then raise exception 'Payment not found.'; end if;
  if p.purpose <> 'product' then raise exception 'This payment is not for a product.'; end if;
  if p.credited or p.payment_status not in ('PENDING','SCANNED') then
    raise exception 'This payment can no longer be changed.';
  end if;
  if coalesce(p_quantity, 0) <= 0 or p_quantity > 100 then raise exception 'Invalid quantity.'; end if;

  update payments set
    request_metadata = coalesce(request_metadata, '{}'::jsonb) || jsonb_build_object('order', jsonb_build_object(
      'product_category', p_product_category,
      'product_name', p_product_name,
      'package_name', p_package_name,
      'quantity', p_quantity,
      'product_details', coalesce(p_product_details, '{}'::jsonb),
      'coupon_code', p_coupon_code)),
    order_status = 'awaiting_payment',
    updated_at = now()
  where id = p.id;
  return jsonb_build_object('ok', true, 'order_number', p.order_id);
end $$;


--
-- Name: list_my_sessions(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.list_my_sessions() RETURNS TABLE(id uuid, created_at timestamp with time zone, updated_at timestamp with time zone, refreshed_at timestamp without time zone, user_agent text, ip text, aal text)
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO 'public', 'auth'
    AS $$
  select s.id, s.created_at, s.updated_at, s.refreshed_at, s.user_agent, host(s.ip), s.aal::text
  from auth.sessions s where s.user_id = auth.uid() order by coalesce(s.refreshed_at, s.updated_at) desc
$$;


--
-- Name: notify_admins_on_credit_request(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.notify_admins_on_credit_request() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
  admin_record RECORD;
BEGIN
  FOR admin_record IN
    SELECT DISTINCT ur.user_id
    FROM user_roles ur
    WHERE ur.role IN ('admin', 'super_admin', 'sub_admin')
  LOOP
    BEGIN
      PERFORM net.http_post(
        url := 'https://iwcqutzgtpbdowghalnl.supabase.co/functions/v1/send-push-notification',
        body := jsonb_build_object(
          'user_id', admin_record.user_id,
          'direct_payload', jsonb_build_object(
            'title', '💳 New Credit Request',
            'body', 'Rs.' || NEW.amount || ' request from ' || COALESCE(NEW.user_name, NEW.user_email),
            'url', '/admin?section=payments',
            'icon', '/icon-192x192.png'
          )
        ),
        params := '{}'::jsonb,
        headers := '{"Content-Type": "application/json"}'::jsonb
      );
    EXCEPTION WHEN OTHERS THEN
      NULL;
    END;
  END LOOP;
  RETURN NEW;
END;
$$;


--
-- Name: notify_admins_on_new_order(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.notify_admins_on_new_order() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
  admin_record RECORD;
BEGIN
  -- Loop through all admin users and send push notification
  FOR admin_record IN
    SELECT DISTINCT ur.user_id
    FROM user_roles ur
    WHERE ur.role IN ('admin', 'super_admin', 'sub_admin')
  LOOP
    BEGIN
      PERFORM net.http_post(
        url := 'https://iwcqutzgtpbdowghalnl.supabase.co/functions/v1/send-push-notification',
        body := jsonb_build_object(
          'user_id', admin_record.user_id,
          'direct_payload', jsonb_build_object(
            'title', '🛒 New Order Received',
            'body', 'Order ' || NEW.order_number || ' from ' || COALESCE(NEW.user_name, NEW.user_email) || ' - ' || NEW.product_name,
            'url', '/admin?section=orders',
            'icon', '/icon-192x192.png'
          )
        ),
        params := '{}'::jsonb,
        headers := '{"Content-Type": "application/json"}'::jsonb
      );
    EXCEPTION WHEN OTHERS THEN
      -- Don't fail the order insert if push fails
      NULL;
    END;
  END LOOP;
  RETURN NEW;
END;
$$;


--
-- Name: notify_credit_approved(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.notify_credit_approved() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
  v_user_id uuid;
BEGIN
  SELECT id INTO v_user_id FROM profiles WHERE email = NEW.user_email;
  
  IF v_user_id IS NOT NULL THEN
    PERFORM create_user_notification(
      v_user_id,
      'Credit Added',
      'Your credit of Rs.' || NEW.credits || ' has been successfully added to your wallet.',
      'admin'
    );
  END IF;
  
  RETURN NEW;
END;
$$;


--
-- Name: notify_credit_rejected(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.notify_credit_rejected() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
  v_user_id uuid;
BEGIN
  SELECT id INTO v_user_id FROM profiles WHERE email = NEW.user_email;
  
  IF v_user_id IS NOT NULL THEN
    PERFORM create_user_notification(
      v_user_id,
      'Credit Request Update',
      'Your credit request for Rs.' || NEW.amount || ' was not approved. ' || COALESCE(NEW.admin_remarks, ''),
      'admin'
    );
  END IF;
  
  RETURN NEW;
END;
$$;


--
-- Name: notify_credit_request_submitted(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.notify_credit_request_submitted() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
  v_user_id uuid;
BEGIN
  SELECT id INTO v_user_id FROM profiles WHERE email = NEW.user_email;
  
  IF v_user_id IS NOT NULL THEN
    PERFORM create_user_notification(
      v_user_id,
      'Credit Request Submitted',
      'Your credit request for Rs.' || NEW.amount || ' is pending approval.',
      'general'
    );
  END IF;
  
  RETURN NEW;
END;
$$;


--
-- Name: notify_order_canceled(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.notify_order_canceled() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
BEGIN
  PERFORM create_user_notification(
    NEW.user_id,
    'Order Update',
    'Your order ' || NEW.order_number || ' has been cancelled. Reason: ' || COALESCE(NEW.cancellation_reason, 'Not specified'),
    'order'
  );
  RETURN NEW;
END;
$$;


--
-- Name: notify_order_confirmed(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.notify_order_confirmed() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
BEGIN
  PERFORM create_user_notification(
    NEW.user_id,
    'Order Confirmed',
    'Your order ' || NEW.order_number || ' has been confirmed successfully.',
    'order'
  );
  RETURN NEW;
END;
$$;


--
-- Name: notify_order_placed(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.notify_order_placed() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
begin
  perform create_user_notification(
    new.user_id, 'Order Placed',
    case when new.payment_method = 'direct'
      then 'Your order ' || new.order_number || ' for ' || new.product_name || ' is paid (Rs.' || new.price || ') and is being delivered.'
      else 'Your order ' || new.order_number || ' for ' || new.product_name || ' has been placed. Rs.' || new.credits_deducted || ' deducted from your wallet.'
    end, 'order');
  return new;
end $$;


--
-- Name: payments_guard(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.payments_guard() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO 'public'
    AS $$
begin
  if old.credited and not new.credited then new.credited := true; end if;
  if old.payment_status = 'SUCCESS' and new.payment_status <> 'SUCCESS' then
    new.payment_status := 'SUCCESS'; new.failure_reason := old.failure_reason;
  end if;
  if new.amount is distinct from old.amount or new.user_id is distinct from old.user_id
     or new.order_id is distinct from old.order_id or new.purpose is distinct from old.purpose then
    raise exception 'Payment amount, owner, order and purpose are immutable';
  end if;
  return new;
end $$;


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: product_orders; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.product_orders (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    order_number text NOT NULL,
    user_id uuid NOT NULL,
    user_email text NOT NULL,
    user_name text,
    product_category public.product_category NOT NULL,
    product_name text NOT NULL,
    package_name text NOT NULL,
    quantity numeric NOT NULL,
    price numeric NOT NULL,
    product_details jsonb DEFAULT '{}'::jsonb NOT NULL,
    status public.order_status DEFAULT 'pending'::public.order_status NOT NULL,
    payment_method text DEFAULT 'credit'::text,
    credits_deducted numeric DEFAULT 0,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    confirmed_at timestamp with time zone,
    completed_at timestamp with time zone,
    canceled_at timestamp with time zone,
    reviewed_by uuid,
    admin_remarks text,
    cancellation_reason text,
    metadata jsonb DEFAULT '{}'::jsonb,
    processing_started_at timestamp with time zone,
    failed_at timestamp with time zone,
    failure_reason text,
    transaction_id character varying(100),
    CONSTRAINT product_orders_price_check CHECK ((price > (0)::numeric))
);

ALTER TABLE ONLY public.product_orders REPLICA IDENTITY FULL;


--
-- Name: place_order(public.product_category, text, text, numeric, numeric, jsonb, text); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.place_order(p_product_category public.product_category, p_product_name text, p_package_name text, p_quantity numeric, p_price numeric, p_product_details jsonb, p_payment_method text DEFAULT 'credit'::text) RETURNS public.product_orders
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public', 'pg_temp'
    AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_profile record;
  v_username text;
  v_order product_orders%rowtype;
  v_attempts int := 0;
  v_order_number text;
BEGIN
  -- Validate authentication
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  -- Lock user profile row and get current balance (prevents race conditions)
  SELECT p.id, p.username, p.email, p.balance
  INTO v_profile
  FROM public.profiles p
  WHERE p.id = v_user_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'User profile not found';
  END IF;

  -- CRITICAL: Check sufficient balance BEFORE any insert
  IF v_profile.balance < p_price THEN
    RAISE EXCEPTION 'Insufficient credits. You have % credits, but need % credits. Please top up your account.',
      v_profile.balance, p_price;
  END IF;

  -- Get username for order number
  v_username := COALESCE(v_profile.username, SPLIT_PART(v_profile.email, '@', 1), 'user');

  -- Generate unique order number with retry logic (up to 5 attempts)
  LOOP
    v_attempts := v_attempts + 1;
    v_order_number := LOWER(v_username) || '-' || SUBSTR(MD5(gen_random_uuid()::text), 1, 3);

    BEGIN
      -- Insert order with credits_deducted set to price (mandatory for credit orders)
      INSERT INTO public.product_orders (
        user_id, user_email, user_name, order_number,
        product_category, product_name, package_name,
        quantity, price, product_details, status, payment_method, credits_deducted
      )
      VALUES (
        v_user_id, v_profile.email, v_username, v_order_number,
        p_product_category, p_product_name, p_package_name,
        p_quantity, p_price, COALESCE(p_product_details, '{}'::jsonb), 
        'pending', COALESCE(p_payment_method, 'credit'), p_price
      )
      RETURNING * INTO v_order;

      -- Deduct balance AFTER successful order insert (atomic transaction)
      UPDATE public.profiles
      SET balance = balance - p_price
      WHERE id = v_user_id;

      -- Log activity
      INSERT INTO public.activity_logs (
        actor_id, actor_email, activity_type, action, description, target_type, target_id, metadata
      )
      VALUES (
        v_user_id, v_profile.email, 'order_created', 'Order Placed',
        FORMAT('Order %s placed. %s credits deducted.', v_order_number, p_price),
        'order', v_order.id,
        jsonb_build_object('order_number', v_order_number, 'price', p_price, 'product', p_product_name)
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
$$;


--
-- Name: place_order(public.product_category, text, text, numeric, numeric, jsonb, text, text); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.place_order(p_product_category public.product_category, p_product_name text, p_package_name text, p_quantity numeric, p_price numeric, p_product_details jsonb, p_payment_method text DEFAULT 'credit'::text, p_coupon_code text DEFAULT NULL::text) RETURNS public.product_orders
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public', 'pg_temp'
    AS $$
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
$$;


--
-- Name: preview_ai_write(jsonb); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.preview_ai_write(p_action jsonb) RETURNS jsonb
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public', 'pg_temp'
    AS $_$
DECLARE
  v_table text := p_action->>'table';
  v_record_id text := p_action->>'record_id';
  v_new jsonb := COALESCE(p_action->'new_value','{}'::jsonb);
  v_old jsonb;
  v_warnings jsonb := '[]'::jsonb;
  v_count int;
  v_pkg record;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Only admins can preview AI writes';
  END IF;

  IF v_record_id IS NOT NULL THEN
    EXECUTE format('SELECT to_jsonb(t) FROM public.%I t WHERE id::text = $1', v_table)
      INTO v_old USING v_record_id;
  END IF;

  IF v_table = 'game_product_prices' THEN
    SELECT game, package_name, label, price, stock INTO v_pkg
    FROM game_product_prices WHERE id::text = v_record_id;
    IF FOUND THEN
      SELECT COUNT(*) INTO v_count FROM product_orders
      WHERE product_name ILIKE '%'||v_pkg.game||'%'
        AND created_at > now() - interval '7 days';
      v_warnings := v_warnings || jsonb_build_object(
        'level','info','message',
        FORMAT('%s orders for %s in the last 7 days will see the new price.', v_count, v_pkg.game)
      );
      IF v_new ? 'price' THEN
        v_warnings := v_warnings || jsonb_build_object(
          'level','warning','message',
          FORMAT('Price change: Rs.%s → Rs.%s', v_pkg.price, v_new->>'price')
        );
      END IF;
      IF v_new ? 'is_active' AND (v_new->>'is_active')::boolean = false THEN
        v_warnings := v_warnings || jsonb_build_object(
          'level','critical','message','This package will be hidden from all users immediately.'
        );
      END IF;
    END IF;
  ELSIF v_table = 'banners' THEN
    IF v_new ? 'is_active' AND (v_new->>'is_active')::boolean = false THEN
      v_warnings := v_warnings || jsonb_build_object('level','warning','message','Banner will be removed from the homepage.');
    END IF;
  ELSIF v_table = 'product_orders' THEN
    IF v_new->>'status' = 'canceled' THEN
      v_warnings := v_warnings || jsonb_build_object('level','critical','message','Cancelling will refund credits to the customer.');
    END IF;
  ELSIF v_table = 'coupon_rules' OR v_table = 'offers' THEN
    IF v_new ? 'is_active' AND (v_new->>'is_active')::boolean = false THEN
      v_warnings := v_warnings || jsonb_build_object('level','warning','message','Promotion will stop being available to users.');
    END IF;
  ELSIF v_table = 'notifications' OR v_table = 'announcements' THEN
    v_warnings := v_warnings || jsonb_build_object('level','info','message','Change will be visible to all targeted users instantly.');
  END IF;

  RETURN jsonb_build_object('success', true, 'old_value', v_old, 'warnings', v_warnings, 'table', v_table, 'record_id', v_record_id);
END;
$_$;


--
-- Name: process_payment_completion(text, text, text, jsonb); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.process_payment_completion(p_identifier text, p_transaction_id text, p_gateway text, p_api_response jsonb) RETURNS json
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
  v_transaction payment_transactions%ROWTYPE;
  v_old_balance NUMERIC;
  v_new_balance NUMERIC;
BEGIN
  -- Lock and get the transaction
  SELECT * INTO v_transaction
  FROM payment_transactions
  WHERE identifier = p_identifier
  FOR UPDATE;
  
  IF NOT FOUND THEN
    RETURN json_build_object('success', false, 'message', 'Transaction not found');
  END IF;
  
  -- Check if already processed (idempotency)
  IF v_transaction.status = 'completed' THEN
    RETURN json_build_object('success', true, 'message', 'Already processed', 'already_processed', true);
  END IF;
  
  -- Get current balance
  SELECT balance INTO v_old_balance
  FROM profiles
  WHERE id = v_transaction.user_id;
  
  -- Add credits to user balance
  UPDATE profiles
  SET balance = COALESCE(balance, 0) + v_transaction.credits
  WHERE id = v_transaction.user_id
  RETURNING balance INTO v_new_balance;
  
  -- Update transaction status
  UPDATE payment_transactions
  SET 
    status = 'completed',
    api_transaction_id = p_transaction_id,
    payment_gateway = p_gateway,
    api_response = p_api_response,
    completed_at = now(),
    updated_at = now()
  WHERE identifier = p_identifier;
  
  -- Log activity
  INSERT INTO activity_logs (
    actor_id, actor_email, activity_type, action, description, target_type, target_id, metadata
  ) VALUES (
    v_transaction.user_id,
    v_transaction.user_email,
    'credit_added',
    'Online Payment Completed',
    FORMAT('Online payment of Rs.%s completed. %s credits added.', v_transaction.amount, v_transaction.credits),
    'payment_transaction',
    v_transaction.id,
    jsonb_build_object(
      'identifier', p_identifier,
      'amount', v_transaction.amount,
      'credits', v_transaction.credits,
      'gateway', p_gateway,
      'old_balance', v_old_balance,
      'new_balance', v_new_balance
    )
  );
  
  -- Create notification for user
  PERFORM create_user_notification(
    v_transaction.user_id,
    'Payment Successful',
    FORMAT('Your payment of Rs.%s has been received. %s credits added to your wallet.', v_transaction.amount, v_transaction.credits),
    'payment'
  );
  
  RETURN json_build_object(
    'success', true,
    'message', 'Payment processed successfully',
    'credits_added', v_transaction.credits,
    'new_balance', v_new_balance
  );
END;
$$;


--
-- Name: process_payment_failure(text, text, jsonb); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.process_payment_failure(p_identifier text, p_status text, p_api_response jsonb) RETURNS json
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
  v_transaction payment_transactions%ROWTYPE;
BEGIN
  -- Get the transaction
  SELECT * INTO v_transaction
  FROM payment_transactions
  WHERE identifier = p_identifier
  FOR UPDATE;
  
  IF NOT FOUND THEN
    RETURN json_build_object('success', false, 'message', 'Transaction not found');
  END IF;
  
  -- Check if already processed
  IF v_transaction.status IN ('completed', 'failed', 'cancelled') THEN
    RETURN json_build_object('success', true, 'message', 'Already processed');
  END IF;
  
  -- Update transaction status
  UPDATE payment_transactions
  SET 
    status = p_status,
    api_response = p_api_response,
    updated_at = now()
  WHERE identifier = p_identifier;
  
  -- Create notification for user
  PERFORM create_user_notification(
    v_transaction.user_id,
    'Payment Update',
    CASE 
      WHEN p_status = 'cancelled' THEN 'Your payment was cancelled. No credits were deducted.'
      ELSE 'Your payment could not be processed. Please try again.'
    END,
    'payment'
  );
  
  RETURN json_build_object('success', true, 'message', 'Payment status updated');
END;
$$;


--
-- Name: process_withdrawal_admin(uuid, text, text); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.process_withdrawal_admin(p_withdrawal_id uuid, p_action text, p_remarks text DEFAULT NULL::text) RETURNS json
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public', 'pg_temp'
    AS $$
DECLARE
  v_w tournament_withdrawals%ROWTYPE;
  v_settings tournament_settings%ROWTYPE;
  v_fee NUMERIC := 0;
  v_winnings NUMERIC;
BEGIN
  IF NOT is_admin() THEN RAISE EXCEPTION 'Admins only'; END IF;
  IF p_action NOT IN ('processed','rejected') THEN RAISE EXCEPTION 'Invalid action'; END IF;

  SELECT * INTO v_w FROM tournament_withdrawals WHERE id = p_withdrawal_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Withdrawal not found'; END IF;
  IF v_w.status <> 'pending' THEN RAISE EXCEPTION 'Already processed'; END IF;

  SELECT * INTO v_settings FROM tournament_settings LIMIT 1;

  IF p_action = 'processed' THEN
    -- deduct from winnings_balance now
    SELECT winnings_balance INTO v_winnings FROM profiles WHERE id = v_w.user_id FOR UPDATE;
    IF v_winnings < v_w.amount_coins THEN
      RAISE EXCEPTION 'User has insufficient winnings (% < %)', v_winnings, v_w.amount_coins;
    END IF;
    v_fee := ROUND(v_w.amount_coins * v_settings.withdrawal_fee_percent / 100.0, 2);
    UPDATE profiles SET winnings_balance = winnings_balance - v_w.amount_coins WHERE id = v_w.user_id;
    PERFORM _tournament_ledger(v_w.user_id, NULL, 'withdrawal','winnings', v_w.amount_coins, v_winnings, v_winnings - v_w.amount_coins,
      jsonb_build_object('withdrawal_id', v_w.id, 'method', v_w.method, 'fee', v_fee));
    IF v_fee > 0 THEN
      INSERT INTO platform_revenue(source, user_id, amount, metadata) VALUES ('withdrawal_fee', v_w.user_id, v_fee, jsonb_build_object('withdrawal_id', v_w.id));
    END IF;
    UPDATE tournament_withdrawals SET status='processed', admin_remarks=p_remarks, processed_at=now() WHERE id=p_withdrawal_id;
    PERFORM create_user_notification(v_w.user_id, 'Withdrawal processed',
      'Your withdrawal of ' || v_w.amount_coins || ' coins (Rs.' || v_w.amount_npr || ') has been processed.', 'payment');
  ELSE
    UPDATE tournament_withdrawals SET status='rejected', admin_remarks=p_remarks, processed_at=now() WHERE id=p_withdrawal_id;
    PERFORM create_user_notification(v_w.user_id, 'Withdrawal rejected',
      'Your withdrawal request was rejected. ' || COALESCE(p_remarks,''), 'payment');
  END IF;

  RETURN json_build_object('success', true, 'fee', v_fee);
END;
$$;


--
-- Name: protect_profile_columns(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.protect_profile_columns() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO 'public'
    AS $_$
begin
  if auth.uid() is null or current_user not in ('authenticated', 'anon') or public.is_admin() then return new; end if;
  if new.balance is distinct from old.balance
     or new.held_balance is distinct from old.held_balance
     or new.winnings_balance is distinct from old.winnings_balance
     or new.referral_code is distinct from old.referral_code
     or new.referred_by is distinct from old.referred_by
     or new.email is distinct from old.email
     or new.provider is distinct from old.provider
     or new.id is distinct from old.id then
    raise exception 'You cannot change protected account fields';
  end if;
  if new.username is distinct from old.username then
    if old.username_changed_at is not null and old.username_changed_at > now() - interval '30 days' then
      raise exception 'Username can only be changed once every 30 days';
    end if;
    if new.username !~ '^[a-zA-Z0-9_]{3,20}$' then
      raise exception 'Username must be 3-20 letters, numbers or underscores';
    end if;
    if exists (select 1 from public.profiles where lower(username) = lower(new.username) and id <> new.id) then
      raise exception 'That username is already taken';
    end if;
    new.username_changed_at := now();
  end if;
  return new;
end $_$;


--
-- Name: recover_with_backup_code(text); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.recover_with_backup_code(p_code text) RETURNS boolean
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public', 'auth', 'extensions'
    AS $$
begin
  if not public.use_backup_code(p_code) then return false; end if;
  delete from auth.mfa_factors where user_id = auth.uid();
  return true;
end $$;


--
-- Name: refresh_dashboard_stats(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.refresh_dashboard_stats() RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
BEGIN
  REFRESH MATERIALIZED VIEW CONCURRENTLY admin_dashboard_stats;
END;
$$;


--
-- Name: refund_rejected_withdrawal(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.refund_rejected_withdrawal() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public', 'pg_temp'
    AS $$
BEGIN
  IF NEW.status = 'rejected' AND OLD.status <> 'rejected' THEN
    UPDATE public.profiles SET winnings_balance = winnings_balance + NEW.amount_coins WHERE id = NEW.user_id;
  END IF;
  RETURN NEW;
END;
$$;


--
-- Name: reject_payment_request(uuid, text); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.reject_payment_request(request_id uuid, admin_remarks_text text) RETURNS json
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
  request_record payment_requests%ROWTYPE;
BEGIN
  -- Check if user is admin
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Only admins can reject payment requests';
  END IF;
  
  IF admin_remarks_text IS NULL OR admin_remarks_text = '' THEN
    RAISE EXCEPTION 'Admin remarks are required when rejecting';
  END IF;
  
  -- Get the payment request
  SELECT * INTO request_record
  FROM public.payment_requests
  WHERE id = request_id
  FOR UPDATE;
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Payment request not found';
  END IF;
  
  IF request_record.status != 'pending' THEN
    RAISE EXCEPTION 'Payment request is not pending (current status: %)', request_record.status;
  END IF;
  
  -- Update payment request status
  UPDATE public.payment_requests
  SET 
    status = 'rejected',
    reviewed_by = auth.uid(),
    reviewed_at = now(),
    admin_remarks = admin_remarks_text
  WHERE id = request_id;
  
  -- Log the change in history
  INSERT INTO public.payment_request_history (
    payment_request_id,
    old_status,
    new_status,
    changed_by,
    remarks
  ) VALUES (
    request_id,
    'pending',
    'rejected',
    auth.uid(),
    admin_remarks_text
  );
  
  RETURN json_build_object(
    'success', true,
    'message', 'Payment request rejected',
    'reason', admin_remarks_text
  );
END;
$$;


--
-- Name: release_payment_recovery(text, uuid); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.release_payment_recovery(p_name text, p_owner uuid) RETURNS void
    LANGUAGE sql SECURITY DEFINER
    SET search_path TO 'public', 'pg_temp'
    AS $$
  delete from payment_recovery_leases where name = p_name and owner = p_owner;
$$;


--
-- Name: remove_wallet_pin(text); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.remove_wallet_pin(p_current text) RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public', 'extensions'
    AS $$
begin
  if not public.verify_wallet_pin(p_current) then raise exception 'Current PIN is incorrect'; end if;
  delete from public.wallet_pins where user_id = auth.uid();
end $$;


--
-- Name: revoke_my_session(uuid); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.revoke_my_session(p_session_id uuid) RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public', 'auth'
    AS $$
begin
  if auth.uid() is null then raise exception 'Not authenticated'; end if;
  delete from auth.sessions where id = p_session_id and user_id = auth.uid();
end $$;


--
-- Name: rollback_ai_change(uuid); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.rollback_ai_change(p_change_id uuid) RETURNS jsonb
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public', 'pg_temp'
    AS $$
DECLARE
  v_change ai_changelogs%ROWTYPE;
  v_action jsonb;
  v_result jsonb;
  v_new_change_id uuid;
  v_email text;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Only admins can rollback';
  END IF;

  SELECT * INTO v_change FROM public.ai_changelogs WHERE id = p_change_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Changelog not found'; END IF;
  IF v_change.rolled_back THEN RAISE EXCEPTION 'Already rolled back'; END IF;

  v_action := jsonb_build_object(
    'table', v_change.table_name,
    'record_id', v_change.record_id,
    'new_value', v_change.old_value,
    'action_type', 'rollback'
  );
  v_result := public.apply_ai_write(v_action);

  UPDATE public.ai_changelogs SET rolled_back = true WHERE id = p_change_id;

  -- Mark the latest inserted changelog as rollback_of
  SELECT email INTO v_email FROM auth.users WHERE id = auth.uid();
  UPDATE public.ai_changelogs
  SET rollback_of = p_change_id
  WHERE id = (v_result->>'changelog_id')::uuid;

  RETURN jsonb_build_object('success', true, 'restored', v_result);
END;
$$;


--
-- Name: send_push_on_notification(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.send_push_on_notification() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
BEGIN
  PERFORM net.http_post(
    url := 'https://iwcqutzgtpbdowghalnl.supabase.co/functions/v1/send-push-notification',
    body := jsonb_build_object('user_id', NEW.user_id, 'notification_id', NEW.notification_id),
    params := '{}'::jsonb,
    headers := '{"Content-Type": "application/json"}'::jsonb
  );
  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  -- Don't fail the notification insert if push delivery fails
  RETURN NEW;
END;
$$;


--
-- Name: set_updated_at_timestamp(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.set_updated_at_timestamp() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO 'public'
    AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;


--
-- Name: set_wallet_pin(text, text); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.set_wallet_pin(p_new text, p_current text DEFAULT NULL::text) RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public', 'extensions'
    AS $_$
declare existing text;
begin
  if auth.uid() is null then raise exception 'Not authenticated'; end if;
  if p_new !~ '^[0-9]{4,6}$' then raise exception 'PIN must be 4-6 digits'; end if;
  select pin_hash into existing from public.wallet_pins where user_id = auth.uid();
  if existing is not null and (p_current is null or crypt(p_current, existing) <> existing) then
    raise exception 'Current PIN is incorrect';
  end if;
  insert into public.wallet_pins(user_id, pin_hash) values (auth.uid(), crypt(p_new, gen_salt('bf')))
  on conflict (user_id) do update set pin_hash = excluded.pin_hash, failed_attempts = 0, locked_until = null, updated_at = now();
end $_$;


--
-- Name: snapshot_order_cost(uuid, numeric, text); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.snapshot_order_cost(p_order_id uuid, p_cost numeric, p_package text DEFAULT NULL::text) RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public', 'pg_temp'
    AS $$
begin
  if p_cost is null or p_cost < 0 or p_cost > 1000000 then return; end if;
  update product_orders set metadata = coalesce(metadata, '{}'::jsonb) || jsonb_build_object(
      'cost_rate', p_cost, 'cost_price', p_cost, 'matched_package_name', p_package,
      'cost_rate_snapshotted_at', now())
   where id = p_order_id and user_id = auth.uid() and not (coalesce(metadata, '{}'::jsonb) ? 'cost_rate');
end $$;


--
-- Name: try_assign_voucher(uuid, text, text); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.try_assign_voucher(p_order_id uuid, p_game text, p_package_id text) RETURNS json
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public', 'pg_temp'
    AS $$
DECLARE
  v_code text;
  v_order product_orders%ROWTYPE;
BEGIN
  SELECT * INTO v_order FROM product_orders WHERE id = p_order_id;
  IF NOT FOUND THEN
    RETURN json_build_object('success', false, 'message', 'Order not found');
  END IF;

  v_code := assign_voucher_code(p_order_id, p_game, p_package_id);

  IF v_code IS NOT NULL THEN
    UPDATE product_orders
    SET metadata = COALESCE(metadata, '{}'::jsonb) || jsonb_build_object('voucher_code', v_code),
        status = 'completed',
        completed_at = now(),
        updated_at = now(),
        admin_remarks = 'Auto-delivered voucher code'
    WHERE id = p_order_id;

    PERFORM create_user_notification(
      v_order.user_id,
      'Order Completed — Voucher Delivered 🎉',
      'Your order ' || v_order.order_number || ' is completed. Your voucher code: ' || v_code,
      'order'
    );

    RETURN json_build_object('success', true, 'code', v_code);
  ELSE
    RETURN json_build_object('success', false, 'message', 'Voucher stock empty. Order will be processed manually.');
  END IF;
END;
$$;


--
-- Name: ug_mlbb_orders; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.ug_mlbb_orders (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    order_number text NOT NULL,
    user_id uuid NOT NULL,
    product_id text NOT NULL,
    product_name text NOT NULL,
    diamonds integer DEFAULT 0 NOT NULL,
    uid text NOT NULL,
    zone_id text NOT NULL,
    player_name text,
    reseller_reference text NOT NULL,
    idempotency_key text NOT NULL,
    ug_order_id text,
    provider_reference text,
    cost_price numeric(12,2) NOT NULL,
    sell_price numeric(12,2) NOT NULL,
    profit numeric(12,2) NOT NULL,
    amount_charged numeric(12,2),
    pricing_mode text NOT NULL,
    markup_percent numeric(10,2),
    markup_fixed numeric(12,2),
    currency text DEFAULT 'NPR'::text NOT NULL,
    status text DEFAULT 'pending'::text NOT NULL,
    customer_refunded boolean DEFAULT false NOT NULL,
    error_code text,
    error_message text,
    attempts integer DEFAULT 0 NOT NULL,
    last_response jsonb,
    timeline jsonb DEFAULT '[]'::jsonb NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    completed_at timestamp with time zone,
    failed_at timestamp with time zone,
    refunded_at timestamp with time zone,
    coupon_id uuid,
    coupon_code text,
    coupon_discount numeric(12,2) DEFAULT 0 NOT NULL,
    final_price numeric(12,2),
    payment_method text DEFAULT 'wallet'::text NOT NULL,
    payment_order_id text,
    payment_reference text,
    payment_fee numeric(12,2),
    paid_at timestamp with time zone,
    manual_resolved boolean DEFAULT false NOT NULL,
    CONSTRAINT ug_mlbb_orders_payment_method_check CHECK ((payment_method = ANY (ARRAY['wallet'::text, 'direct'::text]))),
    CONSTRAINT ug_mlbb_orders_status_check CHECK ((status = ANY (ARRAY['awaiting_payment'::text, 'pending'::text, 'processing'::text, 'completed'::text, 'failed'::text, 'refunded'::text, 'cancelled'::text])))
);


--
-- Name: ug_admin_resolve_order(uuid, text, text, text); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.ug_admin_resolve_order(p_order uuid, p_action text, p_reason text, p_provider_reference text DEFAULT NULL::text) RETURNS public.ug_mlbb_orders
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
declare o public.ug_mlbb_orders; v_new text; v_email text;
begin
  if not (has_role(auth.uid(),'admin') or has_role(auth.uid(),'super_admin')) then raise exception 'Only admins can resolve orders'; end if;
  if p_action not in ('complete','refund') then raise exception 'Unknown action'; end if;
  if coalesce(length(trim(p_reason)),0) < 5 then raise exception 'Please write a reason (at least 5 characters)'; end if;
  select * into o from ug_mlbb_orders where id = p_order for update;
  if not found then raise exception 'Order not found'; end if;
  if o.paid_at is null then raise exception 'This order was never paid'; end if;
  if o.status in ('completed','refunded','cancelled') then raise exception 'Order is already %', o.status; end if;
  if p_action = 'complete' and o.customer_refunded then raise exception 'Customer was already refunded for this order; it cannot be marked delivered'; end if;
  v_new := case when p_action='complete' then 'completed' else 'refunded' end;
  select email into v_email from auth.users where id = auth.uid();
  perform set_config('app.ug_manual','on',true);
  update ug_mlbb_orders set status = v_new, manual_resolved = true, updated_at = now(),
    completed_at = case when v_new='completed' then now() else completed_at end,
    provider_reference = coalesce(nullif(trim(p_provider_reference),''), provider_reference),
    timeline = timeline || jsonb_build_array(jsonb_build_object('at',now(),'status',v_new,'note','Manually '||v_new||' by '||coalesce(v_email,'admin')||': '||p_reason))
  where id = p_order;
  if v_new = 'refunded' then perform ug_refund_customer(p_order, 'Manual refund by admin'); end if;
  insert into ug_mlbb_manual_actions(order_id, admin_id, admin_email, action, previous_status, new_status, reason, provider_reference)
    values (p_order, auth.uid(), v_email, p_action, o.status, v_new, trim(p_reason), nullif(trim(p_provider_reference),''));
  perform set_config('app.ug_manual','off',true);
  select * into o from ug_mlbb_orders where id = p_order;
  return o;
end $$;


--
-- Name: ug_claim_submit(uuid); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.ug_claim_submit(p_order uuid) RETURNS boolean
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
declare n int;
begin
  update ug_mlbb_orders set attempts = 1, status = 'processing', updated_at = now()
  where id = p_order and attempts = 0 and status = 'pending' and paid_at is not null;
  get diagnostics n = row_count;
  return n = 1;
end $$;


--
-- Name: ug_coupon_quote(uuid, text, text, boolean); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.ug_coupon_quote(p_user uuid, p_code text, p_product_id text, p_lock boolean DEFAULT false) RETURNS jsonb
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
declare c public.ug_coupons; prod public.ug_products; s public.ug_pricing_settings; e record; used int; mine int; d numeric;
begin
  select * into prod from ug_products where product_id = p_product_id and enabled and provider_status = 'active';
  if not found then return jsonb_build_object('ok',false,'error','This package is no longer available.'); end if;
  select * into s from ug_pricing_settings where id = 1;
  select * into e from ug_effective_price(prod, s);
  if p_lock then select * into c from ug_coupons where code = upper(trim(p_code)) for update;
  else select * into c from ug_coupons where code = upper(trim(p_code)); end if;
  if not found then return jsonb_build_object('ok',false,'error','This coupon code is not valid.'); end if;
  if not c.active then return jsonb_build_object('ok',false,'error','This coupon is disabled.'); end if;
  if c.starts_at is not null and now() < c.starts_at then return jsonb_build_object('ok',false,'error','This coupon is not active yet.'); end if;
  if c.expires_at is not null and now() > c.expires_at then return jsonb_build_object('ok',false,'error','This coupon has expired.'); end if;
  if c.product_ids is not null and cardinality(c.product_ids) > 0 and not (p_product_id = any(c.product_ids)) then
    return jsonb_build_object('ok',false,'error','This coupon cannot be used for this package.'); end if;
  if e.sell_price < c.min_order then return jsonb_build_object('ok',false,'error','Minimum order for this coupon is Rs '||c.min_order); end if;
  select count(*) filter (where true), count(*) filter (where user_id = p_user) into used, mine
    from ug_mlbb_orders where coupon_id = c.id and status not in ('cancelled','failed','refunded') and not customer_refunded;
  if c.usage_limit is not null and used >= c.usage_limit then return jsonb_build_object('ok',false,'error','This coupon has reached its usage limit.'); end if;
  if c.per_user_limit is not null and mine >= c.per_user_limit then return jsonb_build_object('ok',false,'error','You have already used this coupon the maximum number of times.'); end if;
  d := case when c.discount_type = 'percent' then round(e.sell_price * c.discount_value / 100, 2) else c.discount_value end;
  if c.max_discount is not null then d := least(d, c.max_discount); end if;
  d := least(d, e.sell_price - 1);  -- customer always pays at least Rs 1
  if d <= 0 then return jsonb_build_object('ok',false,'error','This coupon gives no discount on this package.'); end if;
  if not c.allow_loss and e.sell_price - d < prod.cost_price then
    return jsonb_build_object('ok',false,'error','This coupon cannot be used for this package.'); end if;
  return jsonb_build_object('ok',true,'coupon_id',c.id,'code',c.code,'original',e.sell_price,'discount',d,'final',e.sell_price - d);
end $$;


--
-- Name: ug_create_order(uuid, text, text, text, text, text, text); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.ug_create_order(p_user uuid, p_product_id text, p_uid text, p_zone text, p_idem text, p_coupon text DEFAULT NULL::text, p_method text DEFAULT 'wallet'::text) RETURNS public.ug_mlbb_orders
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
declare prod public.ug_products; s public.ug_pricing_settings; e record; o public.ug_mlbb_orders; bal numeric; num text;
  q jsonb; disc numeric := 0; fin numeric; cid uuid; ccode text;
begin
  select * into o from ug_mlbb_orders where idempotency_key = p_idem;
  if found then
    if o.user_id <> p_user then raise exception 'Invalid request'; end if;
    return o;
  end if;
  if p_method not in ('wallet','direct') then raise exception 'Invalid request'; end if;
  select * into prod from ug_products where product_id = p_product_id and enabled and provider_status = 'active';
  if not found then raise exception 'PRODUCT_NOT_FOUND'; end if;
  select * into s from ug_pricing_settings where id = 1;
  select * into e from ug_effective_price(prod, s);
  fin := e.sell_price;
  if p_coupon is not null and trim(p_coupon) <> '' then
    q := ug_coupon_quote(p_user, p_coupon, p_product_id, true);
    if not (q->>'ok')::boolean then raise exception 'COUPON:%', q->>'error'; end if;
    disc := (q->>'discount')::numeric; fin := (q->>'final')::numeric; cid := (q->>'coupon_id')::uuid; ccode := q->>'code';
  end if;
  if p_method = 'wallet' then
    select balance into bal from profiles where id = p_user for update;
    if bal is null or bal < fin then raise exception 'INSUFFICIENT_CREDITS'; end if;
    update profiles set balance = balance - fin where id = p_user;
  end if;
  num := 'ML' || to_char(now(),'YYMMDD') || upper(substr(replace(gen_random_uuid()::text,'-',''),1,6));
  insert into ug_mlbb_orders(order_number,user_id,product_id,product_name,diamonds,uid,zone_id,reseller_reference,idempotency_key,
    cost_price,sell_price,coupon_id,coupon_code,coupon_discount,final_price,profit,pricing_mode,markup_percent,markup_fixed,currency,
    payment_method,status,paid_at,timeline)
  values (num,p_user,prod.product_id,prod.name,prod.diamonds,p_uid,p_zone,num,p_idem,
    prod.cost_price,e.sell_price,cid,ccode,disc,fin,fin-prod.cost_price,e.mode,e.markup_percent,e.markup_fixed,prod.currency,
    p_method, case when p_method='wallet' then 'pending' else 'awaiting_payment' end,
    case when p_method='wallet' then now() end,
    jsonb_build_array(jsonb_build_object('at',now(),'status', case when p_method='wallet' then 'pending' else 'awaiting_payment' end,
      'note', case when p_method='wallet' then 'Order created, Rs '||fin||' credits deducted' else 'Order created, waiting for direct payment of Rs '||fin end
        || case when ccode is not null then ' (coupon '||ccode||' -Rs '||disc||')' else '' end)))
  returning * into o;
  return o;
end $$;


--
-- Name: ug_pricing_settings; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.ug_pricing_settings (
    id integer DEFAULT 1 NOT NULL,
    default_mode text DEFAULT 'percent'::text NOT NULL,
    default_markup_percent numeric(10,2) DEFAULT 10 NOT NULL,
    default_markup_fixed numeric(12,2) DEFAULT 0 NOT NULL,
    products_synced_at timestamp with time zone,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT ug_pricing_settings_default_markup_fixed_check CHECK ((default_markup_fixed >= (0)::numeric)),
    CONSTRAINT ug_pricing_settings_default_markup_percent_check CHECK ((default_markup_percent >= (0)::numeric)),
    CONSTRAINT ug_pricing_settings_default_mode_check CHECK ((default_mode = ANY (ARRAY['percent'::text, 'fixed'::text, 'custom'::text, 'cost'::text]))),
    CONSTRAINT ug_pricing_settings_id_check CHECK ((id = 1))
);


--
-- Name: ug_products; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.ug_products (
    product_id text NOT NULL,
    name text NOT NULL,
    diamonds integer DEFAULT 0 NOT NULL,
    cost_price numeric(12,2) NOT NULL,
    currency text DEFAULT 'NPR'::text NOT NULL,
    provider_status text DEFAULT 'active'::text NOT NULL,
    enabled boolean DEFAULT true NOT NULL,
    pricing_mode text,
    markup_percent numeric(10,2),
    markup_fixed numeric(12,2),
    custom_price numeric(12,2),
    sort_order integer DEFAULT 0 NOT NULL,
    last_seen_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT ug_products_cost_price_check CHECK ((cost_price >= (0)::numeric)),
    CONSTRAINT ug_products_custom_price_check CHECK ((custom_price >= (0)::numeric)),
    CONSTRAINT ug_products_markup_fixed_check CHECK ((markup_fixed >= (0)::numeric)),
    CONSTRAINT ug_products_markup_percent_check CHECK ((markup_percent >= (0)::numeric)),
    CONSTRAINT ug_products_pricing_mode_check CHECK ((pricing_mode = ANY (ARRAY['percent'::text, 'fixed'::text, 'custom'::text, 'cost'::text])))
);


--
-- Name: ug_effective_price(public.ug_products, public.ug_pricing_settings); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.ug_effective_price(p public.ug_products, s public.ug_pricing_settings) RETURNS TABLE(mode text, markup_percent numeric, markup_fixed numeric, sell_price numeric)
    LANGUAGE sql STABLE
    SET search_path TO 'public'
    AS $$
  with m as (select coalesce(p.pricing_mode, s.default_mode) as mode,
                    coalesce(p.markup_percent, s.default_markup_percent) as pct,
                    coalesce(p.markup_fixed, s.default_markup_fixed) as fx)
  select m.mode, m.pct, m.fx,
    round(case m.mode
      when 'percent' then p.cost_price * (1 + m.pct/100)
      when 'fixed' then p.cost_price + m.fx
      when 'custom' then coalesce(p.custom_price, p.cost_price * (1 + s.default_markup_percent/100))
      else p.cost_price end, 2)
  from m;
$$;


--
-- Name: ug_guard_manual_resolved(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.ug_guard_manual_resolved() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO 'public'
    AS $$
begin
  if old.manual_resolved and coalesce(current_setting('app.ug_manual', true),'') <> 'on' then
    new.status := old.status; new.customer_refunded := old.customer_refunded; new.refunded_at := old.refunded_at;
    new.manual_resolved := true; new.completed_at := old.completed_at; new.failed_at := old.failed_at;
  end if;
  return new;
end $$;


--
-- Name: ug_refund_customer(uuid, text); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.ug_refund_customer(p_order uuid, p_note text) RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
declare o public.ug_mlbb_orders;
begin
  select * into o from ug_mlbb_orders where id = p_order for update;
  if not found or o.customer_refunded or o.paid_at is null then return; end if;
  if o.manual_resolved and coalesce(current_setting('app.ug_manual', true),'') <> 'on' then return; end if;
  if o.status = 'completed' then return; end if;
  update profiles set balance = balance + coalesce(o.final_price, o.sell_price) where id = o.user_id;
  update ug_mlbb_orders set customer_refunded = true, refunded_at = now(), updated_at = now(),
    timeline = timeline || jsonb_build_array(jsonb_build_object('at',now(),'status','refund','note',
      p_note || ' – Rs ' || coalesce(o.final_price, o.sell_price) || case when o.payment_method='direct' then ' returned as wallet credits' else '' end))
  where id = p_order;
end $$;


--
-- Name: ug_refund_product_order(uuid, text, jsonb); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.ug_refund_product_order(p_order uuid, p_reason text, p_meta jsonb DEFAULT '{}'::jsonb) RETURNS boolean
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
declare
  o public.product_orders%rowtype;
  v_before numeric;
begin
  select * into o from public.product_orders where id = p_order for update;
  if not found
     or o.status in ('completed', 'canceled')
     or coalesce((o.metadata->>'refunded')::boolean, false)
     or o.payment_method <> 'credit'
     or coalesce(o.credits_deducted, 0) <= 0 then
    return false;
  end if;

  select balance into v_before from public.profiles where id = o.user_id for update;
  update public.profiles set balance = balance + o.credits_deducted where id = o.user_id;

  update public.product_orders
     set status = 'canceled',
         canceled_at = now(),
         failed_at = now(),
         cancellation_reason = p_reason,
         failure_reason = p_reason,
         admin_remarks = 'Refunded to wallet automatically: UG rejected the order',
         metadata = coalesce(metadata, '{}'::jsonb) || coalesce(p_meta, '{}'::jsonb)
                    || jsonb_build_object('refunded', true, 'refunded_at', now(), 'refund_amount', o.credits_deducted)
   where id = p_order;

  insert into public.wallet_activity_logs (order_id, order_number, action, balance_before, balance_after, coins_used, api_status, error_message)
  values (o.id, o.order_number, 'ug_refund', v_before, coalesce(v_before, 0) + o.credits_deducted, -o.credits_deducted, 'refunded', p_reason);

  perform public.create_user_notification(
    o.user_id, 'Order Refunded',
    format('Rs %s was returned to your wallet for order %s. %s', o.credits_deducted, o.order_number, p_reason),
    'order');
  return true;
end;
$$;


--
-- Name: upsert_visitor_session(text, text, text, integer, boolean); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.upsert_visitor_session(p_session_id text, p_traffic_source text, p_referrer text, p_page_count integer, p_is_bounce boolean) RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public', 'pg_temp'
    AS $$
BEGIN
  IF p_session_id IS NULL OR length(p_session_id) = 0 OR length(p_session_id) > 100 THEN
    RAISE EXCEPTION 'Invalid session id';
  END IF;

  INSERT INTO public.visitor_sessions(
    session_id, traffic_source, referrer, page_count, is_bounce, last_active_at
  ) VALUES (
    p_session_id,
    LEFT(COALESCE(p_traffic_source, 'direct'), 50),
    LEFT(COALESCE(p_referrer, ''), 500),
    GREATEST(COALESCE(p_page_count, 1), 1),
    COALESCE(p_is_bounce, true),
    now()
  )
  ON CONFLICT (session_id) DO UPDATE
  SET page_count = GREATEST(visitor_sessions.page_count, EXCLUDED.page_count),
      is_bounce = (visitor_sessions.is_bounce AND EXCLUDED.is_bounce),
      last_active_at = now();
END;
$$;


--
-- Name: use_backup_code(text); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.use_backup_code(p_code text) RETURNS boolean
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public', 'extensions'
    AS $$
declare r record;
begin
  if auth.uid() is null then raise exception 'Not authenticated'; end if;
  for r in select id, code_hash from public.backup_codes where user_id = auth.uid() and used_at is null loop
    if crypt(upper(trim(p_code)), r.code_hash) = r.code_hash then
      update public.backup_codes set used_at = now() where id = r.id;
      return true;
    end if;
  end loop;
  return false;
end $$;


--
-- Name: username_available(text); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.username_available(p_username text) RETURNS boolean
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
  select not exists (select 1 from public.profiles where lower(username) = lower(p_username) and id <> auth.uid())
$$;


--
-- Name: validate_coupon(text, numeric, text); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.validate_coupon(p_coupon_code text, p_order_amount numeric, p_product_category text DEFAULT NULL::text) RETURNS json
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public', 'pg_temp'
    AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_coupon record;
  v_discount numeric := 0;
  v_final_price numeric;
BEGIN
  IF v_user_id IS NULL THEN
    RETURN json_build_object('valid', false, 'message', 'Not authenticated');
  END IF;

  -- Try user-specific coupon
  SELECT * INTO v_coupon
  FROM coupons
  WHERE code = p_coupon_code
    AND (user_id = v_user_id)
    AND is_used = false
    AND use_count < max_uses
    AND expires_at > NOW();

  IF FOUND THEN
    IF v_coupon.min_order_amount > 0 AND p_order_amount < v_coupon.min_order_amount THEN
      RETURN json_build_object('valid', false, 'message', FORMAT('Minimum order amount: ₹%s', v_coupon.min_order_amount));
    END IF;

    IF v_coupon.applicable_categories IS NOT NULL AND array_length(v_coupon.applicable_categories, 1) > 0 THEN
      IF p_product_category IS NOT NULL AND NOT (p_product_category = ANY(v_coupon.applicable_categories)) THEN
        RETURN json_build_object('valid', false, 'message', 'Coupon not valid for this category');
      END IF;
    END IF;

    IF v_coupon.discount_type = 'percent' THEN
      v_discount := ROUND(p_order_amount * v_coupon.discount_value / 100, 2);
      IF v_coupon.max_discount_amount IS NOT NULL AND v_discount > v_coupon.max_discount_amount THEN
        v_discount := v_coupon.max_discount_amount;
      END IF;
    ELSIF v_coupon.discount_type = 'fixed' THEN
      v_discount := LEAST(v_coupon.discount_value, p_order_amount);
    ELSE
      v_discount := ROUND(p_order_amount * v_coupon.discount_percent / 100, 2);
    END IF;

    v_final_price := GREATEST(p_order_amount - v_discount, 0);

    RETURN json_build_object(
      'valid', true,
      'discount_type', v_coupon.discount_type,
      'discount_value', v_coupon.discount_value,
      'discount_amount', v_discount,
      'final_price', v_final_price,
      'message', FORMAT('%s%s OFF applied! You save ₹%s',
        CASE WHEN v_coupon.discount_type = 'percent' THEN v_coupon.discount_value || '%'
             ELSE '₹' || v_coupon.discount_value END,
        '', v_discount)
    );
  END IF;

  -- Try global coupon rule
  SELECT * INTO v_coupon
  FROM coupon_rules
  WHERE coupon_code = p_coupon_code
    AND is_active = true
    AND rule_type = 'global_code'
    AND (starts_at IS NULL OR starts_at <= NOW())
    AND (expires_at IS NULL OR expires_at > NOW())
    AND (max_total_uses IS NULL OR total_used < max_total_uses);

  IF NOT FOUND THEN
    RETURN json_build_object('valid', false, 'message', 'Invalid or expired coupon code');
  END IF;

  IF v_coupon.max_uses_per_user IS NOT NULL THEN
    IF (SELECT COUNT(*) FROM promotion_analytics WHERE coupon_rule_id = v_coupon.id AND user_id = v_user_id) >= v_coupon.max_uses_per_user THEN
      RETURN json_build_object('valid', false, 'message', 'You have already used this coupon');
    END IF;
  END IF;

  IF v_coupon.min_order_amount IS NOT NULL AND p_order_amount < v_coupon.min_order_amount THEN
    RETURN json_build_object('valid', false, 'message', FORMAT('Minimum order: ₹%s', v_coupon.min_order_amount));
  END IF;

  IF v_coupon.applicable_categories IS NOT NULL AND array_length(v_coupon.applicable_categories, 1) > 0 THEN
    IF p_product_category IS NOT NULL AND NOT (p_product_category = ANY(v_coupon.applicable_categories)) THEN
      RETURN json_build_object('valid', false, 'message', 'Coupon not valid for this category');
    END IF;
  END IF;

  IF v_coupon.discount_type = 'percent' THEN
    v_discount := ROUND(p_order_amount * v_coupon.discount_value / 100, 2);
    IF v_coupon.max_discount_amount IS NOT NULL AND v_discount > v_coupon.max_discount_amount THEN
      v_discount := v_coupon.max_discount_amount;
    END IF;
  ELSIF v_coupon.discount_type = 'fixed' THEN
    v_discount := LEAST(v_coupon.discount_value, p_order_amount);
  END IF;

  v_final_price := GREATEST(p_order_amount - v_discount, 0);

  RETURN json_build_object(
    'valid', true,
    'discount_type', v_coupon.discount_type,
    'discount_value', v_coupon.discount_value,
    'discount_amount', v_discount,
    'final_price', v_final_price,
    'message', FORMAT('%s%s OFF applied! You save ₹%s',
      CASE WHEN v_coupon.discount_type = 'percent' THEN v_coupon.discount_value || '%'
           ELSE '₹' || v_coupon.discount_value END,
      '', v_discount)
  );
END;
$$;


--
-- Name: validate_order_insert(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.validate_order_insert() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO 'public', 'pg_temp'
    AS $$
BEGIN
  IF NEW.payment_method = 'credit' THEN
    IF NEW.credits_deducted IS NULL OR NEW.credits_deducted < NEW.price THEN
      RAISE EXCEPTION 'Invalid order: credits_deducted (%) must be >= price (%)', 
        NEW.credits_deducted, NEW.price;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;


--
-- Name: verify_wallet_pin(text); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.verify_wallet_pin(p_pin text) RETURNS boolean
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public', 'extensions'
    AS $$
declare r record;
begin
  if auth.uid() is null then raise exception 'Not authenticated'; end if;
  select * into r from public.wallet_pins where user_id = auth.uid();
  if not found then return true; end if;
  if r.locked_until is not null and r.locked_until > now() then raise exception 'PIN locked for 15 minutes after too many attempts'; end if;
  if crypt(p_pin, r.pin_hash) = r.pin_hash then
    update public.wallet_pins set failed_attempts = 0, locked_until = null where user_id = auth.uid();
    return true;
  end if;
  update public.wallet_pins set failed_attempts = failed_attempts + 1,
    locked_until = case when failed_attempts + 1 >= 5 then now() + interval '15 minutes' else null end
  where user_id = auth.uid();
  return false;
end $$;


--
-- Name: wallet_pin_status(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.wallet_pin_status() RETURNS json
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
  select json_build_object('has_pin', exists(select 1 from public.wallet_pins where user_id = auth.uid()),
    'locked_until', (select locked_until from public.wallet_pins where user_id = auth.uid()))
$$;


--
-- Name: apply_rls(jsonb, integer); Type: FUNCTION; Schema: realtime; Owner: -
--

CREATE FUNCTION realtime.apply_rls(wal jsonb, max_record_bytes integer DEFAULT (1024 * 1024)) RETURNS SETOF realtime.wal_rls
    LANGUAGE plpgsql
    AS $$
declare
    -- Regclass of the table e.g. public.notes
    entity_ regclass = (quote_ident(wal ->> 'schema') || '.' || quote_ident(wal ->> 'table'))::regclass;

    -- I, U, D, T: insert, update ...
    action realtime.action = (
        case wal ->> 'action'
            when 'I' then 'INSERT'
            when 'U' then 'UPDATE'
            when 'D' then 'DELETE'
            else 'ERROR'
        end
    );

    -- Is row level security enabled for the table
    is_rls_enabled bool = relrowsecurity from pg_class where oid = entity_;

    subscriptions realtime.subscription[] = array_agg(subs)
        from
            realtime.subscription subs
        where
            subs.entity = entity_
            -- Filter by action early - only get subscriptions interested in this action
            -- action_filter column can be: '*' (all), 'INSERT', 'UPDATE', or 'DELETE'
            and (subs.action_filter = '*' or subs.action_filter = action::text);

    -- Subscription vars
    working_role regrole;
    working_selected_columns text[];
    claimed_role regrole;
    claims jsonb;

    subscription_id uuid;
    subscription_has_access bool;
    visible_to_subscription_ids uuid[] = '{}';

    -- structured info for wal's columns
    columns realtime.wal_column[];
    -- previous identity values for update/delete
    old_columns realtime.wal_column[];

    -- the same values as wal2json sent them, which is what filters compare against
    raw_columns realtime.wal_column[] =
        array_agg((x->>'name', x->>'type', x->>'typeoid', x->'value', null, null)::realtime.wal_column)
        from jsonb_array_elements(wal -> 'columns') x;
    raw_old_columns realtime.wal_column[] =
        array_agg((x->>'name', x->>'type', x->>'typeoid', x->'value', null, null)::realtime.wal_column)
        from jsonb_array_elements(wal -> 'identity') x;

    error_record_exceeds_max_size boolean = octet_length(wal::text) > max_record_bytes;

    -- Primary jsonb output for record
    output jsonb;

    -- Loop record for iterating unique roles (outer loop)
    role_record record;
    -- Loop record for iterating unique selected_columns within a role (inner loop)
    cols_record record;
    -- Subscription ids visible at the role level (before fanning out by selected_columns)
    visible_role_sub_ids uuid[] = '{}';

begin
    perform set_config('role', null, true);

    columns =
        array_agg(
            (
                x->>'name',
                x->>'type',
                x->>'typeoid',
                realtime.cast(
                    (x->'value') #>> '{}',
                    coalesce(
                        (x->>'typeoid')::regtype, -- null when wal2json version <= 2.4
                        (x->>'type')::regtype
                    )
                ),
                (pks ->> 'name') is not null,
                true
            )::realtime.wal_column
        )
        from
            jsonb_array_elements(wal -> 'columns') x
            left join jsonb_array_elements(wal -> 'pk') pks
                on (x ->> 'name') = (pks ->> 'name');

    old_columns =
        array_agg(
            (
                x->>'name',
                x->>'type',
                x->>'typeoid',
                realtime.cast(
                    (x->'value') #>> '{}',
                    coalesce(
                        (x->>'typeoid')::regtype, -- null when wal2json version <= 2.4
                        (x->>'type')::regtype
                    )
                ),
                (pks ->> 'name') is not null,
                true
            )::realtime.wal_column
        )
        from
            jsonb_array_elements(wal -> 'identity') x
            left join jsonb_array_elements(wal -> 'pk') pks
                on (x ->> 'name') = (pks ->> 'name');

    for role_record in
        select claims_role
        from (select distinct claims_role from unnest(subscriptions)) t
        order by claims_role::text
    loop
        working_role := role_record.claims_role;

        -- Update `is_selectable` for columns and old_columns (once per role)
        columns =
            array_agg(
                (
                    c.name,
                    c.type_name,
                    c.type_oid,
                    c.value,
                    c.is_pkey,
                    pg_catalog.has_column_privilege(working_role, entity_, c.name, 'SELECT')
                )::realtime.wal_column
            )
            from
                unnest(columns) c;

        old_columns =
                array_agg(
                    (
                        c.name,
                        c.type_name,
                        c.type_oid,
                        c.value,
                        c.is_pkey,
                        pg_catalog.has_column_privilege(working_role, entity_, c.name, 'SELECT')
                    )::realtime.wal_column
                )
                from
                    unnest(old_columns) c;

        if action <> 'DELETE' and count(1) = 0 from unnest(columns) c where c.is_pkey then
            -- Fan out 400 error per distinct selected_columns for this role
            for cols_record in
                select selected_columns
                from (select distinct selected_columns from unnest(subscriptions) s where s.claims_role = working_role) t
                order by coalesce(array_to_string(selected_columns, ','), '')
            loop
                working_selected_columns := cols_record.selected_columns;
                return next (
                    jsonb_build_object(
                        'schema', wal ->> 'schema',
                        'table', wal ->> 'table',
                        'type', action
                    ),
                    is_rls_enabled,
                    (select array_agg(s.subscription_id) from unnest(subscriptions) as s where s.claims_role = working_role and (s.selected_columns is not distinct from working_selected_columns)),
                    array['Error 400: Bad Request, no primary key']
                )::realtime.wal_rls;
            end loop;

        -- The claims role does not have SELECT permission to the primary key of entity
        elsif action <> 'DELETE' and sum(c.is_selectable::int) <> count(1) from unnest(columns) c where c.is_pkey then
            -- Fan out 401 error per distinct selected_columns for this role
            for cols_record in
                select selected_columns
                from (select distinct selected_columns from unnest(subscriptions) s where s.claims_role = working_role) t
                order by coalesce(array_to_string(selected_columns, ','), '')
            loop
                working_selected_columns := cols_record.selected_columns;
                return next (
                    jsonb_build_object(
                        'schema', wal ->> 'schema',
                        'table', wal ->> 'table',
                        'type', action
                    ),
                    is_rls_enabled,
                    (select array_agg(s.subscription_id) from unnest(subscriptions) as s where s.claims_role = working_role and (s.selected_columns is not distinct from working_selected_columns)),
                    array['Error 401: Unauthorized']
                )::realtime.wal_rls;
            end loop;

        else
            -- Create the prepared statement (once per role)
            if is_rls_enabled and action <> 'DELETE' then
                if (select 1 from pg_prepared_statements where name = 'walrus_rls_stmt' limit 1) > 0 then
                    deallocate walrus_rls_stmt;
                end if;
                execute realtime.build_prepared_statement_sql('walrus_rls_stmt', entity_, columns);
            end if;

            -- Collect all visible subscription IDs for this role (filter check + RLS check)
            visible_role_sub_ids = '{}';

            for subscription_id, claims in (
                    select
                        subs.subscription_id,
                        subs.claims
                    from
                        unnest(subscriptions) subs
                    where
                        subs.entity = entity_
                        and subs.claims_role = working_role
                        and (
                            realtime.is_visible_through_filters(raw_columns, subs.filters)
                            or (
                              action = 'DELETE'
                              and realtime.is_visible_through_filters(raw_old_columns, subs.filters)
                            )
                        )
            ) loop

                if not is_rls_enabled or action = 'DELETE' then
                    visible_role_sub_ids = visible_role_sub_ids || subscription_id;
                else
                    -- Check if RLS allows the role to see the record
                    perform
                        -- Trim leading and trailing quotes from working_role because set_config
                        -- doesn't recognize the role as valid if they are included
                        set_config('role', trim(both '"' from working_role::text), true),
                        set_config('request.jwt.claims', claims::text, true);

                    execute 'execute walrus_rls_stmt' into subscription_has_access;

                    -- Reset the role on every FOR..LOOP batch execution.
                    -- The first batch of 10 rows is pre-fetched using the current connection role (PG internal behaviour)
                    -- then we have to reset it again otherwise it would use the role defined in the `set_config` above
                    -- to fetch the remaining rows when rows>10, which could be a user-defined role that lacks execution grants.
                    -- The flow is:
                    --   1. run batch with conn role
                    --   2. set_config working_role
                    --   3. execute walrus
                    --   4. reset role (revert)
                    --   5. repeat
                    perform set_config('role', null, true);

                    if subscription_has_access then
                        visible_role_sub_ids = visible_role_sub_ids || subscription_id;
                    end if;
                end if;
            end loop;

            perform set_config('role', null, true);

            -- Inner loop: per distinct selected_columns for this role
            for cols_record in
                select selected_columns
                from (select distinct selected_columns from unnest(subscriptions) s where s.claims_role = working_role) t
                order by coalesce(array_to_string(selected_columns, ','), '')
            loop
                working_selected_columns := cols_record.selected_columns;

                output = jsonb_build_object(
                    'schema', wal ->> 'schema',
                    'table', wal ->> 'table',
                    'type', action,
                    'commit_timestamp', to_char(
                        ((wal ->> 'timestamp')::timestamptz at time zone 'utc'),
                        'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'
                    ),
                    'columns', (
                        select
                            jsonb_agg(
                                jsonb_build_object(
                                    'name', pa.attname,
                                    'type', pt.typname
                                )
                                order by pa.attnum asc
                            )
                        from
                            pg_attribute pa
                            join pg_type pt
                                on pa.atttypid = pt.oid
                            left join (
                                select unnest(conkey) as pkey_attnum
                                from pg_constraint
                                where conrelid = entity_ and contype = 'p'
                            ) pk on pk.pkey_attnum = pa.attnum
                        where
                            attrelid = entity_
                            and attnum > 0
                            and pg_catalog.has_column_privilege(working_role, entity_, pa.attname, 'SELECT')
                            and (working_selected_columns is null or pa.attname = any(working_selected_columns) or pk.pkey_attnum is not null)
                    )
                )
                -- Add "record" key for insert and update
                || case
                    when action in ('INSERT', 'UPDATE') then
                        jsonb_build_object(
                            'record',
                            (
                                select
                                    jsonb_object_agg(
                                        -- if unchanged toast, get column name and value from old record
                                        coalesce((c).name, (oc).name),
                                        case
                                            when (c).name is null then (oc).value
                                            else (c).value
                                        end
                                    )
                                from
                                    unnest(columns) c
                                    full outer join unnest(old_columns) oc
                                        on (c).name = (oc).name
                                where
                                    coalesce((c).is_selectable, (oc).is_selectable)
                                    and (working_selected_columns is null or coalesce((c).name, (oc).name) = any(working_selected_columns) or coalesce((c).is_pkey, (oc).is_pkey))
                                    and ( not error_record_exceeds_max_size or (octet_length((c).value::text) <= 64))
                            )
                        )
                    else '{}'::jsonb
                end
                -- Add "old_record" key for update and delete
                || case
                    when action = 'UPDATE' then
                        jsonb_build_object(
                                'old_record',
                                (
                                    select jsonb_object_agg((c).name, (c).value)
                                    from unnest(old_columns) c
                                    where
                                        (c).is_selectable
                                        and (working_selected_columns is null or (c).name = any(working_selected_columns) or (c).is_pkey)
                                        and ( not error_record_exceeds_max_size or (octet_length((c).value::text) <= 64))
                                )
                            )
                    when action = 'DELETE' then
                        jsonb_build_object(
                            'old_record',
                            (
                                select jsonb_object_agg((c).name, (c).value)
                                from unnest(old_columns) c
                                where
                                    (c).is_selectable
                                    and (working_selected_columns is null or (c).name = any(working_selected_columns) or (c).is_pkey)
                                    and ( not error_record_exceeds_max_size or (octet_length((c).value::text) <= 64))
                                    and ( not is_rls_enabled or (c).is_pkey ) -- if RLS enabled, we can't secure deletes so filter to pkey
                            )
                        )
                    else '{}'::jsonb
                end;

                -- Filter visible_role_sub_ids to those matching the current selected_columns group
                visible_to_subscription_ids = coalesce(
                    (
                        select array_agg(s.subscription_id)
                        from unnest(subscriptions) s
                        where s.claims_role = working_role
                          and (s.selected_columns is not distinct from working_selected_columns)
                          and s.subscription_id = any(visible_role_sub_ids)
                    ),
                    '{}'::uuid[]
                );

                return next (
                    output,
                    is_rls_enabled,
                    visible_to_subscription_ids,
                    case
                        when error_record_exceeds_max_size then array['Error 413: Payload Too Large']
                        else '{}'
                    end
                )::realtime.wal_rls;
            end loop;

        end if;
    end loop;

    perform set_config('role', null, true);
end;
$$;


--
-- Name: authorize(text, text, text, text, text, text[], text[]); Type: FUNCTION; Schema: realtime; Owner: -
--

CREATE FUNCTION realtime.authorize(role_name text, topic_name text, claims text, sub text, headers text, read_extensions text[], write_extensions text[], OUT read_allowed boolean[], OUT write_allowed boolean[]) RETURNS record
    LANGUAGE plpgsql
    AS $$
declare
  probe_ids uuid[];
  probe_inserted_at timestamp := now() at time zone 'utc';
  visible_ids uuid[];
  ext text;
  allowed boolean;
begin
  -- The probe inserts are rolled back, but they still give the transaction an xid, so it ends
  -- in a commit. Nothing durable was written, so skip waiting on the WAL flush and sync standbys.
  -- Set outside the block below, whose rollback would undo it.
  perform set_config('synchronous_commit', 'off', true);

  -- The RAISE at the end of this block rolls back everything in it.
  begin
    probe_ids := array(select gen_random_uuid() from unnest(read_extensions));

    insert into realtime.messages (id, topic, extension, inserted_at, updated_at)
    select p.id, topic_name, p.extension, probe_inserted_at, probe_inserted_at
    from unnest(probe_ids, read_extensions) as p(id, extension);

    perform set_config('role', role_name, true),
            set_config('realtime.topic', topic_name, true),
            set_config('request.jwt.claims', claims, true),
            set_config('request.jwt.claim.sub', sub, true),
            set_config('request.jwt.claim.role', role_name, true),
            set_config('request.headers', headers, true);

    -- One lookup for every probe, by the full primary key. Skipped without probes, so the
    -- SELECT policies are not planned for a write.
    if cardinality(probe_ids) > 0 then
      visible_ids := array(
        select m.id
        from realtime.messages m
        where m.inserted_at = probe_inserted_at
          and m.id = any(probe_ids));
    end if;

    read_allowed := array(
      select p.id = any(visible_ids)
      from unnest(probe_ids) with ordinality as p(id, n)
      order by p.n);

    write_allowed := '{}';

    foreach ext in array write_extensions loop
      begin
        insert into realtime.messages (topic, extension, inserted_at, updated_at)
        values (topic_name, ext, now() at time zone 'utc', now() at time zone 'utc');

        allowed := true;
      exception when insufficient_privilege then
        allowed := false;
      end;

      write_allowed := write_allowed || allowed;
    end loop;

    raise sqlstate 'RTA01';
  exception when sqlstate 'RTA01' then
    null;
  end;
end;
$$;


--
-- Name: broadcast_changes(text, text, text, text, text, record, record, text); Type: FUNCTION; Schema: realtime; Owner: -
--

CREATE FUNCTION realtime.broadcast_changes(topic_name text, event_name text, operation text, table_name text, table_schema text, new record, old record, level text DEFAULT 'ROW'::text) RETURNS void
    LANGUAGE plpgsql
    AS $$
DECLARE
    -- Declare a variable to hold the JSONB representation of the row
    row_data jsonb := '{}'::jsonb;
BEGIN
    IF level = 'STATEMENT' THEN
        RAISE EXCEPTION 'function can only be triggered for each row, not for each statement';
    END IF;
    -- Check the operation type and handle accordingly
    IF operation = 'INSERT' OR operation = 'UPDATE' OR operation = 'DELETE' THEN
        row_data := jsonb_build_object('old_record', OLD, 'record', NEW, 'operation', operation, 'table', table_name, 'schema', table_schema);
        PERFORM realtime.send (row_data, event_name, topic_name);
    ELSE
        RAISE EXCEPTION 'Unexpected operation type: %', operation;
    END IF;
EXCEPTION
    WHEN OTHERS THEN
        RAISE EXCEPTION 'Failed to process the row: %', SQLERRM;
END;

$$;


--
-- Name: build_prepared_statement_sql(text, regclass, realtime.wal_column[]); Type: FUNCTION; Schema: realtime; Owner: -
--

CREATE FUNCTION realtime.build_prepared_statement_sql(prepared_statement_name text, entity regclass, columns realtime.wal_column[]) RETURNS text
    LANGUAGE sql
    AS $$
      /*
      Builds a sql string that, if executed, creates a prepared statement to
      tests retrive a row from *entity* by its primary key columns.
      Example
          select realtime.build_prepared_statement_sql('public.notes', '{"id"}'::text[], '{"bigint"}'::text[])
      */
          select
      'prepare ' || prepared_statement_name || ' as
          select
              exists(
                  select
                      1
                  from
                      ' || entity || '
                  where
                      ' || string_agg(quote_ident(pkc.name) || '=' || quote_nullable(pkc.value #>> '{}') , ' and ') || '
              )'
          from
              unnest(columns) pkc
          where
              pkc.is_pkey
          group by
              entity
      $$;


--
-- Name: cast(text, regtype); Type: FUNCTION; Schema: realtime; Owner: -
--

CREATE FUNCTION realtime."cast"(val text, type_ regtype) RETURNS jsonb
    LANGUAGE plpgsql IMMUTABLE
    AS $$
declare
  res jsonb;
begin
  if type_::text = 'bytea' then
    return to_jsonb(val);
  end if;
  execute format('select to_jsonb(%L::'|| type_::text || ')', val) into res;
  return res;
end
$$;


--
-- Name: check_equality_op(realtime.equality_op, regtype, text, text); Type: FUNCTION; Schema: realtime; Owner: -
--

CREATE FUNCTION realtime.check_equality_op(op realtime.equality_op, type_ regtype, val_1 text, val_2 text) RETURNS boolean
    LANGUAGE plpgsql IMMUTABLE
    AS $$
/*
Casts *val_1* and *val_2* as type *type_* and check the *op* condition for truthiness
*/
declare
    op_symbol text = (
        case
            when op = 'eq' then '='
            when op = 'neq' then '!='
            when op = 'lt' then '<'
            when op = 'lte' then '<='
            when op = 'gt' then '>'
            when op = 'gte' then '>='
            when op = 'in' then '= any'
            else 'UNKNOWN OP'
        end
    );
    res boolean;
begin
    execute format(
        'select %L::'|| type_::text || ' ' || op_symbol
        || ' ( %L::'
        || (
            case
                when op = 'in' then type_::text || '[]'
                else type_::text end
        )
        || ')', val_1, val_2) into res;
    return res;
end;
$$;


--
-- Name: check_equality_op(realtime.equality_op, regtype, text, text, boolean); Type: FUNCTION; Schema: realtime; Owner: -
--

CREATE FUNCTION realtime.check_equality_op(op realtime.equality_op, type_ regtype, val_1 text, val_2 text, negate boolean) RETURNS boolean
    LANGUAGE plpgsql STABLE
    AS $$
declare
    op_symbol text;
    res boolean;
begin
    -- IS DISTINCT FROM / IS NOT DISTINCT FROM: infix, both sides typed literals
    if op = 'isdistinct' then
        execute format(
            'select %L::%s %s %L::%s',
            val_1,
            type_::text,
            case when negate then 'IS NOT DISTINCT FROM' else 'IS DISTINCT FROM' end,
            val_2,
            type_::text
        ) into res;
        return res;
    end if;

    -- IS requires a keyword RHS (NULL, TRUE, FALSE, UNKNOWN), not a typed literal
    if op = 'is' then
        if val_2 not in ('null', 'true', 'false', 'unknown') then
            raise exception 'invalid value for is filter: must be null, true, false, or unknown';
        end if;
        execute format(
            'select %L::%s %s %s',
            val_1,
            type_::text,
            case when negate then 'IS NOT' else 'IS' end,
            upper(val_2)
        ) into res;
        return res;
    end if;

    op_symbol = case
        when op = 'eq'    then '='
        when op = 'neq'   then '!='
        when op = 'lt'    then '<'
        when op = 'lte'   then '<='
        when op = 'gt'    then '>'
        when op = 'gte'   then '>='
        when op = 'in'    then '= any'
        when op = 'like'   then 'LIKE'
        when op = 'ilike'  then 'ILIKE'
        when op = 'match'  then '~'
        when op = 'imatch' then '~*'
        else null
    end;

    if op_symbol is null then
        raise exception 'unsupported equality operator: %', op::text;
    end if;

    execute format(
        'select %L::%s %s (%L::%s)',
        val_1,
        type_::text,
        op_symbol,
        val_2,
        case when op = 'in' then type_::text || '[]' else type_::text end
    ) into res;

    return case when negate then not res else res end;
end;
$$;


--
-- Name: filters_hash(realtime.user_defined_filter[]); Type: FUNCTION; Schema: realtime; Owner: -
--

CREATE FUNCTION realtime.filters_hash(filters realtime.user_defined_filter[]) RETURNS bytea
    LANGUAGE sql IMMUTABLE STRICT PARALLEL SAFE
    AS $$
  select pg_catalog.int8send(pg_catalog.hash_array_extended(filters, 0))
      || pg_catalog.int8send(pg_catalog.hash_array_extended(filters, 1))
$$;


--
-- Name: is_visible_through_filters(realtime.wal_column[], realtime.user_defined_filter[]); Type: FUNCTION; Schema: realtime; Owner: -
--

CREATE FUNCTION realtime.is_visible_through_filters(columns realtime.wal_column[], filters realtime.user_defined_filter[]) RETURNS boolean
    LANGUAGE sql STABLE
    AS $$
    select
        filters is null
        or array_length(filters, 1) is null
        or coalesce(
            count(col.name) = count(1)
            and sum(
                realtime.check_equality_op(
                    op:=f.op,
                    type_:=coalesce(col.type_oid::regtype, col.type_name::regtype),
                    val_1:=col.value #>> '{}',
                    val_2:=f.value,
                    negate:=coalesce(f.negate, false)
                )::int
            ) filter (where col.name is not null) = count(col.name),
            false
        )
    from
        unnest(filters) f
        left join unnest(columns) col
            on f.column_name = col.name;
$$;


--
-- Name: list_changes(name, name, integer, integer); Type: FUNCTION; Schema: realtime; Owner: -
--

CREATE FUNCTION realtime.list_changes(publication name, slot_name name, max_changes integer, max_record_bytes integer) RETURNS TABLE(wal jsonb, is_rls_enabled boolean, subscription_ids uuid[], errors text[], slot_changes_count bigint)
    LANGUAGE sql
    SET log_min_messages TO 'fatal'
    AS $$
  WITH pub AS (
    SELECT
      concat_ws(
        ',',
        CASE WHEN bool_or(pubinsert) THEN 'insert' ELSE NULL END,
        CASE WHEN bool_or(pubupdate) THEN 'update' ELSE NULL END,
        CASE WHEN bool_or(pubdelete) THEN 'delete' ELSE NULL END
      ) AS w2j_actions,
      coalesce(
        string_agg(
          realtime.quote_wal2json(format('%I.%I', schemaname, tablename)::regclass),
          ','
        ) filter (WHERE ppt.tablename IS NOT NULL),
        ''
      ) AS w2j_add_tables
    FROM pg_publication pp
    LEFT JOIN pg_publication_tables ppt ON pp.pubname = ppt.pubname
    WHERE pp.pubname = publication
    GROUP BY pp.pubname
    LIMIT 1
  ),
  -- MATERIALIZED ensures pg_logical_slot_get_changes is called exactly once
  w2j AS MATERIALIZED (
    SELECT x.*, pub.w2j_add_tables
    FROM pub,
         pg_logical_slot_get_changes(
           slot_name, null, max_changes,
           'include-pk', 'true',
           'include-transaction', 'false',
           'include-timestamp', 'true',
           'include-type-oids', 'true',
           'format-version', '2',
           'actions', pub.w2j_actions,
           'add-tables', pub.w2j_add_tables
         ) x
  ),
  slot_count AS (
    SELECT count(*)::bigint AS cnt
    FROM w2j
    WHERE w2j.w2j_add_tables <> ''
  ),
  rls_filtered AS (
    SELECT xyz.wal, xyz.is_rls_enabled, xyz.subscription_ids, xyz.errors
    FROM w2j,
         realtime.apply_rls(
           wal := w2j.data::jsonb,
           max_record_bytes := max_record_bytes
         ) xyz(wal, is_rls_enabled, subscription_ids, errors)
    WHERE w2j.w2j_add_tables <> ''
      AND xyz.subscription_ids[1] IS NOT NULL
  )
  SELECT rf.wal, rf.is_rls_enabled, rf.subscription_ids, rf.errors, sc.cnt
  FROM rls_filtered rf, slot_count sc

  UNION ALL

  SELECT null, null, null, null, sc.cnt
  FROM slot_count sc
  WHERE NOT EXISTS (SELECT 1 FROM rls_filtered)
$$;


--
-- Name: list_changes_sync(name, name, integer, integer); Type: FUNCTION; Schema: realtime; Owner: -
--

CREATE FUNCTION realtime.list_changes_sync(publication name, slot_name name, max_changes integer, max_record_bytes integer) RETURNS TABLE(wal jsonb, is_rls_enabled boolean, subscription_ids uuid[], errors text[], slot_changes_count bigint)
    LANGUAGE sql
    SET log_min_messages TO 'fatal'
    AS $$
  WITH pub AS (
    SELECT
      concat_ws(
        ',',
        CASE WHEN bool_or(pubinsert) THEN 'insert' ELSE NULL END,
        CASE WHEN bool_or(pubupdate) THEN 'update' ELSE NULL END,
        CASE WHEN bool_or(pubdelete) THEN 'delete' ELSE NULL END
      ) AS w2j_actions,
      coalesce(
        string_agg(
          realtime.quote_wal2json(format('%I.%I', schemaname, tablename)::regclass),
          ','
        ) filter (WHERE ppt.tablename IS NOT NULL),
        ''
      ) AS w2j_add_tables
    FROM pg_publication pp
    LEFT JOIN pg_publication_tables ppt ON pp.pubname = ppt.pubname
    WHERE pp.pubname = publication
    GROUP BY pp.pubname
    LIMIT 1
  ),
  -- MATERIALIZED ensures the slot is read exactly once.
  consumed AS MATERIALIZED (
    SELECT x.*, pub.w2j_add_tables
    FROM pub,
         realtime.settled_changes(
           slot_name, max_changes,
           'include-pk', 'true',
           'include-transaction', 'false',
           'include-timestamp', 'true',
           'include-type-oids', 'true',
           'format-version', '2',
           'actions', pub.w2j_actions,
           'add-tables', pub.w2j_add_tables
         ) x
  ),
  slot_count AS (
    SELECT count(*)::bigint AS cnt
    FROM consumed
    WHERE consumed.w2j_add_tables <> ''
  ),
  rls_filtered AS (
    SELECT xyz.wal, xyz.is_rls_enabled, xyz.subscription_ids, xyz.errors
    FROM consumed,
         realtime.apply_rls(
           wal := consumed.data::jsonb,
           max_record_bytes := max_record_bytes
         ) xyz(wal, is_rls_enabled, subscription_ids, errors)
    WHERE consumed.w2j_add_tables <> ''
      AND xyz.subscription_ids[1] IS NOT NULL
  )
  SELECT rf.wal, rf.is_rls_enabled, rf.subscription_ids, rf.errors, sc.cnt
  FROM rls_filtered rf, slot_count sc

  UNION ALL

  SELECT null, null, null, null, sc.cnt
  FROM slot_count sc
  WHERE NOT EXISTS (SELECT 1 FROM rls_filtered)
$$;


--
-- Name: quote_wal2json(regclass); Type: FUNCTION; Schema: realtime; Owner: -
--

CREATE FUNCTION realtime.quote_wal2json(entity regclass) RETURNS text
    LANGUAGE sql IMMUTABLE STRICT
    AS $$
  SELECT
    realtime.wal2json_escape_identifier(nsp.nspname::text)
    || '.'
    || realtime.wal2json_escape_identifier(pc.relname::text)
  FROM pg_class pc
  JOIN pg_namespace nsp ON pc.relnamespace = nsp.oid
  WHERE pc.oid = entity
$$;


--
-- Name: send(jsonb, text, text, boolean); Type: FUNCTION; Schema: realtime; Owner: -
--

CREATE FUNCTION realtime.send(payload jsonb, event text, topic text, private boolean DEFAULT true) RETURNS void
    LANGUAGE plpgsql
    AS $$
DECLARE
  generated_id uuid;
  final_payload jsonb;
BEGIN
  BEGIN
    generated_id := gen_random_uuid();

    -- Check if payload has an 'id' key, if not, add the generated UUID
    IF payload ? 'id' THEN
      final_payload := payload;
    ELSE
      final_payload := jsonb_set(payload, '{id}', to_jsonb(generated_id));
    END IF;

    -- Set the topic configuration
    EXECUTE format('SET LOCAL realtime.topic TO %L', topic);

    INSERT INTO realtime.messages (id, payload, event, topic, private, extension)
    VALUES (generated_id, final_payload, event, topic, private, 'broadcast');
  EXCEPTION
    WHEN OTHERS THEN
      RAISE WARNING 'WarnSendingBroadcastMessage: %', SQLERRM;
  END;
END;
$$;


--
-- Name: send_binary(bytea, text, text, boolean); Type: FUNCTION; Schema: realtime; Owner: -
--

CREATE FUNCTION realtime.send_binary(payload bytea, event text, topic text, private boolean DEFAULT true) RETURNS void
    LANGUAGE plpgsql
    AS $$
DECLARE
  generated_id uuid;
BEGIN
  BEGIN
    generated_id := gen_random_uuid();

    EXECUTE format('SET LOCAL realtime.topic TO %L', topic);

    INSERT INTO realtime.messages (id, binary_payload, event, topic, private, extension)
    VALUES (generated_id, payload, event, topic, private, 'broadcast');
  EXCEPTION
    WHEN OTHERS THEN
      RAISE WARNING 'WarnSendingBroadcastMessage: %', SQLERRM;
  END;
END;
$$;


--
-- Name: settled_changes(name, integer, text[]); Type: FUNCTION; Schema: realtime; Owner: -
--

CREATE FUNCTION realtime.settled_changes(slot_name name, max_changes integer, VARIADIC opts text[]) RETURNS TABLE(lsn pg_lsn, xid xid, data text)
    LANGUAGE plpgsql
    AS $$
declare
  upto pg_lsn;
  total bigint;
  xids xid[];
  starts bigint[];
  snapshot pg_snapshot;
  running_xids xid[];
  xmax_age int;
  cut bigint;
begin
  -- Each statement in a volatile function takes its own snapshot, which is what lets the
  -- check below see a writer that was still in flight when the peek ran. Under REPEATABLE
  -- READ the snapshot never advances, so a deferred change would never be released.
  if current_setting('transaction_isolation') <> 'read committed' then
    raise exception 'realtime.settled_changes requires READ COMMITTED';
  end if;

  -- The peek and the read below cover the same WAL, so the read cannot reach a commit the
  -- check never saw.
  upto := pg_current_wal_flush_lsn();

  -- One entry per transaction, in commit order: its xid and the position of its first
  -- change. The peek uses the caller's own options, so max_changes counts exactly what the
  -- read counts. A non-transactional logical message is emitted as soon as it is decoded,
  -- tagged with the xid of whatever transaction wrote it, so it does not mark where that
  -- transaction starts.
  select coalesce(sum(g.n), 0),
         array_agg(g.x order by g.first) filter (where g.first is not null),
         array_agg(g.first order by g.first) filter (where g.first is not null)
    into total, xids, starts
    from (
      select p.xid as x, count(*) as n,
             min(p.ord) filter (where not case
               when starts_with(p.data, '{"action":"M"') then (p.data::jsonb->>'transactional')::boolean is false
               else false
             end) as first
      from pg_logical_slot_peek_changes(slot_name, upto, max_changes, variadic opts)
           with ordinality as p(lsn, xid, data, ord)
      group by p.xid
    ) g;

  -- Nothing for the caller, but the slot still has to move past what the peek covered.
  if total = 0 then
    perform pg_replication_slot_advance(slot_name, upto);
    return;
  end if;

  if xids is not null then
    -- Taken after the peek is materialized, so a writer that was still in flight during
    -- decoding is guaranteed to show up here.
    snapshot := pg_current_snapshot();

    -- A commit record reaches the WAL before the writer leaves the proc array, so a change
    -- can be decoded while its row is invisible. apply_rls would resolve a policy against a
    -- row it cannot see and authorize it for nobody, while the read consumed it regardless.
    --
    -- xip lists transactions running when the snapshot was taken. It does not cover a writer
    -- whose xid sits at or beyond xmax, which never appears there, so the horizon is checked
    -- too. age() counts backwards from the current xid and so compares correctly across
    -- wraparound.
    select coalesce(array_agg(running.x::xid), array[]::xid[])
      into running_xids
      from pg_snapshot_xip(snapshot) running(x);
    xmax_age := age(pg_snapshot_xmax(snapshot)::xid);

    select min(u.s) into cut
      from unnest(xids, starts) as u(x, s)
      where u.x = any(running_xids) or age(u.x) <= xmax_age;
  end if;

  -- The read stops right after the commit that brings its count to upto_nchanges, so the
  -- count of changes in front of the first unsettled transaction stops it just before that
  -- transaction.
  if cut is null then
    return query
      select p.* from pg_logical_slot_get_changes(slot_name, upto, max_changes, variadic opts) p;
  elsif cut > 1 then
    return query
      select p.* from pg_logical_slot_get_changes(slot_name, upto, (cut - 1)::int, variadic opts) p;
  end if;
end;
$$;


--
-- Name: subscription_check_filters(); Type: FUNCTION; Schema: realtime; Owner: -
--

CREATE FUNCTION realtime.subscription_check_filters() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
declare
    col_names text[] = coalesce(
            array_agg(a.attname order by a.attnum),
            '{}'::text[]
        )
        from
            pg_catalog.pg_attribute a
        where
            a.attrelid = new.entity
            and a.attnum > 0
            and not a.attisdropped
            and pg_catalog.has_column_privilege(
                (new.claims ->> 'role'),
                a.attrelid,
                a.attnum,
                'SELECT'
            );
    filter realtime.user_defined_filter;
    col_type regtype;
    in_val jsonb;
    selected_col text;
begin
    for filter in select * from unnest(new.filters) loop
        if not filter.column_name = any(col_names) then
            raise exception 'invalid column for filter %', filter.column_name;
        end if;

        col_type = (
            select atttypid::regtype
            from pg_catalog.pg_attribute
            where attrelid = new.entity
                  and attname = filter.column_name
        );
        if col_type is null then
            raise exception 'failed to lookup type for column %', filter.column_name;
        end if;

        if filter.op = 'in'::realtime.equality_op then
            in_val = realtime.cast(filter.value, (col_type::text || '[]')::regtype);
            if coalesce(jsonb_array_length(in_val), 0) > 100 then
                raise exception 'too many values for `in` filter. Maximum 100';
            end if;
        elsif filter.op = 'is'::realtime.equality_op then
            -- `is` requires a keyword RHS rather than a typed literal
            if filter.value not in ('null', 'true', 'false', 'unknown') then
                raise exception 'invalid value for is filter: must be null, true, false, or unknown';
            end if;
            -- IS NULL works for any type, but IS TRUE/FALSE/UNKNOWN require a boolean
            -- operand. Reject the non-null keywords on non-boolean columns here so they
            -- don't abort apply_rls at WAL time.
            if filter.value <> 'null' and col_type <> 'boolean'::regtype then
                raise exception 'is % filter requires a boolean column, got %', filter.value, col_type::text;
            end if;
        elsif filter.op in ('like'::realtime.equality_op, 'ilike'::realtime.equality_op) then
            -- like/ilike apply the text pattern operator (~~); reject column types that
            -- have no such operator instead of failing at WAL time
            if not exists (
                select 1 from pg_catalog.pg_operator
                where oprname = '~~' and oprleft = col_type
            ) then
                raise exception 'operator % requires a text-compatible column type, got %', filter.op::text, col_type::text;
            end if;
        elsif filter.op in ('match'::realtime.equality_op, 'imatch'::realtime.equality_op) then
            -- match/imatch apply the regex operators ~ / ~*; reject column types that have
            -- no such operator (e.g. integer) instead of failing at WAL time, mirroring the
            -- like/ilike guard above.
            if not exists (
                select 1 from pg_catalog.pg_operator
                where oprname = case when filter.op = 'imatch'::realtime.equality_op then '~*' else '~' end
                  and oprleft = col_type
                  and oprright = col_type
                  and oprresult = 'boolean'::regtype
            ) then
                raise exception 'operator % requires a text-compatible column type, got %', filter.op::text, col_type::text;
            end if;
            -- validate the regex eagerly so a bad pattern is rejected here, not inside
            -- apply_rls where it would abort the WAL stream for the entity
            begin
                perform '' ~ filter.value;
            exception when others then
                raise exception 'invalid regular expression for % filter: %', filter.op::text, sqlerrm;
            end;
        else
            -- eq/neq/lt/lte/gt/gte: value must be coercable to the type
            perform realtime.cast(filter.value, col_type);
        end if;
    end loop;

    if new.selected_columns is not null then
        for selected_col in select * from unnest(new.selected_columns) loop
            if not selected_col = any(col_names) then
                raise exception 'invalid column for select %', selected_col;
            end if;
        end loop;
    end if;

    -- Apply consistent order to filters so the unique constraint can't be tricked by a
    -- different filter order. negate is part of the sort key.
    new.filters = coalesce(
        array_agg(f order by f.column_name, f.op, f.value, f.negate),
        '{}'
    ) from unnest(new.filters) f;

    -- Normalize selected_columns order so ARRAY['a','b'] and ARRAY['b','a'] are treated
    -- as the same subscription group in apply_rls. Preserve an empty array as '{}'
    -- ("primary keys only") so it stays distinct from NULL ("all columns"); array_agg
    -- over an empty set would otherwise collapse '{}' back to NULL.
    if new.selected_columns is not null then
        new.selected_columns = coalesce(
            (
                select array_agg(c order by c)
                from unnest(new.selected_columns) c
            ),
            '{}'::text[]
        );
    end if;

    return new;
end;
$$;


--
-- Name: to_regrole(text); Type: FUNCTION; Schema: realtime; Owner: -
--

CREATE FUNCTION realtime.to_regrole(role_name text) RETURNS regrole
    LANGUAGE sql IMMUTABLE
    AS $$ select role_name::regrole $$;


--
-- Name: topic(); Type: FUNCTION; Schema: realtime; Owner: -
--

CREATE FUNCTION realtime.topic() RETURNS text
    LANGUAGE sql STABLE
    AS $$
select nullif(current_setting('realtime.topic', true), '')::text;
$$;


--
-- Name: wal2json_escape_identifier(text); Type: FUNCTION; Schema: realtime; Owner: -
--

CREATE FUNCTION realtime.wal2json_escape_identifier(name text) RETURNS text
    LANGUAGE sql IMMUTABLE STRICT
    AS $$
  -- Prefix `\`, `,`, `.`, and any whitespace with `\`
  SELECT regexp_replace(name, '([\\,.[:space:]])', '\\\1', 'g')
$$;


--
-- Name: allow_any_operation(text[]); Type: FUNCTION; Schema: storage; Owner: -
--

CREATE FUNCTION storage.allow_any_operation(expected_operations text[]) RETURNS boolean
    LANGUAGE sql STABLE
    AS $$
  WITH current_operation AS (
    SELECT storage.operation() AS raw_operation
  ),
  normalized AS (
    SELECT CASE
      WHEN raw_operation LIKE 'storage.%' THEN substr(raw_operation, 9)
      ELSE raw_operation
    END AS current_operation
    FROM current_operation
  )
  SELECT EXISTS (
    SELECT 1
    FROM normalized n
    CROSS JOIN LATERAL unnest(expected_operations) AS expected_operation
    WHERE expected_operation IS NOT NULL
      AND expected_operation <> ''
      AND n.current_operation = CASE
        WHEN expected_operation LIKE 'storage.%' THEN substr(expected_operation, 9)
        ELSE expected_operation
      END
  );
$$;


--
-- Name: allow_only_operation(text); Type: FUNCTION; Schema: storage; Owner: -
--

CREATE FUNCTION storage.allow_only_operation(expected_operation text) RETURNS boolean
    LANGUAGE sql STABLE
    AS $$
  WITH current_operation AS (
    SELECT storage.operation() AS raw_operation
  ),
  normalized AS (
    SELECT
      CASE
        WHEN raw_operation LIKE 'storage.%' THEN substr(raw_operation, 9)
        ELSE raw_operation
      END AS current_operation,
      CASE
        WHEN expected_operation LIKE 'storage.%' THEN substr(expected_operation, 9)
        ELSE expected_operation
      END AS requested_operation
    FROM current_operation
  )
  SELECT CASE
    WHEN requested_operation IS NULL OR requested_operation = '' THEN FALSE
    ELSE COALESCE(current_operation = requested_operation, FALSE)
  END
  FROM normalized;
$$;


--
-- Name: can_insert_object(text, text, uuid, jsonb); Type: FUNCTION; Schema: storage; Owner: -
--

CREATE FUNCTION storage.can_insert_object(bucketid text, name text, owner uuid, metadata jsonb) RETURNS void
    LANGUAGE plpgsql
    AS $$
BEGIN
  INSERT INTO "storage"."objects" ("bucket_id", "name", "owner", "metadata") VALUES (bucketid, name, owner, metadata);
  -- hack to rollback the successful insert
  RAISE sqlstate 'PT200' using
  message = 'ROLLBACK',
  detail = 'rollback successful insert';
END
$$;


--
-- Name: delete_lifecycle_objects(uuid[]); Type: FUNCTION; Schema: storage; Owner: -
--

CREATE FUNCTION storage.delete_lifecycle_objects(object_ids uuid[]) RETURNS TABLE(id uuid, is_delete_marker boolean, metadata jsonb)
    LANGUAGE plpgsql
    AS $$
DECLARE
    object_id uuid;
    deleted_row storage.objects%ROWTYPE;
    deleted_ids uuid[];
    deleted_markers boolean[];
    deleted_metadata jsonb[];
    bulk_deleted boolean := false;
BEGIN
    -- Surface pre-existing deferred violations instead of treating them as blocked rows.
    SET CONSTRAINTS ALL IMMEDIATE;
    PERFORM set_config('storage.allow_delete_query', 'true', true);

    -- One subxact keeps the subxid cache from overflowing; rows return only once it commits.
    BEGIN
        WITH deleted AS (
            DELETE FROM storage.objects AS object_row
              WHERE object_row.id = ANY(object_ids) AND object_row.archived_at IS NOT NULL
              RETURNING object_row.id, object_row.is_delete_marker, object_row.metadata
        )
        SELECT array_agg(deleted.id), array_agg(deleted.is_delete_marker), array_agg(deleted.metadata)
          INTO deleted_ids, deleted_markers, deleted_metadata
          FROM deleted;
        bulk_deleted := true;
    EXCEPTION
        WHEN OTHERS THEN
            -- User triggers may use insufficient_privilege to block a row.
            IF SQLSTATE <> '42501' AND left(SQLSTATE, 2) IN ('08', '40', '42', '53', '55', '57', '58', 'XX') THEN
                RAISE;
            END IF;
    END;
    IF bulk_deleted THEN
        RETURN QUERY SELECT * FROM unnest(deleted_ids, deleted_markers, deleted_metadata);
        RETURN;
    END IF;

    FOREACH object_id IN ARRAY object_ids LOOP
        BEGIN
            DELETE FROM storage.objects AS object_row
              WHERE object_row.id = object_id AND object_row.archived_at IS NOT NULL
              RETURNING object_row.* INTO deleted_row;
            IF FOUND THEN
                id := deleted_row.id;
                is_delete_marker := deleted_row.is_delete_marker;
                metadata := deleted_row.metadata;
                RETURN NEXT;
            END IF;
        EXCEPTION
            WHEN OTHERS THEN
                IF SQLSTATE <> '42501' AND left(SQLSTATE, 2) IN ('08', '40', '42', '53', '55', '57', '58', 'XX') THEN
                    RAISE;
                END IF;
        END;
    END LOOP;
END;
$$;


--
-- Name: enforce_bucket_lifecycle_service_role(); Type: FUNCTION; Schema: storage; Owner: -
--

CREATE FUNCTION storage.enforce_bucket_lifecycle_service_role() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO 'pg_catalog'
    AS $$
BEGIN
  IF current_user::text IS DISTINCT FROM TG_ARGV[0] THEN
    -- Keep this check AFTER caller RLS accepts the proposed row. The API
    -- recognizes this exact signal after rolling back its permission probe.
    RAISE EXCEPTION 'bucket control columns may only be changed by the configured storage service role'
      USING ERRCODE = 'PST01',
            SCHEMA = TG_TABLE_SCHEMA,
            TABLE = TG_TABLE_NAME,
            CONSTRAINT = TG_NAME;
  END IF;

  RETURN NULL;
END;
$$;


--
-- Name: enforce_bucket_name_length(); Type: FUNCTION; Schema: storage; Owner: -
--

CREATE FUNCTION storage.enforce_bucket_name_length() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
begin
    if length(new.name) > 100 then
        raise exception 'bucket name "%" is too long (% characters). Max is 100.', new.name, length(new.name);
    end if;
    return new;
end;
$$;


--
-- Name: enforce_versioning_status_transition(); Type: FUNCTION; Schema: storage; Owner: -
--

CREATE FUNCTION storage.enforce_versioning_status_transition() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    IF NEW.versioning_status = OLD.versioning_status THEN
        RETURN NEW;
    END IF;

    IF NEW.versioning_status = 'DISABLED' OR
       (OLD.versioning_status = 'DISABLED' AND NEW.versioning_status = 'SUSPENDED') THEN
        RAISE EXCEPTION 'Cannot transition bucket versioning status from % to %',
            OLD.versioning_status, NEW.versioning_status;
    END IF;

    RETURN NEW;
END;
$$;


--
-- Name: extension(text); Type: FUNCTION; Schema: storage; Owner: -
--

CREATE FUNCTION storage.extension(name text) RETURNS text
    LANGUAGE plpgsql IMMUTABLE
    AS $$
DECLARE
    _parts text[];
    _filename text;
BEGIN
    -- Split on "/" to get path segments
    SELECT string_to_array(name, '/') INTO _parts;
    -- Get the last path segment (the actual filename)
    SELECT _parts[array_length(_parts, 1)] INTO _filename;
    -- Extract extension: reverse, split on '.', then reverse again
    RETURN reverse(split_part(reverse(_filename), '.', 1));
END
$$;


--
-- Name: filename(text); Type: FUNCTION; Schema: storage; Owner: -
--

CREATE FUNCTION storage.filename(name text) RETURNS text
    LANGUAGE plpgsql IMMUTABLE
    AS $$
DECLARE
    _parts text[];
BEGIN
    SELECT string_to_array(name, '/') INTO _parts;
    RETURN _parts[array_length(_parts, 1)];
END
$$;


--
-- Name: foldername(text); Type: FUNCTION; Schema: storage; Owner: -
--

CREATE FUNCTION storage.foldername(name text) RETURNS text[]
    LANGUAGE plpgsql IMMUTABLE
    AS $$
DECLARE
    _parts text[];
BEGIN
    -- Split on "/" to get path segments
    SELECT string_to_array(name, '/') INTO _parts;
    -- Return everything except the last segment
    RETURN _parts[1 : array_length(_parts,1) - 1];
END
$$;


--
-- Name: get_common_prefix(text, text, text); Type: FUNCTION; Schema: storage; Owner: -
--

CREATE FUNCTION storage.get_common_prefix(p_key text, p_prefix text, p_delimiter text) RETURNS text
    LANGUAGE sql IMMUTABLE
    AS $$
SELECT CASE
    WHEN p_delimiter <> ''
         AND position(p_delimiter IN substring(p_key FROM length(p_prefix) + 1)) > 0
    THEN left(
        p_key,
        length(p_prefix)
            + position(p_delimiter IN substring(p_key FROM length(p_prefix) + 1))
            + length(p_delimiter) - 1
    )
    ELSE NULL
END;
$$;


--
-- Name: get_size_by_bucket(text, text); Type: FUNCTION; Schema: storage; Owner: -
--

CREATE FUNCTION storage.get_size_by_bucket(noncurrent_versions text DEFAULT 'include'::text, delete_markers text DEFAULT 'include'::text) RETURNS TABLE(size bigint, bucket_id text)
    LANGUAGE plpgsql STABLE
    AS $$
BEGIN
    -- COALESCE first: NULL NOT IN (...) evaluates to NULL (not TRUE), so a
    -- bare NOT IN check silently leaves an explicit NULL argument unreset.
    noncurrent_versions := COALESCE(noncurrent_versions, 'include');
    delete_markers := COALESCE(delete_markers, 'include');
    IF noncurrent_versions NOT IN ('exclude', 'only', 'include') THEN
        noncurrent_versions := 'include';
    END IF;
    IF delete_markers NOT IN ('exclude', 'only', 'include') THEN
        delete_markers := 'include';
    END IF;

    return query
        select sum((metadata->>'size')::bigint)::bigint as size, obj.bucket_id
        from "storage".objects as obj
        where (noncurrent_versions != 'exclude' OR obj.archived_at IS NULL)
          and (noncurrent_versions != 'only' OR obj.archived_at IS NOT NULL)
          and (delete_markers != 'exclude' OR NOT obj.is_delete_marker)
          and (delete_markers != 'only' OR obj.is_delete_marker)
        group by obj.bucket_id;
END
$$;


--
-- Name: list_multipart_uploads_with_delimiter(text, text, text, integer, text, text, text); Type: FUNCTION; Schema: storage; Owner: -
--

CREATE FUNCTION storage.list_multipart_uploads_with_delimiter(bucket_id text, prefix_param text, delimiter_param text, max_keys integer DEFAULT 100, next_key_token text DEFAULT ''::text, next_upload_token text DEFAULT ''::text, raw_prefix_param text DEFAULT NULL::text) RETURNS TABLE(key text, id text, created_at timestamp with time zone)
    LANGUAGE sql STABLE
    AS $_$
WITH candidates AS (
    SELECT
        upload.key AS object_key,
        CASE
            WHEN position($3 IN substring(upload.key FROM length(coalesce($7, $2)) + 1)) > 0
            THEN left(
                upload.key,
                length(coalesce($7, $2))
                    + position($3 IN substring(upload.key FROM length(coalesce($7, $2)) + 1))
                    + length($3) - 1
            )
            ELSE upload.key
        END AS result_key,
        upload.id,
        upload.created_at,
        position($3 IN substring(upload.key FROM length(coalesce($7, $2)) + 1)) > 0 AS is_common_prefix
    FROM storage.s3_multipart_uploads AS upload
    WHERE upload.bucket_id = $1
      AND upload.key COLLATE "C" LIKE $2 || '%'
), filtered AS (
    SELECT candidate.*
    FROM candidates AS candidate
    WHERE $5 = ''
       OR candidate.result_key COLLATE "C" > $5
       OR (
           candidate.result_key COLLATE "C" = $5
           AND NOT candidate.is_common_prefix
           AND $6 <> ''
           -- A completed or aborted marker repeats the remaining same-key uploads.
           AND COALESCE(
               (candidate.created_at, candidate.id COLLATE "C") > (
                   SELECT marker.created_at, marker.id COLLATE "C"
                   FROM storage.s3_multipart_uploads AS marker
                   WHERE marker.bucket_id = $1
                     AND marker.key COLLATE "C" = $5
                     AND marker.id = $6
               ),
               TRUE
           )
       )
), ranked AS (
    SELECT
        filtered.*,
        row_number() OVER (
            PARTITION BY filtered.result_key COLLATE "C"
            ORDER BY filtered.created_at, filtered.id COLLATE "C"
        ) AS prefix_rank
    FROM filtered
)
SELECT ranked.result_key, ranked.id, ranked.created_at
FROM ranked
WHERE NOT ranked.is_common_prefix OR ranked.prefix_rank = 1
ORDER BY ranked.result_key COLLATE "C", ranked.created_at, ranked.id COLLATE "C"
LIMIT $4;
$_$;


--
-- Name: list_objects_with_delimiter(text, text, text, integer, text, text, text, text, text, timestamp with time zone, text); Type: FUNCTION; Schema: storage; Owner: -
--

CREATE FUNCTION storage.list_objects_with_delimiter(_bucket_id text, prefix_param text, delimiter_param text, max_keys integer DEFAULT 100, start_after text DEFAULT ''::text, next_token text DEFAULT ''::text, sort_order text DEFAULT 'asc'::text, noncurrent_versions text DEFAULT 'exclude'::text, delete_markers text DEFAULT 'exclude'::text, next_token_archived_at timestamp with time zone DEFAULT NULL::timestamp with time zone, next_token_version text DEFAULT ''::text) RETURNS TABLE(name text, id uuid, metadata jsonb, updated_at timestamp with time zone, created_at timestamp with time zone, last_accessed_at timestamp with time zone, version text, archived_at timestamp with time zone, is_delete_marker boolean, is_versioned boolean)
    LANGUAGE plpgsql STABLE
    AS $_$
DECLARE
    v_peek_name TEXT;
    v_current RECORD;
    v_common_prefix TEXT;

    -- Configuration
    v_is_asc BOOLEAN;
    v_prefix TEXT;
    v_start TEXT;
    v_start_relative TEXT;
    v_upper_bound TEXT;
    v_file_batch_size INT;
    v_version_filter TEXT;

    -- true when noncurrent_versions can return >1 row per name; keeps them
    -- ordered most-recent-first and lets pagination resume mid-key
    v_multi_row BOOLEAN;
    v_name_order TEXT;
    v_exact_range_predicate TEXT;
    v_strict_range_predicate TEXT;
    v_inclusive_range_predicate TEXT;

    -- Seek state for the current name. archived_at is normalized to JavaScript's
    -- millisecond precision and version breaks ties within the same millisecond.
    -- Current rows use 'infinity'; NULL means no tiebreak has been established.
    v_next_seek TEXT;
    v_next_seek_at TIMESTAMPTZ;
    v_next_seek_version TEXT;
    v_next_seek_strict BOOLEAN := false;
    v_cursor_is_folder BOOLEAN;
    v_count INT := 0;
    v_previous_seek TEXT;
    v_previous_seek_at TIMESTAMPTZ;
    v_previous_seek_version TEXT;
    v_previous_count INT;

    -- Dynamic SQL for batch query only
    v_batch_query TEXT;
    v_batch_query_strict TEXT;
    v_delete_marker_peek_query TEXT;
    v_delete_marker_peek_query_strict TEXT;

BEGIN
    -- ========================================================================
    -- INITIALIZATION
    -- ========================================================================
    v_is_asc := lower(coalesce(sort_order, 'asc')) = 'asc';
    v_prefix := coalesce(prefix_param, '');
    v_start := CASE WHEN coalesce(next_token, '') <> '' THEN next_token ELSE coalesce(start_after, '') END;
    v_file_batch_size := LEAST(GREATEST(max_keys * 2, 100), 1000);
    v_next_seek_at := NULL;
    v_next_seek_version := '';

    -- COALESCE first: NULL NOT IN (...) evaluates to NULL (not TRUE), so a
    -- bare NOT IN check silently leaves an explicit NULL argument unreset.
    noncurrent_versions := COALESCE(noncurrent_versions, 'exclude');
    delete_markers := COALESCE(delete_markers, 'exclude');
    IF noncurrent_versions NOT IN ('exclude', 'only', 'include') THEN
        noncurrent_versions := 'exclude';
    END IF;
    IF delete_markers NOT IN ('exclude', 'only', 'include') THEN
        delete_markers := 'exclude';
    END IF;

    v_multi_row := noncurrent_versions IN ('only', 'include');
    v_name_order := CASE WHEN v_is_asc THEN 'ASC' ELSE 'DESC' END;

    v_version_filter := '';
    IF noncurrent_versions = 'exclude' THEN
        v_version_filter := v_version_filter || ' AND o.archived_at IS NULL';
    ELSIF noncurrent_versions = 'only' THEN
        v_version_filter := v_version_filter || ' AND o.archived_at IS NOT NULL';
    END IF;
    IF delete_markers = 'exclude' THEN
        v_version_filter := v_version_filter || ' AND NOT o.is_delete_marker';
    ELSIF delete_markers = 'only' THEN
        v_version_filter := v_version_filter || ' AND o.is_delete_marker';
    END IF;

    -- Calculate upper bound for prefix filtering (bytewise, using COLLATE "C")
    IF v_prefix = '' THEN
        v_upper_bound := NULL;
    ELSE
        v_upper_bound := left(v_prefix, -1) || chr(ascii(right(v_prefix, 1)) + 1);
    END IF;

    -- Keep caller-provided cursors inside the requested prefix range.
    IF v_start <> '' AND v_upper_bound IS NOT NULL THEN
        IF v_is_asc THEN
            IF v_start COLLATE "C" < v_prefix COLLATE "C" THEN
                v_start := '';
            ELSIF v_start COLLATE "C" >= v_upper_bound COLLATE "C" THEN
                RETURN;
            END IF;
        ELSE
            IF v_start COLLATE "C" < v_prefix COLLATE "C" THEN
                RETURN;
            ELSIF v_start COLLATE "C" >= v_upper_bound COLLATE "C" THEN
                v_start := '';
            END IF;
        END IF;
    END IF;

    v_start_relative := substring(v_start FROM length(v_prefix) + 1);

    -- Direction affects only the indexed name range and its ordering. Cursor
    -- state transitions and within-key version ordering stay shared.
    IF v_is_asc THEN
        v_exact_range_predicate := 'TRUE';
        v_strict_range_predicate := 'o.name COLLATE "C" > $2';
        v_inclusive_range_predicate := 'o.name COLLATE "C" >= $2';
        IF v_upper_bound IS NOT NULL THEN
            v_exact_range_predicate := 'o.name COLLATE "C" < $3';
            v_strict_range_predicate := v_strict_range_predicate || ' AND o.name COLLATE "C" < $3';
            v_inclusive_range_predicate := v_inclusive_range_predicate || ' AND o.name COLLATE "C" < $3';
        END IF;
    ELSE
        v_exact_range_predicate := 'TRUE';
        v_strict_range_predicate := 'o.name COLLATE "C" < $2';
        v_inclusive_range_predicate := 'o.name COLLATE "C" < $2';
        IF v_prefix <> '' THEN
            v_exact_range_predicate := 'o.name COLLATE "C" >= $3';
            v_strict_range_predicate := v_strict_range_predicate || ' AND o.name COLLATE "C" >= $3';
            v_inclusive_range_predicate := v_inclusive_range_predicate || ' AND o.name COLLATE "C" >= $3';
        END IF;
    END IF;

    -- Build batch query (dynamic SQL - called infrequently, amortized over many rows)
    -- The multi-row order matches the externally serialized cursor exactly:
    -- archived_at at millisecond precision, then version as the final tiebreak.
    --
    -- When v_multi_row, the seek is a keyset tuple comparison ("name > $2 OR
    -- (name = $2 AND tiebreak)") - Postgres won't split that OR into indexable
    -- form (confirmed even with fully literal values), so as one WHERE clause
    -- it forces a full bucket scan filtered row-by-row. Splitting it into two
    -- independently-indexable branches (exact name match with the tiebreak
    -- filter, vs. strictly-past names) combined with UNION ALL lets each
    -- branch keep name as a real index condition; the outer ORDER BY/LIMIT
    -- re-merges them into the same page the single query used to produce.
    IF v_multi_row THEN
        v_batch_query := format(
            $sql$
            SELECT *
            FROM (
                (
                    SELECT o.name, o.id, o.updated_at, o.created_at,
                           o.last_accessed_at, o.metadata, o.version,
                           o.archived_at, o.is_delete_marker, o.is_versioned
                    FROM storage.objects o
                    WHERE o.bucket_id = $1
                      AND o.name COLLATE "C" = $2
                      AND %s
                      AND NOT $7::boolean
                      AND (
                          $5::timestamptz IS NULL
                          OR COALESCE(date_trunc('milliseconds', o.archived_at), 'infinity'::timestamptz) < $5
                          OR (
                              COALESCE(date_trunc('milliseconds', o.archived_at), 'infinity'::timestamptz) = $5
                              AND COALESCE(o.version, '') > $6
                          )
                      )
                      %s
                    ORDER BY
                        COALESCE(date_trunc('milliseconds', o.archived_at), 'infinity'::timestamptz) DESC,
                        COALESCE(o.version, '') ASC
                    LIMIT $4
                )
                UNION ALL
                (
                    SELECT o.name, o.id, o.updated_at, o.created_at,
                           o.last_accessed_at, o.metadata, o.version,
                           o.archived_at, o.is_delete_marker, o.is_versioned
                    FROM storage.objects o
                    WHERE o.bucket_id = $1
                      AND %s
                      %s
                    ORDER BY
                        o.name COLLATE "C" %s,
                        COALESCE(date_trunc('milliseconds', o.archived_at), 'infinity'::timestamptz) DESC,
                        COALESCE(o.version, '') ASC
                    LIMIT $4
                )
            ) sub
            ORDER BY
                sub.name COLLATE "C" %s,
                COALESCE(date_trunc('milliseconds', sub.archived_at), 'infinity'::timestamptz) DESC,
                COALESCE(sub.version, '') ASC
            LIMIT $4
            $sql$,
            v_exact_range_predicate,
            v_version_filter,
            v_strict_range_predicate,
            v_version_filter,
            v_name_order,
            v_name_order
        );
    ELSE
        v_batch_query := format(
            $sql$
            SELECT o.name, o.id, o.updated_at, o.created_at,
                   o.last_accessed_at, o.metadata, o.version,
                   o.archived_at, o.is_delete_marker, o.is_versioned
            FROM storage.objects o
            WHERE o.bucket_id = $1
              AND %s
              %s
            ORDER BY o.name COLLATE "C" %s, o.archived_at DESC
            LIMIT $4
            $sql$,
            v_inclusive_range_predicate,
            v_version_filter,
            v_name_order
        );

        -- Strict counterpart of the query above: used once the single-row
        -- ASC batch advance (below) has left v_next_seek pointing at the
        -- last row already emitted, so an inclusive predicate would
        -- re-match it forever. Only single-row mode ever sets strict mode,
        -- so this variant is never needed when v_multi_row.
        v_batch_query_strict := format(
            $sql$
            SELECT o.name, o.id, o.updated_at, o.created_at,
                   o.last_accessed_at, o.metadata, o.version,
                   o.archived_at, o.is_delete_marker, o.is_versioned
            FROM storage.objects o
            WHERE o.bucket_id = $1
              AND %s
              %s
            ORDER BY o.name COLLATE "C" %s, o.archived_at DESC
            LIMIT $4
            $sql$,
            v_strict_range_predicate,
            v_version_filter,
            v_name_order
        );
    END IF;

    -- The static peek predicates cannot use the partial delete-marker index
    -- once PL/pgSQL switches to a generic plan because whether
    -- is_delete_marker is required remains parameter-dependent. Reuse the
    -- already-specialized batch query with a one-row limit for this sparse
    -- filter so the plan sees a literal `o.is_delete_marker` predicate.
    IF delete_markers = 'only' THEN
        v_delete_marker_peek_query :=
            'SELECT marker_page.name FROM (' || v_batch_query || ') marker_page LIMIT 1';
        IF NOT v_multi_row THEN
            v_delete_marker_peek_query_strict :=
                'SELECT marker_page.name FROM (' || v_batch_query_strict || ') marker_page LIMIT 1';
        END IF;
    END IF;

    -- ========================================================================
    -- SEEK INITIALIZATION: Determine starting position
    -- ========================================================================
    IF v_start = '' THEN
        IF v_is_asc THEN
            v_next_seek := v_prefix;
        ELSE
            -- DESC without cursor performs one specialized initial seek so
            -- partial current-version and delete-marker indexes remain available.
            EXECUTE format(
                'SELECT o.name FROM storage.objects o WHERE o.bucket_id = $1%s%s ORDER BY o.name COLLATE "C" DESC LIMIT 1',
                CASE WHEN v_upper_bound IS NOT NULL
                    THEN ' AND o.name COLLATE "C" >= $2 AND o.name COLLATE "C" < $3'
                    ELSE ''
                END,
                v_version_filter
            )
            INTO v_next_seek
            USING _bucket_id, v_prefix, v_upper_bound;

            IF v_next_seek IS NOT NULL THEN
                v_next_seek := v_next_seek || delimiter_param;
            ELSE
                RETURN;
            END IF;
        END IF;
    ELSE
        -- Folder continuation tokens retain their trailing delimiter. A
        -- delimiter-less startAfter is always a literal key boundary.
        v_cursor_is_folder := delimiter_param <> ''
            AND v_start_relative <> ''
            AND right(v_start_relative, length(delimiter_param)) = delimiter_param;

        IF v_cursor_is_folder THEN
            v_next_seek := CASE
                WHEN right(v_start, length(delimiter_param)) = delimiter_param
                    THEN v_start
                ELSE v_start || delimiter_param
            END;
            IF v_is_asc THEN
                v_next_seek := left(v_next_seek, -1)
                    || chr(ascii(right(v_next_seek, 1)) + 1);
            END IF;
            v_next_seek_strict := NOT v_is_asc;
        ELSE
            -- leaf object: when v_multi_row, stay on v_start with the
            -- caller-supplied tiebreak so a page boundary mid-key resumes
            -- that key's remaining rows instead of skipping them. Truncate
            -- to milliseconds like every other v_next_seek_at assignment -
            -- harmless today since object.ts's cursor always round-trips
            -- through JS Date first, but this shouldn't rely on that.
            IF v_multi_row THEN
                v_next_seek := v_start;
                v_next_seek_at := date_trunc('milliseconds', next_token_archived_at);
                v_next_seek_version := coalesce(next_token_version, '');
                v_next_seek_strict := coalesce(next_token, '') = '';
            ELSIF v_is_asc THEN
                v_next_seek := v_start;
                v_next_seek_strict := true;
            ELSE
                v_next_seek := v_start;
            END IF;
        END IF;
    END IF;

    -- ========================================================================
    -- MAIN LOOP: Hybrid peek-then-batch algorithm
    -- Uses STATIC SQL for peek (hot path) and DYNAMIC SQL for batch
    -- ========================================================================
    LOOP
        EXIT WHEN v_count >= max_keys;

        v_previous_seek := v_next_seek;
        v_previous_seek_at := v_next_seek_at;
        v_previous_seek_version := v_next_seek_version;
        v_previous_count := v_count;

        -- STEP 1: PEEK using STATIC SQL (plan cached, very fast)
        -- v_multi_row is branched here (rather than folded into the WHERE
        -- clause as a bound parameter) so each concrete query keeps an
        -- unconditional seek predicate - once PL/pgSQL switches to its
        -- cached generic plan (after 5 calls), a parameter-gated
        -- "(NOT v_multi_row AND name >= $x) OR (v_multi_row AND ...)"
        -- predicate stops the planner from using name as an index
        -- condition at all, degrading every subsequent peek to a full
        -- index scan filtered row-by-row instead of a bounded range scan.
        -- v_multi_row's seek predicate is a keyset tuple comparison
        -- ("name > x OR (name = x AND tiebreak)") - Postgres does not
        -- split this OR into indexable form even with fully literal
        -- values, so it falls back to a full scan filtered row-by-row.
        -- Splitting it into two independently-indexable branches (exact
        -- name match with the tiebreak filter, vs. strictly-past name)
        -- combined with UNION ALL lets each branch keep name as a real
        -- index condition; the outer ORDER BY/LIMIT picks whichever of
        -- the (at most 2) rows sorts first.
        IF delete_markers = 'only' THEN
            EXECUTE CASE WHEN v_next_seek_strict AND NOT v_multi_row
                THEN v_delete_marker_peek_query_strict
                ELSE v_delete_marker_peek_query
            END
                INTO v_peek_name
                USING _bucket_id, v_next_seek,
                    CASE WHEN v_is_asc THEN COALESCE(v_upper_bound, v_prefix) ELSE v_prefix END,
                    1, v_next_seek_at, v_next_seek_version, v_next_seek_strict;
        ELSIF v_multi_row THEN
            IF v_is_asc THEN
                IF v_upper_bound IS NOT NULL THEN
                    SELECT sub.name INTO v_peek_name FROM (
                        (SELECT o.name FROM storage.objects o
                         WHERE o.bucket_id = _bucket_id AND o.name COLLATE "C" = v_next_seek
                           AND o.name COLLATE "C" < v_upper_bound
                           AND NOT v_next_seek_strict
                           AND (v_next_seek_at IS NULL
                                OR COALESCE(date_trunc('milliseconds', o.archived_at), 'infinity'::timestamptz) < v_next_seek_at
                                OR (COALESCE(date_trunc('milliseconds', o.archived_at), 'infinity'::timestamptz) = v_next_seek_at
                                    AND COALESCE(o.version, '') > v_next_seek_version))
                           AND (noncurrent_versions != 'exclude' OR o.archived_at IS NULL)
                           AND (noncurrent_versions != 'only' OR o.archived_at IS NOT NULL)
                           AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                           AND (delete_markers != 'only' OR o.is_delete_marker)
                         ORDER BY COALESCE(date_trunc('milliseconds', o.archived_at), 'infinity'::timestamptz) DESC, COALESCE(o.version, '') ASC LIMIT 1)
                        UNION ALL
                        (SELECT o.name FROM storage.objects o
                         WHERE o.bucket_id = _bucket_id AND o.name COLLATE "C" > v_next_seek AND o.name COLLATE "C" < v_upper_bound
                           AND (noncurrent_versions != 'exclude' OR o.archived_at IS NULL)
                           AND (noncurrent_versions != 'only' OR o.archived_at IS NOT NULL)
                           AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                           AND (delete_markers != 'only' OR o.is_delete_marker)
                         ORDER BY o.name COLLATE "C" ASC LIMIT 1)
                    ) sub ORDER BY sub.name COLLATE "C" ASC LIMIT 1;
                ELSE
                    SELECT sub.name INTO v_peek_name FROM (
                        (SELECT o.name FROM storage.objects o
                         WHERE o.bucket_id = _bucket_id AND o.name COLLATE "C" = v_next_seek
                           AND NOT v_next_seek_strict
                           AND (v_next_seek_at IS NULL
                                OR COALESCE(date_trunc('milliseconds', o.archived_at), 'infinity'::timestamptz) < v_next_seek_at
                                OR (COALESCE(date_trunc('milliseconds', o.archived_at), 'infinity'::timestamptz) = v_next_seek_at
                                    AND COALESCE(o.version, '') > v_next_seek_version))
                           AND (noncurrent_versions != 'exclude' OR o.archived_at IS NULL)
                           AND (noncurrent_versions != 'only' OR o.archived_at IS NOT NULL)
                           AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                           AND (delete_markers != 'only' OR o.is_delete_marker)
                         ORDER BY COALESCE(date_trunc('milliseconds', o.archived_at), 'infinity'::timestamptz) DESC, COALESCE(o.version, '') ASC LIMIT 1)
                        UNION ALL
                        (SELECT o.name FROM storage.objects o
                         WHERE o.bucket_id = _bucket_id AND o.name COLLATE "C" > v_next_seek
                           AND (noncurrent_versions != 'exclude' OR o.archived_at IS NULL)
                           AND (noncurrent_versions != 'only' OR o.archived_at IS NOT NULL)
                           AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                           AND (delete_markers != 'only' OR o.is_delete_marker)
                         ORDER BY o.name COLLATE "C" ASC LIMIT 1)
                    ) sub ORDER BY sub.name COLLATE "C" ASC LIMIT 1;
                END IF;
            ELSE
                IF v_upper_bound IS NOT NULL THEN
                    SELECT sub.name INTO v_peek_name FROM (
                        (SELECT o.name FROM storage.objects o
                         WHERE o.bucket_id = _bucket_id AND o.name COLLATE "C" = v_next_seek
                           AND o.name COLLATE "C" >= v_prefix
                           AND NOT v_next_seek_strict
                           AND (v_next_seek_at IS NULL
                                OR COALESCE(date_trunc('milliseconds', o.archived_at), 'infinity'::timestamptz) < v_next_seek_at
                                OR (COALESCE(date_trunc('milliseconds', o.archived_at), 'infinity'::timestamptz) = v_next_seek_at
                                    AND COALESCE(o.version, '') > v_next_seek_version))
                           AND (noncurrent_versions != 'exclude' OR o.archived_at IS NULL)
                           AND (noncurrent_versions != 'only' OR o.archived_at IS NOT NULL)
                           AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                           AND (delete_markers != 'only' OR o.is_delete_marker)
                         ORDER BY COALESCE(date_trunc('milliseconds', o.archived_at), 'infinity'::timestamptz) DESC, COALESCE(o.version, '') ASC LIMIT 1)
                        UNION ALL
                        (SELECT o.name FROM storage.objects o
                         WHERE o.bucket_id = _bucket_id AND o.name COLLATE "C" < v_next_seek AND o.name COLLATE "C" >= v_prefix
                           AND (noncurrent_versions != 'exclude' OR o.archived_at IS NULL)
                           AND (noncurrent_versions != 'only' OR o.archived_at IS NOT NULL)
                           AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                           AND (delete_markers != 'only' OR o.is_delete_marker)
                         ORDER BY o.name COLLATE "C" DESC LIMIT 1)
                    ) sub ORDER BY sub.name COLLATE "C" DESC LIMIT 1;
                ELSE
                    SELECT sub.name INTO v_peek_name FROM (
                        (SELECT o.name FROM storage.objects o
                         WHERE o.bucket_id = _bucket_id AND o.name COLLATE "C" = v_next_seek
                           AND NOT v_next_seek_strict
                           AND (v_next_seek_at IS NULL
                                OR COALESCE(date_trunc('milliseconds', o.archived_at), 'infinity'::timestamptz) < v_next_seek_at
                                OR (COALESCE(date_trunc('milliseconds', o.archived_at), 'infinity'::timestamptz) = v_next_seek_at
                                    AND COALESCE(o.version, '') > v_next_seek_version))
                           AND (noncurrent_versions != 'exclude' OR o.archived_at IS NULL)
                           AND (noncurrent_versions != 'only' OR o.archived_at IS NOT NULL)
                           AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                           AND (delete_markers != 'only' OR o.is_delete_marker)
                         ORDER BY COALESCE(date_trunc('milliseconds', o.archived_at), 'infinity'::timestamptz) DESC, COALESCE(o.version, '') ASC LIMIT 1)
                        UNION ALL
                        (SELECT o.name FROM storage.objects o
                         WHERE o.bucket_id = _bucket_id AND o.name COLLATE "C" < v_next_seek
                           AND (noncurrent_versions != 'exclude' OR o.archived_at IS NULL)
                           AND (noncurrent_versions != 'only' OR o.archived_at IS NOT NULL)
                           AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                           AND (delete_markers != 'only' OR o.is_delete_marker)
                         ORDER BY o.name COLLATE "C" DESC LIMIT 1)
                    ) sub ORDER BY sub.name COLLATE "C" DESC LIMIT 1;
                END IF;
            END IF;
        ELSE
            -- Single-row mode is always noncurrent_versions='exclude'. Keep
            -- this predicate literal so generic plans use the current index.
            IF v_is_asc THEN
                IF v_next_seek_strict AND v_upper_bound IS NOT NULL THEN
                    SELECT o.name INTO v_peek_name FROM storage.objects o
                    WHERE o.bucket_id = _bucket_id
                      AND o.name COLLATE "C" > v_next_seek
                      AND o.name COLLATE "C" < v_upper_bound
                      AND o.archived_at IS NULL
                      AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                      AND (delete_markers != 'only' OR o.is_delete_marker)
                    ORDER BY o.name COLLATE "C" ASC LIMIT 1;
                ELSIF v_next_seek_strict THEN
                    SELECT o.name INTO v_peek_name FROM storage.objects o
                    WHERE o.bucket_id = _bucket_id
                      AND o.name COLLATE "C" > v_next_seek
                      AND o.archived_at IS NULL
                      AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                      AND (delete_markers != 'only' OR o.is_delete_marker)
                    ORDER BY o.name COLLATE "C" ASC LIMIT 1;
                ELSIF v_upper_bound IS NOT NULL THEN
                    SELECT o.name INTO v_peek_name FROM storage.objects o
                    WHERE o.bucket_id = _bucket_id
                      AND o.name COLLATE "C" >= v_next_seek
                      AND o.name COLLATE "C" < v_upper_bound
                      AND o.archived_at IS NULL
                      AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                      AND (delete_markers != 'only' OR o.is_delete_marker)
                    ORDER BY o.name COLLATE "C" ASC LIMIT 1;
                ELSE
                    SELECT o.name INTO v_peek_name FROM storage.objects o
                    WHERE o.bucket_id = _bucket_id
                      AND o.name COLLATE "C" >= v_next_seek
                      AND o.archived_at IS NULL
                      AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                      AND (delete_markers != 'only' OR o.is_delete_marker)
                    ORDER BY o.name COLLATE "C" ASC LIMIT 1;
                END IF;
            ELSE
                IF v_upper_bound IS NOT NULL THEN
                    SELECT o.name INTO v_peek_name FROM storage.objects o
                    WHERE o.bucket_id = _bucket_id
                      AND o.name COLLATE "C" < v_next_seek
                      AND o.name COLLATE "C" >= v_prefix
                      AND o.archived_at IS NULL
                      AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                      AND (delete_markers != 'only' OR o.is_delete_marker)
                    ORDER BY o.name COLLATE "C" DESC LIMIT 1;
                ELSE
                    SELECT o.name INTO v_peek_name FROM storage.objects o
                    WHERE o.bucket_id = _bucket_id
                      AND o.name COLLATE "C" < v_next_seek
                      AND o.archived_at IS NULL
                      AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                      AND (delete_markers != 'only' OR o.is_delete_marker)
                    ORDER BY o.name COLLATE "C" DESC LIMIT 1;
                END IF;
            END IF;
        END IF;

        EXIT WHEN v_peek_name IS NULL;

        -- STEP 2: Check if this is a FOLDER or FILE
        v_common_prefix := storage.get_common_prefix(v_peek_name, v_prefix, delimiter_param);

        IF v_common_prefix IS NOT NULL THEN
            -- FOLDER: Emit and skip to next folder (no heap access needed)
            name := v_common_prefix;
            id := NULL;
            updated_at := NULL;
            created_at := NULL;
            last_accessed_at := NULL;
            metadata := NULL;
            version := NULL;
            archived_at := NULL;
            is_delete_marker := NULL;
            is_versioned := NULL;
            RETURN NEXT;
            v_count := v_count + 1;

            -- Advance seek past the folder range
            IF v_is_asc THEN
                v_next_seek := left(v_common_prefix, -1)
                    || chr(ascii(right(v_common_prefix, 1)) + 1);
            ELSE
                v_next_seek := v_common_prefix;
            END IF;
            v_next_seek_at := NULL;
            v_next_seek_version := '';
            v_next_seek_strict := NOT v_is_asc;
        ELSE
            -- FILE: Batch fetch using DYNAMIC SQL (overhead amortized over many rows)
            -- For ASC: upper_bound is the exclusive upper limit (< condition)
            -- For DESC: prefix is the inclusive lower limit (>= condition)
            FOR v_current IN EXECUTE CASE WHEN v_next_seek_strict AND NOT v_multi_row THEN v_batch_query_strict ELSE v_batch_query END
                USING _bucket_id, v_next_seek,
                CASE WHEN v_is_asc THEN COALESCE(v_upper_bound, v_prefix) ELSE v_prefix END, v_file_batch_size, v_next_seek_at, v_next_seek_version,
                v_next_seek_strict
            LOOP
                v_common_prefix := storage.get_common_prefix(v_current.name, v_prefix, delimiter_param);

                IF v_common_prefix IS NOT NULL THEN
                    -- Hit a folder: exit batch, let peek handle it. Reset
                    -- strict mode too it may have been set by an earlier
                    -- row in this same batch (see the single-row ASC advance
                    -- below), and v_next_seek here is the folder-triggering
                    -- row's own name, which the next peek must find inclusively.
                    v_next_seek := CASE
                        WHEN v_is_asc THEN v_current.name
                        ELSE v_current.name || delimiter_param
                    END;
                    v_next_seek_at := NULL;
                    v_next_seek_version := '';
                    v_next_seek_strict := false;
                    EXIT;
                END IF;

                -- Emit file
                name := v_current.name;
                id := v_current.id;
                updated_at := v_current.updated_at;
                created_at := v_current.created_at;
                last_accessed_at := v_current.last_accessed_at;
                metadata := v_current.metadata;
                version := v_current.version;
                archived_at := v_current.archived_at;
                is_delete_marker := v_current.is_delete_marker;
                is_versioned := v_current.is_versioned;
                RETURN NEXT;
                v_count := v_count + 1;

                -- when v_multi_row, stay on this name and record its
                -- archived_at as the new tiebreak so remaining rows for the
                -- same key are picked up before moving to the next name
                IF v_multi_row THEN
                    v_next_seek := v_current.name;
                    v_next_seek_at := COALESCE(date_trunc('milliseconds', v_current.archived_at), 'infinity'::timestamptz);
                    v_next_seek_version := COALESCE(v_current.version, '');
                    v_next_seek_strict := false;
                ELSIF v_is_asc THEN
                    -- Appending the delimiter as a fake lexical successor
                    -- would skip a real key like `name || '!'` (or any
                    -- character sorting below the delimiter), which sorts
                    -- between `name` and `name || delimiter`. Track the real
                    -- name and mark the next comparison strict instead.
                    v_next_seek := v_current.name;
                    v_next_seek_strict := true;
                ELSE
                    v_next_seek := v_current.name;
                END IF;

                EXIT WHEN v_count >= max_keys;
            END LOOP;
        END IF;

        IF v_count = v_previous_count
           AND v_next_seek IS NOT DISTINCT FROM v_previous_seek
           AND v_next_seek_at IS NOT DISTINCT FROM v_previous_seek_at
           AND v_next_seek_version IS NOT DISTINCT FROM v_previous_seek_version THEN
            RAISE EXCEPTION 'storage.list_objects_with_delimiter made no progress at seek (%, %, %)',
                v_next_seek, v_next_seek_at, v_next_seek_version;
        END IF;
    END LOOP;
END;
$_$;


--
-- Name: operation(); Type: FUNCTION; Schema: storage; Owner: -
--

CREATE FUNCTION storage.operation() RETURNS text
    LANGUAGE plpgsql STABLE
    AS $$
BEGIN
    RETURN current_setting('storage.operation', true);
END;
$$;


--
-- Name: protect_active_lifecycle_states(); Type: FUNCTION; Schema: storage; Owner: -
--

CREATE FUNCTION storage.protect_active_lifecycle_states() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'pg_catalog'
    AS $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM storage.bucket_lifecycle_states
        WHERE bucket_id = OLD.id
          AND NOT (
              continuation IS NULL
              OR (continuation @> '{"continuationVersion": 1}' AND continuation #> '{batch,inFlight}' IS NULL)
          )
    ) THEN
        RAISE EXCEPTION 'update or delete on table "buckets" violates foreign key constraint "bucket_lifecycle_states_bucket_id_fkey" on table "bucket_lifecycle_states"'
            USING ERRCODE = 'foreign_key_violation',
                  DETAIL = format('Key (id)=(%s) is still referenced from table "bucket_lifecycle_states".', OLD.id),
                  SCHEMA = 'storage',
                  TABLE = 'bucket_lifecycle_states',
                  CONSTRAINT = 'bucket_lifecycle_states_bucket_id_fkey';
    END IF;
    RETURN OLD;
END;
$$;


--
-- Name: protect_bucket_control_columns(); Type: FUNCTION; Schema: storage; Owner: -
--

CREATE FUNCTION storage.protect_bucket_control_columns() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO 'pg_catalog'
    AS $$
DECLARE
  configuration_changed boolean;
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.lifecycle_configuration IS NOT NULL
       OR NEW.lifecycle_configuration_generation IS NOT NULL THEN
      IF NOT pg_has_role(current_user, TG_ARGV[0], 'MEMBER') THEN
        RAISE EXCEPTION 'only members of the configured storage service role may insert lifecycle policy state'
          USING ERRCODE = '42501',
                HINT = format(
                  'Insert with both lifecycle columns NULL and configure lifecycle through the Storage API afterward, or insert as a member of %I.',
                  TG_ARGV[0]
                );
      END IF;
    END IF;

    RETURN NEW;
  END IF;

  configuration_changed =
    OLD.lifecycle_configuration IS DISTINCT FROM NEW.lifecycle_configuration
    OR OLD.lifecycle_configuration_generation IS DISTINCT FROM NEW.lifecycle_configuration_generation;

  IF NOT configuration_changed THEN
    RETURN NEW;
  END IF;

  IF NEW.type IS DISTINCT FROM 'STANDARD' THEN
    RAISE EXCEPTION 'bucket versioning and lifecycle controls require a Standard bucket'
      USING ERRCODE = '0A000';
  END IF;

  IF NEW.lifecycle_configuration IS NULL
     AND NEW.lifecycle_configuration_generation IS NULL THEN
    RETURN NEW;
  END IF;

  IF NEW.lifecycle_configuration IS NULL
     OR NEW.lifecycle_configuration_generation IS NULL
     OR OLD.lifecycle_configuration IS NOT DISTINCT FROM NEW.lifecycle_configuration
     OR OLD.lifecycle_configuration_generation IS NOT DISTINCT FROM NEW.lifecycle_configuration_generation THEN
    RAISE EXCEPTION 'a changed lifecycle policy requires a new non-null generation'
      USING ERRCODE = '22023';
  END IF;

  RETURN NEW;
END;
$$;


--
-- Name: protect_delete(); Type: FUNCTION; Schema: storage; Owner: -
--

CREATE FUNCTION storage.protect_delete() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    -- Check if storage.allow_delete_query is set to 'true'
    IF COALESCE(current_setting('storage.allow_delete_query', true), 'false') != 'true' THEN
        RAISE EXCEPTION 'Direct deletion from storage tables is not allowed. Use the Storage API instead.'
            USING HINT = 'This prevents accidental data loss from orphaned objects.',
                  ERRCODE = '42501';
    END IF;
    RETURN NULL;
END;
$$;


--
-- Name: reconcile_lifecycle_state(text, boolean); Type: FUNCTION; Schema: storage; Owner: -
--

CREATE FUNCTION storage.reconcile_lifecycle_state(target_bucket_id text, policy_changed boolean) RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'pg_catalog'
    AS $$
DECLARE
    bucket storage.buckets%ROWTYPE;
    active boolean;
    idle boolean;
    state_generation uuid;
BEGIN
    SELECT * INTO bucket FROM storage.buckets WHERE id = target_bucket_id FOR NO KEY UPDATE;
    IF NOT FOUND THEN
        RETURN;
    END IF;

    SELECT continuation IS NULL OR (
               continuation @> '{"continuationVersion": 1}'
               AND continuation #> '{batch,inFlight}' IS NULL
           ), generation
    INTO idle, state_generation
    FROM storage.bucket_lifecycle_states
    WHERE bucket_id = target_bucket_id
    FOR UPDATE;

    IF bucket.lifecycle_configuration IS NULL THEN
        DELETE FROM storage.bucket_lifecycle_states
        WHERE bucket_id = target_bucket_id
          AND idle IS TRUE;

        UPDATE storage.bucket_lifecycle_states
        SET next_run_at = clock_timestamp(), updated_at = clock_timestamp()
        WHERE bucket_id = target_bucket_id
          AND idle IS NOT TRUE;
        RETURN;
    END IF;

    active := bucket.versioning_status <> 'DISABLED'
        AND bucket.lifecycle_configuration @> '{"rules":[{"status":"Enabled"}]}'::jsonb;

    -- The state row records the generation it was reconciled with so callers need not detect
    -- policy changes. Rows without a recorded generation keep their work.
    policy_changed := policy_changed OR (
        state_generation IS NOT NULL AND state_generation <> bucket.lifecycle_configuration_generation
    );

    INSERT INTO storage.bucket_lifecycle_states AS state (bucket_id, generation, next_run_at)
    VALUES (bucket.id, bucket.lifecycle_configuration_generation, CASE WHEN active THEN clock_timestamp() END)
    ON CONFLICT (bucket_id) DO UPDATE
    SET next_run_at = CASE
            WHEN policy_changed THEN
                CASE WHEN active OR idle IS NOT TRUE THEN clock_timestamp() END
            ELSE EXCLUDED.next_run_at
        END,
        generation = EXCLUDED.generation,
        claim_id = CASE WHEN policy_changed AND idle IS TRUE
                        THEN NULL ELSE state.claim_id END,
        claim_until = CASE WHEN policy_changed AND idle IS TRUE
                           THEN NULL ELSE state.claim_until END,
        continuation = CASE WHEN policy_changed AND idle IS TRUE
                            THEN NULL ELSE state.continuation END,
        failure_count = CASE WHEN policy_changed AND idle IS TRUE
                             THEN 0 ELSE state.failure_count END,
        last_error = CASE WHEN policy_changed AND idle IS TRUE
                          THEN NULL ELSE state.last_error END,
        updated_at = clock_timestamp()
    WHERE policy_changed OR (state.next_run_at IS NULL AND EXCLUDED.next_run_at IS NOT NULL);
END;
$$;


--
-- Name: search(text, text, integer, integer, integer, text, text, text, text, text); Type: FUNCTION; Schema: storage; Owner: -
--

CREATE FUNCTION storage.search(prefix text, bucketname text, limits integer DEFAULT 100, levels integer DEFAULT 1, offsets integer DEFAULT 0, search text DEFAULT ''::text, sortcolumn text DEFAULT 'name'::text, sortorder text DEFAULT 'asc'::text, noncurrent_versions text DEFAULT 'exclude'::text, delete_markers text DEFAULT 'exclude'::text) RETURNS TABLE(name text, id uuid, updated_at timestamp with time zone, created_at timestamp with time zone, last_accessed_at timestamp with time zone, metadata jsonb, version text, archived_at timestamp with time zone, is_delete_marker boolean, is_versioned boolean)
    LANGUAGE plpgsql STABLE
    AS $_$
DECLARE
    v_peek_name TEXT;
    v_current RECORD;
    v_common_prefix TEXT;
    v_delimiter CONSTANT TEXT := '/';

    -- Configuration
    v_limit INT;
    v_prefix TEXT;
    v_prefix_lower TEXT;
    v_prefix_len INT;
    v_prefix_start INT;
    v_combined_levels INT;
    v_is_asc BOOLEAN;
    v_order_by TEXT;
    v_sort_order TEXT;
    v_upper_bound TEXT;
    v_file_batch_size INT;
    v_version_filter TEXT;
    v_multi_row BOOLEAN;

    -- Dynamic SQL for batch query only
    v_batch_query TEXT;
    v_delete_marker_peek_query TEXT;
    v_delete_marker_peek_query_strict TEXT;

    -- Seek state
    v_next_seek TEXT;
    v_next_seek_at TIMESTAMPTZ;
    v_next_seek_version TEXT;
    v_next_seek_strict BOOLEAN := false;
    v_count INT := 0;
    v_skipped INT := 0;
    v_previous_seek TEXT;
    v_previous_seek_at TIMESTAMPTZ;
    v_previous_seek_version TEXT;
    v_previous_count INT;
    v_previous_skipped INT;
BEGIN
    -- ========================================================================
    -- INITIALIZATION
    -- ========================================================================
    v_limit := LEAST(coalesce(limits, 100), 1500);
    v_prefix := coalesce(prefix, '') || coalesce(search, '');
    v_prefix_lower := lower(v_prefix);
    v_prefix_len := length(coalesce(prefix, ''));
    v_prefix_start := coalesce(array_length(string_to_array(coalesce(prefix, ''), v_delimiter), 1), 1);
    v_combined_levels := coalesce(array_length(string_to_array(v_prefix, v_delimiter), 1), 1);
    v_is_asc := lower(coalesce(sortorder, 'asc')) = 'asc';
    v_file_batch_size := LEAST(GREATEST(v_limit * 2, 100), 1000);
    v_next_seek_at := NULL;
    v_next_seek_version := '';

    -- COALESCE first: NULL NOT IN (...) evaluates to NULL (not TRUE), so a
    -- bare NOT IN check silently leaves an explicit NULL argument unreset.
    noncurrent_versions := COALESCE(noncurrent_versions, 'exclude');
    delete_markers := COALESCE(delete_markers, 'exclude');
    IF noncurrent_versions NOT IN ('exclude', 'only', 'include') THEN
        noncurrent_versions := 'exclude';
    END IF;
    IF delete_markers NOT IN ('exclude', 'only', 'include') THEN
        delete_markers := 'exclude';
    END IF;

    v_multi_row := noncurrent_versions IN ('only', 'include');

    v_version_filter := '';
    IF noncurrent_versions = 'exclude' THEN
        v_version_filter := v_version_filter || ' AND o.archived_at IS NULL';
    ELSIF noncurrent_versions = 'only' THEN
        v_version_filter := v_version_filter || ' AND o.archived_at IS NOT NULL';
    END IF;
    IF delete_markers = 'exclude' THEN
        v_version_filter := v_version_filter || ' AND NOT o.is_delete_marker';
    ELSIF delete_markers = 'only' THEN
        v_version_filter := v_version_filter || ' AND o.is_delete_marker';
    END IF;

    -- Validate sort column
    CASE lower(coalesce(sortcolumn, 'name'))
        WHEN 'name' THEN v_order_by := 'name';
        WHEN 'updated_at' THEN v_order_by := 'updated_at';
        WHEN 'created_at' THEN v_order_by := 'created_at';
        WHEN 'last_accessed_at' THEN v_order_by := 'last_accessed_at';
        ELSE v_order_by := 'name';
    END CASE;

    v_sort_order := CASE WHEN v_is_asc THEN 'asc' ELSE 'desc' END;

    -- ========================================================================
    -- NON-NAME SORTING: Use path_tokens approach
    -- ========================================================================
    IF v_order_by != 'name' THEN
        RETURN QUERY EXECUTE format(
            $sql$
            WITH folders AS (
                SELECT array_to_string(path_tokens[$1:$2], '/') AS folder
                FROM storage.objects
                WHERE objects.name ILIKE $3 || '%%'
                  AND bucket_id = $4
                  AND array_length(objects.path_tokens, 1) <> $2
                  AND ($7 != 'exclude' OR objects.archived_at IS NULL)
                  AND ($7 != 'only' OR objects.archived_at IS NOT NULL)
                  AND ($8 != 'exclude' OR NOT objects.is_delete_marker)
                  AND ($8 != 'only' OR objects.is_delete_marker)
                GROUP BY folder
                ORDER BY folder %s
            )
            (SELECT folder AS "name",
                   NULL::uuid AS id,
                   NULL::timestamptz AS updated_at,
                   NULL::timestamptz AS created_at,
                   NULL::timestamptz AS last_accessed_at,
                   NULL::jsonb AS metadata,
                   NULL::text AS version,
                   NULL::timestamptz AS archived_at,
                   NULL::boolean AS is_delete_marker,
                   NULL::boolean AS is_versioned FROM folders)
            UNION ALL
            (SELECT array_to_string(path_tokens[$1:$2], '/') AS "name",
                   id, updated_at, created_at, last_accessed_at, metadata,
                   version, archived_at, is_delete_marker, is_versioned
             FROM storage.objects
             WHERE objects.name ILIKE $3 || '%%'
               AND bucket_id = $4
               AND array_length(objects.path_tokens, 1) = $2
               AND ($7 != 'exclude' OR objects.archived_at IS NULL)
               AND ($7 != 'only' OR objects.archived_at IS NOT NULL)
               AND ($8 != 'exclude' OR NOT objects.is_delete_marker)
               AND ($8 != 'only' OR objects.is_delete_marker)
             -- name, then version, as tiebreaks so two versions of the same
             -- key tying on the sort column still sort deterministically
             ORDER BY %I %s, name COLLATE "C" %s, COALESCE(version, '') %s)
            LIMIT $5 OFFSET $6
            $sql$, v_sort_order, v_order_by, v_sort_order, v_sort_order, v_sort_order
        ) USING v_prefix_start, v_combined_levels, v_prefix, bucketname, v_limit, offsets, noncurrent_versions, delete_markers;
        RETURN;
    END IF;

    -- ========================================================================
    -- NAME SORTING: Hybrid skip-scan with batch optimization
    -- ========================================================================

    -- Calculate upper bound for prefix filtering
    IF v_prefix_lower = '' THEN
        v_upper_bound := NULL;
    ELSIF right(v_prefix_lower, 1) = v_delimiter THEN
        v_upper_bound := left(v_prefix_lower, -1) || chr(ascii(v_delimiter) + 1);
    ELSE
        v_upper_bound := left(v_prefix_lower, -1) || chr(ascii(right(v_prefix_lower, 1)) + 1);
    END IF;

    -- Build a resume-safe batch query. The exact-name branch returns remaining
    -- versions after the current (archived_at, version) boundary; the strict
    -- name branch returns subsequent keys. UNION ALL keeps both predicates
    -- independently indexable.
    IF v_is_asc THEN
        IF v_upper_bound IS NOT NULL THEN
            v_batch_query := 'SELECT * FROM (' ||
                '(SELECT o.name, o.id, o.updated_at, o.created_at, o.last_accessed_at, o.metadata, o.version, o.archived_at, o.is_delete_marker, o.is_versioned FROM storage.objects o ' ||
                'WHERE o.bucket_id = $1 AND lower(o.name) COLLATE "C" = $2 AND ($5::timestamptz IS NULL OR COALESCE(o.archived_at, ''infinity''::timestamptz) < $5 OR (COALESCE(o.archived_at, ''infinity''::timestamptz) = $5 AND COALESCE(o.version, '''') > $6))' ||
                v_version_filter || ' ORDER BY COALESCE(o.archived_at, ''infinity''::timestamptz) DESC, COALESCE(o.version, '''') ASC LIMIT $4) UNION ALL ' ||
                '(SELECT o.name, o.id, o.updated_at, o.created_at, o.last_accessed_at, o.metadata, o.version, o.archived_at, o.is_delete_marker, o.is_versioned FROM storage.objects o ' ||
                'WHERE o.bucket_id = $1 AND lower(o.name) COLLATE "C" > $2 AND lower(o.name) COLLATE "C" < $3' || v_version_filter ||
                ' ORDER BY lower(o.name) COLLATE "C" ASC, COALESCE(o.archived_at, ''infinity''::timestamptz) DESC, COALESCE(o.version, '''') ASC LIMIT $4)' ||
                ') sub ORDER BY lower(sub.name) COLLATE "C" ASC, COALESCE(sub.archived_at, ''infinity''::timestamptz) DESC, COALESCE(sub.version, '''') ASC LIMIT $4';
        ELSE
            v_batch_query := 'SELECT * FROM (' ||
                '(SELECT o.name, o.id, o.updated_at, o.created_at, o.last_accessed_at, o.metadata, o.version, o.archived_at, o.is_delete_marker, o.is_versioned FROM storage.objects o ' ||
                'WHERE o.bucket_id = $1 AND lower(o.name) COLLATE "C" = $2 AND ($5::timestamptz IS NULL OR COALESCE(o.archived_at, ''infinity''::timestamptz) < $5 OR (COALESCE(o.archived_at, ''infinity''::timestamptz) = $5 AND COALESCE(o.version, '''') > $6))' ||
                v_version_filter || ' ORDER BY COALESCE(o.archived_at, ''infinity''::timestamptz) DESC, COALESCE(o.version, '''') ASC LIMIT $4) UNION ALL ' ||
                '(SELECT o.name, o.id, o.updated_at, o.created_at, o.last_accessed_at, o.metadata, o.version, o.archived_at, o.is_delete_marker, o.is_versioned FROM storage.objects o ' ||
                'WHERE o.bucket_id = $1 AND lower(o.name) COLLATE "C" > $2' || v_version_filter ||
                ' ORDER BY lower(o.name) COLLATE "C" ASC, COALESCE(o.archived_at, ''infinity''::timestamptz) DESC, COALESCE(o.version, '''') ASC LIMIT $4)' ||
                ') sub ORDER BY lower(sub.name) COLLATE "C" ASC, COALESCE(sub.archived_at, ''infinity''::timestamptz) DESC, COALESCE(sub.version, '''') ASC LIMIT $4';
        END IF;
    ELSE
        IF v_upper_bound IS NOT NULL THEN
            v_batch_query := 'SELECT * FROM (' ||
                '(SELECT o.name, o.id, o.updated_at, o.created_at, o.last_accessed_at, o.metadata, o.version, o.archived_at, o.is_delete_marker, o.is_versioned FROM storage.objects o ' ||
                'WHERE o.bucket_id = $1 AND lower(o.name) COLLATE "C" = $2 AND ($5::timestamptz IS NULL OR COALESCE(o.archived_at, ''infinity''::timestamptz) < $5 OR (COALESCE(o.archived_at, ''infinity''::timestamptz) = $5 AND COALESCE(o.version, '''') > $6))' ||
                v_version_filter || ' ORDER BY COALESCE(o.archived_at, ''infinity''::timestamptz) DESC, COALESCE(o.version, '''') ASC LIMIT $4) UNION ALL ' ||
                '(SELECT o.name, o.id, o.updated_at, o.created_at, o.last_accessed_at, o.metadata, o.version, o.archived_at, o.is_delete_marker, o.is_versioned FROM storage.objects o ' ||
                'WHERE o.bucket_id = $1 AND lower(o.name) COLLATE "C" < $2 AND lower(o.name) COLLATE "C" >= $3' || v_version_filter ||
                ' ORDER BY lower(o.name) COLLATE "C" DESC, COALESCE(o.archived_at, ''infinity''::timestamptz) DESC, COALESCE(o.version, '''') ASC LIMIT $4)' ||
                ') sub ORDER BY lower(sub.name) COLLATE "C" DESC, COALESCE(sub.archived_at, ''infinity''::timestamptz) DESC, COALESCE(sub.version, '''') ASC LIMIT $4';
        ELSE
            v_batch_query := 'SELECT * FROM (' ||
                '(SELECT o.name, o.id, o.updated_at, o.created_at, o.last_accessed_at, o.metadata, o.version, o.archived_at, o.is_delete_marker, o.is_versioned FROM storage.objects o ' ||
                'WHERE o.bucket_id = $1 AND lower(o.name) COLLATE "C" = $2 AND ($5::timestamptz IS NULL OR COALESCE(o.archived_at, ''infinity''::timestamptz) < $5 OR (COALESCE(o.archived_at, ''infinity''::timestamptz) = $5 AND COALESCE(o.version, '''') > $6))' ||
                v_version_filter || ' ORDER BY COALESCE(o.archived_at, ''infinity''::timestamptz) DESC, COALESCE(o.version, '''') ASC LIMIT $4) UNION ALL ' ||
                '(SELECT o.name, o.id, o.updated_at, o.created_at, o.last_accessed_at, o.metadata, o.version, o.archived_at, o.is_delete_marker, o.is_versioned FROM storage.objects o ' ||
                'WHERE o.bucket_id = $1 AND lower(o.name) COLLATE "C" < $2' || v_version_filter ||
                ' ORDER BY lower(o.name) COLLATE "C" DESC, COALESCE(o.archived_at, ''infinity''::timestamptz) DESC, COALESCE(o.version, '''') ASC LIMIT $4)' ||
                ') sub ORDER BY lower(sub.name) COLLATE "C" DESC, COALESCE(sub.archived_at, ''infinity''::timestamptz) DESC, COALESCE(sub.version, '''') ASC LIMIT $4';
        END IF;
    END IF;

    -- Keep the delete-marker predicate literal so the cached generic
    -- plan can use idx_objects_delete_markers during the main-loop peek.
    IF delete_markers = 'only' THEN
        IF v_multi_row THEN
            v_delete_marker_peek_query :=
                'SELECT marker_page.name FROM (' || v_batch_query || ') marker_page LIMIT 1';
        ELSIF v_is_asc THEN
            -- Two separate literal query strings, not one gated by a bound
            -- boolean: folding "$n AND op1 OR NOT $n AND op2" into a single
            -- query defeats the generic plan's ability to push either
            -- comparison into the index. Branching in PL/pgSQL control flow
            -- instead keeps each query's index condition intact.
            v_delete_marker_peek_query :=
                'SELECT o.name FROM storage.objects o WHERE o.bucket_id = $1 ' ||
                'AND lower(o.name) COLLATE "C" >= $2' ||
                CASE WHEN v_upper_bound IS NOT NULL
                    THEN ' AND lower(o.name) COLLATE "C" < $3'
                    ELSE ''
                END ||
                v_version_filter ||
                ' ORDER BY lower(o.name) COLLATE "C" ASC LIMIT 1';
            -- Strict variant: used once the single-row ASC batch advance
            -- (below) has left v_next_seek pointing at the last row already
            -- emitted, so a plain >= would re-match it forever.
            v_delete_marker_peek_query_strict :=
                'SELECT o.name FROM storage.objects o WHERE o.bucket_id = $1 ' ||
                'AND lower(o.name) COLLATE "C" > $2' ||
                CASE WHEN v_upper_bound IS NOT NULL
                    THEN ' AND lower(o.name) COLLATE "C" < $3'
                    ELSE ''
                END ||
                v_version_filter ||
                ' ORDER BY lower(o.name) COLLATE "C" ASC LIMIT 1';
        ELSE
            v_delete_marker_peek_query :=
                'SELECT o.name FROM storage.objects o WHERE o.bucket_id = $1 ' ||
                'AND lower(o.name) COLLATE "C" < $2' ||
                CASE WHEN v_upper_bound IS NOT NULL
                    THEN ' AND lower(o.name) COLLATE "C" >= $3'
                    ELSE ''
                END ||
                v_version_filter ||
                ' ORDER BY lower(o.name) COLLATE "C" DESC LIMIT 1';
        END IF;
    END IF;

    -- Initialize seek position
    IF v_is_asc THEN
        v_next_seek := v_prefix_lower;
    ELSE
        -- DESC performs one specialized initial seek so partial current-version
        -- and delete-marker indexes remain available.
        EXECUTE format(
            'SELECT o.name FROM storage.objects o WHERE o.bucket_id = $1%s%s ORDER BY lower(o.name) COLLATE "C" DESC LIMIT 1',
            CASE WHEN v_upper_bound IS NOT NULL
                THEN ' AND lower(o.name) COLLATE "C" >= $2 AND lower(o.name) COLLATE "C" < $3'
                ELSE ''
            END,
            v_version_filter
        )
        INTO v_peek_name
        USING bucketname, v_prefix_lower, v_upper_bound;

        IF v_peek_name IS NOT NULL THEN
            v_next_seek := lower(v_peek_name) || v_delimiter;
        ELSE
            RETURN;
        END IF;
    END IF;

    -- ========================================================================
    -- MAIN LOOP: Hybrid peek-then-batch algorithm
    -- Uses STATIC SQL for peek (hot path) and DYNAMIC SQL for batch and
    -- the delete-marker-only path
    -- ========================================================================
    LOOP
        EXIT WHEN v_count >= v_limit;

        v_previous_seek := v_next_seek;
        v_previous_seek_at := v_next_seek_at;
        v_previous_seek_version := v_next_seek_version;
        v_previous_count := v_count;
        v_previous_skipped := v_skipped;

        -- STEP 1: PEEK
        v_peek_name := NULL;
        IF delete_markers = 'only' THEN
            EXECUTE CASE WHEN v_next_seek_strict
                THEN v_delete_marker_peek_query_strict
                ELSE v_delete_marker_peek_query
            END
                INTO v_peek_name
                USING bucketname, v_next_seek,
                    CASE WHEN v_is_asc THEN COALESCE(v_upper_bound, v_prefix_lower) ELSE v_prefix_lower END,
                    1, v_next_seek_at, v_next_seek_version;
        ELSIF v_multi_row AND v_next_seek_at IS NOT NULL THEN
            SELECT o.name INTO v_peek_name
            FROM storage.objects o
            WHERE o.bucket_id = bucketname
              AND lower(o.name) COLLATE "C" = v_next_seek
              AND (COALESCE(o.archived_at, 'infinity'::timestamptz) < v_next_seek_at
                   OR (COALESCE(o.archived_at, 'infinity'::timestamptz) = v_next_seek_at
                       AND COALESCE(o.version, '') > v_next_seek_version))
              AND (noncurrent_versions != 'exclude' OR o.archived_at IS NULL)
              AND (noncurrent_versions != 'only' OR o.archived_at IS NOT NULL)
              AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
              AND (delete_markers != 'only' OR o.is_delete_marker)
            ORDER BY COALESCE(o.archived_at, 'infinity'::timestamptz) DESC,
                     COALESCE(o.version, '') ASC
            LIMIT 1;

            -- The current key is exhausted. Clear its version boundary and
            -- make the following ASC name peek strict. Appending '/' is not a
            -- valid lexical successor because keys ending in characters such
            -- as '!' sort between the exhausted name and name || '/'.
            IF v_peek_name IS NULL THEN
                IF v_is_asc THEN
                    v_next_seek_strict := true;
                END IF;
                v_next_seek_at := NULL;
                v_next_seek_version := '';
            END IF;
        END IF;

        -- Single-row mode is always noncurrent_versions='exclude'. Keep the
        -- current-row predicate literal so generic plans use the current index.
        IF delete_markers != 'only' AND v_peek_name IS NULL AND NOT v_multi_row THEN
            IF v_is_asc THEN
                IF v_next_seek_strict AND v_upper_bound IS NOT NULL THEN
                    SELECT o.name INTO v_peek_name FROM storage.objects o
                    WHERE o.bucket_id = bucketname AND lower(o.name) COLLATE "C" > v_next_seek AND lower(o.name) COLLATE "C" < v_upper_bound
                      AND o.archived_at IS NULL
                      AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                    ORDER BY lower(o.name) COLLATE "C" ASC LIMIT 1;
                ELSIF v_next_seek_strict THEN
                    SELECT o.name INTO v_peek_name FROM storage.objects o
                    WHERE o.bucket_id = bucketname AND lower(o.name) COLLATE "C" > v_next_seek
                      AND o.archived_at IS NULL
                      AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                    ORDER BY lower(o.name) COLLATE "C" ASC LIMIT 1;
                ELSIF v_upper_bound IS NOT NULL THEN
                    SELECT o.name INTO v_peek_name FROM storage.objects o
                    WHERE o.bucket_id = bucketname AND lower(o.name) COLLATE "C" >= v_next_seek AND lower(o.name) COLLATE "C" < v_upper_bound
                      AND o.archived_at IS NULL
                      AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                    ORDER BY lower(o.name) COLLATE "C" ASC LIMIT 1;
                ELSE
                    SELECT o.name INTO v_peek_name FROM storage.objects o
                    WHERE o.bucket_id = bucketname AND lower(o.name) COLLATE "C" >= v_next_seek
                      AND o.archived_at IS NULL
                      AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                    ORDER BY lower(o.name) COLLATE "C" ASC LIMIT 1;
                END IF;
            ELSIF v_upper_bound IS NOT NULL THEN
                SELECT o.name INTO v_peek_name FROM storage.objects o
                WHERE o.bucket_id = bucketname AND lower(o.name) COLLATE "C" < v_next_seek AND lower(o.name) COLLATE "C" >= v_prefix_lower
                  AND o.archived_at IS NULL
                  AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                ORDER BY lower(o.name) COLLATE "C" DESC LIMIT 1;
            ELSE
                SELECT o.name INTO v_peek_name FROM storage.objects o
                WHERE o.bucket_id = bucketname AND lower(o.name) COLLATE "C" < v_next_seek
                  AND o.archived_at IS NULL
                  AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                ORDER BY lower(o.name) COLLATE "C" DESC LIMIT 1;
            END IF;
        ELSIF delete_markers != 'only' AND v_peek_name IS NULL AND v_is_asc THEN
            IF v_next_seek_strict AND v_upper_bound IS NOT NULL THEN
                SELECT o.name INTO v_peek_name FROM storage.objects o
                WHERE o.bucket_id = bucketname AND lower(o.name) COLLATE "C" > v_next_seek AND lower(o.name) COLLATE "C" < v_upper_bound
                  AND (noncurrent_versions != 'exclude' OR o.archived_at IS NULL)
                  AND (noncurrent_versions != 'only' OR o.archived_at IS NOT NULL)
                  AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                  AND (delete_markers != 'only' OR o.is_delete_marker)
                ORDER BY lower(o.name) COLLATE "C" ASC LIMIT 1;
            ELSIF v_next_seek_strict THEN
                SELECT o.name INTO v_peek_name FROM storage.objects o
                WHERE o.bucket_id = bucketname AND lower(o.name) COLLATE "C" > v_next_seek
                  AND (noncurrent_versions != 'exclude' OR o.archived_at IS NULL)
                  AND (noncurrent_versions != 'only' OR o.archived_at IS NOT NULL)
                  AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                  AND (delete_markers != 'only' OR o.is_delete_marker)
                ORDER BY lower(o.name) COLLATE "C" ASC LIMIT 1;
            ELSIF v_upper_bound IS NOT NULL THEN
                SELECT o.name INTO v_peek_name FROM storage.objects o
                WHERE o.bucket_id = bucketname AND lower(o.name) COLLATE "C" >= v_next_seek AND lower(o.name) COLLATE "C" < v_upper_bound
                  AND (noncurrent_versions != 'exclude' OR o.archived_at IS NULL)
                  AND (noncurrent_versions != 'only' OR o.archived_at IS NOT NULL)
                  AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                  AND (delete_markers != 'only' OR o.is_delete_marker)
                ORDER BY lower(o.name) COLLATE "C" ASC LIMIT 1;
            ELSE
                SELECT o.name INTO v_peek_name FROM storage.objects o
                WHERE o.bucket_id = bucketname AND lower(o.name) COLLATE "C" >= v_next_seek
                  AND (noncurrent_versions != 'exclude' OR o.archived_at IS NULL)
                  AND (noncurrent_versions != 'only' OR o.archived_at IS NOT NULL)
                  AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                  AND (delete_markers != 'only' OR o.is_delete_marker)
                ORDER BY lower(o.name) COLLATE "C" ASC LIMIT 1;
            END IF;
        ELSIF delete_markers != 'only' AND v_peek_name IS NULL THEN
            IF v_upper_bound IS NOT NULL THEN
                SELECT o.name INTO v_peek_name FROM storage.objects o
                WHERE o.bucket_id = bucketname AND lower(o.name) COLLATE "C" < v_next_seek AND lower(o.name) COLLATE "C" >= v_prefix_lower
                  AND (noncurrent_versions != 'exclude' OR o.archived_at IS NULL)
                  AND (noncurrent_versions != 'only' OR o.archived_at IS NOT NULL)
                  AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                  AND (delete_markers != 'only' OR o.is_delete_marker)
                ORDER BY lower(o.name) COLLATE "C" DESC LIMIT 1;
            ELSE
                SELECT o.name INTO v_peek_name FROM storage.objects o
                WHERE o.bucket_id = bucketname AND lower(o.name) COLLATE "C" < v_next_seek
                  AND (noncurrent_versions != 'exclude' OR o.archived_at IS NULL)
                  AND (noncurrent_versions != 'only' OR o.archived_at IS NOT NULL)
                  AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                  AND (delete_markers != 'only' OR o.is_delete_marker)
                ORDER BY lower(o.name) COLLATE "C" DESC LIMIT 1;
            END IF;
        END IF;

        EXIT WHEN v_peek_name IS NULL;

        -- If the peek landed on a different key than we were tracking, any
        -- version boundary belongs to the OLD key and must not leak into the
        -- new one - e.g. the deleteMarkers='only' peek doesn't know or care
        -- whether it's continuing the same key or jumping to a new one, so
        -- it never clears these itself.
        IF lower(v_peek_name) IS DISTINCT FROM v_next_seek THEN
            v_next_seek_at := NULL;
            v_next_seek_version := '';
        END IF;

        -- The peek is authoritative for the next key to process. This is
        -- especially important after exhausting a multi-version key: the
        -- version boundary has been cleared, so executing the batch against
        -- a stale v_next_seek would replay every version of that old key.
        v_next_seek := lower(v_peek_name);
        v_next_seek_strict := false;

        -- STEP 2: Check if this is a FOLDER or FILE
        v_common_prefix := storage.get_common_prefix(lower(v_peek_name), v_prefix_lower, v_delimiter);

        IF v_common_prefix IS NOT NULL THEN
            -- FOLDER: Handle offset, emit if needed, skip to next folder
            IF v_skipped < offsets THEN
                v_skipped := v_skipped + 1;
            ELSE
                name := substring(rtrim(storage.get_common_prefix(v_peek_name, v_prefix, v_delimiter), v_delimiter) from v_prefix_len + 1);
                id := NULL;
                updated_at := NULL;
                created_at := NULL;
                last_accessed_at := NULL;
                metadata := NULL;
                version := NULL;
                archived_at := NULL;
                is_delete_marker := NULL;
                is_versioned := NULL;
                RETURN NEXT;
                v_count := v_count + 1;
            END IF;

            -- Advance seek past the folder range
            IF v_is_asc THEN
                v_next_seek := lower(left(v_common_prefix, -1)) || chr(ascii(v_delimiter) + 1);
            ELSE
                v_next_seek := lower(v_common_prefix);
            END IF;
            v_next_seek_at := NULL;
            v_next_seek_version := '';
        ELSE
            -- FILE: Batch fetch using DYNAMIC SQL (overhead amortized over many rows)
            -- For ASC: upper_bound is the exclusive upper limit (< condition)
            -- For DESC: prefix_lower is the inclusive lower limit (>= condition)
            FOR v_current IN EXECUTE v_batch_query
                USING bucketname, v_next_seek,
                    CASE WHEN v_is_asc THEN COALESCE(v_upper_bound, v_prefix_lower) ELSE v_prefix_lower END, v_file_batch_size,
                    v_next_seek_at, v_next_seek_version
            LOOP
                v_common_prefix := storage.get_common_prefix(lower(v_current.name), v_prefix_lower, v_delimiter);

                IF v_common_prefix IS NOT NULL THEN
                    -- Hit a folder: exit batch, let peek handle it. Reset
                    -- strict mode too - it may have been set by an earlier
                    -- row in this same batch (see the single-row ASC advance
                    -- below), and v_next_seek here is the folder-triggering
                    -- row's own name, which the next peek must find inclusively.
                    v_next_seek := CASE
                        WHEN v_is_asc THEN lower(v_current.name)
                        ELSE lower(v_current.name) || v_delimiter
                    END;
                    v_next_seek_at := NULL;
                    v_next_seek_version := '';
                    v_next_seek_strict := false;
                    EXIT;
                END IF;

                -- Handle offset skipping
                IF v_skipped < offsets THEN
                    v_skipped := v_skipped + 1;
                ELSE
                    -- Emit file
                    name := substring(v_current.name from v_prefix_len + 1);
                    id := v_current.id;
                    updated_at := v_current.updated_at;
                    created_at := v_current.created_at;
                    last_accessed_at := v_current.last_accessed_at;
                    metadata := v_current.metadata;
                    version := v_current.version;
                    archived_at := v_current.archived_at;
                    is_delete_marker := v_current.is_delete_marker;
                    is_versioned := v_current.is_versioned;
                    RETURN NEXT;
                    v_count := v_count + 1;
                END IF;

                -- Multi-row mode must remain on this key until all of its
                -- versions have crossed the internal batch boundary.
                IF v_multi_row THEN
                    v_next_seek := lower(v_current.name);
                    v_next_seek_at := COALESCE(v_current.archived_at, 'infinity'::timestamptz);
                    v_next_seek_version := COALESCE(v_current.version, '');
                ELSIF v_is_asc THEN
                    -- Appending the delimiter as a fake lexical successor would
                    -- skip a real key like `name || '!'` (or any character
                    -- sorting below the delimiter), which sorts between `name`
                    -- and `name || delimiter`. Track the real name and mark the
                    -- next comparison strict instead - same fix as the
                    -- exhausted-key case above.
                    v_next_seek := lower(v_current.name);
                    v_next_seek_strict := true;
                ELSE
                    v_next_seek := lower(v_current.name);
                END IF;

                EXIT WHEN v_count >= v_limit;
            END LOOP;
        END IF;

        IF v_count = v_previous_count
           AND v_skipped = v_previous_skipped
           AND v_next_seek IS NOT DISTINCT FROM v_previous_seek
           AND v_next_seek_at IS NOT DISTINCT FROM v_previous_seek_at
           AND v_next_seek_version IS NOT DISTINCT FROM v_previous_seek_version THEN
            RAISE EXCEPTION 'storage.search made no progress at seek (%, %, %)',
                v_next_seek, v_next_seek_at, v_next_seek_version;
        END IF;
    END LOOP;
END;
$_$;


--
-- Name: search_by_timestamp(text, text, integer, integer, text, text, text, text, text, text, text); Type: FUNCTION; Schema: storage; Owner: -
--

CREATE FUNCTION storage.search_by_timestamp(p_prefix text, p_bucket_id text, p_limit integer, p_level integer, p_start_after text, p_sort_order text, p_sort_column text, p_sort_column_after text, noncurrent_versions text DEFAULT 'exclude'::text, delete_markers text DEFAULT 'exclude'::text, p_start_after_version text DEFAULT ''::text) RETURNS TABLE(key text, name text, id uuid, updated_at timestamp with time zone, created_at timestamp with time zone, last_accessed_at timestamp with time zone, metadata jsonb, version text, archived_at timestamp with time zone, is_delete_marker boolean, is_versioned boolean)
    LANGUAGE plpgsql STABLE
    AS $_$
DECLARE
    v_cursor_op text;
    v_query text;
    v_prefix text;
    v_prefix_pattern text;
    v_sort_order text;
    v_sort_column text;
    v_version_tiebreak text;
BEGIN
    v_prefix := coalesce(p_prefix, '');
    -- Keep the raw prefix for common-prefix calculations and escape only LIKE metacharacters.
    v_prefix_pattern := replace(v_prefix, chr(92), chr(92) || chr(92));
    v_prefix_pattern := replace(v_prefix_pattern, '%', chr(92) || '%');
    v_prefix_pattern := replace(v_prefix_pattern, '_', chr(92) || '_');

    -- COALESCE first: NULL NOT IN (...) evaluates to NULL (not TRUE), so a
    -- bare NOT IN check silently leaves an explicit NULL argument unreset.
    noncurrent_versions := COALESCE(noncurrent_versions, 'exclude');
    delete_markers := COALESCE(delete_markers, 'exclude');
    IF noncurrent_versions NOT IN ('exclude', 'only', 'include') THEN
        noncurrent_versions := 'exclude';
    END IF;
    IF delete_markers NOT IN ('exclude', 'only', 'include') THEN
        delete_markers := 'exclude';
    END IF;

    -- $9 is only populated in multi-row mode; it's always '' otherwise, so
    -- only use each row's real version as a tiebreak in multi-row mode.
    v_version_tiebreak := CASE WHEN noncurrent_versions IN ('only', 'include') THEN 'COALESCE(version, '''')' ELSE '''''' END;

    -- Defense-in-depth: this function is independently reachable and must
    -- not trust p_sort_order/p_sort_column to already be validated by a
    -- caller. Normalize to the same strict allow-list storage.search_v2
    -- uses before interpolating anything into dynamic SQL below.
    v_sort_order := lower(coalesce(p_sort_order, 'asc'));
    IF v_sort_order NOT IN ('asc', 'desc') THEN
        v_sort_order := 'asc';
    END IF;

    v_sort_column := lower(coalesce(p_sort_column, 'updated_at'));
    IF v_sort_column NOT IN ('updated_at', 'created_at') THEN
        v_sort_column := 'updated_at';
    END IF;

    IF v_sort_order = 'asc' THEN
        v_cursor_op := '>';
    ELSE
        v_cursor_op := '<';
    END IF;

    v_query := format($sql$
        WITH raw_objects AS (
            SELECT
                o.name AS obj_name,
                o.id AS obj_id,
                o.updated_at AS obj_updated_at,
                o.created_at AS obj_created_at,
                o.last_accessed_at AS obj_last_accessed_at,
                o.metadata AS obj_metadata,
                o.version AS obj_version,
                o.archived_at AS obj_archived_at,
                o.is_delete_marker AS obj_is_delete_marker,
                o.is_versioned AS obj_is_versioned,
                storage.get_common_prefix(o.name, $1, '/') AS common_prefix
            FROM storage.objects o
            WHERE o.bucket_id = $2
              AND o.name COLLATE "C" LIKE $10 || '%%'
              AND ($7 != 'exclude' OR o.archived_at IS NULL)
              AND ($7 != 'only' OR o.archived_at IS NOT NULL)
              AND ($8 != 'exclude' OR NOT o.is_delete_marker)
              AND ($8 != 'only' OR o.is_delete_marker)
        ),
        -- Aggregate common prefixes (folders)
        -- Both created_at and updated_at use MIN(obj_created_at) to match the old prefixes table behavior
        aggregated_prefixes AS (
            SELECT
                common_prefix AS name,
                NULL::uuid AS id,
                MIN(obj_created_at) AS updated_at,
                MIN(obj_created_at) AS created_at,
                NULL::timestamptz AS last_accessed_at,
                NULL::jsonb AS metadata,
                NULL::text AS version,
                NULL::timestamptz AS archived_at,
                NULL::boolean AS is_delete_marker,
                NULL::boolean AS is_versioned,
                TRUE AS is_prefix
            FROM raw_objects
            WHERE common_prefix IS NOT NULL
            GROUP BY common_prefix
        ),
        leaf_objects AS (
            SELECT
                obj_name AS name,
                obj_id AS id,
                obj_updated_at AS updated_at,
                obj_created_at AS created_at,
                obj_last_accessed_at AS last_accessed_at,
                obj_metadata AS metadata,
                obj_version AS version,
                obj_archived_at AS archived_at,
                obj_is_delete_marker AS is_delete_marker,
                obj_is_versioned AS is_versioned,
                FALSE AS is_prefix
            FROM raw_objects
            WHERE common_prefix IS NULL
        ),
        combined AS (
            SELECT * FROM aggregated_prefixes
            UNION ALL
            SELECT * FROM leaf_objects
        ),
        filtered AS (
            SELECT *
            FROM combined
            WHERE (
                $5 = ''
                OR ROW(
                    COALESCE(date_trunc('milliseconds', %I), 'epoch'::timestamptz),
                    name COLLATE "C",
                    %s
                ) %s ROW(
                    -- truncated the same way as the stored value above
                    date_trunc('milliseconds', COALESCE(NULLIF($6, '')::timestamptz, 'epoch'::timestamptz)),
                    $5,
                    $9
                )
            )
        )
        SELECT
            split_part(name, '/', $3) AS key,
            name,
            id,
            updated_at,
            created_at,
            last_accessed_at,
            metadata,
            version,
            archived_at,
            is_delete_marker,
            is_versioned
        FROM filtered
        ORDER BY
            COALESCE(date_trunc('milliseconds', %I), 'epoch'::timestamptz) %s,
            name COLLATE "C" %s,
            COALESCE(version, '') %s
        LIMIT $4
    $sql$,
        v_sort_column,
        v_version_tiebreak,
        v_cursor_op,
        v_sort_column,
        v_sort_order,
        v_sort_order,
        v_sort_order
    );

    -- version is the third tiebreak component for two versions of the same
    -- key tying on both timestamp and name (see filtered CTE / ORDER BY above)
    RETURN QUERY EXECUTE v_query
    USING v_prefix, p_bucket_id, p_level, p_limit, p_start_after, p_sort_column_after, noncurrent_versions, delete_markers, coalesce(p_start_after_version, ''), v_prefix_pattern;
END;
$_$;


--
-- Name: search_v2(text, text, integer, integer, text, text, text, text, text, text, timestamp with time zone, text, boolean); Type: FUNCTION; Schema: storage; Owner: -
--

CREATE FUNCTION storage.search_v2(prefix text, bucket_name text, limits integer DEFAULT 100, levels integer DEFAULT 1, start_after text DEFAULT ''::text, sort_order text DEFAULT 'asc'::text, sort_column text DEFAULT 'name'::text, sort_column_after text DEFAULT ''::text, noncurrent_versions text DEFAULT 'exclude'::text, delete_markers text DEFAULT 'exclude'::text, start_after_archived_at timestamp with time zone DEFAULT NULL::timestamp with time zone, start_after_version text DEFAULT ''::text, start_after_is_continuation boolean DEFAULT false) RETURNS TABLE(key text, name text, id uuid, updated_at timestamp with time zone, created_at timestamp with time zone, last_accessed_at timestamp with time zone, metadata jsonb, version text, archived_at timestamp with time zone, is_delete_marker boolean, is_versioned boolean)
    LANGUAGE plpgsql STABLE
    AS $$
DECLARE
    v_sort_col text;
    v_sort_ord text;
    v_limit int;
BEGIN
    -- Cap limit to maximum of 1500 records
    v_limit := LEAST(coalesce(limits, 100), 1500);

    -- Validate and normalize sort_order
    v_sort_ord := lower(coalesce(sort_order, 'asc'));
    IF v_sort_ord NOT IN ('asc', 'desc') THEN
        v_sort_ord := 'asc';
    END IF;

    -- Validate and normalize sort_column
    v_sort_col := lower(coalesce(sort_column, 'name'));
    IF v_sort_col NOT IN ('name', 'updated_at', 'created_at') THEN
        v_sort_col := 'name';
    END IF;

    -- Route to appropriate implementation
    IF v_sort_col = 'name' THEN
        -- Use list_objects_with_delimiter for name sorting (most efficient: O(k * log n))
        RETURN QUERY
        SELECT
            split_part(l.name, '/', levels) AS key,
            l.name AS name,
            l.id,
            l.updated_at,
            l.created_at,
            l.last_accessed_at,
            l.metadata,
            l.version,
            l.archived_at,
            l.is_delete_marker,
            l.is_versioned
        FROM storage.list_objects_with_delimiter(
            bucket_name,
            coalesce(prefix, ''),
            '/',
            v_limit,
            CASE WHEN start_after_is_continuation THEN '' ELSE start_after END,
            CASE WHEN start_after_is_continuation THEN start_after ELSE '' END,
            v_sort_ord,
            noncurrent_versions,
            delete_markers,
            start_after_archived_at,
            start_after_version
        ) l;
    ELSE
        -- Use aggregation approach for timestamp sorting
        -- Not efficient for large datasets but supports correct pagination
        RETURN QUERY SELECT * FROM storage.search_by_timestamp(
            prefix, bucket_name, v_limit, levels, start_after,
            v_sort_ord, v_sort_col, sort_column_after,
            noncurrent_versions, delete_markers, start_after_version
        );
    END IF;
END;
$$;


--
-- Name: update_updated_at_column(); Type: FUNCTION; Schema: storage; Owner: -
--

CREATE FUNCTION storage.update_updated_at_column() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW; 
END;
$$;


--
-- Name: wake_lifecycle_state(); Type: FUNCTION; Schema: storage; Owner: -
--

CREATE FUNCTION storage.wake_lifecycle_state() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'pg_catalog'
    AS $$
BEGIN
    IF TG_OP = 'INSERT' AND NEW.lifecycle_configuration IS NULL THEN
        RETURN NEW;
    END IF;

    PERFORM storage.reconcile_lifecycle_state(NEW.id, false);
    RETURN NEW;
END;
$$;


--
-- Name: audit_log_entries; Type: TABLE; Schema: auth; Owner: -
--

CREATE TABLE auth.audit_log_entries (
    instance_id uuid,
    id uuid NOT NULL,
    payload json,
    created_at timestamp with time zone,
    ip_address character varying(64) DEFAULT ''::character varying NOT NULL
);


--
-- Name: custom_oauth_providers; Type: TABLE; Schema: auth; Owner: -
--

CREATE TABLE auth.custom_oauth_providers (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    provider_type text NOT NULL,
    identifier text NOT NULL,
    name text NOT NULL,
    client_id text NOT NULL,
    client_secret text NOT NULL,
    acceptable_client_ids text[] DEFAULT '{}'::text[] NOT NULL,
    scopes text[] DEFAULT '{}'::text[] NOT NULL,
    pkce_enabled boolean DEFAULT true NOT NULL,
    attribute_mapping jsonb DEFAULT '{}'::jsonb NOT NULL,
    authorization_params jsonb DEFAULT '{}'::jsonb NOT NULL,
    enabled boolean DEFAULT true NOT NULL,
    email_optional boolean DEFAULT false NOT NULL,
    issuer text,
    discovery_url text,
    skip_nonce_check boolean DEFAULT false NOT NULL,
    cached_discovery jsonb,
    discovery_cached_at timestamp with time zone,
    authorization_url text,
    token_url text,
    userinfo_url text,
    jwks_uri text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    custom_claims_allowlist text[] DEFAULT '{}'::text[] NOT NULL,
    CONSTRAINT custom_oauth_providers_authorization_url_https CHECK (((authorization_url IS NULL) OR (authorization_url ~~ 'https://%'::text))),
    CONSTRAINT custom_oauth_providers_authorization_url_length CHECK (((authorization_url IS NULL) OR (char_length(authorization_url) <= 2048))),
    CONSTRAINT custom_oauth_providers_client_id_length CHECK (((char_length(client_id) >= 1) AND (char_length(client_id) <= 512))),
    CONSTRAINT custom_oauth_providers_discovery_url_length CHECK (((discovery_url IS NULL) OR (char_length(discovery_url) <= 2048))),
    CONSTRAINT custom_oauth_providers_identifier_format CHECK ((identifier ~ '^[a-z0-9][a-z0-9:-]{0,48}[a-z0-9]$'::text)),
    CONSTRAINT custom_oauth_providers_issuer_length CHECK (((issuer IS NULL) OR ((char_length(issuer) >= 1) AND (char_length(issuer) <= 2048)))),
    CONSTRAINT custom_oauth_providers_jwks_uri_https CHECK (((jwks_uri IS NULL) OR (jwks_uri ~~ 'https://%'::text))),
    CONSTRAINT custom_oauth_providers_jwks_uri_length CHECK (((jwks_uri IS NULL) OR (char_length(jwks_uri) <= 2048))),
    CONSTRAINT custom_oauth_providers_name_length CHECK (((char_length(name) >= 1) AND (char_length(name) <= 100))),
    CONSTRAINT custom_oauth_providers_oauth2_requires_endpoints CHECK (((provider_type <> 'oauth2'::text) OR ((authorization_url IS NOT NULL) AND (token_url IS NOT NULL) AND (userinfo_url IS NOT NULL)))),
    CONSTRAINT custom_oauth_providers_oidc_discovery_url_https CHECK (((provider_type <> 'oidc'::text) OR (discovery_url IS NULL) OR (discovery_url ~~ 'https://%'::text))),
    CONSTRAINT custom_oauth_providers_oidc_issuer_https CHECK (((provider_type <> 'oidc'::text) OR (issuer IS NULL) OR (issuer ~~ 'https://%'::text))),
    CONSTRAINT custom_oauth_providers_oidc_requires_issuer CHECK (((provider_type <> 'oidc'::text) OR (issuer IS NOT NULL))),
    CONSTRAINT custom_oauth_providers_provider_type_check CHECK ((provider_type = ANY (ARRAY['oauth2'::text, 'oidc'::text]))),
    CONSTRAINT custom_oauth_providers_token_url_https CHECK (((token_url IS NULL) OR (token_url ~~ 'https://%'::text))),
    CONSTRAINT custom_oauth_providers_token_url_length CHECK (((token_url IS NULL) OR (char_length(token_url) <= 2048))),
    CONSTRAINT custom_oauth_providers_userinfo_url_https CHECK (((userinfo_url IS NULL) OR (userinfo_url ~~ 'https://%'::text))),
    CONSTRAINT custom_oauth_providers_userinfo_url_length CHECK (((userinfo_url IS NULL) OR (char_length(userinfo_url) <= 2048)))
);


--
-- Name: flow_state; Type: TABLE; Schema: auth; Owner: -
--

CREATE TABLE auth.flow_state (
    id uuid NOT NULL,
    user_id uuid,
    auth_code text,
    code_challenge_method auth.code_challenge_method,
    code_challenge text,
    provider_type text NOT NULL,
    provider_access_token text,
    provider_refresh_token text,
    created_at timestamp with time zone,
    updated_at timestamp with time zone,
    authentication_method text NOT NULL,
    auth_code_issued_at timestamp with time zone,
    invite_token text,
    referrer text,
    oauth_client_state_id uuid,
    linking_target_id uuid,
    email_optional boolean DEFAULT false NOT NULL
);


--
-- Name: identities; Type: TABLE; Schema: auth; Owner: -
--

CREATE TABLE auth.identities (
    provider_id text NOT NULL,
    user_id uuid NOT NULL,
    identity_data jsonb NOT NULL,
    provider text NOT NULL,
    last_sign_in_at timestamp with time zone,
    created_at timestamp with time zone,
    updated_at timestamp with time zone,
    email text GENERATED ALWAYS AS (lower((identity_data ->> 'email'::text))) STORED,
    id uuid DEFAULT gen_random_uuid() NOT NULL
);


--
-- Name: instances; Type: TABLE; Schema: auth; Owner: -
--

CREATE TABLE auth.instances (
    id uuid NOT NULL,
    uuid uuid,
    raw_base_config text,
    created_at timestamp with time zone,
    updated_at timestamp with time zone
);


--
-- Name: mfa_amr_claims; Type: TABLE; Schema: auth; Owner: -
--

CREATE TABLE auth.mfa_amr_claims (
    session_id uuid NOT NULL,
    created_at timestamp with time zone NOT NULL,
    updated_at timestamp with time zone NOT NULL,
    authentication_method text NOT NULL,
    id uuid NOT NULL
);


--
-- Name: mfa_challenges; Type: TABLE; Schema: auth; Owner: -
--

CREATE TABLE auth.mfa_challenges (
    id uuid NOT NULL,
    factor_id uuid NOT NULL,
    created_at timestamp with time zone NOT NULL,
    verified_at timestamp with time zone,
    ip_address inet NOT NULL,
    otp_code text,
    web_authn_session_data jsonb
);


--
-- Name: mfa_factors; Type: TABLE; Schema: auth; Owner: -
--

CREATE TABLE auth.mfa_factors (
    id uuid NOT NULL,
    user_id uuid NOT NULL,
    friendly_name text,
    factor_type auth.factor_type NOT NULL,
    status auth.factor_status NOT NULL,
    created_at timestamp with time zone NOT NULL,
    updated_at timestamp with time zone NOT NULL,
    secret text,
    phone text,
    last_challenged_at timestamp with time zone,
    web_authn_credential jsonb,
    web_authn_aaguid uuid,
    last_webauthn_challenge_data jsonb
);


--
-- Name: mfa_recovery_code_sets; Type: TABLE; Schema: auth; Owner: -
--

CREATE TABLE auth.mfa_recovery_code_sets (
    id uuid NOT NULL,
    user_id uuid NOT NULL,
    mfa_factor_id uuid NOT NULL,
    failed_verification_count integer DEFAULT 0 NOT NULL,
    verification_locked_until timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT mfa_recovery_code_sets_failed_verification_count_check CHECK ((failed_verification_count >= 0))
);


--
-- Name: mfa_recovery_codes; Type: TABLE; Schema: auth; Owner: -
--

CREATE TABLE auth.mfa_recovery_codes (
    id uuid NOT NULL,
    mfa_recovery_code_set_id uuid NOT NULL,
    code_hash text NOT NULL,
    consumed_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: oauth_authorizations; Type: TABLE; Schema: auth; Owner: -
--

CREATE TABLE auth.oauth_authorizations (
    id uuid NOT NULL,
    authorization_id text NOT NULL,
    client_id uuid NOT NULL,
    user_id uuid,
    redirect_uri text NOT NULL,
    scope text NOT NULL,
    state text,
    resource text,
    code_challenge text,
    code_challenge_method auth.code_challenge_method,
    response_type auth.oauth_response_type DEFAULT 'code'::auth.oauth_response_type NOT NULL,
    status auth.oauth_authorization_status DEFAULT 'pending'::auth.oauth_authorization_status NOT NULL,
    authorization_code text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    expires_at timestamp with time zone DEFAULT (now() + '00:03:00'::interval) NOT NULL,
    approved_at timestamp with time zone,
    nonce text,
    CONSTRAINT oauth_authorizations_authorization_code_length CHECK ((char_length(authorization_code) <= 255)),
    CONSTRAINT oauth_authorizations_code_challenge_length CHECK ((char_length(code_challenge) <= 128)),
    CONSTRAINT oauth_authorizations_expires_at_future CHECK ((expires_at > created_at)),
    CONSTRAINT oauth_authorizations_nonce_length CHECK ((char_length(nonce) <= 255)),
    CONSTRAINT oauth_authorizations_redirect_uri_length CHECK ((char_length(redirect_uri) <= 2048)),
    CONSTRAINT oauth_authorizations_resource_length CHECK ((char_length(resource) <= 2048)),
    CONSTRAINT oauth_authorizations_scope_length CHECK ((char_length(scope) <= 4096)),
    CONSTRAINT oauth_authorizations_state_length CHECK ((char_length(state) <= 4096))
);


--
-- Name: oauth_client_states; Type: TABLE; Schema: auth; Owner: -
--

CREATE TABLE auth.oauth_client_states (
    id uuid NOT NULL,
    provider_type text NOT NULL,
    code_verifier text,
    created_at timestamp with time zone NOT NULL
);


--
-- Name: oauth_clients; Type: TABLE; Schema: auth; Owner: -
--

CREATE TABLE auth.oauth_clients (
    id uuid NOT NULL,
    client_secret_hash text,
    registration_type auth.oauth_registration_type NOT NULL,
    redirect_uris text NOT NULL,
    grant_types text NOT NULL,
    client_name text,
    client_uri text,
    logo_uri text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    deleted_at timestamp with time zone,
    client_type auth.oauth_client_type DEFAULT 'confidential'::auth.oauth_client_type NOT NULL,
    token_endpoint_auth_method text NOT NULL,
    CONSTRAINT oauth_clients_client_name_length CHECK ((char_length(client_name) <= 1024)),
    CONSTRAINT oauth_clients_client_uri_length CHECK ((char_length(client_uri) <= 2048)),
    CONSTRAINT oauth_clients_logo_uri_length CHECK ((char_length(logo_uri) <= 2048)),
    CONSTRAINT oauth_clients_token_endpoint_auth_method_check CHECK ((token_endpoint_auth_method = ANY (ARRAY['client_secret_basic'::text, 'client_secret_post'::text, 'none'::text])))
);


--
-- Name: oauth_consents; Type: TABLE; Schema: auth; Owner: -
--

CREATE TABLE auth.oauth_consents (
    id uuid NOT NULL,
    user_id uuid NOT NULL,
    client_id uuid NOT NULL,
    scopes text NOT NULL,
    granted_at timestamp with time zone DEFAULT now() NOT NULL,
    revoked_at timestamp with time zone,
    CONSTRAINT oauth_consents_revoked_after_granted CHECK (((revoked_at IS NULL) OR (revoked_at >= granted_at))),
    CONSTRAINT oauth_consents_scopes_length CHECK ((char_length(scopes) <= 2048)),
    CONSTRAINT oauth_consents_scopes_not_empty CHECK ((char_length(TRIM(BOTH FROM scopes)) > 0))
);


--
-- Name: one_time_tokens; Type: TABLE; Schema: auth; Owner: -
--

CREATE TABLE auth.one_time_tokens (
    id uuid NOT NULL,
    user_id uuid NOT NULL,
    token_type auth.one_time_token_type NOT NULL,
    token_hash text NOT NULL,
    relates_to text NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL,
    expires_at timestamp with time zone,
    link_token_hash text,
    CONSTRAINT one_time_tokens_token_hash_check CHECK ((char_length(token_hash) > 0))
);


--
-- Name: refresh_tokens; Type: TABLE; Schema: auth; Owner: -
--

CREATE TABLE auth.refresh_tokens (
    instance_id uuid,
    id bigint NOT NULL,
    token character varying(255),
    user_id character varying(255),
    revoked boolean,
    created_at timestamp with time zone,
    updated_at timestamp with time zone,
    parent character varying(255),
    session_id uuid
);


--
-- Name: refresh_tokens_id_seq; Type: SEQUENCE; Schema: auth; Owner: -
--

CREATE SEQUENCE auth.refresh_tokens_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: refresh_tokens_id_seq; Type: SEQUENCE OWNED BY; Schema: auth; Owner: -
--

ALTER SEQUENCE auth.refresh_tokens_id_seq OWNED BY auth.refresh_tokens.id;


--
-- Name: saml_providers; Type: TABLE; Schema: auth; Owner: -
--

CREATE TABLE auth.saml_providers (
    id uuid NOT NULL,
    sso_provider_id uuid NOT NULL,
    entity_id text NOT NULL,
    metadata_xml text NOT NULL,
    metadata_url text,
    attribute_mapping jsonb,
    created_at timestamp with time zone,
    updated_at timestamp with time zone,
    name_id_format text,
    dedicated_scope boolean,
    CONSTRAINT "entity_id not empty" CHECK ((char_length(entity_id) > 0)),
    CONSTRAINT "metadata_url not empty" CHECK (((metadata_url = NULL::text) OR (char_length(metadata_url) > 0))),
    CONSTRAINT "metadata_xml not empty" CHECK ((char_length(metadata_xml) > 0))
);


--
-- Name: saml_relay_states; Type: TABLE; Schema: auth; Owner: -
--

CREATE TABLE auth.saml_relay_states (
    id uuid NOT NULL,
    sso_provider_id uuid NOT NULL,
    request_id text NOT NULL,
    for_email text,
    redirect_to text,
    created_at timestamp with time zone,
    updated_at timestamp with time zone,
    flow_state_id uuid,
    CONSTRAINT "request_id not empty" CHECK ((char_length(request_id) > 0))
);


--
-- Name: schema_migrations; Type: TABLE; Schema: auth; Owner: -
--

CREATE TABLE auth.schema_migrations (
    version character varying(255) NOT NULL
);


--
-- Name: scim_tokens; Type: TABLE; Schema: auth; Owner: -
--

CREATE TABLE auth.scim_tokens (
    id uuid NOT NULL,
    sso_provider_id uuid NOT NULL,
    token_hash text NOT NULL,
    prefix text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    expires_at timestamp with time zone,
    revoked_at timestamp with time zone,
    last_used_at timestamp with time zone,
    CONSTRAINT scim_tokens_expires_at_future CHECK (((expires_at IS NULL) OR (expires_at > created_at))),
    CONSTRAINT scim_tokens_revoked_after_created CHECK (((revoked_at IS NULL) OR (revoked_at >= created_at))),
    CONSTRAINT scim_tokens_token_hash_check CHECK ((token_hash ~ '^[0-9a-f]{64}$'::text))
);


--
-- Name: scim_users; Type: TABLE; Schema: auth; Owner: -
--

CREATE TABLE auth.scim_users (
    id uuid NOT NULL,
    sso_provider_id uuid NOT NULL,
    user_id uuid,
    resource jsonb NOT NULL,
    user_name text GENERATED ALWAYS AS (lower((resource ->> 'userName'::text))) STORED NOT NULL,
    external_id text GENERATED ALWAYS AS ((resource ->> 'externalId'::text)) STORED,
    active boolean GENERATED ALWAYS AS (COALESCE(((resource ->> 'active'::text))::boolean, true)) STORED NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    deleted_at timestamp with time zone
);


--
-- Name: sessions; Type: TABLE; Schema: auth; Owner: -
--

CREATE TABLE auth.sessions (
    id uuid NOT NULL,
    user_id uuid NOT NULL,
    created_at timestamp with time zone,
    updated_at timestamp with time zone,
    factor_id uuid,
    aal auth.aal_level,
    not_after timestamp with time zone,
    refreshed_at timestamp without time zone,
    user_agent text,
    ip inet,
    tag text,
    oauth_client_id uuid,
    refresh_token_hmac_key text,
    refresh_token_counter bigint,
    scopes text,
    CONSTRAINT sessions_scopes_length CHECK ((char_length(scopes) <= 4096))
);


--
-- Name: sso_domains; Type: TABLE; Schema: auth; Owner: -
--

CREATE TABLE auth.sso_domains (
    id uuid NOT NULL,
    sso_provider_id uuid NOT NULL,
    domain text NOT NULL,
    created_at timestamp with time zone,
    updated_at timestamp with time zone,
    CONSTRAINT "domain not empty" CHECK ((char_length(domain) > 0))
);


--
-- Name: sso_providers; Type: TABLE; Schema: auth; Owner: -
--

CREATE TABLE auth.sso_providers (
    id uuid NOT NULL,
    resource_id text,
    created_at timestamp with time zone,
    updated_at timestamp with time zone,
    disabled boolean,
    CONSTRAINT "resource_id not empty" CHECK (((resource_id = NULL::text) OR (char_length(resource_id) > 0)))
);


--
-- Name: users; Type: TABLE; Schema: auth; Owner: -
--

CREATE TABLE auth.users (
    instance_id uuid,
    id uuid NOT NULL,
    aud character varying(255),
    role character varying(255),
    email character varying(255),
    encrypted_password character varying(255),
    email_confirmed_at timestamp with time zone,
    invited_at timestamp with time zone,
    confirmation_token character varying(255),
    confirmation_sent_at timestamp with time zone,
    recovery_token character varying(255),
    recovery_sent_at timestamp with time zone,
    email_change_token_new character varying(255),
    email_change character varying(255),
    email_change_sent_at timestamp with time zone,
    last_sign_in_at timestamp with time zone,
    raw_app_meta_data jsonb,
    raw_user_meta_data jsonb,
    is_super_admin boolean,
    created_at timestamp with time zone,
    updated_at timestamp with time zone,
    phone text DEFAULT NULL::character varying,
    phone_confirmed_at timestamp with time zone,
    phone_change text DEFAULT ''::character varying,
    phone_change_token character varying(255) DEFAULT ''::character varying,
    phone_change_sent_at timestamp with time zone,
    confirmed_at timestamp with time zone GENERATED ALWAYS AS (LEAST(email_confirmed_at, phone_confirmed_at)) STORED,
    email_change_token_current character varying(255) DEFAULT ''::character varying,
    email_change_confirm_status smallint DEFAULT 0,
    banned_until timestamp with time zone,
    reauthentication_token character varying(255) DEFAULT ''::character varying,
    reauthentication_sent_at timestamp with time zone,
    is_sso_user boolean DEFAULT false NOT NULL,
    deleted_at timestamp with time zone,
    is_anonymous boolean DEFAULT false NOT NULL,
    CONSTRAINT users_email_change_confirm_status_check CHECK (((email_change_confirm_status >= 0) AND (email_change_confirm_status <= 2)))
);


--
-- Name: webauthn_challenges; Type: TABLE; Schema: auth; Owner: -
--

CREATE TABLE auth.webauthn_challenges (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid,
    challenge_type text NOT NULL,
    session_data jsonb NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    expires_at timestamp with time zone NOT NULL,
    CONSTRAINT webauthn_challenges_challenge_type_check CHECK ((challenge_type = ANY (ARRAY['signup'::text, 'registration'::text, 'authentication'::text])))
);


--
-- Name: webauthn_credentials; Type: TABLE; Schema: auth; Owner: -
--

CREATE TABLE auth.webauthn_credentials (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    credential_id bytea NOT NULL,
    public_key bytea NOT NULL,
    attestation_type text DEFAULT ''::text NOT NULL,
    aaguid uuid,
    sign_count bigint DEFAULT 0 NOT NULL,
    transports jsonb DEFAULT '[]'::jsonb NOT NULL,
    backup_eligible boolean DEFAULT false NOT NULL,
    backed_up boolean DEFAULT false NOT NULL,
    friendly_name text DEFAULT ''::text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    last_used_at timestamp with time zone
);


--
-- Name: activity_logs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.activity_logs (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    actor_id uuid,
    actor_email text,
    actor_role public.app_role,
    activity_type public.activity_type NOT NULL,
    action text NOT NULL,
    description text,
    target_type text,
    target_id uuid,
    metadata jsonb DEFAULT '{}'::jsonb,
    created_at timestamp with time zone DEFAULT now(),
    ip_address inet,
    user_agent text
);

ALTER TABLE ONLY public.activity_logs REPLICA IDENTITY FULL;


--
-- Name: announcements; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.announcements (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    title text NOT NULL,
    message text NOT NULL,
    type text DEFAULT 'banner'::text NOT NULL,
    target text DEFAULT 'all'::text NOT NULL,
    target_emails text[],
    is_active boolean DEFAULT true NOT NULL,
    starts_at timestamp with time zone,
    expires_at timestamp with time zone,
    created_by uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: archived_orders; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.archived_orders (
    id uuid NOT NULL,
    user_id uuid NOT NULL,
    user_email text NOT NULL,
    user_name text,
    order_number text NOT NULL,
    product_category text NOT NULL,
    product_name text NOT NULL,
    package_name text NOT NULL,
    quantity numeric NOT NULL,
    price numeric NOT NULL,
    product_details jsonb DEFAULT '{}'::jsonb NOT NULL,
    status text NOT NULL,
    payment_method text DEFAULT 'credit'::text,
    credits_deducted numeric DEFAULT 0,
    metadata jsonb DEFAULT '{}'::jsonb,
    admin_remarks text,
    reviewed_by uuid,
    transaction_id character varying,
    cancellation_reason text,
    failure_reason text,
    created_at timestamp with time zone,
    updated_at timestamp with time zone,
    confirmed_at timestamp with time zone,
    completed_at timestamp with time zone,
    canceled_at timestamp with time zone,
    failed_at timestamp with time zone,
    processing_started_at timestamp with time zone,
    archived_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: backup_codes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.backup_codes (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    code_hash text NOT NULL,
    used_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: banner_slides; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.banner_slides (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    image_url text NOT NULL,
    title text,
    subtitle text,
    cta_text text,
    display_order integer DEFAULT 1 NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);

ALTER TABLE ONLY public.banner_slides REPLICA IDENTITY FULL;


--
-- Name: billing_info; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.billing_info (
    user_id uuid NOT NULL,
    full_name text,
    company text,
    address text,
    city text,
    postal_code text,
    country text,
    tax_id text,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: cleanup_logs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.cleanup_logs (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    cleanup_type text NOT NULL,
    records_affected integer DEFAULT 0,
    details text,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: cleanup_settings; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.cleanup_settings (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    setting_key text NOT NULL,
    setting_value integer DEFAULT 30 NOT NULL,
    description text,
    is_enabled boolean DEFAULT true,
    last_run_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: coupon_rules; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.coupon_rules (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    description text,
    rule_type text DEFAULT 'auto_generate'::text NOT NULL,
    conditions jsonb DEFAULT '{}'::jsonb NOT NULL,
    discount_type text DEFAULT 'percent'::text NOT NULL,
    discount_value numeric DEFAULT 0 NOT NULL,
    max_discount_amount numeric,
    max_uses_per_user integer DEFAULT 1,
    max_total_uses integer,
    total_used integer DEFAULT 0,
    coupon_code text,
    applicable_products text[],
    applicable_categories text[],
    starts_at timestamp with time zone,
    expires_at timestamp with time zone,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: coupons; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.coupons (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    code text NOT NULL,
    discount_percent numeric NOT NULL,
    source text DEFAULT 'milestone'::text NOT NULL,
    source_id uuid,
    is_used boolean DEFAULT false NOT NULL,
    used_at timestamp with time zone,
    used_on_order_id uuid,
    expires_at timestamp with time zone NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    discount_type text DEFAULT 'percent'::text NOT NULL,
    discount_value numeric DEFAULT 0 NOT NULL,
    max_uses integer DEFAULT 1 NOT NULL,
    use_count integer DEFAULT 0 NOT NULL,
    min_order_amount numeric DEFAULT 0 NOT NULL,
    max_discount_amount numeric,
    applicable_products text[],
    applicable_categories text[]
);


--
-- Name: developer_maintenance_log; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.developer_maintenance_log (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    month text NOT NULL,
    feature_area text NOT NULL,
    description text NOT NULL,
    hours_spent numeric DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: developer_service_pricing; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.developer_service_pricing (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    service_name text NOT NULL,
    description text,
    monthly_price numeric DEFAULT 0 NOT NULL,
    currency text DEFAULT 'NPR'::text NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    billing_start_date date DEFAULT CURRENT_DATE NOT NULL,
    category text DEFAULT 'maintenance'::text NOT NULL,
    display_order integer DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: dynamic_products; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.dynamic_products (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    title text NOT NULL,
    description text,
    image_url text,
    link text,
    category_id uuid,
    price numeric DEFAULT 0,
    discount_price numeric,
    features jsonb DEFAULT '[]'::jsonb,
    tags text[] DEFAULT '{}'::text[],
    plans jsonb DEFAULT '[]'::jsonb,
    display_order integer DEFAULT 0 NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    offer_id uuid,
    offer_badge_text text,
    offer_badge_color text
);


--
-- Name: feature_flags; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.feature_flags (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    feature_key text NOT NULL,
    feature_name text NOT NULL,
    description text,
    is_enabled boolean DEFAULT true NOT NULL,
    category text DEFAULT 'api_service'::text NOT NULL,
    monthly_cost_note text,
    depends_on text,
    disabled_message text DEFAULT 'This feature is currently unavailable.'::text,
    updated_by uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: game_page_descriptions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.game_page_descriptions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    page_slug text NOT NULL,
    title text,
    description text DEFAULT ''::text NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: game_product_prices; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.game_product_prices (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    game text NOT NULL,
    package_id text NOT NULL,
    package_name text NOT NULL,
    package_type text NOT NULL,
    quantity integer NOT NULL,
    price numeric NOT NULL,
    currency text DEFAULT '₹'::text,
    is_active boolean DEFAULT true,
    display_order integer DEFAULT 0,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    is_api_product boolean DEFAULT false
);

ALTER TABLE ONLY public.game_product_prices REPLICA IDENTITY FULL;


--
-- Name: login_history; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.login_history (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    session_id text,
    device text,
    browser text,
    os text,
    user_agent text,
    method text,
    is_new_device boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: mlbb_fulfillment_mode; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.mlbb_fulfillment_mode (
    id integer DEFAULT 1 NOT NULL,
    auto_enabled boolean DEFAULT false NOT NULL,
    updated_by uuid,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT mlbb_fulfillment_mode_id_check CHECK ((id = 1))
);


--
-- Name: notifications; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.notifications (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    title text NOT NULL,
    message text NOT NULL,
    image_url text,
    target_type public.notification_target_type DEFAULT 'all'::public.notification_target_type NOT NULL,
    target_emails text[],
    created_by uuid,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    notification_type text DEFAULT 'admin'::text NOT NULL
);


--
-- Name: offers; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.offers (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    title text NOT NULL,
    subtitle text,
    description text,
    image_url text,
    offer_type text DEFAULT 'flash_sale'::text NOT NULL,
    timer_enabled boolean DEFAULT false NOT NULL,
    timer_type text DEFAULT 'none'::text,
    timer_end_date timestamp with time zone,
    product_link text,
    custom_icon_url text,
    display_order integer DEFAULT 0 NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    show_on_homepage boolean DEFAULT true NOT NULL,
    show_on_product_page boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    design_template text DEFAULT 'badge'::text NOT NULL,
    badge_text text,
    badge_color text DEFAULT '#ef4444'::text,
    badge_text_color text DEFAULT '#ffffff'::text,
    animation_type text DEFAULT 'none'::text,
    seasonal_theme text,
    background_gradient text,
    timer_start_date timestamp with time zone
);


--
-- Name: payment_events; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.payment_events (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    payment_order_id text NOT NULL,
    user_id uuid,
    source text NOT NULL,
    event_type text NOT NULL,
    status_before text,
    status_after text,
    http_status integer,
    error_code text,
    error_message text,
    request jsonb,
    response jsonb,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: payment_health_checks; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.payment_health_checks (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    run_id uuid,
    source text DEFAULT 'manual'::text NOT NULL,
    method text NOT NULL,
    check_name text NOT NULL,
    product_category text,
    package_name text,
    ok boolean NOT NULL,
    error_message text,
    reason text,
    details jsonb,
    duration_ms integer,
    checked_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: payment_incidents; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.payment_incidents (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    kind text NOT NULL,
    ref text NOT NULL,
    method text,
    product_category text,
    package_name text,
    reason text,
    error_class text,
    error_message text,
    status text DEFAULT 'open'::text NOT NULL,
    attempts integer DEFAULT 0 NOT NULL,
    next_retry_at timestamp with time zone,
    actions jsonb DEFAULT '[]'::jsonb NOT NULL,
    verified boolean,
    first_seen_at timestamp with time zone DEFAULT now() NOT NULL,
    last_seen_at timestamp with time zone DEFAULT now() NOT NULL,
    resolved_at timestamp with time zone
);


--
-- Name: payment_method_status; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.payment_method_status (
    method text NOT NULL,
    enabled boolean DEFAULT true NOT NULL,
    reason text,
    message text,
    changed_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: payment_page_settings; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.payment_page_settings (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    business_name text DEFAULT 'Baba Gaming'::text NOT NULL,
    header_text text DEFAULT 'Secure payment'::text,
    logo_url text,
    primary_color text DEFAULT '#26F7FD'::text NOT NULL,
    theme text DEFAULT 'dark'::text NOT NULL,
    qr_size text DEFAULT 'medium'::text NOT NULL,
    show_qr_download boolean DEFAULT true NOT NULL,
    qr_download_text text DEFAULT 'Download QR'::text NOT NULL,
    qr_heading text DEFAULT 'Scan to pay'::text NOT NULL,
    qr_description text DEFAULT 'Open any payment app and scan this QR code.'::text NOT NULL,
    amount_label text DEFAULT 'Amount to pay'::text NOT NULL,
    order_label text DEFAULT 'Order ID'::text NOT NULL,
    show_remarks boolean DEFAULT true NOT NULL,
    button_style text DEFAULT 'gradient'::text NOT NULL,
    page_style text DEFAULT 'card'::text NOT NULL,
    waiting_message jsonb DEFAULT '{"title": "Waiting for payment", "button": "I have paid", "description": "Please scan the QR code to continue."}'::jsonb NOT NULL,
    scanned_message jsonb DEFAULT '{"title": "QR scanned", "button": "Checking...", "description": "Confirm the payment in your app."}'::jsonb NOT NULL,
    success_message jsonb DEFAULT '{"title": "Payment successful", "button": "Continue", "description": "Your payment has been confirmed."}'::jsonb NOT NULL,
    failed_message jsonb DEFAULT '{"title": "Payment failed", "button": "Try again", "description": "The payment was not completed. Please try again."}'::jsonb NOT NULL,
    instructions jsonb DEFAULT '[]'::jsonb NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: payment_recovery_leases; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.payment_recovery_leases (
    name text NOT NULL,
    owner uuid NOT NULL,
    expires_at timestamp with time zone NOT NULL
);


--
-- Name: payment_settlements; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.payment_settlements (
    provider text NOT NULL,
    reference text NOT NULL,
    order_id text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: payment_transactions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.payment_transactions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    user_email text NOT NULL,
    identifier text NOT NULL,
    api_transaction_id text,
    amount numeric NOT NULL,
    credits numeric NOT NULL,
    currency text DEFAULT 'NPR'::text,
    status text DEFAULT 'initiated'::text,
    payment_gateway text,
    api_response jsonb,
    redirect_url text,
    created_at timestamp with time zone DEFAULT now(),
    completed_at timestamp with time zone,
    updated_at timestamp with time zone DEFAULT now(),
    metadata jsonb DEFAULT '{}'::jsonb,
    qr_data text,
    qr_image text,
    qr_scanned boolean DEFAULT false NOT NULL,
    expires_at timestamp with time zone,
    remarks text,
    CONSTRAINT payment_transactions_status_check CHECK ((status = ANY (ARRAY['initiated'::text, 'pending'::text, 'completed'::text, 'failed'::text, 'cancelled'::text])))
);


--
-- Name: payments; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.payments (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid,
    order_id text NOT NULL,
    purpose text DEFAULT 'topup'::text NOT NULL,
    product_id text,
    product_name text,
    amount numeric(12,2) NOT NULL,
    remarks text,
    payment_status text DEFAULT 'PENDING'::text NOT NULL,
    provider_payment_status integer DEFAULT 0 NOT NULL,
    qr_scanned boolean DEFAULT false NOT NULL,
    qr_scanned_at timestamp with time zone,
    credited boolean DEFAULT false NOT NULL,
    provider_reference text,
    qr_payload text,
    payment_url text,
    payment_response jsonb,
    failure_reason text,
    expires_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    completed_at timestamp with time zone,
    error_code text,
    error_message text,
    http_status integer,
    attempt_count integer DEFAULT 0 NOT NULL,
    verification_status text DEFAULT 'unverified'::text NOT NULL,
    callback_count integer DEFAULT 0 NOT NULL,
    last_callback_payload jsonb,
    last_callback_at timestamp with time zone,
    last_checked_at timestamp with time zone,
    request_metadata jsonb,
    order_status text,
    CONSTRAINT payments_amount_check CHECK ((amount > (0)::numeric)),
    CONSTRAINT payments_purpose_check CHECK ((purpose = ANY (ARRAY['topup'::text, 'product'::text, 'mlbb'::text]))),
    CONSTRAINT payments_status_check CHECK ((payment_status = ANY (ARRAY['PENDING'::text, 'SCANNED'::text, 'SUCCESS'::text, 'FAILED'::text])))
);


--
-- Name: payout_methods; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.payout_methods (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    kind text NOT NULL,
    label text NOT NULL,
    account_name text NOT NULL,
    masked_number text NOT NULL,
    is_default boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT payout_methods_account_name_check CHECK (((char_length(account_name) >= 1) AND (char_length(account_name) <= 80))),
    CONSTRAINT payout_methods_kind_check CHECK ((kind = ANY (ARRAY['esewa'::text, 'khalti'::text, 'imepay'::text, 'bank'::text, 'fonepay'::text]))),
    CONSTRAINT payout_methods_label_check CHECK (((char_length(label) >= 1) AND (char_length(label) <= 60))),
    CONSTRAINT payout_methods_masked_number_check CHECK (((char_length(masked_number) >= 2) AND (char_length(masked_number) <= 40)))
);


--
-- Name: platform_revenue; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.platform_revenue (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    source text NOT NULL,
    tournament_id uuid,
    user_id uuid,
    amount numeric NOT NULL,
    metadata jsonb DEFAULT '{}'::jsonb,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT platform_revenue_source_check CHECK ((source = ANY (ARRAY['commission'::text, 'host_fee'::text, 'withdrawal_fee'::text, 'boost'::text])))
);


--
-- Name: product_categories; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.product_categories (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    slug text NOT NULL,
    display_order integer DEFAULT 0 NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: products; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.products (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    product_id text NOT NULL,
    name text NOT NULL,
    category public.product_category NOT NULL,
    description text,
    price numeric NOT NULL,
    original_price numeric,
    quantity integer,
    stock_status text DEFAULT 'in_stock'::text,
    image_url text,
    is_active boolean DEFAULT true,
    metadata jsonb DEFAULT '{}'::jsonb,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    created_by uuid,
    CONSTRAINT products_stock_status_check CHECK ((stock_status = ANY (ARRAY['in_stock'::text, 'out_of_stock'::text, 'coming_soon'::text])))
);


--
-- Name: profiles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.profiles (
    id uuid NOT NULL,
    email text NOT NULL,
    username text,
    full_name text,
    avatar_url text,
    balance numeric(10,2) DEFAULT 0 NOT NULL,
    provider text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    referral_code text,
    referred_by uuid,
    winnings_balance numeric DEFAULT 0 NOT NULL,
    held_balance numeric DEFAULT 0 NOT NULL,
    bio text,
    phone text,
    date_of_birth date,
    gender text,
    country text,
    city text,
    social_links jsonb DEFAULT '{}'::jsonb NOT NULL,
    preferences jsonb DEFAULT '{}'::jsonb NOT NULL,
    privacy jsonb DEFAULT '{}'::jsonb NOT NULL,
    notification_prefs jsonb DEFAULT '{}'::jsonb NOT NULL,
    is_public boolean DEFAULT false NOT NULL,
    deactivated_at timestamp with time zone,
    username_changed_at timestamp with time zone,
    secondary_email text,
    low_balance_alert numeric
);

ALTER TABLE ONLY public.profiles REPLICA IDENTITY FULL;


--
-- Name: push_subscriptions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.push_subscriptions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    endpoint text NOT NULL,
    p256dh text NOT NULL,
    auth text NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);


--
-- Name: referral_settings; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.referral_settings (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    is_enabled boolean DEFAULT true NOT NULL,
    referrer_discount_percent numeric DEFAULT 5 NOT NULL,
    referee_discount_percent numeric DEFAULT 5 NOT NULL,
    referrer_coupon_validity_days integer DEFAULT 30 NOT NULL,
    referee_coupon_validity_days integer DEFAULT 30 NOT NULL,
    min_order_amount numeric DEFAULT 0 NOT NULL,
    reward_after text DEFAULT 'first_order'::text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: referrals; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.referrals (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    referrer_id uuid NOT NULL,
    referee_id uuid NOT NULL,
    status text DEFAULT 'pending'::text NOT NULL,
    rewarded boolean DEFAULT false NOT NULL,
    rewarded_at timestamp with time zone,
    referee_first_order_id uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: reward_milestones; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.reward_milestones (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    order_count integer NOT NULL,
    discount_percent numeric DEFAULT 10 NOT NULL,
    coupon_validity_days integer DEFAULT 30 NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    description text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: role_permissions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.role_permissions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    role public.app_role NOT NULL,
    permission text NOT NULL,
    description text,
    created_at timestamp with time zone DEFAULT now()
);


--
-- Name: security_flags; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.security_flags (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    flag text NOT NULL,
    ref text NOT NULL,
    user_id uuid,
    details jsonb,
    held boolean DEFAULT false NOT NULL,
    reviewed boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: subscriptions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.subscriptions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    product_category text NOT NULL,
    product_name text NOT NULL,
    package_name text NOT NULL,
    price numeric NOT NULL,
    frequency text DEFAULT 'weekly'::text NOT NULL,
    next_run_at timestamp with time zone,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: support_tickets; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.support_tickets (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    subject text NOT NULL,
    description text NOT NULL,
    status text DEFAULT 'open'::text NOT NULL,
    priority text DEFAULT 'medium'::text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    closed_at timestamp with time zone
);


--
-- Name: system_daily_reports; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.system_daily_reports (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    report_date date NOT NULL,
    total_orders integer DEFAULT 0,
    total_revenue numeric DEFAULT 0,
    total_credit_requests integer DEFAULT 0,
    total_chatbot_interactions integer DEFAULT 0,
    pending_orders integer DEFAULT 0,
    failed_orders integer DEFAULT 0,
    active_users integer DEFAULT 0,
    database_stats jsonb DEFAULT '{}'::jsonb,
    created_at timestamp with time zone DEFAULT now()
);


--
-- Name: system_settings; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.system_settings (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    setting_key text NOT NULL,
    setting_value text NOT NULL,
    description text,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);


--
-- Name: ticket_messages; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.ticket_messages (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    ticket_id uuid NOT NULL,
    sender_id uuid NOT NULL,
    sender_role text DEFAULT 'user'::text NOT NULL,
    message text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: ug_admin_products; Type: VIEW; Schema: public; Owner: -
--

CREATE VIEW public.ug_admin_products WITH (security_invoker='true') AS
 SELECT p.product_id,
    p.name,
    p.diamonds,
    p.cost_price,
    p.currency,
    p.provider_status,
    p.enabled,
    p.pricing_mode,
    p.markup_percent,
    p.markup_fixed,
    p.custom_price,
    p.sort_order,
    p.last_seen_at,
    p.updated_at,
    e.mode AS effective_mode,
    e.markup_percent AS effective_markup_percent,
    e.markup_fixed AS effective_markup_fixed,
    e.sell_price,
    (e.sell_price - p.cost_price) AS profit,
        CASE
            WHEN (e.sell_price > (0)::numeric) THEN round((((e.sell_price - p.cost_price) / e.sell_price) * (100)::numeric), 2)
            ELSE (0)::numeric
        END AS profit_percent
   FROM ((public.ug_products p
     CROSS JOIN public.ug_pricing_settings s)
     CROSS JOIN LATERAL public.ug_effective_price(p.*, s.*) e(mode, markup_percent, markup_fixed, sell_price));


--
-- Name: ug_coupons; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.ug_coupons (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    code text NOT NULL,
    description text,
    discount_type text NOT NULL,
    discount_value numeric(12,2) NOT NULL,
    min_order numeric(12,2) DEFAULT 0 NOT NULL,
    max_discount numeric(12,2),
    usage_limit integer,
    per_user_limit integer,
    starts_at timestamp with time zone,
    expires_at timestamp with time zone,
    active boolean DEFAULT true NOT NULL,
    product_ids text[],
    allow_loss boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT ug_coupons_check CHECK (((discount_type <> 'percent'::text) OR (discount_value <= (100)::numeric))),
    CONSTRAINT ug_coupons_code_check CHECK ((code ~ '^[A-Z0-9_-]{3,30}$'::text)),
    CONSTRAINT ug_coupons_discount_type_check CHECK ((discount_type = ANY (ARRAY['percent'::text, 'fixed'::text]))),
    CONSTRAINT ug_coupons_discount_value_check CHECK ((discount_value > (0)::numeric))
);


--
-- Name: ug_coupon_stats; Type: VIEW; Schema: public; Owner: -
--

CREATE VIEW public.ug_coupon_stats WITH (security_invoker='on') AS
 SELECT c.id,
    c.code,
    c.description,
    c.discount_type,
    c.discount_value,
    c.min_order,
    c.max_discount,
    c.usage_limit,
    c.per_user_limit,
    c.starts_at,
    c.expires_at,
    c.active,
    c.product_ids,
    c.allow_loss,
    c.created_at,
    c.updated_at,
    COALESCE(u.used, (0)::bigint) AS used_count,
    COALESCE(u.discount_total, (0)::numeric) AS discount_total,
        CASE
            WHEN (c.usage_limit IS NULL) THEN NULL::bigint
            ELSE GREATEST((c.usage_limit - COALESCE(u.used, (0)::bigint)), (0)::bigint)
        END AS remaining
   FROM (public.ug_coupons c
     LEFT JOIN ( SELECT ug_mlbb_orders.coupon_id,
            count(*) AS used,
            sum(ug_mlbb_orders.coupon_discount) AS discount_total
           FROM public.ug_mlbb_orders
          WHERE ((ug_mlbb_orders.coupon_id IS NOT NULL) AND (ug_mlbb_orders.status <> ALL (ARRAY['cancelled'::text, 'failed'::text, 'refunded'::text])) AND (NOT ug_mlbb_orders.customer_refunded))
          GROUP BY ug_mlbb_orders.coupon_id) u ON ((u.coupon_id = c.id)));


--
-- Name: ug_mlbb_manual_actions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.ug_mlbb_manual_actions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    order_id uuid NOT NULL,
    admin_id uuid NOT NULL,
    admin_email text,
    action text NOT NULL,
    previous_status text NOT NULL,
    new_status text NOT NULL,
    reason text NOT NULL,
    provider_reference text,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: ug_public_products; Type: VIEW; Schema: public; Owner: -
--

CREATE VIEW public.ug_public_products WITH (security_invoker='false') AS
 SELECT p.product_id,
    p.name,
    p.diamonds,
    p.currency,
    e.sell_price AS price,
    p.sort_order
   FROM ((public.ug_products p
     CROSS JOIN public.ug_pricing_settings s)
     CROSS JOIN LATERAL public.ug_effective_price(p.*, s.*) e(mode, markup_percent, markup_fixed, sell_price))
  WHERE (p.enabled AND (p.provider_status = 'active'::text));


--
-- Name: user_notifications; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.user_notifications (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    notification_id uuid NOT NULL,
    user_id uuid NOT NULL,
    is_read boolean DEFAULT false NOT NULL,
    read_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: user_roles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.user_roles (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    role public.app_role DEFAULT 'user'::public.app_role NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    created_by uuid
);


--
-- Name: voucher_codes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.voucher_codes (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    product_name text NOT NULL,
    game text NOT NULL,
    package_id text,
    code text NOT NULL,
    status text DEFAULT 'available'::text NOT NULL,
    order_id uuid,
    added_at timestamp with time zone DEFAULT now() NOT NULL,
    used_at timestamp with time zone,
    CONSTRAINT voucher_codes_status_check CHECK ((status = ANY (ARRAY['available'::text, 'used'::text])))
);


--
-- Name: wallet_activity_logs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.wallet_activity_logs (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    order_id uuid,
    liana_order_id uuid,
    order_number text,
    action text NOT NULL,
    coins_used numeric DEFAULT 0,
    balance_before numeric,
    balance_after numeric,
    api_status text,
    api_response jsonb,
    error_message text,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: wallet_pins; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.wallet_pins (
    user_id uuid NOT NULL,
    pin_hash text NOT NULL,
    failed_attempts integer DEFAULT 0 NOT NULL,
    locked_until timestamp with time zone,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: wishlists; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.wishlists (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    product_id text NOT NULL,
    product_name text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: messages; Type: TABLE; Schema: realtime; Owner: -
--

CREATE TABLE realtime.messages (
    topic text NOT NULL,
    extension text NOT NULL,
    payload jsonb,
    event text,
    private boolean DEFAULT false,
    updated_at timestamp without time zone DEFAULT timezone('utc'::text, clock_timestamp()) NOT NULL,
    inserted_at timestamp without time zone DEFAULT timezone('utc'::text, clock_timestamp()) NOT NULL,
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    binary_payload bytea,
    skip_broadcast boolean DEFAULT false NOT NULL,
    expires_at timestamp without time zone
)
PARTITION BY RANGE (inserted_at);


--
-- Name: messages_2026_11_18; Type: TABLE; Schema: realtime; Owner: -
--

CREATE TABLE realtime.messages_2026_11_18 (
    topic text NOT NULL,
    extension text NOT NULL,
    payload jsonb,
    event text,
    private boolean DEFAULT false,
    updated_at timestamp without time zone DEFAULT timezone('utc'::text, clock_timestamp()) NOT NULL,
    inserted_at timestamp without time zone DEFAULT timezone('utc'::text, clock_timestamp()) NOT NULL,
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    binary_payload bytea,
    skip_broadcast boolean DEFAULT false NOT NULL,
    expires_at timestamp without time zone,
    CONSTRAINT messages_payload_exclusive CHECK (((payload IS NULL) OR (binary_payload IS NULL)))
);


--
-- Name: messages_2026_11_19; Type: TABLE; Schema: realtime; Owner: -
--

CREATE TABLE realtime.messages_2026_11_19 (
    topic text NOT NULL,
    extension text NOT NULL,
    payload jsonb,
    event text,
    private boolean DEFAULT false,
    updated_at timestamp without time zone DEFAULT timezone('utc'::text, clock_timestamp()) NOT NULL,
    inserted_at timestamp without time zone DEFAULT timezone('utc'::text, clock_timestamp()) NOT NULL,
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    binary_payload bytea,
    skip_broadcast boolean DEFAULT false NOT NULL,
    expires_at timestamp without time zone,
    CONSTRAINT messages_payload_exclusive CHECK (((payload IS NULL) OR (binary_payload IS NULL)))
);


--
-- Name: messages_2026_11_20; Type: TABLE; Schema: realtime; Owner: -
--

CREATE TABLE realtime.messages_2026_11_20 (
    topic text NOT NULL,
    extension text NOT NULL,
    payload jsonb,
    event text,
    private boolean DEFAULT false,
    updated_at timestamp without time zone DEFAULT timezone('utc'::text, clock_timestamp()) NOT NULL,
    inserted_at timestamp without time zone DEFAULT timezone('utc'::text, clock_timestamp()) NOT NULL,
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    binary_payload bytea,
    skip_broadcast boolean DEFAULT false NOT NULL,
    expires_at timestamp without time zone,
    CONSTRAINT messages_payload_exclusive CHECK (((payload IS NULL) OR (binary_payload IS NULL)))
);


--
-- Name: messages_2026_11_21; Type: TABLE; Schema: realtime; Owner: -
--

CREATE TABLE realtime.messages_2026_11_21 (
    topic text NOT NULL,
    extension text NOT NULL,
    payload jsonb,
    event text,
    private boolean DEFAULT false,
    updated_at timestamp without time zone DEFAULT timezone('utc'::text, clock_timestamp()) NOT NULL,
    inserted_at timestamp without time zone DEFAULT timezone('utc'::text, clock_timestamp()) NOT NULL,
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    binary_payload bytea,
    skip_broadcast boolean DEFAULT false NOT NULL,
    expires_at timestamp without time zone,
    CONSTRAINT messages_payload_exclusive CHECK (((payload IS NULL) OR (binary_payload IS NULL)))
);


--
-- Name: messages_2026_11_22; Type: TABLE; Schema: realtime; Owner: -
--

CREATE TABLE realtime.messages_2026_11_22 (
    topic text NOT NULL,
    extension text NOT NULL,
    payload jsonb,
    event text,
    private boolean DEFAULT false,
    updated_at timestamp without time zone DEFAULT timezone('utc'::text, clock_timestamp()) NOT NULL,
    inserted_at timestamp without time zone DEFAULT timezone('utc'::text, clock_timestamp()) NOT NULL,
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    binary_payload bytea,
    skip_broadcast boolean DEFAULT false NOT NULL,
    expires_at timestamp without time zone,
    CONSTRAINT messages_payload_exclusive CHECK (((payload IS NULL) OR (binary_payload IS NULL)))
);


--
-- Name: messages_2026_11_23; Type: TABLE; Schema: realtime; Owner: -
--

CREATE TABLE realtime.messages_2026_11_23 (
    topic text NOT NULL,
    extension text NOT NULL,
    payload jsonb,
    event text,
    private boolean DEFAULT false,
    updated_at timestamp without time zone DEFAULT timezone('utc'::text, clock_timestamp()) NOT NULL,
    inserted_at timestamp without time zone DEFAULT timezone('utc'::text, clock_timestamp()) NOT NULL,
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    binary_payload bytea,
    skip_broadcast boolean DEFAULT false NOT NULL,
    expires_at timestamp without time zone,
    CONSTRAINT messages_payload_exclusive CHECK (((payload IS NULL) OR (binary_payload IS NULL)))
);


--
-- Name: messages_2026_11_24; Type: TABLE; Schema: realtime; Owner: -
--

CREATE TABLE realtime.messages_2026_11_24 (
    topic text NOT NULL,
    extension text NOT NULL,
    payload jsonb,
    event text,
    private boolean DEFAULT false,
    updated_at timestamp without time zone DEFAULT timezone('utc'::text, clock_timestamp()) NOT NULL,
    inserted_at timestamp without time zone DEFAULT timezone('utc'::text, clock_timestamp()) NOT NULL,
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    binary_payload bytea,
    skip_broadcast boolean DEFAULT false NOT NULL,
    expires_at timestamp without time zone,
    CONSTRAINT messages_payload_exclusive CHECK (((payload IS NULL) OR (binary_payload IS NULL)))
);


--
-- Name: schema_migrations; Type: TABLE; Schema: realtime; Owner: -
--

CREATE TABLE realtime.schema_migrations (
    version bigint NOT NULL,
    inserted_at timestamp(0) without time zone
);


--
-- Name: subscription; Type: TABLE; Schema: realtime; Owner: -
--

CREATE TABLE realtime.subscription (
    id bigint NOT NULL,
    subscription_id uuid NOT NULL,
    entity regclass NOT NULL,
    filters realtime.user_defined_filter[] DEFAULT '{}'::realtime.user_defined_filter[] NOT NULL,
    claims jsonb NOT NULL,
    claims_role regrole GENERATED ALWAYS AS (realtime.to_regrole((claims ->> 'role'::text))) STORED NOT NULL,
    created_at timestamp without time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
    action_filter text DEFAULT '*'::text,
    selected_columns text[],
    CONSTRAINT subscription_action_filter_check CHECK ((action_filter = ANY (ARRAY['*'::text, 'INSERT'::text, 'UPDATE'::text, 'DELETE'::text])))
);


--
-- Name: subscription_id_seq; Type: SEQUENCE; Schema: realtime; Owner: -
--

ALTER TABLE realtime.subscription ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME realtime.subscription_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: bucket_lifecycle_states; Type: TABLE; Schema: storage; Owner: -
--

CREATE TABLE storage.bucket_lifecycle_states (
    bucket_id text NOT NULL,
    generation uuid,
    next_run_at timestamp with time zone,
    claim_id uuid,
    claim_until timestamp with time zone,
    continuation jsonb,
    last_started_at timestamp with time zone,
    last_completed_at timestamp with time zone,
    last_success_at timestamp with time zone,
    last_result jsonb,
    failure_count integer DEFAULT 0 NOT NULL,
    last_error jsonb,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT bucket_lifecycle_continuation_object_check CHECK (((continuation IS NULL) OR (jsonb_typeof(continuation) = 'object'::text))),
    CONSTRAINT bucket_lifecycle_failure_count_check CHECK ((failure_count >= 0)),
    CONSTRAINT bucket_lifecycle_last_result_object_check CHECK (((last_result IS NULL) OR (jsonb_typeof(last_result) = 'object'::text))),
    CONSTRAINT bucket_lifecycle_recovery_due_check CHECK (((next_run_at IS NOT NULL) OR (NOT jsonb_path_exists(COALESCE(continuation, '{}'::jsonb), '$."batch"."inFlight"'::jsonpath))))
);


--
-- Name: buckets; Type: TABLE; Schema: storage; Owner: -
--

CREATE TABLE storage.buckets (
    id text NOT NULL,
    name text NOT NULL,
    owner uuid,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    public boolean DEFAULT false,
    avif_autodetection boolean DEFAULT false,
    file_size_limit bigint,
    allowed_mime_types text[],
    owner_id text,
    type storage.buckettype DEFAULT 'STANDARD'::storage.buckettype NOT NULL,
    versioning_status text DEFAULT 'DISABLED'::text NOT NULL,
    lifecycle_configuration jsonb,
    lifecycle_configuration_generation uuid,
    CONSTRAINT buckets_lifecycle_configuration_pair_check CHECK (((lifecycle_configuration IS NULL) = (lifecycle_configuration_generation IS NULL))),
    CONSTRAINT buckets_lifecycle_configuration_shape_check CHECK (((lifecycle_configuration IS NULL) OR ((jsonb_typeof(lifecycle_configuration) = 'object'::text) AND (lifecycle_configuration ? 'rules'::text) AND
CASE
    WHEN (jsonb_typeof((lifecycle_configuration -> 'rules'::text)) = 'array'::text) THEN ((jsonb_array_length((lifecycle_configuration -> 'rules'::text)) >= 1) AND (jsonb_array_length((lifecycle_configuration -> 'rules'::text)) <= 1000))
    ELSE false
END))),
    CONSTRAINT buckets_lifecycle_configuration_standard_only_check CHECK (((type = 'STANDARD'::storage.buckettype) OR ((lifecycle_configuration IS NULL) AND (lifecycle_configuration_generation IS NULL)))),
    CONSTRAINT buckets_versioning_standard_only_check CHECK (((type = 'STANDARD'::storage.buckettype) OR (versioning_status = 'DISABLED'::text))),
    CONSTRAINT buckets_versioning_status_check CHECK ((versioning_status = ANY (ARRAY['DISABLED'::text, 'ENABLED'::text, 'SUSPENDED'::text])))
);


--
-- Name: buckets_analytics; Type: TABLE; Schema: storage; Owner: -
--

CREATE TABLE storage.buckets_analytics (
    name text NOT NULL,
    type storage.buckettype DEFAULT 'ANALYTICS'::storage.buckettype NOT NULL,
    format text DEFAULT 'ICEBERG'::text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    deleted_at timestamp with time zone
);


--
-- Name: buckets_vectors; Type: TABLE; Schema: storage; Owner: -
--

CREATE TABLE storage.buckets_vectors (
    id text NOT NULL,
    type storage.buckettype DEFAULT 'VECTOR'::storage.buckettype NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: lifecycle_abandoned_artifacts; Type: TABLE; Schema: storage; Owner: -
--

CREATE TABLE storage.lifecycle_abandoned_artifacts (
    bucket_id text NOT NULL,
    key text NOT NULL,
    name text NOT NULL,
    version text,
    attempted_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: migrations; Type: TABLE; Schema: storage; Owner: -
--

CREATE TABLE storage.migrations (
    id integer NOT NULL,
    name character varying(100) NOT NULL,
    hash character varying(40) NOT NULL,
    executed_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


--
-- Name: objects; Type: TABLE; Schema: storage; Owner: -
--

CREATE TABLE storage.objects (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    bucket_id text,
    name text,
    owner uuid,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    last_accessed_at timestamp with time zone DEFAULT now(),
    metadata jsonb,
    path_tokens text[] GENERATED ALWAYS AS (string_to_array(name, '/'::text)) STORED,
    version text,
    owner_id text,
    user_metadata jsonb,
    archived_at timestamp with time zone,
    is_delete_marker boolean DEFAULT false NOT NULL,
    is_versioned boolean DEFAULT false NOT NULL
);


--
-- Name: s3_multipart_uploads; Type: TABLE; Schema: storage; Owner: -
--

CREATE TABLE storage.s3_multipart_uploads (
    id text NOT NULL,
    in_progress_size bigint DEFAULT 0 NOT NULL,
    upload_signature text NOT NULL,
    bucket_id text NOT NULL,
    key text NOT NULL COLLATE pg_catalog."C",
    version text NOT NULL,
    owner_id text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    user_metadata jsonb,
    metadata jsonb
);


--
-- Name: s3_multipart_uploads_parts; Type: TABLE; Schema: storage; Owner: -
--

CREATE TABLE storage.s3_multipart_uploads_parts (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    upload_id text NOT NULL,
    size bigint DEFAULT 0 NOT NULL,
    part_number integer NOT NULL,
    bucket_id text NOT NULL,
    key text NOT NULL COLLATE pg_catalog."C",
    etag text NOT NULL,
    owner_id text,
    version text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: vector_indexes; Type: TABLE; Schema: storage; Owner: -
--

CREATE TABLE storage.vector_indexes (
    id text DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL COLLATE pg_catalog."C",
    bucket_id text NOT NULL,
    data_type text NOT NULL,
    dimension integer NOT NULL,
    distance_metric text NOT NULL,
    metadata_configuration jsonb,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: schema_migrations; Type: TABLE; Schema: supabase_migrations; Owner: -
--

CREATE TABLE supabase_migrations.schema_migrations (
    version text NOT NULL,
    statements text[],
    name text,
    created_by text,
    idempotency_key text,
    rollback text[]
);


--
-- Name: messages_2026_11_18; Type: TABLE ATTACH; Schema: realtime; Owner: -
--

ALTER TABLE ONLY realtime.messages ATTACH PARTITION realtime.messages_2026_11_18 FOR VALUES FROM ('2026-11-18 00:00:00') TO ('2026-11-19 00:00:00');


--
-- Name: messages_2026_11_19; Type: TABLE ATTACH; Schema: realtime; Owner: -
--

ALTER TABLE ONLY realtime.messages ATTACH PARTITION realtime.messages_2026_11_19 FOR VALUES FROM ('2026-11-19 00:00:00') TO ('2026-11-20 00:00:00');


--
-- Name: messages_2026_11_20; Type: TABLE ATTACH; Schema: realtime; Owner: -
--

ALTER TABLE ONLY realtime.messages ATTACH PARTITION realtime.messages_2026_11_20 FOR VALUES FROM ('2026-11-20 00:00:00') TO ('2026-11-21 00:00:00');


--
-- Name: messages_2026_11_21; Type: TABLE ATTACH; Schema: realtime; Owner: -
--

ALTER TABLE ONLY realtime.messages ATTACH PARTITION realtime.messages_2026_11_21 FOR VALUES FROM ('2026-11-21 00:00:00') TO ('2026-11-22 00:00:00');


--
-- Name: messages_2026_11_22; Type: TABLE ATTACH; Schema: realtime; Owner: -
--

ALTER TABLE ONLY realtime.messages ATTACH PARTITION realtime.messages_2026_11_22 FOR VALUES FROM ('2026-11-22 00:00:00') TO ('2026-11-23 00:00:00');


--
-- Name: messages_2026_11_23; Type: TABLE ATTACH; Schema: realtime; Owner: -
--

ALTER TABLE ONLY realtime.messages ATTACH PARTITION realtime.messages_2026_11_23 FOR VALUES FROM ('2026-11-23 00:00:00') TO ('2026-11-24 00:00:00');


--
-- Name: messages_2026_11_24; Type: TABLE ATTACH; Schema: realtime; Owner: -
--

ALTER TABLE ONLY realtime.messages ATTACH PARTITION realtime.messages_2026_11_24 FOR VALUES FROM ('2026-11-24 00:00:00') TO ('2026-11-25 00:00:00');


--
-- Name: refresh_tokens id; Type: DEFAULT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.refresh_tokens ALTER COLUMN id SET DEFAULT nextval('auth.refresh_tokens_id_seq'::regclass);


--
-- Name: mfa_amr_claims amr_id_pk; Type: CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.mfa_amr_claims
    ADD CONSTRAINT amr_id_pk PRIMARY KEY (id);


--
-- Name: audit_log_entries audit_log_entries_pkey; Type: CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.audit_log_entries
    ADD CONSTRAINT audit_log_entries_pkey PRIMARY KEY (id);


--
-- Name: custom_oauth_providers custom_oauth_providers_identifier_key; Type: CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.custom_oauth_providers
    ADD CONSTRAINT custom_oauth_providers_identifier_key UNIQUE (identifier);


--
-- Name: custom_oauth_providers custom_oauth_providers_pkey; Type: CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.custom_oauth_providers
    ADD CONSTRAINT custom_oauth_providers_pkey PRIMARY KEY (id);


--
-- Name: flow_state flow_state_pkey; Type: CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.flow_state
    ADD CONSTRAINT flow_state_pkey PRIMARY KEY (id);


--
-- Name: identities identities_pkey; Type: CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.identities
    ADD CONSTRAINT identities_pkey PRIMARY KEY (id);


--
-- Name: identities identities_provider_id_provider_unique; Type: CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.identities
    ADD CONSTRAINT identities_provider_id_provider_unique UNIQUE (provider_id, provider);


--
-- Name: instances instances_pkey; Type: CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.instances
    ADD CONSTRAINT instances_pkey PRIMARY KEY (id);


--
-- Name: mfa_amr_claims mfa_amr_claims_session_id_authentication_method_pkey; Type: CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.mfa_amr_claims
    ADD CONSTRAINT mfa_amr_claims_session_id_authentication_method_pkey UNIQUE (session_id, authentication_method);


--
-- Name: mfa_challenges mfa_challenges_pkey; Type: CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.mfa_challenges
    ADD CONSTRAINT mfa_challenges_pkey PRIMARY KEY (id);


--
-- Name: mfa_factors mfa_factors_last_challenged_at_key; Type: CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.mfa_factors
    ADD CONSTRAINT mfa_factors_last_challenged_at_key UNIQUE (last_challenged_at);


--
-- Name: mfa_factors mfa_factors_pkey; Type: CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.mfa_factors
    ADD CONSTRAINT mfa_factors_pkey PRIMARY KEY (id);


--
-- Name: mfa_recovery_code_sets mfa_recovery_code_sets_mfa_factor_id_key; Type: CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.mfa_recovery_code_sets
    ADD CONSTRAINT mfa_recovery_code_sets_mfa_factor_id_key UNIQUE (mfa_factor_id);


--
-- Name: mfa_recovery_code_sets mfa_recovery_code_sets_pkey; Type: CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.mfa_recovery_code_sets
    ADD CONSTRAINT mfa_recovery_code_sets_pkey PRIMARY KEY (id);


--
-- Name: mfa_recovery_code_sets mfa_recovery_code_sets_user_id_key; Type: CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.mfa_recovery_code_sets
    ADD CONSTRAINT mfa_recovery_code_sets_user_id_key UNIQUE (user_id);


--
-- Name: mfa_recovery_codes mfa_recovery_codes_pkey; Type: CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.mfa_recovery_codes
    ADD CONSTRAINT mfa_recovery_codes_pkey PRIMARY KEY (id);


--
-- Name: oauth_authorizations oauth_authorizations_authorization_code_key; Type: CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.oauth_authorizations
    ADD CONSTRAINT oauth_authorizations_authorization_code_key UNIQUE (authorization_code);


--
-- Name: oauth_authorizations oauth_authorizations_authorization_id_key; Type: CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.oauth_authorizations
    ADD CONSTRAINT oauth_authorizations_authorization_id_key UNIQUE (authorization_id);


--
-- Name: oauth_authorizations oauth_authorizations_pkey; Type: CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.oauth_authorizations
    ADD CONSTRAINT oauth_authorizations_pkey PRIMARY KEY (id);


--
-- Name: oauth_client_states oauth_client_states_pkey; Type: CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.oauth_client_states
    ADD CONSTRAINT oauth_client_states_pkey PRIMARY KEY (id);


--
-- Name: oauth_clients oauth_clients_pkey; Type: CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.oauth_clients
    ADD CONSTRAINT oauth_clients_pkey PRIMARY KEY (id);


--
-- Name: oauth_consents oauth_consents_pkey; Type: CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.oauth_consents
    ADD CONSTRAINT oauth_consents_pkey PRIMARY KEY (id);


--
-- Name: oauth_consents oauth_consents_user_client_unique; Type: CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.oauth_consents
    ADD CONSTRAINT oauth_consents_user_client_unique UNIQUE (user_id, client_id);


--
-- Name: one_time_tokens one_time_tokens_pkey; Type: CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.one_time_tokens
    ADD CONSTRAINT one_time_tokens_pkey PRIMARY KEY (id);


--
-- Name: refresh_tokens refresh_tokens_pkey; Type: CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.refresh_tokens
    ADD CONSTRAINT refresh_tokens_pkey PRIMARY KEY (id);


--
-- Name: refresh_tokens refresh_tokens_token_unique; Type: CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.refresh_tokens
    ADD CONSTRAINT refresh_tokens_token_unique UNIQUE (token);


--
-- Name: saml_providers saml_providers_entity_id_key; Type: CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.saml_providers
    ADD CONSTRAINT saml_providers_entity_id_key UNIQUE (entity_id);


--
-- Name: saml_providers saml_providers_pkey; Type: CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.saml_providers
    ADD CONSTRAINT saml_providers_pkey PRIMARY KEY (id);


--
-- Name: saml_relay_states saml_relay_states_pkey; Type: CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.saml_relay_states
    ADD CONSTRAINT saml_relay_states_pkey PRIMARY KEY (id);


--
-- Name: schema_migrations schema_migrations_pkey; Type: CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.schema_migrations
    ADD CONSTRAINT schema_migrations_pkey PRIMARY KEY (version);


--
-- Name: scim_tokens scim_tokens_pkey; Type: CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.scim_tokens
    ADD CONSTRAINT scim_tokens_pkey PRIMARY KEY (id);


--
-- Name: scim_users scim_users_pkey; Type: CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.scim_users
    ADD CONSTRAINT scim_users_pkey PRIMARY KEY (id);


--
-- Name: sessions sessions_pkey; Type: CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.sessions
    ADD CONSTRAINT sessions_pkey PRIMARY KEY (id);


--
-- Name: sso_domains sso_domains_pkey; Type: CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.sso_domains
    ADD CONSTRAINT sso_domains_pkey PRIMARY KEY (id);


--
-- Name: sso_providers sso_providers_pkey; Type: CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.sso_providers
    ADD CONSTRAINT sso_providers_pkey PRIMARY KEY (id);


--
-- Name: users users_phone_key; Type: CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.users
    ADD CONSTRAINT users_phone_key UNIQUE (phone);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: webauthn_challenges webauthn_challenges_pkey; Type: CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.webauthn_challenges
    ADD CONSTRAINT webauthn_challenges_pkey PRIMARY KEY (id);


--
-- Name: webauthn_credentials webauthn_credentials_pkey; Type: CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.webauthn_credentials
    ADD CONSTRAINT webauthn_credentials_pkey PRIMARY KEY (id);


--
-- Name: activity_logs activity_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.activity_logs
    ADD CONSTRAINT activity_logs_pkey PRIMARY KEY (id);


--
-- Name: announcements announcements_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.announcements
    ADD CONSTRAINT announcements_pkey PRIMARY KEY (id);


--
-- Name: archived_orders archived_orders_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.archived_orders
    ADD CONSTRAINT archived_orders_pkey PRIMARY KEY (id);


--
-- Name: backup_codes backup_codes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.backup_codes
    ADD CONSTRAINT backup_codes_pkey PRIMARY KEY (id);


--
-- Name: banner_slides banner_slides_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.banner_slides
    ADD CONSTRAINT banner_slides_pkey PRIMARY KEY (id);


--
-- Name: billing_info billing_info_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.billing_info
    ADD CONSTRAINT billing_info_pkey PRIMARY KEY (user_id);


--
-- Name: cleanup_logs cleanup_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cleanup_logs
    ADD CONSTRAINT cleanup_logs_pkey PRIMARY KEY (id);


--
-- Name: cleanup_settings cleanup_settings_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cleanup_settings
    ADD CONSTRAINT cleanup_settings_pkey PRIMARY KEY (id);


--
-- Name: cleanup_settings cleanup_settings_setting_key_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cleanup_settings
    ADD CONSTRAINT cleanup_settings_setting_key_key UNIQUE (setting_key);


--
-- Name: coupon_rules coupon_rules_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.coupon_rules
    ADD CONSTRAINT coupon_rules_pkey PRIMARY KEY (id);


--
-- Name: coupons coupons_code_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.coupons
    ADD CONSTRAINT coupons_code_key UNIQUE (code);


--
-- Name: coupons coupons_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.coupons
    ADD CONSTRAINT coupons_pkey PRIMARY KEY (id);


--
-- Name: developer_maintenance_log developer_maintenance_log_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_maintenance_log
    ADD CONSTRAINT developer_maintenance_log_pkey PRIMARY KEY (id);


--
-- Name: developer_service_pricing developer_service_pricing_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_service_pricing
    ADD CONSTRAINT developer_service_pricing_pkey PRIMARY KEY (id);


--
-- Name: dynamic_products dynamic_products_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.dynamic_products
    ADD CONSTRAINT dynamic_products_pkey PRIMARY KEY (id);


--
-- Name: feature_flags feature_flags_feature_key_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.feature_flags
    ADD CONSTRAINT feature_flags_feature_key_key UNIQUE (feature_key);


--
-- Name: feature_flags feature_flags_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.feature_flags
    ADD CONSTRAINT feature_flags_pkey PRIMARY KEY (id);


--
-- Name: game_page_descriptions game_page_descriptions_page_slug_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.game_page_descriptions
    ADD CONSTRAINT game_page_descriptions_page_slug_key UNIQUE (page_slug);


--
-- Name: game_page_descriptions game_page_descriptions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.game_page_descriptions
    ADD CONSTRAINT game_page_descriptions_pkey PRIMARY KEY (id);


--
-- Name: game_product_prices game_product_prices_game_package_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.game_product_prices
    ADD CONSTRAINT game_product_prices_game_package_id_key UNIQUE (game, package_id);


--
-- Name: game_product_prices game_product_prices_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.game_product_prices
    ADD CONSTRAINT game_product_prices_pkey PRIMARY KEY (id);


--
-- Name: login_history login_history_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.login_history
    ADD CONSTRAINT login_history_pkey PRIMARY KEY (id);


--
-- Name: mlbb_fulfillment_mode mlbb_fulfillment_mode_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.mlbb_fulfillment_mode
    ADD CONSTRAINT mlbb_fulfillment_mode_pkey PRIMARY KEY (id);


--
-- Name: notifications notifications_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_pkey PRIMARY KEY (id);


--
-- Name: offers offers_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.offers
    ADD CONSTRAINT offers_pkey PRIMARY KEY (id);


--
-- Name: payment_events payment_events_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payment_events
    ADD CONSTRAINT payment_events_pkey PRIMARY KEY (id);


--
-- Name: payment_health_checks payment_health_checks_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payment_health_checks
    ADD CONSTRAINT payment_health_checks_pkey PRIMARY KEY (id);


--
-- Name: payment_incidents payment_incidents_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payment_incidents
    ADD CONSTRAINT payment_incidents_pkey PRIMARY KEY (id);


--
-- Name: payment_method_status payment_method_status_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payment_method_status
    ADD CONSTRAINT payment_method_status_pkey PRIMARY KEY (method);


--
-- Name: payment_page_settings payment_page_settings_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payment_page_settings
    ADD CONSTRAINT payment_page_settings_pkey PRIMARY KEY (id);


--
-- Name: payment_recovery_leases payment_recovery_leases_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payment_recovery_leases
    ADD CONSTRAINT payment_recovery_leases_pkey PRIMARY KEY (name);


--
-- Name: payment_settlements payment_settlements_order_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payment_settlements
    ADD CONSTRAINT payment_settlements_order_id_key UNIQUE (order_id);


--
-- Name: payment_settlements payment_settlements_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payment_settlements
    ADD CONSTRAINT payment_settlements_pkey PRIMARY KEY (provider, reference);


--
-- Name: payment_transactions payment_transactions_identifier_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payment_transactions
    ADD CONSTRAINT payment_transactions_identifier_key UNIQUE (identifier);


--
-- Name: payment_transactions payment_transactions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payment_transactions
    ADD CONSTRAINT payment_transactions_pkey PRIMARY KEY (id);


--
-- Name: payments payments_order_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_order_id_key UNIQUE (order_id);


--
-- Name: payments payments_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_pkey PRIMARY KEY (id);


--
-- Name: payout_methods payout_methods_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payout_methods
    ADD CONSTRAINT payout_methods_pkey PRIMARY KEY (id);


--
-- Name: platform_revenue platform_revenue_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.platform_revenue
    ADD CONSTRAINT platform_revenue_pkey PRIMARY KEY (id);


--
-- Name: product_categories product_categories_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.product_categories
    ADD CONSTRAINT product_categories_pkey PRIMARY KEY (id);


--
-- Name: product_categories product_categories_slug_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.product_categories
    ADD CONSTRAINT product_categories_slug_key UNIQUE (slug);


--
-- Name: product_orders product_orders_order_number_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.product_orders
    ADD CONSTRAINT product_orders_order_number_key UNIQUE (order_number);


--
-- Name: product_orders product_orders_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.product_orders
    ADD CONSTRAINT product_orders_pkey PRIMARY KEY (id);


--
-- Name: products products_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT products_pkey PRIMARY KEY (id);


--
-- Name: products products_product_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT products_product_id_key UNIQUE (product_id);


--
-- Name: profiles profiles_email_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.profiles
    ADD CONSTRAINT profiles_email_key UNIQUE (email);


--
-- Name: profiles profiles_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.profiles
    ADD CONSTRAINT profiles_pkey PRIMARY KEY (id);


--
-- Name: profiles profiles_referral_code_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.profiles
    ADD CONSTRAINT profiles_referral_code_key UNIQUE (referral_code);


--
-- Name: push_subscriptions push_subscriptions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.push_subscriptions
    ADD CONSTRAINT push_subscriptions_pkey PRIMARY KEY (id);


--
-- Name: push_subscriptions push_subscriptions_user_id_endpoint_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.push_subscriptions
    ADD CONSTRAINT push_subscriptions_user_id_endpoint_key UNIQUE (user_id, endpoint);


--
-- Name: referral_settings referral_settings_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.referral_settings
    ADD CONSTRAINT referral_settings_pkey PRIMARY KEY (id);


--
-- Name: referrals referrals_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.referrals
    ADD CONSTRAINT referrals_pkey PRIMARY KEY (id);


--
-- Name: referrals referrals_referrer_id_referee_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.referrals
    ADD CONSTRAINT referrals_referrer_id_referee_id_key UNIQUE (referrer_id, referee_id);


--
-- Name: reward_milestones reward_milestones_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reward_milestones
    ADD CONSTRAINT reward_milestones_pkey PRIMARY KEY (id);


--
-- Name: role_permissions role_permissions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.role_permissions
    ADD CONSTRAINT role_permissions_pkey PRIMARY KEY (id);


--
-- Name: role_permissions role_permissions_role_permission_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.role_permissions
    ADD CONSTRAINT role_permissions_role_permission_key UNIQUE (role, permission);


--
-- Name: security_flags security_flags_flag_ref_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.security_flags
    ADD CONSTRAINT security_flags_flag_ref_key UNIQUE (flag, ref);


--
-- Name: security_flags security_flags_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.security_flags
    ADD CONSTRAINT security_flags_pkey PRIMARY KEY (id);


--
-- Name: subscriptions subscriptions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.subscriptions
    ADD CONSTRAINT subscriptions_pkey PRIMARY KEY (id);


--
-- Name: support_tickets support_tickets_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.support_tickets
    ADD CONSTRAINT support_tickets_pkey PRIMARY KEY (id);


--
-- Name: system_daily_reports system_daily_reports_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.system_daily_reports
    ADD CONSTRAINT system_daily_reports_pkey PRIMARY KEY (id);


--
-- Name: system_daily_reports system_daily_reports_report_date_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.system_daily_reports
    ADD CONSTRAINT system_daily_reports_report_date_key UNIQUE (report_date);


--
-- Name: system_settings system_settings_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.system_settings
    ADD CONSTRAINT system_settings_pkey PRIMARY KEY (id);


--
-- Name: system_settings system_settings_setting_key_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.system_settings
    ADD CONSTRAINT system_settings_setting_key_key UNIQUE (setting_key);


--
-- Name: ticket_messages ticket_messages_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ticket_messages
    ADD CONSTRAINT ticket_messages_pkey PRIMARY KEY (id);


--
-- Name: ug_coupons ug_coupons_code_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ug_coupons
    ADD CONSTRAINT ug_coupons_code_key UNIQUE (code);


--
-- Name: ug_coupons ug_coupons_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ug_coupons
    ADD CONSTRAINT ug_coupons_pkey PRIMARY KEY (id);


--
-- Name: ug_mlbb_manual_actions ug_mlbb_manual_actions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ug_mlbb_manual_actions
    ADD CONSTRAINT ug_mlbb_manual_actions_pkey PRIMARY KEY (id);


--
-- Name: ug_mlbb_orders ug_mlbb_orders_idempotency_key_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ug_mlbb_orders
    ADD CONSTRAINT ug_mlbb_orders_idempotency_key_key UNIQUE (idempotency_key);


--
-- Name: ug_mlbb_orders ug_mlbb_orders_order_number_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ug_mlbb_orders
    ADD CONSTRAINT ug_mlbb_orders_order_number_key UNIQUE (order_number);


--
-- Name: ug_mlbb_orders ug_mlbb_orders_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ug_mlbb_orders
    ADD CONSTRAINT ug_mlbb_orders_pkey PRIMARY KEY (id);


--
-- Name: ug_pricing_settings ug_pricing_settings_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ug_pricing_settings
    ADD CONSTRAINT ug_pricing_settings_pkey PRIMARY KEY (id);


--
-- Name: ug_products ug_products_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ug_products
    ADD CONSTRAINT ug_products_pkey PRIMARY KEY (product_id);


--
-- Name: user_notifications user_notifications_notification_id_user_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_notifications
    ADD CONSTRAINT user_notifications_notification_id_user_id_key UNIQUE (notification_id, user_id);


--
-- Name: user_notifications user_notifications_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_notifications
    ADD CONSTRAINT user_notifications_pkey PRIMARY KEY (id);


--
-- Name: user_roles user_roles_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_roles
    ADD CONSTRAINT user_roles_pkey PRIMARY KEY (id);


--
-- Name: user_roles user_roles_user_id_role_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_roles
    ADD CONSTRAINT user_roles_user_id_role_key UNIQUE (user_id, role);


--
-- Name: voucher_codes voucher_codes_code_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.voucher_codes
    ADD CONSTRAINT voucher_codes_code_key UNIQUE (code);


--
-- Name: voucher_codes voucher_codes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.voucher_codes
    ADD CONSTRAINT voucher_codes_pkey PRIMARY KEY (id);


--
-- Name: wallet_activity_logs wallet_activity_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wallet_activity_logs
    ADD CONSTRAINT wallet_activity_logs_pkey PRIMARY KEY (id);


--
-- Name: wallet_pins wallet_pins_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wallet_pins
    ADD CONSTRAINT wallet_pins_pkey PRIMARY KEY (user_id);


--
-- Name: wishlists wishlists_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wishlists
    ADD CONSTRAINT wishlists_pkey PRIMARY KEY (id);


--
-- Name: wishlists wishlists_user_id_product_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wishlists
    ADD CONSTRAINT wishlists_user_id_product_id_key UNIQUE (user_id, product_id);


--
-- Name: messages messages_pkey; Type: CONSTRAINT; Schema: realtime; Owner: -
--

ALTER TABLE ONLY realtime.messages
    ADD CONSTRAINT messages_pkey PRIMARY KEY (id, inserted_at);


--
-- Name: messages_2026_11_18 messages_2026_11_18_pkey; Type: CONSTRAINT; Schema: realtime; Owner: -
--

ALTER TABLE ONLY realtime.messages_2026_11_18
    ADD CONSTRAINT messages_2026_11_18_pkey PRIMARY KEY (id, inserted_at);


--
-- Name: messages_2026_11_19 messages_2026_11_19_pkey; Type: CONSTRAINT; Schema: realtime; Owner: -
--

ALTER TABLE ONLY realtime.messages_2026_11_19
    ADD CONSTRAINT messages_2026_11_19_pkey PRIMARY KEY (id, inserted_at);


--
-- Name: messages_2026_11_20 messages_2026_11_20_pkey; Type: CONSTRAINT; Schema: realtime; Owner: -
--

ALTER TABLE ONLY realtime.messages_2026_11_20
    ADD CONSTRAINT messages_2026_11_20_pkey PRIMARY KEY (id, inserted_at);


--
-- Name: messages_2026_11_21 messages_2026_11_21_pkey; Type: CONSTRAINT; Schema: realtime; Owner: -
--

ALTER TABLE ONLY realtime.messages_2026_11_21
    ADD CONSTRAINT messages_2026_11_21_pkey PRIMARY KEY (id, inserted_at);


--
-- Name: messages_2026_11_22 messages_2026_11_22_pkey; Type: CONSTRAINT; Schema: realtime; Owner: -
--

ALTER TABLE ONLY realtime.messages_2026_11_22
    ADD CONSTRAINT messages_2026_11_22_pkey PRIMARY KEY (id, inserted_at);


--
-- Name: messages_2026_11_23 messages_2026_11_23_pkey; Type: CONSTRAINT; Schema: realtime; Owner: -
--

ALTER TABLE ONLY realtime.messages_2026_11_23
    ADD CONSTRAINT messages_2026_11_23_pkey PRIMARY KEY (id, inserted_at);


--
-- Name: messages_2026_11_24 messages_2026_11_24_pkey; Type: CONSTRAINT; Schema: realtime; Owner: -
--

ALTER TABLE ONLY realtime.messages_2026_11_24
    ADD CONSTRAINT messages_2026_11_24_pkey PRIMARY KEY (id, inserted_at);


--
-- Name: messages messages_payload_exclusive; Type: CHECK CONSTRAINT; Schema: realtime; Owner: -
--

ALTER TABLE realtime.messages
    ADD CONSTRAINT messages_payload_exclusive CHECK (((payload IS NULL) OR (binary_payload IS NULL))) NOT VALID;


--
-- Name: subscription pk_subscription; Type: CONSTRAINT; Schema: realtime; Owner: -
--

ALTER TABLE ONLY realtime.subscription
    ADD CONSTRAINT pk_subscription PRIMARY KEY (id);


--
-- Name: schema_migrations schema_migrations_pkey; Type: CONSTRAINT; Schema: realtime; Owner: -
--

ALTER TABLE ONLY realtime.schema_migrations
    ADD CONSTRAINT schema_migrations_pkey PRIMARY KEY (version);


--
-- Name: bucket_lifecycle_states bucket_lifecycle_states_pkey; Type: CONSTRAINT; Schema: storage; Owner: -
--

ALTER TABLE ONLY storage.bucket_lifecycle_states
    ADD CONSTRAINT bucket_lifecycle_states_pkey PRIMARY KEY (bucket_id);


--
-- Name: buckets_analytics buckets_analytics_pkey; Type: CONSTRAINT; Schema: storage; Owner: -
--

ALTER TABLE ONLY storage.buckets_analytics
    ADD CONSTRAINT buckets_analytics_pkey PRIMARY KEY (id);


--
-- Name: buckets buckets_pkey; Type: CONSTRAINT; Schema: storage; Owner: -
--

ALTER TABLE ONLY storage.buckets
    ADD CONSTRAINT buckets_pkey PRIMARY KEY (id);


--
-- Name: buckets_vectors buckets_vectors_pkey; Type: CONSTRAINT; Schema: storage; Owner: -
--

ALTER TABLE ONLY storage.buckets_vectors
    ADD CONSTRAINT buckets_vectors_pkey PRIMARY KEY (id);


--
-- Name: lifecycle_abandoned_artifacts lifecycle_abandoned_artifacts_pkey; Type: CONSTRAINT; Schema: storage; Owner: -
--

ALTER TABLE ONLY storage.lifecycle_abandoned_artifacts
    ADD CONSTRAINT lifecycle_abandoned_artifacts_pkey PRIMARY KEY (bucket_id, key);


--
-- Name: migrations migrations_name_key; Type: CONSTRAINT; Schema: storage; Owner: -
--

ALTER TABLE ONLY storage.migrations
    ADD CONSTRAINT migrations_name_key UNIQUE (name);


--
-- Name: migrations migrations_pkey; Type: CONSTRAINT; Schema: storage; Owner: -
--

ALTER TABLE ONLY storage.migrations
    ADD CONSTRAINT migrations_pkey PRIMARY KEY (id);


--
-- Name: objects objects_pkey; Type: CONSTRAINT; Schema: storage; Owner: -
--

ALTER TABLE ONLY storage.objects
    ADD CONSTRAINT objects_pkey PRIMARY KEY (id);


--
-- Name: s3_multipart_uploads_parts s3_multipart_uploads_parts_pkey; Type: CONSTRAINT; Schema: storage; Owner: -
--

ALTER TABLE ONLY storage.s3_multipart_uploads_parts
    ADD CONSTRAINT s3_multipart_uploads_parts_pkey PRIMARY KEY (id);


--
-- Name: s3_multipart_uploads s3_multipart_uploads_pkey; Type: CONSTRAINT; Schema: storage; Owner: -
--

ALTER TABLE ONLY storage.s3_multipart_uploads
    ADD CONSTRAINT s3_multipart_uploads_pkey PRIMARY KEY (id);


--
-- Name: vector_indexes vector_indexes_pkey; Type: CONSTRAINT; Schema: storage; Owner: -
--

ALTER TABLE ONLY storage.vector_indexes
    ADD CONSTRAINT vector_indexes_pkey PRIMARY KEY (id);


--
-- Name: schema_migrations schema_migrations_idempotency_key_key; Type: CONSTRAINT; Schema: supabase_migrations; Owner: -
--

ALTER TABLE ONLY supabase_migrations.schema_migrations
    ADD CONSTRAINT schema_migrations_idempotency_key_key UNIQUE (idempotency_key);


--
-- Name: schema_migrations schema_migrations_pkey; Type: CONSTRAINT; Schema: supabase_migrations; Owner: -
--

ALTER TABLE ONLY supabase_migrations.schema_migrations
    ADD CONSTRAINT schema_migrations_pkey PRIMARY KEY (version);


--
-- Name: audit_logs_instance_id_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX audit_logs_instance_id_idx ON auth.audit_log_entries USING btree (instance_id);


--
-- Name: confirmation_token_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE UNIQUE INDEX confirmation_token_idx ON auth.users USING btree (confirmation_token) WHERE ((confirmation_token)::text !~ '^[0-9 ]*$'::text);


--
-- Name: custom_oauth_providers_created_at_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX custom_oauth_providers_created_at_idx ON auth.custom_oauth_providers USING btree (created_at);


--
-- Name: custom_oauth_providers_enabled_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX custom_oauth_providers_enabled_idx ON auth.custom_oauth_providers USING btree (enabled);


--
-- Name: custom_oauth_providers_identifier_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX custom_oauth_providers_identifier_idx ON auth.custom_oauth_providers USING btree (identifier);


--
-- Name: custom_oauth_providers_provider_type_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX custom_oauth_providers_provider_type_idx ON auth.custom_oauth_providers USING btree (provider_type);


--
-- Name: email_change_token_current_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE UNIQUE INDEX email_change_token_current_idx ON auth.users USING btree (email_change_token_current) WHERE ((email_change_token_current)::text !~ '^[0-9 ]*$'::text);


--
-- Name: email_change_token_new_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE UNIQUE INDEX email_change_token_new_idx ON auth.users USING btree (email_change_token_new) WHERE ((email_change_token_new)::text !~ '^[0-9 ]*$'::text);


--
-- Name: factor_id_created_at_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX factor_id_created_at_idx ON auth.mfa_factors USING btree (user_id, created_at);


--
-- Name: flow_state_created_at_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX flow_state_created_at_idx ON auth.flow_state USING btree (created_at DESC);


--
-- Name: identities_email_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX identities_email_idx ON auth.identities USING btree (email text_pattern_ops);


--
-- Name: identities_user_id_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX identities_user_id_idx ON auth.identities USING btree (user_id);


--
-- Name: idx_auth_code; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX idx_auth_code ON auth.flow_state USING btree (auth_code);


--
-- Name: idx_oauth_client_states_created_at; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX idx_oauth_client_states_created_at ON auth.oauth_client_states USING btree (created_at);


--
-- Name: idx_user_id_auth_method; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX idx_user_id_auth_method ON auth.flow_state USING btree (user_id, authentication_method);


--
-- Name: mfa_challenge_created_at_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX mfa_challenge_created_at_idx ON auth.mfa_challenges USING btree (created_at DESC);


--
-- Name: mfa_factors_user_friendly_name_unique; Type: INDEX; Schema: auth; Owner: -
--

CREATE UNIQUE INDEX mfa_factors_user_friendly_name_unique ON auth.mfa_factors USING btree (friendly_name, user_id) WHERE (TRIM(BOTH FROM friendly_name) <> ''::text);


--
-- Name: mfa_factors_user_id_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX mfa_factors_user_id_idx ON auth.mfa_factors USING btree (user_id);


--
-- Name: mfa_recovery_codes_set_id_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX mfa_recovery_codes_set_id_idx ON auth.mfa_recovery_codes USING btree (mfa_recovery_code_set_id);


--
-- Name: oauth_auth_pending_exp_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX oauth_auth_pending_exp_idx ON auth.oauth_authorizations USING btree (expires_at) WHERE (status = 'pending'::auth.oauth_authorization_status);


--
-- Name: oauth_clients_deleted_at_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX oauth_clients_deleted_at_idx ON auth.oauth_clients USING btree (deleted_at);


--
-- Name: oauth_consents_active_client_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX oauth_consents_active_client_idx ON auth.oauth_consents USING btree (client_id) WHERE (revoked_at IS NULL);


--
-- Name: oauth_consents_active_user_client_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX oauth_consents_active_user_client_idx ON auth.oauth_consents USING btree (user_id, client_id) WHERE (revoked_at IS NULL);


--
-- Name: oauth_consents_user_order_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX oauth_consents_user_order_idx ON auth.oauth_consents USING btree (user_id, granted_at DESC);


--
-- Name: one_time_tokens_link_token_hash_hash_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX one_time_tokens_link_token_hash_hash_idx ON auth.one_time_tokens USING hash (link_token_hash);


--
-- Name: one_time_tokens_relates_to_hash_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX one_time_tokens_relates_to_hash_idx ON auth.one_time_tokens USING hash (relates_to);


--
-- Name: one_time_tokens_token_hash_hash_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX one_time_tokens_token_hash_hash_idx ON auth.one_time_tokens USING hash (token_hash);


--
-- Name: one_time_tokens_user_id_token_type_key; Type: INDEX; Schema: auth; Owner: -
--

CREATE UNIQUE INDEX one_time_tokens_user_id_token_type_key ON auth.one_time_tokens USING btree (user_id, token_type);


--
-- Name: reauthentication_token_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE UNIQUE INDEX reauthentication_token_idx ON auth.users USING btree (reauthentication_token) WHERE ((reauthentication_token)::text !~ '^[0-9 ]*$'::text);


--
-- Name: recovery_token_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE UNIQUE INDEX recovery_token_idx ON auth.users USING btree (recovery_token) WHERE ((recovery_token)::text !~ '^[0-9 ]*$'::text);


--
-- Name: refresh_tokens_instance_id_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX refresh_tokens_instance_id_idx ON auth.refresh_tokens USING btree (instance_id);


--
-- Name: refresh_tokens_instance_id_user_id_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX refresh_tokens_instance_id_user_id_idx ON auth.refresh_tokens USING btree (instance_id, user_id);


--
-- Name: refresh_tokens_parent_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX refresh_tokens_parent_idx ON auth.refresh_tokens USING btree (parent);


--
-- Name: refresh_tokens_session_id_revoked_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX refresh_tokens_session_id_revoked_idx ON auth.refresh_tokens USING btree (session_id, revoked);


--
-- Name: refresh_tokens_updated_at_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX refresh_tokens_updated_at_idx ON auth.refresh_tokens USING btree (updated_at DESC);


--
-- Name: saml_providers_sso_provider_id_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX saml_providers_sso_provider_id_idx ON auth.saml_providers USING btree (sso_provider_id);


--
-- Name: saml_relay_states_created_at_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX saml_relay_states_created_at_idx ON auth.saml_relay_states USING btree (created_at DESC);


--
-- Name: saml_relay_states_for_email_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX saml_relay_states_for_email_idx ON auth.saml_relay_states USING btree (for_email);


--
-- Name: saml_relay_states_sso_provider_id_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX saml_relay_states_sso_provider_id_idx ON auth.saml_relay_states USING btree (sso_provider_id);


--
-- Name: scim_tokens_expires_at_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX scim_tokens_expires_at_idx ON auth.scim_tokens USING btree (expires_at);


--
-- Name: scim_tokens_revoked_at_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX scim_tokens_revoked_at_idx ON auth.scim_tokens USING btree (revoked_at);


--
-- Name: scim_tokens_sso_provider_id_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX scim_tokens_sso_provider_id_idx ON auth.scim_tokens USING btree (sso_provider_id);


--
-- Name: scim_tokens_token_hash_key; Type: INDEX; Schema: auth; Owner: -
--

CREATE UNIQUE INDEX scim_tokens_token_hash_key ON auth.scim_tokens USING btree (token_hash);


--
-- Name: scim_users_created_at_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX scim_users_created_at_idx ON auth.scim_users USING btree (sso_provider_id, created_at, id) WHERE (deleted_at IS NULL);


--
-- Name: scim_users_deleted_at_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX scim_users_deleted_at_idx ON auth.scim_users USING btree (deleted_at);


--
-- Name: scim_users_external_id_key; Type: INDEX; Schema: auth; Owner: -
--

CREATE UNIQUE INDEX scim_users_external_id_key ON auth.scim_users USING btree (sso_provider_id, external_id) WHERE ((external_id IS NOT NULL) AND (deleted_at IS NULL));


--
-- Name: scim_users_id_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX scim_users_id_idx ON auth.scim_users USING btree (sso_provider_id, id) WHERE (deleted_at IS NULL);


--
-- Name: scim_users_sso_provider_id_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX scim_users_sso_provider_id_idx ON auth.scim_users USING btree (sso_provider_id);


--
-- Name: scim_users_updated_at_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX scim_users_updated_at_idx ON auth.scim_users USING btree (sso_provider_id, updated_at, id) WHERE (deleted_at IS NULL);


--
-- Name: scim_users_user_id_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX scim_users_user_id_idx ON auth.scim_users USING btree (user_id);


--
-- Name: scim_users_user_name_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX scim_users_user_name_idx ON auth.scim_users USING btree (sso_provider_id, user_name COLLATE "C", id) WHERE (deleted_at IS NULL);


--
-- Name: scim_users_user_name_key; Type: INDEX; Schema: auth; Owner: -
--

CREATE UNIQUE INDEX scim_users_user_name_key ON auth.scim_users USING btree (sso_provider_id, user_name) WHERE (deleted_at IS NULL);


--
-- Name: sessions_not_after_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX sessions_not_after_idx ON auth.sessions USING btree (not_after DESC);


--
-- Name: sessions_oauth_client_id_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX sessions_oauth_client_id_idx ON auth.sessions USING btree (oauth_client_id);


--
-- Name: sessions_user_id_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX sessions_user_id_idx ON auth.sessions USING btree (user_id);


--
-- Name: sso_domains_domain_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE UNIQUE INDEX sso_domains_domain_idx ON auth.sso_domains USING btree (lower(domain));


--
-- Name: sso_domains_sso_provider_id_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX sso_domains_sso_provider_id_idx ON auth.sso_domains USING btree (sso_provider_id);


--
-- Name: sso_providers_resource_id_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE UNIQUE INDEX sso_providers_resource_id_idx ON auth.sso_providers USING btree (lower(resource_id));


--
-- Name: sso_providers_resource_id_pattern_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX sso_providers_resource_id_pattern_idx ON auth.sso_providers USING btree (resource_id text_pattern_ops);


--
-- Name: unique_phone_factor_per_user; Type: INDEX; Schema: auth; Owner: -
--

CREATE UNIQUE INDEX unique_phone_factor_per_user ON auth.mfa_factors USING btree (user_id, phone);


--
-- Name: user_id_created_at_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX user_id_created_at_idx ON auth.sessions USING btree (user_id, created_at);


--
-- Name: users_email_partial_key; Type: INDEX; Schema: auth; Owner: -
--

CREATE UNIQUE INDEX users_email_partial_key ON auth.users USING btree (email) WHERE (is_sso_user = false);


--
-- Name: users_instance_id_email_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX users_instance_id_email_idx ON auth.users USING btree (instance_id, lower((email)::text));


--
-- Name: users_instance_id_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX users_instance_id_idx ON auth.users USING btree (instance_id);


--
-- Name: users_is_anonymous_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX users_is_anonymous_idx ON auth.users USING btree (is_anonymous);


--
-- Name: webauthn_challenges_expires_at_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX webauthn_challenges_expires_at_idx ON auth.webauthn_challenges USING btree (expires_at);


--
-- Name: webauthn_challenges_user_id_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX webauthn_challenges_user_id_idx ON auth.webauthn_challenges USING btree (user_id);


--
-- Name: webauthn_credentials_credential_id_key; Type: INDEX; Schema: auth; Owner: -
--

CREATE UNIQUE INDEX webauthn_credentials_credential_id_key ON auth.webauthn_credentials USING btree (credential_id);


--
-- Name: webauthn_credentials_user_id_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX webauthn_credentials_user_id_idx ON auth.webauthn_credentials USING btree (user_id);


--
-- Name: idx_activity_logs_actor; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_activity_logs_actor ON public.activity_logs USING btree (actor_id);


--
-- Name: idx_activity_logs_created; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_activity_logs_created ON public.activity_logs USING btree (created_at DESC);


--
-- Name: idx_activity_logs_type; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_activity_logs_type ON public.activity_logs USING btree (activity_type);


--
-- Name: idx_notifications_is_active; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_notifications_is_active ON public.notifications USING btree (is_active);


--
-- Name: idx_notifications_target_type; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_notifications_target_type ON public.notifications USING btree (target_type);


--
-- Name: idx_payment_transactions_created_at; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_payment_transactions_created_at ON public.payment_transactions USING btree (created_at DESC);


--
-- Name: idx_payment_transactions_identifier; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_payment_transactions_identifier ON public.payment_transactions USING btree (identifier);


--
-- Name: idx_payment_transactions_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_payment_transactions_status ON public.payment_transactions USING btree (status);


--
-- Name: idx_payment_transactions_user; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_payment_transactions_user ON public.payment_transactions USING btree (user_id);


--
-- Name: idx_product_orders_category; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_product_orders_category ON public.product_orders USING btree (product_category);


--
-- Name: idx_product_orders_created_at; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_product_orders_created_at ON public.product_orders USING btree (created_at DESC);


--
-- Name: idx_product_orders_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_product_orders_status ON public.product_orders USING btree (status);


--
-- Name: idx_product_orders_user_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_product_orders_user_id ON public.product_orders USING btree (user_id);


--
-- Name: idx_products_active; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_products_active ON public.products USING btree (is_active);


--
-- Name: idx_products_category; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_products_category ON public.products USING btree (category);


--
-- Name: idx_products_stock; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_products_stock ON public.products USING btree (stock_status);


--
-- Name: idx_profiles_email; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_profiles_email ON public.profiles USING btree (email);


--
-- Name: idx_profiles_username; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_profiles_username ON public.profiles USING btree (username);


--
-- Name: idx_push_subscriptions_user_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_push_subscriptions_user_id ON public.push_subscriptions USING btree (user_id);


--
-- Name: idx_revenue_created; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_revenue_created ON public.platform_revenue USING btree (created_at DESC);


--
-- Name: idx_user_notifications_is_read; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_user_notifications_is_read ON public.user_notifications USING btree (is_read);


--
-- Name: idx_user_notifications_notification_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_user_notifications_notification_id ON public.user_notifications USING btree (notification_id);


--
-- Name: idx_user_notifications_user_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_user_notifications_user_id ON public.user_notifications USING btree (user_id);


--
-- Name: idx_wallet_activity_logs_created_at; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_wallet_activity_logs_created_at ON public.wallet_activity_logs USING btree (created_at DESC);


--
-- Name: idx_wallet_activity_logs_order_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_wallet_activity_logs_order_id ON public.wallet_activity_logs USING btree (order_id);


--
-- Name: login_history_user_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX login_history_user_idx ON public.login_history USING btree (user_id, created_at DESC);


--
-- Name: payment_events_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX payment_events_order_idx ON public.payment_events USING btree (payment_order_id, created_at DESC);


--
-- Name: payment_health_checks_checked_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX payment_health_checks_checked_at_idx ON public.payment_health_checks USING btree (checked_at DESC);


--
-- Name: payment_incidents_open_uniq; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX payment_incidents_open_uniq ON public.payment_incidents USING btree (kind, ref) WHERE (status = ANY (ARRAY['open'::text, 'escalated'::text]));


--
-- Name: payment_incidents_seen; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX payment_incidents_seen ON public.payment_incidents USING btree (last_seen_at DESC);


--
-- Name: payments_created_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX payments_created_idx ON public.payments USING btree (created_at DESC);


--
-- Name: payments_pending_expiry_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX payments_pending_expiry_idx ON public.payments USING btree (expires_at) WHERE (payment_status = ANY (ARRAY['PENDING'::text, 'SCANNED'::text]));


--
-- Name: payments_status_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX payments_status_idx ON public.payments USING btree (payment_status);


--
-- Name: payments_user_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX payments_user_idx ON public.payments USING btree (user_id);


--
-- Name: referrals_referrer_referee_unique; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX referrals_referrer_referee_unique ON public.referrals USING btree (referrer_id, referee_id);


--
-- Name: ug_mlbb_orders_payment_order_uidx; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX ug_mlbb_orders_payment_order_uidx ON public.ug_mlbb_orders USING btree (payment_order_id) WHERE (payment_order_id IS NOT NULL);


--
-- Name: ug_mlbb_orders_status_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ug_mlbb_orders_status_idx ON public.ug_mlbb_orders USING btree (status);


--
-- Name: ug_mlbb_orders_user_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ug_mlbb_orders_user_idx ON public.ug_mlbb_orders USING btree (user_id, created_at DESC);


--
-- Name: ux_product_orders_order_number; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX ux_product_orders_order_number ON public.product_orders USING btree (order_number);


--
-- Name: ix_realtime_subscription_entity; Type: INDEX; Schema: realtime; Owner: -
--

CREATE INDEX ix_realtime_subscription_entity ON realtime.subscription USING btree (entity);


--
-- Name: messages_replay_index; Type: INDEX; Schema: realtime; Owner: -
--

CREATE INDEX messages_replay_index ON ONLY realtime.messages USING btree (topic, inserted_at DESC, COALESCE(expires_at, 'infinity'::timestamp without time zone)) WHERE ((extension = 'broadcast'::text) AND (private = true));


--
-- Name: messages_2026_11_18_topic_inserted_at_coalesce_idx; Type: INDEX; Schema: realtime; Owner: -
--

CREATE INDEX messages_2026_11_18_topic_inserted_at_coalesce_idx ON realtime.messages_2026_11_18 USING btree (topic, inserted_at DESC, COALESCE(expires_at, 'infinity'::timestamp without time zone)) WHERE ((extension = 'broadcast'::text) AND (private = true));


--
-- Name: messages_2026_11_19_topic_inserted_at_coalesce_idx; Type: INDEX; Schema: realtime; Owner: -
--

CREATE INDEX messages_2026_11_19_topic_inserted_at_coalesce_idx ON realtime.messages_2026_11_19 USING btree (topic, inserted_at DESC, COALESCE(expires_at, 'infinity'::timestamp without time zone)) WHERE ((extension = 'broadcast'::text) AND (private = true));


--
-- Name: messages_2026_11_20_topic_inserted_at_coalesce_idx; Type: INDEX; Schema: realtime; Owner: -
--

CREATE INDEX messages_2026_11_20_topic_inserted_at_coalesce_idx ON realtime.messages_2026_11_20 USING btree (topic, inserted_at DESC, COALESCE(expires_at, 'infinity'::timestamp without time zone)) WHERE ((extension = 'broadcast'::text) AND (private = true));


--
-- Name: messages_2026_11_21_topic_inserted_at_coalesce_idx; Type: INDEX; Schema: realtime; Owner: -
--

CREATE INDEX messages_2026_11_21_topic_inserted_at_coalesce_idx ON realtime.messages_2026_11_21 USING btree (topic, inserted_at DESC, COALESCE(expires_at, 'infinity'::timestamp without time zone)) WHERE ((extension = 'broadcast'::text) AND (private = true));


--
-- Name: messages_2026_11_22_topic_inserted_at_coalesce_idx; Type: INDEX; Schema: realtime; Owner: -
--

CREATE INDEX messages_2026_11_22_topic_inserted_at_coalesce_idx ON realtime.messages_2026_11_22 USING btree (topic, inserted_at DESC, COALESCE(expires_at, 'infinity'::timestamp without time zone)) WHERE ((extension = 'broadcast'::text) AND (private = true));


--
-- Name: messages_2026_11_23_topic_inserted_at_coalesce_idx; Type: INDEX; Schema: realtime; Owner: -
--

CREATE INDEX messages_2026_11_23_topic_inserted_at_coalesce_idx ON realtime.messages_2026_11_23 USING btree (topic, inserted_at DESC, COALESCE(expires_at, 'infinity'::timestamp without time zone)) WHERE ((extension = 'broadcast'::text) AND (private = true));


--
-- Name: messages_2026_11_24_topic_inserted_at_coalesce_idx; Type: INDEX; Schema: realtime; Owner: -
--

CREATE INDEX messages_2026_11_24_topic_inserted_at_coalesce_idx ON realtime.messages_2026_11_24 USING btree (topic, inserted_at DESC, COALESCE(expires_at, 'infinity'::timestamp without time zone)) WHERE ((extension = 'broadcast'::text) AND (private = true));


--
-- Name: subscription_subscription_id_entity_filters_hash_key; Type: INDEX; Schema: realtime; Owner: -
--

CREATE UNIQUE INDEX subscription_subscription_id_entity_filters_hash_key ON realtime.subscription USING btree (subscription_id, entity, realtime.filters_hash(filters), action_filter, COALESCE(selected_columns, '{}'::text[]));


--
-- Name: bname; Type: INDEX; Schema: storage; Owner: -
--

CREATE UNIQUE INDEX bname ON storage.buckets USING btree (name);


--
-- Name: bucket_lifecycle_states_due_idx; Type: INDEX; Schema: storage; Owner: -
--

CREATE INDEX bucket_lifecycle_states_due_idx ON storage.bucket_lifecycle_states USING btree (next_run_at, bucket_id) WHERE (next_run_at IS NOT NULL);


--
-- Name: buckets_analytics_unique_name_idx; Type: INDEX; Schema: storage; Owner: -
--

CREATE UNIQUE INDEX buckets_analytics_unique_name_idx ON storage.buckets_analytics USING btree (name) WHERE (deleted_at IS NULL);


--
-- Name: idx_multipart_uploads_list; Type: INDEX; Schema: storage; Owner: -
--

CREATE INDEX idx_multipart_uploads_list ON storage.s3_multipart_uploads USING btree (bucket_id, key, created_at);


--
-- Name: idx_objects_bucket_id_name; Type: INDEX; Schema: storage; Owner: -
--

CREATE INDEX idx_objects_bucket_id_name ON storage.objects USING btree (bucket_id, name COLLATE "C");


--
-- Name: idx_objects_bucket_id_name_lower; Type: INDEX; Schema: storage; Owner: -
--

CREATE INDEX idx_objects_bucket_id_name_lower ON storage.objects USING btree (bucket_id, lower(name) COLLATE "C");


--
-- Name: idx_objects_current_version; Type: INDEX; Schema: storage; Owner: -
--

CREATE UNIQUE INDEX idx_objects_current_version ON storage.objects USING btree (bucket_id, name COLLATE "C") WHERE (archived_at IS NULL);


--
-- Name: idx_objects_delete_markers; Type: INDEX; Schema: storage; Owner: -
--

CREATE INDEX idx_objects_delete_markers ON storage.objects USING btree (bucket_id, name COLLATE "C") WHERE is_delete_marker;


--
-- Name: idx_objects_null_version; Type: INDEX; Schema: storage; Owner: -
--

CREATE UNIQUE INDEX idx_objects_null_version ON storage.objects USING btree (bucket_id, name COLLATE "C") WHERE (NOT is_versioned);


--
-- Name: lifecycle_abandoned_artifacts_attempted_at_idx; Type: INDEX; Schema: storage; Owner: -
--

CREATE INDEX lifecycle_abandoned_artifacts_attempted_at_idx ON storage.lifecycle_abandoned_artifacts USING btree (attempted_at);


--
-- Name: name_prefix_search; Type: INDEX; Schema: storage; Owner: -
--

CREATE INDEX name_prefix_search ON storage.objects USING btree (name text_pattern_ops);


--
-- Name: objects_archived_due_idx; Type: INDEX; Schema: storage; Owner: -
--

CREATE INDEX objects_archived_due_idx ON storage.objects USING btree (bucket_id, archived_at, name COLLATE "C") INCLUDE (id, version, is_delete_marker) WHERE (archived_at IS NOT NULL);


--
-- Name: objects_archived_order_uq; Type: INDEX; Schema: storage; Owner: -
--

CREATE UNIQUE INDEX objects_archived_order_uq ON storage.objects USING btree (bucket_id, name COLLATE "C", archived_at) WHERE (archived_at IS NOT NULL);


--
-- Name: objects_bucket_id_name_version_key; Type: INDEX; Schema: storage; Owner: -
--

CREATE UNIQUE INDEX objects_bucket_id_name_version_key ON storage.objects USING btree (bucket_id, name COLLATE "C", version) NULLS NOT DISTINCT;


--
-- Name: vector_indexes_name_bucket_id_idx; Type: INDEX; Schema: storage; Owner: -
--

CREATE UNIQUE INDEX vector_indexes_name_bucket_id_idx ON storage.vector_indexes USING btree (name, bucket_id);


--
-- Name: messages_2026_11_18_pkey; Type: INDEX ATTACH; Schema: realtime; Owner: -
--

ALTER INDEX realtime.messages_pkey ATTACH PARTITION realtime.messages_2026_11_18_pkey;


--
-- Name: messages_2026_11_18_topic_inserted_at_coalesce_idx; Type: INDEX ATTACH; Schema: realtime; Owner: -
--

ALTER INDEX realtime.messages_replay_index ATTACH PARTITION realtime.messages_2026_11_18_topic_inserted_at_coalesce_idx;


--
-- Name: messages_2026_11_19_pkey; Type: INDEX ATTACH; Schema: realtime; Owner: -
--

ALTER INDEX realtime.messages_pkey ATTACH PARTITION realtime.messages_2026_11_19_pkey;


--
-- Name: messages_2026_11_19_topic_inserted_at_coalesce_idx; Type: INDEX ATTACH; Schema: realtime; Owner: -
--

ALTER INDEX realtime.messages_replay_index ATTACH PARTITION realtime.messages_2026_11_19_topic_inserted_at_coalesce_idx;


--
-- Name: messages_2026_11_20_pkey; Type: INDEX ATTACH; Schema: realtime; Owner: -
--

ALTER INDEX realtime.messages_pkey ATTACH PARTITION realtime.messages_2026_11_20_pkey;


--
-- Name: messages_2026_11_20_topic_inserted_at_coalesce_idx; Type: INDEX ATTACH; Schema: realtime; Owner: -
--

ALTER INDEX realtime.messages_replay_index ATTACH PARTITION realtime.messages_2026_11_20_topic_inserted_at_coalesce_idx;


--
-- Name: messages_2026_11_21_pkey; Type: INDEX ATTACH; Schema: realtime; Owner: -
--

ALTER INDEX realtime.messages_pkey ATTACH PARTITION realtime.messages_2026_11_21_pkey;


--
-- Name: messages_2026_11_21_topic_inserted_at_coalesce_idx; Type: INDEX ATTACH; Schema: realtime; Owner: -
--

ALTER INDEX realtime.messages_replay_index ATTACH PARTITION realtime.messages_2026_11_21_topic_inserted_at_coalesce_idx;


--
-- Name: messages_2026_11_22_pkey; Type: INDEX ATTACH; Schema: realtime; Owner: -
--

ALTER INDEX realtime.messages_pkey ATTACH PARTITION realtime.messages_2026_11_22_pkey;


--
-- Name: messages_2026_11_22_topic_inserted_at_coalesce_idx; Type: INDEX ATTACH; Schema: realtime; Owner: -
--

ALTER INDEX realtime.messages_replay_index ATTACH PARTITION realtime.messages_2026_11_22_topic_inserted_at_coalesce_idx;


--
-- Name: messages_2026_11_23_pkey; Type: INDEX ATTACH; Schema: realtime; Owner: -
--

ALTER INDEX realtime.messages_pkey ATTACH PARTITION realtime.messages_2026_11_23_pkey;


--
-- Name: messages_2026_11_23_topic_inserted_at_coalesce_idx; Type: INDEX ATTACH; Schema: realtime; Owner: -
--

ALTER INDEX realtime.messages_replay_index ATTACH PARTITION realtime.messages_2026_11_23_topic_inserted_at_coalesce_idx;


--
-- Name: messages_2026_11_24_pkey; Type: INDEX ATTACH; Schema: realtime; Owner: -
--

ALTER INDEX realtime.messages_pkey ATTACH PARTITION realtime.messages_2026_11_24_pkey;


--
-- Name: messages_2026_11_24_topic_inserted_at_coalesce_idx; Type: INDEX ATTACH; Schema: realtime; Owner: -
--

ALTER INDEX realtime.messages_replay_index ATTACH PARTITION realtime.messages_2026_11_24_topic_inserted_at_coalesce_idx;


--
-- Name: users on_auth_user_created; Type: TRIGGER; Schema: auth; Owner: -
--

CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();


--
-- Name: notifications on_notification_created; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER on_notification_created AFTER INSERT ON public.notifications FOR EACH ROW EXECUTE FUNCTION public.deliver_notification();


--
-- Name: product_orders on_order_canceled; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER on_order_canceled AFTER UPDATE ON public.product_orders FOR EACH ROW WHEN (((new.status = 'canceled'::public.order_status) AND (old.status = 'pending'::public.order_status))) EXECUTE FUNCTION public.notify_order_canceled();


--
-- Name: product_orders on_order_confirmed; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER on_order_confirmed AFTER UPDATE ON public.product_orders FOR EACH ROW WHEN (((new.status = 'confirmed'::public.order_status) AND (old.status = 'pending'::public.order_status))) EXECUTE FUNCTION public.notify_order_confirmed();


--
-- Name: product_orders on_order_placed; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER on_order_placed AFTER INSERT ON public.product_orders FOR EACH ROW EXECUTE FUNCTION public.notify_order_placed();


--
-- Name: profiles on_profile_updated; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER on_profile_updated BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();


--
-- Name: payments payments_guard; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER payments_guard BEFORE UPDATE ON public.payments FOR EACH ROW EXECUTE FUNCTION public.payments_guard();


--
-- Name: products set_products_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER set_products_updated_at BEFORE UPDATE ON public.products FOR EACH ROW EXECUTE FUNCTION public.handle_products_updated_at();


--
-- Name: product_orders trg_assign_bg_order_number; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_assign_bg_order_number BEFORE INSERT ON public.product_orders FOR EACH ROW EXECUTE FUNCTION public.assign_bg_order_number();


--
-- Name: product_orders trg_check_milestone_rewards; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_check_milestone_rewards AFTER UPDATE ON public.product_orders FOR EACH ROW EXECUTE FUNCTION public.check_milestone_rewards();


--
-- Name: product_orders trg_check_referral_rewards; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_check_referral_rewards AFTER UPDATE ON public.product_orders FOR EACH ROW EXECUTE FUNCTION public.check_referral_rewards();


--
-- Name: game_page_descriptions trg_game_page_descriptions_set_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_game_page_descriptions_set_updated_at BEFORE UPDATE ON public.game_page_descriptions FOR EACH ROW EXECUTE FUNCTION public.set_updated_at_timestamp();


--
-- Name: profiles trg_generate_referral_code; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_generate_referral_code BEFORE INSERT ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.generate_referral_code();


--
-- Name: profiles trg_protect_profile_columns; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_protect_profile_columns BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.protect_profile_columns();


--
-- Name: product_orders trg_validate_order_insert; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_validate_order_insert BEFORE INSERT ON public.product_orders FOR EACH ROW EXECUTE FUNCTION public.validate_order_insert();


--
-- Name: product_orders trigger_notify_admins_new_order; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trigger_notify_admins_new_order AFTER INSERT ON public.product_orders FOR EACH ROW EXECUTE FUNCTION public.notify_admins_on_new_order();


--
-- Name: user_notifications trigger_send_push_notification; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trigger_send_push_notification AFTER INSERT ON public.user_notifications FOR EACH ROW EXECUTE FUNCTION public.send_push_on_notification();


--
-- Name: ug_mlbb_orders ug_guard_manual_resolved; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER ug_guard_manual_resolved BEFORE UPDATE ON public.ug_mlbb_orders FOR EACH ROW EXECUTE FUNCTION public.ug_guard_manual_resolved();


--
-- Name: banner_slides update_banner_slides_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_banner_slides_updated_at BEFORE UPDATE ON public.banner_slides FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();


--
-- Name: dynamic_products update_dynamic_products_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_dynamic_products_updated_at BEFORE UPDATE ON public.dynamic_products FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();


--
-- Name: game_product_prices update_game_product_prices_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_game_product_prices_updated_at BEFORE UPDATE ON public.game_product_prices FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();


--
-- Name: notifications update_notifications_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_notifications_updated_at BEFORE UPDATE ON public.notifications FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();


--
-- Name: offers update_offers_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_offers_updated_at BEFORE UPDATE ON public.offers FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();


--
-- Name: payment_transactions update_payment_transactions_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_payment_transactions_updated_at BEFORE UPDATE ON public.payment_transactions FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();


--
-- Name: product_categories update_product_categories_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_product_categories_updated_at BEFORE UPDATE ON public.product_categories FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();


--
-- Name: product_orders update_product_orders_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_product_orders_updated_at BEFORE UPDATE ON public.product_orders FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();


--
-- Name: subscription tr_check_filters; Type: TRIGGER; Schema: realtime; Owner: -
--

CREATE TRIGGER tr_check_filters BEFORE INSERT OR UPDATE ON realtime.subscription FOR EACH ROW EXECUTE FUNCTION realtime.subscription_check_filters();


--
-- Name: buckets enforce_bucket_name_length_trigger; Type: TRIGGER; Schema: storage; Owner: -
--

CREATE TRIGGER enforce_bucket_name_length_trigger BEFORE INSERT OR UPDATE OF name ON storage.buckets FOR EACH ROW EXECUTE FUNCTION storage.enforce_bucket_name_length();


--
-- Name: buckets enforce_versioning_status_transition; Type: TRIGGER; Schema: storage; Owner: -
--

CREATE TRIGGER enforce_versioning_status_transition BEFORE UPDATE OF versioning_status ON storage.buckets FOR EACH ROW EXECUTE FUNCTION storage.enforce_versioning_status_transition();


--
-- Name: buckets protect_active_lifecycle_states; Type: TRIGGER; Schema: storage; Owner: -
--

CREATE TRIGGER protect_active_lifecycle_states BEFORE DELETE ON storage.buckets FOR EACH ROW EXECUTE FUNCTION storage.protect_active_lifecycle_states();


--
-- Name: buckets protect_bucket_control_insert; Type: TRIGGER; Schema: storage; Owner: -
--

CREATE TRIGGER protect_bucket_control_insert BEFORE INSERT ON storage.buckets FOR EACH ROW EXECUTE FUNCTION storage.protect_bucket_control_columns('service_role');


--
-- Name: buckets protect_bucket_control_update; Type: TRIGGER; Schema: storage; Owner: -
--

CREATE TRIGGER protect_bucket_control_update BEFORE UPDATE OF lifecycle_configuration, lifecycle_configuration_generation ON storage.buckets FOR EACH ROW EXECUTE FUNCTION storage.protect_bucket_control_columns();


--
-- Name: buckets protect_bucket_control_update_role; Type: TRIGGER; Schema: storage; Owner: -
--

CREATE TRIGGER protect_bucket_control_update_role AFTER UPDATE OF lifecycle_configuration, lifecycle_configuration_generation ON storage.buckets FOR EACH ROW EXECUTE FUNCTION storage.enforce_bucket_lifecycle_service_role('service_role');


--
-- Name: buckets protect_buckets_delete; Type: TRIGGER; Schema: storage; Owner: -
--

CREATE TRIGGER protect_buckets_delete BEFORE DELETE ON storage.buckets FOR EACH STATEMENT EXECUTE FUNCTION storage.protect_delete();


--
-- Name: objects protect_objects_delete; Type: TRIGGER; Schema: storage; Owner: -
--

CREATE TRIGGER protect_objects_delete BEFORE DELETE ON storage.objects FOR EACH STATEMENT EXECUTE FUNCTION storage.protect_delete();


--
-- Name: objects update_objects_updated_at; Type: TRIGGER; Schema: storage; Owner: -
--

CREATE TRIGGER update_objects_updated_at BEFORE UPDATE ON storage.objects FOR EACH ROW EXECUTE FUNCTION storage.update_updated_at_column();


--
-- Name: buckets wake_lifecycle_on_policy_write; Type: TRIGGER; Schema: storage; Owner: -
--

CREATE TRIGGER wake_lifecycle_on_policy_write AFTER INSERT OR UPDATE OF lifecycle_configuration_generation ON storage.buckets FOR EACH ROW EXECUTE FUNCTION storage.wake_lifecycle_state();


--
-- Name: buckets wake_lifecycle_on_versioning_enable; Type: TRIGGER; Schema: storage; Owner: -
--

CREATE TRIGGER wake_lifecycle_on_versioning_enable AFTER UPDATE OF versioning_status ON storage.buckets FOR EACH ROW WHEN ((new.lifecycle_configuration IS NOT NULL)) EXECUTE FUNCTION storage.wake_lifecycle_state();


--
-- Name: identities identities_user_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.identities
    ADD CONSTRAINT identities_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: mfa_amr_claims mfa_amr_claims_session_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.mfa_amr_claims
    ADD CONSTRAINT mfa_amr_claims_session_id_fkey FOREIGN KEY (session_id) REFERENCES auth.sessions(id) ON DELETE CASCADE;


--
-- Name: mfa_challenges mfa_challenges_auth_factor_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.mfa_challenges
    ADD CONSTRAINT mfa_challenges_auth_factor_id_fkey FOREIGN KEY (factor_id) REFERENCES auth.mfa_factors(id) ON DELETE CASCADE;


--
-- Name: mfa_factors mfa_factors_user_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.mfa_factors
    ADD CONSTRAINT mfa_factors_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: mfa_recovery_code_sets mfa_recovery_code_sets_mfa_factor_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.mfa_recovery_code_sets
    ADD CONSTRAINT mfa_recovery_code_sets_mfa_factor_id_fkey FOREIGN KEY (mfa_factor_id) REFERENCES auth.mfa_factors(id) ON DELETE CASCADE;


--
-- Name: mfa_recovery_code_sets mfa_recovery_code_sets_user_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.mfa_recovery_code_sets
    ADD CONSTRAINT mfa_recovery_code_sets_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: mfa_recovery_codes mfa_recovery_codes_mfa_recovery_code_set_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.mfa_recovery_codes
    ADD CONSTRAINT mfa_recovery_codes_mfa_recovery_code_set_id_fkey FOREIGN KEY (mfa_recovery_code_set_id) REFERENCES auth.mfa_recovery_code_sets(id) ON DELETE CASCADE;


--
-- Name: oauth_authorizations oauth_authorizations_client_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.oauth_authorizations
    ADD CONSTRAINT oauth_authorizations_client_id_fkey FOREIGN KEY (client_id) REFERENCES auth.oauth_clients(id) ON DELETE CASCADE;


--
-- Name: oauth_authorizations oauth_authorizations_user_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.oauth_authorizations
    ADD CONSTRAINT oauth_authorizations_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: oauth_consents oauth_consents_client_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.oauth_consents
    ADD CONSTRAINT oauth_consents_client_id_fkey FOREIGN KEY (client_id) REFERENCES auth.oauth_clients(id) ON DELETE CASCADE;


--
-- Name: oauth_consents oauth_consents_user_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.oauth_consents
    ADD CONSTRAINT oauth_consents_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: one_time_tokens one_time_tokens_user_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.one_time_tokens
    ADD CONSTRAINT one_time_tokens_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: refresh_tokens refresh_tokens_session_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.refresh_tokens
    ADD CONSTRAINT refresh_tokens_session_id_fkey FOREIGN KEY (session_id) REFERENCES auth.sessions(id) ON DELETE CASCADE;


--
-- Name: saml_providers saml_providers_sso_provider_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.saml_providers
    ADD CONSTRAINT saml_providers_sso_provider_id_fkey FOREIGN KEY (sso_provider_id) REFERENCES auth.sso_providers(id) ON DELETE CASCADE;


--
-- Name: saml_relay_states saml_relay_states_flow_state_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.saml_relay_states
    ADD CONSTRAINT saml_relay_states_flow_state_id_fkey FOREIGN KEY (flow_state_id) REFERENCES auth.flow_state(id) ON DELETE CASCADE;


--
-- Name: saml_relay_states saml_relay_states_sso_provider_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.saml_relay_states
    ADD CONSTRAINT saml_relay_states_sso_provider_id_fkey FOREIGN KEY (sso_provider_id) REFERENCES auth.sso_providers(id) ON DELETE CASCADE;


--
-- Name: scim_tokens scim_tokens_sso_provider_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.scim_tokens
    ADD CONSTRAINT scim_tokens_sso_provider_id_fkey FOREIGN KEY (sso_provider_id) REFERENCES auth.sso_providers(id) ON DELETE CASCADE;


--
-- Name: scim_users scim_users_sso_provider_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.scim_users
    ADD CONSTRAINT scim_users_sso_provider_id_fkey FOREIGN KEY (sso_provider_id) REFERENCES auth.sso_providers(id) ON DELETE CASCADE;


--
-- Name: scim_users scim_users_user_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.scim_users
    ADD CONSTRAINT scim_users_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE SET NULL;


--
-- Name: sessions sessions_oauth_client_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.sessions
    ADD CONSTRAINT sessions_oauth_client_id_fkey FOREIGN KEY (oauth_client_id) REFERENCES auth.oauth_clients(id) ON DELETE CASCADE;


--
-- Name: sessions sessions_user_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.sessions
    ADD CONSTRAINT sessions_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: sso_domains sso_domains_sso_provider_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.sso_domains
    ADD CONSTRAINT sso_domains_sso_provider_id_fkey FOREIGN KEY (sso_provider_id) REFERENCES auth.sso_providers(id) ON DELETE CASCADE;


--
-- Name: webauthn_challenges webauthn_challenges_user_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.webauthn_challenges
    ADD CONSTRAINT webauthn_challenges_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: webauthn_credentials webauthn_credentials_user_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.webauthn_credentials
    ADD CONSTRAINT webauthn_credentials_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: announcements announcements_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.announcements
    ADD CONSTRAINT announcements_created_by_fkey FOREIGN KEY (created_by) REFERENCES auth.users(id);


--
-- Name: backup_codes backup_codes_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.backup_codes
    ADD CONSTRAINT backup_codes_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: billing_info billing_info_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.billing_info
    ADD CONSTRAINT billing_info_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: coupons coupons_used_on_order_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.coupons
    ADD CONSTRAINT coupons_used_on_order_id_fkey FOREIGN KEY (used_on_order_id) REFERENCES public.product_orders(id) ON DELETE SET NULL;


--
-- Name: coupons coupons_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.coupons
    ADD CONSTRAINT coupons_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE;


--
-- Name: dynamic_products dynamic_products_category_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.dynamic_products
    ADD CONSTRAINT dynamic_products_category_id_fkey FOREIGN KEY (category_id) REFERENCES public.product_categories(id) ON DELETE SET NULL;


--
-- Name: dynamic_products dynamic_products_offer_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.dynamic_products
    ADD CONSTRAINT dynamic_products_offer_id_fkey FOREIGN KEY (offer_id) REFERENCES public.offers(id) ON DELETE SET NULL;


--
-- Name: login_history login_history_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.login_history
    ADD CONSTRAINT login_history_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: notifications notifications_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_created_by_fkey FOREIGN KEY (created_by) REFERENCES auth.users(id);


--
-- Name: payment_transactions payment_transactions_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payment_transactions
    ADD CONSTRAINT payment_transactions_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE;


--
-- Name: payments payments_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE SET NULL;


--
-- Name: payout_methods payout_methods_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payout_methods
    ADD CONSTRAINT payout_methods_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: products products_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT products_created_by_fkey FOREIGN KEY (created_by) REFERENCES auth.users(id);


--
-- Name: profiles profiles_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.profiles
    ADD CONSTRAINT profiles_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: profiles profiles_referred_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.profiles
    ADD CONSTRAINT profiles_referred_by_fkey FOREIGN KEY (referred_by) REFERENCES public.profiles(id) ON DELETE SET NULL;


--
-- Name: push_subscriptions push_subscriptions_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.push_subscriptions
    ADD CONSTRAINT push_subscriptions_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE;


--
-- Name: referrals referrals_referee_first_order_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.referrals
    ADD CONSTRAINT referrals_referee_first_order_id_fkey FOREIGN KEY (referee_first_order_id) REFERENCES public.product_orders(id) ON DELETE SET NULL;


--
-- Name: referrals referrals_referee_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.referrals
    ADD CONSTRAINT referrals_referee_id_fkey FOREIGN KEY (referee_id) REFERENCES public.profiles(id) ON DELETE CASCADE;


--
-- Name: referrals referrals_referrer_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.referrals
    ADD CONSTRAINT referrals_referrer_id_fkey FOREIGN KEY (referrer_id) REFERENCES public.profiles(id) ON DELETE CASCADE;


--
-- Name: subscriptions subscriptions_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.subscriptions
    ADD CONSTRAINT subscriptions_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: support_tickets support_tickets_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.support_tickets
    ADD CONSTRAINT support_tickets_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: ticket_messages ticket_messages_sender_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ticket_messages
    ADD CONSTRAINT ticket_messages_sender_id_fkey FOREIGN KEY (sender_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: ticket_messages ticket_messages_ticket_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ticket_messages
    ADD CONSTRAINT ticket_messages_ticket_id_fkey FOREIGN KEY (ticket_id) REFERENCES public.support_tickets(id) ON DELETE CASCADE;


--
-- Name: ug_mlbb_manual_actions ug_mlbb_manual_actions_order_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ug_mlbb_manual_actions
    ADD CONSTRAINT ug_mlbb_manual_actions_order_id_fkey FOREIGN KEY (order_id) REFERENCES public.ug_mlbb_orders(id) ON DELETE CASCADE;


--
-- Name: ug_mlbb_orders ug_mlbb_orders_coupon_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ug_mlbb_orders
    ADD CONSTRAINT ug_mlbb_orders_coupon_id_fkey FOREIGN KEY (coupon_id) REFERENCES public.ug_coupons(id) ON DELETE SET NULL;


--
-- Name: ug_mlbb_orders ug_mlbb_orders_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ug_mlbb_orders
    ADD CONSTRAINT ug_mlbb_orders_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: user_notifications user_notifications_notification_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_notifications
    ADD CONSTRAINT user_notifications_notification_id_fkey FOREIGN KEY (notification_id) REFERENCES public.notifications(id) ON DELETE CASCADE;


--
-- Name: user_notifications user_notifications_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_notifications
    ADD CONSTRAINT user_notifications_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE;


--
-- Name: user_roles user_roles_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_roles
    ADD CONSTRAINT user_roles_created_by_fkey FOREIGN KEY (created_by) REFERENCES auth.users(id);


--
-- Name: user_roles user_roles_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_roles
    ADD CONSTRAINT user_roles_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: voucher_codes voucher_codes_order_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.voucher_codes
    ADD CONSTRAINT voucher_codes_order_id_fkey FOREIGN KEY (order_id) REFERENCES public.product_orders(id) ON DELETE SET NULL;


--
-- Name: wallet_activity_logs wallet_activity_logs_order_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wallet_activity_logs
    ADD CONSTRAINT wallet_activity_logs_order_id_fkey FOREIGN KEY (order_id) REFERENCES public.product_orders(id) ON DELETE SET NULL;


--
-- Name: wallet_pins wallet_pins_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wallet_pins
    ADD CONSTRAINT wallet_pins_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: wishlists wishlists_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wishlists
    ADD CONSTRAINT wishlists_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: bucket_lifecycle_states bucket_lifecycle_states_bucket_id_fkey; Type: FK CONSTRAINT; Schema: storage; Owner: -
--

ALTER TABLE ONLY storage.bucket_lifecycle_states
    ADD CONSTRAINT bucket_lifecycle_states_bucket_id_fkey FOREIGN KEY (bucket_id) REFERENCES storage.buckets(id) ON DELETE CASCADE;


--
-- Name: objects objects_bucketId_fkey; Type: FK CONSTRAINT; Schema: storage; Owner: -
--

ALTER TABLE ONLY storage.objects
    ADD CONSTRAINT "objects_bucketId_fkey" FOREIGN KEY (bucket_id) REFERENCES storage.buckets(id);


--
-- Name: s3_multipart_uploads s3_multipart_uploads_bucket_id_fkey; Type: FK CONSTRAINT; Schema: storage; Owner: -
--

ALTER TABLE ONLY storage.s3_multipart_uploads
    ADD CONSTRAINT s3_multipart_uploads_bucket_id_fkey FOREIGN KEY (bucket_id) REFERENCES storage.buckets(id);


--
-- Name: s3_multipart_uploads_parts s3_multipart_uploads_parts_bucket_id_fkey; Type: FK CONSTRAINT; Schema: storage; Owner: -
--

ALTER TABLE ONLY storage.s3_multipart_uploads_parts
    ADD CONSTRAINT s3_multipart_uploads_parts_bucket_id_fkey FOREIGN KEY (bucket_id) REFERENCES storage.buckets(id);


--
-- Name: s3_multipart_uploads_parts s3_multipart_uploads_parts_upload_id_fkey; Type: FK CONSTRAINT; Schema: storage; Owner: -
--

ALTER TABLE ONLY storage.s3_multipart_uploads_parts
    ADD CONSTRAINT s3_multipart_uploads_parts_upload_id_fkey FOREIGN KEY (upload_id) REFERENCES storage.s3_multipart_uploads(id) ON DELETE CASCADE;


--
-- Name: vector_indexes vector_indexes_bucket_id_fkey; Type: FK CONSTRAINT; Schema: storage; Owner: -
--

ALTER TABLE ONLY storage.vector_indexes
    ADD CONSTRAINT vector_indexes_bucket_id_fkey FOREIGN KEY (bucket_id) REFERENCES storage.buckets_vectors(id);


--
-- Name: audit_log_entries; Type: ROW SECURITY; Schema: auth; Owner: -
--

ALTER TABLE auth.audit_log_entries ENABLE ROW LEVEL SECURITY;

--
-- Name: flow_state; Type: ROW SECURITY; Schema: auth; Owner: -
--

ALTER TABLE auth.flow_state ENABLE ROW LEVEL SECURITY;

--
-- Name: identities; Type: ROW SECURITY; Schema: auth; Owner: -
--

ALTER TABLE auth.identities ENABLE ROW LEVEL SECURITY;

--
-- Name: instances; Type: ROW SECURITY; Schema: auth; Owner: -
--

ALTER TABLE auth.instances ENABLE ROW LEVEL SECURITY;

--
-- Name: mfa_amr_claims; Type: ROW SECURITY; Schema: auth; Owner: -
--

ALTER TABLE auth.mfa_amr_claims ENABLE ROW LEVEL SECURITY;

--
-- Name: mfa_challenges; Type: ROW SECURITY; Schema: auth; Owner: -
--

ALTER TABLE auth.mfa_challenges ENABLE ROW LEVEL SECURITY;

--
-- Name: mfa_factors; Type: ROW SECURITY; Schema: auth; Owner: -
--

ALTER TABLE auth.mfa_factors ENABLE ROW LEVEL SECURITY;

--
-- Name: one_time_tokens; Type: ROW SECURITY; Schema: auth; Owner: -
--

ALTER TABLE auth.one_time_tokens ENABLE ROW LEVEL SECURITY;

--
-- Name: refresh_tokens; Type: ROW SECURITY; Schema: auth; Owner: -
--

ALTER TABLE auth.refresh_tokens ENABLE ROW LEVEL SECURITY;

--
-- Name: saml_providers; Type: ROW SECURITY; Schema: auth; Owner: -
--

ALTER TABLE auth.saml_providers ENABLE ROW LEVEL SECURITY;

--
-- Name: saml_relay_states; Type: ROW SECURITY; Schema: auth; Owner: -
--

ALTER TABLE auth.saml_relay_states ENABLE ROW LEVEL SECURITY;

--
-- Name: schema_migrations; Type: ROW SECURITY; Schema: auth; Owner: -
--

ALTER TABLE auth.schema_migrations ENABLE ROW LEVEL SECURITY;

--
-- Name: sessions; Type: ROW SECURITY; Schema: auth; Owner: -
--

ALTER TABLE auth.sessions ENABLE ROW LEVEL SECURITY;

--
-- Name: sso_domains; Type: ROW SECURITY; Schema: auth; Owner: -
--

ALTER TABLE auth.sso_domains ENABLE ROW LEVEL SECURITY;

--
-- Name: sso_providers; Type: ROW SECURITY; Schema: auth; Owner: -
--

ALTER TABLE auth.sso_providers ENABLE ROW LEVEL SECURITY;

--
-- Name: users; Type: ROW SECURITY; Schema: auth; Owner: -
--

ALTER TABLE auth.users ENABLE ROW LEVEL SECURITY;

--
-- Name: developer_maintenance_log Admins and developers can view maintenance log; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins and developers can view maintenance log" ON public.developer_maintenance_log FOR SELECT TO authenticated USING ((public.is_admin() OR public.has_role(auth.uid(), 'developer'::public.app_role)));


--
-- Name: coupons Admins can manage all coupons; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can manage all coupons" ON public.coupons TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());


--
-- Name: ticket_messages Admins can manage all messages; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can manage all messages" ON public.ticket_messages TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());


--
-- Name: support_tickets Admins can manage all tickets; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can manage all tickets" ON public.support_tickets TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());


--
-- Name: user_notifications Admins can manage all user notifications; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can manage all user notifications" ON public.user_notifications USING (public.is_admin()) WITH CHECK (public.is_admin());


--
-- Name: announcements Admins can manage announcements; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can manage announcements" ON public.announcements TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());


--
-- Name: archived_orders Admins can manage archived orders; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can manage archived orders" ON public.archived_orders USING (public.is_admin()) WITH CHECK (public.is_admin());


--
-- Name: banner_slides Admins can manage banner slides; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can manage banner slides" ON public.banner_slides USING (public.is_admin()) WITH CHECK (public.is_admin());


--
-- Name: product_categories Admins can manage categories; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can manage categories" ON public.product_categories USING (public.is_admin()) WITH CHECK (public.is_admin());


--
-- Name: cleanup_settings Admins can manage cleanup settings; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can manage cleanup settings" ON public.cleanup_settings USING (public.is_admin()) WITH CHECK (public.is_admin());


--
-- Name: coupon_rules Admins can manage coupon rules; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can manage coupon rules" ON public.coupon_rules USING (public.is_admin()) WITH CHECK (public.is_admin());


--
-- Name: dynamic_products Admins can manage dynamic products; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can manage dynamic products" ON public.dynamic_products USING (public.is_admin()) WITH CHECK (public.is_admin());


--
-- Name: game_product_prices Admins can manage game prices; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can manage game prices" ON public.game_product_prices USING (public.is_admin()) WITH CHECK (public.is_admin());


--
-- Name: reward_milestones Admins can manage milestones; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can manage milestones" ON public.reward_milestones TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());


--
-- Name: notifications Admins can manage notifications; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can manage notifications" ON public.notifications USING (public.is_admin()) WITH CHECK (public.is_admin());


--
-- Name: offers Admins can manage offers; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can manage offers" ON public.offers USING (public.is_admin()) WITH CHECK (public.is_admin());


--
-- Name: referral_settings Admins can manage referral settings; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can manage referral settings" ON public.referral_settings TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());


--
-- Name: referrals Admins can manage referrals; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can manage referrals" ON public.referrals TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());


--
-- Name: system_settings Admins can manage system_settings; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can manage system_settings" ON public.system_settings TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role)) WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));


--
-- Name: voucher_codes Admins can manage voucher codes; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can manage voucher codes" ON public.voucher_codes USING (public.is_admin()) WITH CHECK (public.is_admin());


--
-- Name: wallet_activity_logs Admins can manage wallet activity logs; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can manage wallet activity logs" ON public.wallet_activity_logs USING (public.is_admin()) WITH CHECK (public.is_admin());


--
-- Name: product_orders Admins can update all orders; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can update all orders" ON public.product_orders FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());


--
-- Name: profiles Admins can update all profiles; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can update all profiles" ON public.profiles FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());


--
-- Name: activity_logs Admins can view activity logs; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can view activity logs" ON public.activity_logs FOR SELECT USING (public.is_admin());


--
-- Name: product_orders Admins can view all orders; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can view all orders" ON public.product_orders FOR SELECT TO authenticated USING (public.is_admin());


--
-- Name: profiles Admins can view all profiles; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can view all profiles" ON public.profiles FOR SELECT TO authenticated USING (public.is_admin());


--
-- Name: push_subscriptions Admins can view all push subscriptions; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can view all push subscriptions" ON public.push_subscriptions FOR SELECT USING (public.is_admin());


--
-- Name: subscriptions Admins can view all subscriptions; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can view all subscriptions" ON public.subscriptions FOR SELECT TO authenticated USING (public.is_admin());


--
-- Name: payment_transactions Admins can view all transactions; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can view all transactions" ON public.payment_transactions FOR SELECT USING (public.is_admin());


--
-- Name: wishlists Admins can view all wishlists; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can view all wishlists" ON public.wishlists FOR SELECT TO authenticated USING (public.is_admin());


--
-- Name: cleanup_logs Admins can view cleanup logs; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can view cleanup logs" ON public.cleanup_logs FOR SELECT USING (public.is_admin());


--
-- Name: system_daily_reports Admins can view daily reports; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can view daily reports" ON public.system_daily_reports FOR SELECT TO authenticated USING (public.is_admin());


--
-- Name: developer_service_pricing Admins can view service pricing; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can view service pricing" ON public.developer_service_pricing FOR SELECT TO authenticated USING (public.is_admin());


--
-- Name: game_page_descriptions Admins manage game page descriptions; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins manage game page descriptions" ON public.game_page_descriptions USING ((public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'super_admin'::public.app_role) OR public.has_role(auth.uid(), 'sub_admin'::public.app_role))) WITH CHECK ((public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'super_admin'::public.app_role) OR public.has_role(auth.uid(), 'sub_admin'::public.app_role)));


--
-- Name: payment_page_settings Admins manage payment page settings; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins manage payment page settings" ON public.payment_page_settings TO authenticated USING ((public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'super_admin'::public.app_role))) WITH CHECK ((public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'super_admin'::public.app_role)));


--
-- Name: ug_mlbb_manual_actions Admins read manual actions; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins read manual actions" ON public.ug_mlbb_manual_actions FOR SELECT TO authenticated USING ((public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'super_admin'::public.app_role) OR public.has_role(auth.uid(), 'sub_admin'::public.app_role)));


--
-- Name: payment_events Admins read payment events; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins read payment events" ON public.payment_events FOR SELECT TO authenticated USING ((public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'super_admin'::public.app_role)));


--
-- Name: game_page_descriptions Anyone can read active game page descriptions; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Anyone can read active game page descriptions" ON public.game_page_descriptions FOR SELECT USING ((is_active = true));


--
-- Name: payment_page_settings Anyone can read payment page settings; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Anyone can read payment page settings" ON public.payment_page_settings FOR SELECT TO authenticated, anon USING (true);


--
-- Name: system_settings Anyone can read system_settings; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Anyone can read system_settings" ON public.system_settings FOR SELECT TO authenticated, anon USING (true);


--
-- Name: announcements Anyone can view active announcements; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Anyone can view active announcements" ON public.announcements FOR SELECT TO authenticated USING ((is_active = true));


--
-- Name: banner_slides Anyone can view active banner slides; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Anyone can view active banner slides" ON public.banner_slides FOR SELECT USING ((is_active = true));


--
-- Name: product_categories Anyone can view active categories; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Anyone can view active categories" ON public.product_categories FOR SELECT USING ((is_active = true));


--
-- Name: game_product_prices Anyone can view active game prices; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Anyone can view active game prices" ON public.game_product_prices FOR SELECT USING ((is_active = true));


--
-- Name: offers Anyone can view active offers; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Anyone can view active offers" ON public.offers FOR SELECT USING ((is_active = true));


--
-- Name: dynamic_products Anyone can view active products; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Anyone can view active products" ON public.dynamic_products FOR SELECT USING ((is_active = true));


--
-- Name: products Anyone can view active products; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Anyone can view active products" ON public.products FOR SELECT USING ((is_active = true));


--
-- Name: feature_flags Anyone can view feature flags; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Anyone can view feature flags" ON public.feature_flags FOR SELECT TO authenticated USING (true);


--
-- Name: referral_settings Anyone can view referral settings; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Anyone can view referral settings" ON public.referral_settings FOR SELECT TO authenticated USING (true);


--
-- Name: coupon_rules Authenticated users can view active rules; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Authenticated users can view active rules" ON public.coupon_rules FOR SELECT TO authenticated USING ((is_active = true));


--
-- Name: feature_flags Developers can manage feature flags; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Developers can manage feature flags" ON public.feature_flags TO authenticated USING (public.has_role(auth.uid(), 'developer'::public.app_role)) WITH CHECK (public.has_role(auth.uid(), 'developer'::public.app_role));


--
-- Name: developer_maintenance_log Developers can manage maintenance log; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Developers can manage maintenance log" ON public.developer_maintenance_log TO authenticated USING (public.has_role(auth.uid(), 'developer'::public.app_role)) WITH CHECK (public.has_role(auth.uid(), 'developer'::public.app_role));


--
-- Name: developer_service_pricing Developers can manage service pricing; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Developers can manage service pricing" ON public.developer_service_pricing TO authenticated USING (public.has_role(auth.uid(), 'developer'::public.app_role)) WITH CHECK (public.has_role(auth.uid(), 'developer'::public.app_role));


--
-- Name: role_permissions Only super admins can manage role permissions; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Only super admins can manage role permissions" ON public.role_permissions USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());


--
-- Name: support_tickets Users can create own tickets; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can create own tickets" ON public.support_tickets FOR INSERT TO authenticated WITH CHECK ((auth.uid() = user_id));


--
-- Name: payment_transactions Users can insert own transactions; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can insert own transactions" ON public.payment_transactions FOR INSERT WITH CHECK ((auth.uid() = user_id));


--
-- Name: push_subscriptions Users can manage own push subscriptions; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can manage own push subscriptions" ON public.push_subscriptions USING ((auth.uid() = user_id)) WITH CHECK ((auth.uid() = user_id));


--
-- Name: subscriptions Users can manage own subscriptions; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can manage own subscriptions" ON public.subscriptions TO authenticated USING ((auth.uid() = user_id)) WITH CHECK ((auth.uid() = user_id));


--
-- Name: wishlists Users can manage own wishlists; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can manage own wishlists" ON public.wishlists TO authenticated USING ((auth.uid() = user_id)) WITH CHECK ((auth.uid() = user_id));


--
-- Name: ticket_messages Users can send messages on own tickets; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can send messages on own tickets" ON public.ticket_messages FOR INSERT TO authenticated WITH CHECK (((auth.uid() = sender_id) AND (EXISTS ( SELECT 1
   FROM public.support_tickets st
  WHERE ((st.id = ticket_messages.ticket_id) AND (st.user_id = auth.uid()))))));


--
-- Name: user_notifications Users can update own notification status; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can update own notification status" ON public.user_notifications FOR UPDATE USING ((auth.uid() = user_id)) WITH CHECK ((auth.uid() = user_id));


--
-- Name: profiles Users can update own profile; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING ((auth.uid() = id));


--
-- Name: support_tickets Users can update own tickets; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can update own tickets" ON public.support_tickets FOR UPDATE TO authenticated USING ((auth.uid() = user_id));


--
-- Name: reward_milestones Users can view active milestones; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can view active milestones" ON public.reward_milestones FOR SELECT TO authenticated USING ((is_active = true));


--
-- Name: notifications Users can view active notifications targeted to them; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can view active notifications targeted to them" ON public.notifications FOR SELECT USING (((is_active = true) AND ((target_type = 'all'::public.notification_target_type) OR (( SELECT profiles.email
   FROM public.profiles
  WHERE (profiles.id = auth.uid())) = ANY (target_emails)))));


--
-- Name: ticket_messages Users can view messages of own tickets; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can view messages of own tickets" ON public.ticket_messages FOR SELECT TO authenticated USING ((EXISTS ( SELECT 1
   FROM public.support_tickets st
  WHERE ((st.id = ticket_messages.ticket_id) AND (st.user_id = auth.uid())))));


--
-- Name: coupons Users can view own coupons; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can view own coupons" ON public.coupons FOR SELECT TO authenticated USING ((auth.uid() = user_id));


--
-- Name: user_notifications Users can view own notification status; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can view own notification status" ON public.user_notifications FOR SELECT USING ((auth.uid() = user_id));


--
-- Name: product_orders Users can view own orders; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can view own orders" ON public.product_orders FOR SELECT TO authenticated USING ((auth.uid() = user_id));


--
-- Name: profiles Users can view own profile; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING ((auth.uid() = id));


--
-- Name: referrals Users can view own referrals; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can view own referrals" ON public.referrals FOR SELECT TO authenticated USING (((auth.uid() = referrer_id) OR (auth.uid() = referee_id)));


--
-- Name: user_roles Users can view own roles; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can view own roles" ON public.user_roles FOR SELECT TO authenticated USING ((auth.uid() = user_id));


--
-- Name: support_tickets Users can view own tickets; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can view own tickets" ON public.support_tickets FOR SELECT TO authenticated USING ((auth.uid() = user_id));


--
-- Name: payment_transactions Users can view own transactions; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can view own transactions" ON public.payment_transactions FOR SELECT USING ((auth.uid() = user_id));


--
-- Name: payment_transactions Users cannot update transactions directly; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users cannot update transactions directly" ON public.payment_transactions FOR UPDATE USING (false) WITH CHECK (false);


--
-- Name: payments Users read own payments; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users read own payments" ON public.payments FOR SELECT TO authenticated USING (((user_id = auth.uid()) OR public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'super_admin'::public.app_role)));


--
-- Name: activity_logs; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

--
-- Name: ug_products admin read products; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "admin read products" ON public.ug_products FOR SELECT TO authenticated USING (public.is_admin());


--
-- Name: ug_pricing_settings admin read settings; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "admin read settings" ON public.ug_pricing_settings FOR SELECT TO authenticated USING (public.is_admin());


--
-- Name: ug_products admin update products; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "admin update products" ON public.ug_products FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());


--
-- Name: ug_pricing_settings admin update settings; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "admin update settings" ON public.ug_pricing_settings FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());


--
-- Name: ug_coupons admins manage ug coupons; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "admins manage ug coupons" ON public.ug_coupons TO authenticated USING ((public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'super_admin'::public.app_role))) WITH CHECK ((public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'super_admin'::public.app_role)));


--
-- Name: security_flags admins read flags; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "admins read flags" ON public.security_flags FOR SELECT TO authenticated USING ((public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'super_admin'::public.app_role)));


--
-- Name: payment_incidents admins read incidents; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "admins read incidents" ON public.payment_incidents FOR SELECT TO authenticated USING ((public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'super_admin'::public.app_role)));


--
-- Name: mlbb_fulfillment_mode admins read mlbb mode; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "admins read mlbb mode" ON public.mlbb_fulfillment_mode FOR SELECT TO authenticated USING ((public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'super_admin'::public.app_role)));


--
-- Name: payment_health_checks admins read payment health; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "admins read payment health" ON public.payment_health_checks FOR SELECT TO authenticated USING (public.is_admin());


--
-- Name: security_flags admins update flags; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "admins update flags" ON public.security_flags FOR UPDATE TO authenticated USING ((public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'super_admin'::public.app_role)));


--
-- Name: payment_incidents admins update incidents; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "admins update incidents" ON public.payment_incidents FOR UPDATE TO authenticated USING ((public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'super_admin'::public.app_role)));


--
-- Name: payment_method_status admins update method status; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "admins update method status" ON public.payment_method_status FOR UPDATE TO authenticated USING ((public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'super_admin'::public.app_role)));


--
-- Name: mlbb_fulfillment_mode admins update mlbb mode; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "admins update mlbb mode" ON public.mlbb_fulfillment_mode FOR UPDATE TO authenticated USING ((public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'super_admin'::public.app_role))) WITH CHECK ((public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'super_admin'::public.app_role)));


--
-- Name: announcements; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;

--
-- Name: payment_method_status anyone reads method status; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "anyone reads method status" ON public.payment_method_status FOR SELECT TO authenticated, anon USING (true);


--
-- Name: archived_orders; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.archived_orders ENABLE ROW LEVEL SECURITY;

--
-- Name: backup_codes; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.backup_codes ENABLE ROW LEVEL SECURITY;

--
-- Name: banner_slides; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.banner_slides ENABLE ROW LEVEL SECURITY;

--
-- Name: billing_info; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.billing_info ENABLE ROW LEVEL SECURITY;

--
-- Name: cleanup_logs; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.cleanup_logs ENABLE ROW LEVEL SECURITY;

--
-- Name: cleanup_settings; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.cleanup_settings ENABLE ROW LEVEL SECURITY;

--
-- Name: coupon_rules; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.coupon_rules ENABLE ROW LEVEL SECURITY;

--
-- Name: coupons; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;

--
-- Name: developer_maintenance_log; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.developer_maintenance_log ENABLE ROW LEVEL SECURITY;

--
-- Name: developer_service_pricing; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.developer_service_pricing ENABLE ROW LEVEL SECURITY;

--
-- Name: dynamic_products; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.dynamic_products ENABLE ROW LEVEL SECURITY;

--
-- Name: feature_flags; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.feature_flags ENABLE ROW LEVEL SECURITY;

--
-- Name: game_page_descriptions; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.game_page_descriptions ENABLE ROW LEVEL SECURITY;

--
-- Name: game_product_prices; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.game_product_prices ENABLE ROW LEVEL SECURITY;

--
-- Name: login_history; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.login_history ENABLE ROW LEVEL SECURITY;

--
-- Name: mlbb_fulfillment_mode; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.mlbb_fulfillment_mode ENABLE ROW LEVEL SECURITY;

--
-- Name: notifications; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

--
-- Name: offers; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.offers ENABLE ROW LEVEL SECURITY;

--
-- Name: billing_info own billing; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "own billing" ON public.billing_info TO authenticated USING ((user_id = auth.uid())) WITH CHECK ((user_id = auth.uid()));


--
-- Name: login_history own login history insert; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "own login history insert" ON public.login_history FOR INSERT TO authenticated WITH CHECK ((user_id = auth.uid()));


--
-- Name: login_history own login history read; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "own login history read" ON public.login_history FOR SELECT TO authenticated USING ((user_id = auth.uid()));


--
-- Name: ug_mlbb_orders own or admin orders; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "own or admin orders" ON public.ug_mlbb_orders FOR SELECT TO authenticated USING (((user_id = auth.uid()) OR public.is_admin()));


--
-- Name: payout_methods own payout methods; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "own payout methods" ON public.payout_methods TO authenticated USING ((user_id = auth.uid())) WITH CHECK ((user_id = auth.uid()));


--
-- Name: payment_events; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.payment_events ENABLE ROW LEVEL SECURITY;

--
-- Name: payment_health_checks; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.payment_health_checks ENABLE ROW LEVEL SECURITY;

--
-- Name: payment_incidents; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.payment_incidents ENABLE ROW LEVEL SECURITY;

--
-- Name: payment_method_status; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.payment_method_status ENABLE ROW LEVEL SECURITY;

--
-- Name: payment_page_settings; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.payment_page_settings ENABLE ROW LEVEL SECURITY;

--
-- Name: payment_recovery_leases; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.payment_recovery_leases ENABLE ROW LEVEL SECURITY;

--
-- Name: payment_settlements; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.payment_settlements ENABLE ROW LEVEL SECURITY;

--
-- Name: payment_transactions; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.payment_transactions ENABLE ROW LEVEL SECURITY;

--
-- Name: payments; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;

--
-- Name: payout_methods; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.payout_methods ENABLE ROW LEVEL SECURITY;

--
-- Name: platform_revenue; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.platform_revenue ENABLE ROW LEVEL SECURITY;

--
-- Name: product_categories; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.product_categories ENABLE ROW LEVEL SECURITY;

--
-- Name: product_orders; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.product_orders ENABLE ROW LEVEL SECURITY;

--
-- Name: products; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

--
-- Name: profiles; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

--
-- Name: push_subscriptions; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.push_subscriptions ENABLE ROW LEVEL SECURITY;

--
-- Name: referral_settings; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.referral_settings ENABLE ROW LEVEL SECURITY;

--
-- Name: referrals; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.referrals ENABLE ROW LEVEL SECURITY;

--
-- Name: platform_revenue revenue admin only; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "revenue admin only" ON public.platform_revenue FOR SELECT USING (public.is_admin());


--
-- Name: reward_milestones; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.reward_milestones ENABLE ROW LEVEL SECURITY;

--
-- Name: role_permissions; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.role_permissions ENABLE ROW LEVEL SECURITY;

--
-- Name: security_flags; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.security_flags ENABLE ROW LEVEL SECURITY;

--
-- Name: subscriptions; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;

--
-- Name: support_tickets; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.support_tickets ENABLE ROW LEVEL SECURITY;

--
-- Name: system_daily_reports; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.system_daily_reports ENABLE ROW LEVEL SECURITY;

--
-- Name: system_settings; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.system_settings ENABLE ROW LEVEL SECURITY;

--
-- Name: ticket_messages; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.ticket_messages ENABLE ROW LEVEL SECURITY;

--
-- Name: ug_coupons; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.ug_coupons ENABLE ROW LEVEL SECURITY;

--
-- Name: ug_mlbb_manual_actions; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.ug_mlbb_manual_actions ENABLE ROW LEVEL SECURITY;

--
-- Name: ug_mlbb_orders; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.ug_mlbb_orders ENABLE ROW LEVEL SECURITY;

--
-- Name: ug_pricing_settings; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.ug_pricing_settings ENABLE ROW LEVEL SECURITY;

--
-- Name: ug_products; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.ug_products ENABLE ROW LEVEL SECURITY;

--
-- Name: user_notifications; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.user_notifications ENABLE ROW LEVEL SECURITY;

--
-- Name: user_roles; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

--
-- Name: voucher_codes; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.voucher_codes ENABLE ROW LEVEL SECURITY;

--
-- Name: wallet_activity_logs; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.wallet_activity_logs ENABLE ROW LEVEL SECURITY;

--
-- Name: wallet_pins; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.wallet_pins ENABLE ROW LEVEL SECURITY;

--
-- Name: wishlists; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.wishlists ENABLE ROW LEVEL SECURITY;

--
-- Name: messages; Type: ROW SECURITY; Schema: realtime; Owner: -
--

ALTER TABLE realtime.messages ENABLE ROW LEVEL SECURITY;

--
-- Name: objects Admins can delete banner images; Type: POLICY; Schema: storage; Owner: -
--

CREATE POLICY "Admins can delete banner images" ON storage.objects FOR DELETE USING (((bucket_id = 'banner-images'::text) AND public.is_admin()));


--
-- Name: objects Admins can delete notification images; Type: POLICY; Schema: storage; Owner: -
--

CREATE POLICY "Admins can delete notification images" ON storage.objects FOR DELETE USING (((bucket_id = 'notification-images'::text) AND public.is_admin()));


--
-- Name: objects Admins can delete payment screenshots; Type: POLICY; Schema: storage; Owner: -
--

CREATE POLICY "Admins can delete payment screenshots" ON storage.objects FOR DELETE USING (((bucket_id = 'payment-screenshots'::text) AND public.is_admin()));


--
-- Name: objects Admins can delete product images; Type: POLICY; Schema: storage; Owner: -
--

CREATE POLICY "Admins can delete product images" ON storage.objects FOR DELETE USING (((bucket_id = 'product-images'::text) AND public.is_admin()));


--
-- Name: objects Admins can update banner images; Type: POLICY; Schema: storage; Owner: -
--

CREATE POLICY "Admins can update banner images" ON storage.objects FOR UPDATE USING (((bucket_id = 'banner-images'::text) AND public.is_admin()));


--
-- Name: objects Admins can update notification images; Type: POLICY; Schema: storage; Owner: -
--

CREATE POLICY "Admins can update notification images" ON storage.objects FOR UPDATE USING (((bucket_id = 'notification-images'::text) AND public.is_admin()));


--
-- Name: objects Admins can update product images; Type: POLICY; Schema: storage; Owner: -
--

CREATE POLICY "Admins can update product images" ON storage.objects FOR UPDATE USING (((bucket_id = 'product-images'::text) AND public.is_admin()));


--
-- Name: objects Admins can upload banner images; Type: POLICY; Schema: storage; Owner: -
--

CREATE POLICY "Admins can upload banner images" ON storage.objects FOR INSERT WITH CHECK (((bucket_id = 'banner-images'::text) AND public.is_admin()));


--
-- Name: objects Admins can upload notification images; Type: POLICY; Schema: storage; Owner: -
--

CREATE POLICY "Admins can upload notification images" ON storage.objects FOR INSERT WITH CHECK (((bucket_id = 'notification-images'::text) AND public.is_admin()));


--
-- Name: objects Admins can upload product images; Type: POLICY; Schema: storage; Owner: -
--

CREATE POLICY "Admins can upload product images" ON storage.objects FOR INSERT WITH CHECK (((bucket_id = 'product-images'::text) AND public.is_admin()));


--
-- Name: objects Admins can view storage objects metadata; Type: POLICY; Schema: storage; Owner: -
--

CREATE POLICY "Admins can view storage objects metadata" ON storage.objects FOR SELECT USING (public.is_admin());


--
-- Name: objects Allow authenticated users to upload screenshots; Type: POLICY; Schema: storage; Owner: -
--

CREATE POLICY "Allow authenticated users to upload screenshots" ON storage.objects FOR INSERT TO authenticated WITH CHECK (((bucket_id = 'payment-screenshots'::text) AND ((auth.uid())::text = (storage.foldername(name))[1])));


--
-- Name: objects Allow users to view their own screenshots; Type: POLICY; Schema: storage; Owner: -
--

CREATE POLICY "Allow users to view their own screenshots" ON storage.objects FOR SELECT TO authenticated USING (((bucket_id = 'payment-screenshots'::text) AND ((auth.uid())::text = (storage.foldername(name))[1])));


--
-- Name: objects Anyone can view banner images; Type: POLICY; Schema: storage; Owner: -
--

CREATE POLICY "Anyone can view banner images" ON storage.objects FOR SELECT USING ((bucket_id = 'banner-images'::text));


--
-- Name: objects Anyone can view notification images; Type: POLICY; Schema: storage; Owner: -
--

CREATE POLICY "Anyone can view notification images" ON storage.objects FOR SELECT USING ((bucket_id = 'notification-images'::text));


--
-- Name: objects Anyone can view product images; Type: POLICY; Schema: storage; Owner: -
--

CREATE POLICY "Anyone can view product images" ON storage.objects FOR SELECT USING ((bucket_id = 'product-images'::text));


--
-- Name: objects Users can delete own screenshots; Type: POLICY; Schema: storage; Owner: -
--

CREATE POLICY "Users can delete own screenshots" ON storage.objects FOR DELETE TO authenticated USING (((bucket_id = 'payment-screenshots'::text) AND ((auth.uid())::text = (storage.foldername(name))[1])));


--
-- Name: objects Users can upload own screenshots; Type: POLICY; Schema: storage; Owner: -
--

CREATE POLICY "Users can upload own screenshots" ON storage.objects FOR INSERT TO authenticated WITH CHECK (((bucket_id = 'payment-screenshots'::text) AND ((auth.uid())::text = (storage.foldername(name))[1])));


--
-- Name: objects Users can view own screenshots; Type: POLICY; Schema: storage; Owner: -
--

CREATE POLICY "Users can view own screenshots" ON storage.objects FOR SELECT TO authenticated USING (((bucket_id = 'payment-screenshots'::text) AND ((auth.uid())::text = (storage.foldername(name))[1])));


--
-- Name: objects avatars owner delete; Type: POLICY; Schema: storage; Owner: -
--

CREATE POLICY "avatars owner delete" ON storage.objects FOR DELETE TO authenticated USING (((bucket_id = 'avatars'::text) AND ((storage.foldername(name))[1] = (auth.uid())::text)));


--
-- Name: objects avatars owner insert; Type: POLICY; Schema: storage; Owner: -
--

CREATE POLICY "avatars owner insert" ON storage.objects FOR INSERT TO authenticated WITH CHECK (((bucket_id = 'avatars'::text) AND ((storage.foldername(name))[1] = (auth.uid())::text)));


--
-- Name: objects avatars owner update; Type: POLICY; Schema: storage; Owner: -
--

CREATE POLICY "avatars owner update" ON storage.objects FOR UPDATE TO authenticated USING (((bucket_id = 'avatars'::text) AND ((storage.foldername(name))[1] = (auth.uid())::text)));


--
-- Name: objects avatars public read; Type: POLICY; Schema: storage; Owner: -
--

CREATE POLICY "avatars public read" ON storage.objects FOR SELECT USING ((bucket_id = 'avatars'::text));


--
-- Name: bucket_lifecycle_states; Type: ROW SECURITY; Schema: storage; Owner: -
--

ALTER TABLE storage.bucket_lifecycle_states ENABLE ROW LEVEL SECURITY;

--
-- Name: buckets; Type: ROW SECURITY; Schema: storage; Owner: -
--

ALTER TABLE storage.buckets ENABLE ROW LEVEL SECURITY;

--
-- Name: buckets_analytics; Type: ROW SECURITY; Schema: storage; Owner: -
--

ALTER TABLE storage.buckets_analytics ENABLE ROW LEVEL SECURITY;

--
-- Name: buckets_vectors; Type: ROW SECURITY; Schema: storage; Owner: -
--

ALTER TABLE storage.buckets_vectors ENABLE ROW LEVEL SECURITY;

--
-- Name: lifecycle_abandoned_artifacts; Type: ROW SECURITY; Schema: storage; Owner: -
--

ALTER TABLE storage.lifecycle_abandoned_artifacts ENABLE ROW LEVEL SECURITY;

--
-- Name: migrations; Type: ROW SECURITY; Schema: storage; Owner: -
--

ALTER TABLE storage.migrations ENABLE ROW LEVEL SECURITY;

--
-- Name: objects; Type: ROW SECURITY; Schema: storage; Owner: -
--

ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

--
-- Name: s3_multipart_uploads; Type: ROW SECURITY; Schema: storage; Owner: -
--

ALTER TABLE storage.s3_multipart_uploads ENABLE ROW LEVEL SECURITY;

--
-- Name: s3_multipart_uploads_parts; Type: ROW SECURITY; Schema: storage; Owner: -
--

ALTER TABLE storage.s3_multipart_uploads_parts ENABLE ROW LEVEL SECURITY;

--
-- Name: vector_indexes; Type: ROW SECURITY; Schema: storage; Owner: -
--

ALTER TABLE storage.vector_indexes ENABLE ROW LEVEL SECURITY;

--
-- Name: supabase_realtime; Type: PUBLICATION; Schema: -; Owner: -
--

CREATE PUBLICATION supabase_realtime WITH (publish = 'insert, update, delete, truncate');


--
-- Name: supabase_realtime_messages_publication; Type: PUBLICATION; Schema: -; Owner: -
--

CREATE PUBLICATION supabase_realtime_messages_publication WITH (publish = 'insert, update, delete, truncate');


--
-- Name: supabase_realtime dynamic_products; Type: PUBLICATION TABLE; Schema: public; Owner: -
--

ALTER PUBLICATION supabase_realtime ADD TABLE ONLY public.dynamic_products;


--
-- Name: supabase_realtime offers; Type: PUBLICATION TABLE; Schema: public; Owner: -
--

ALTER PUBLICATION supabase_realtime ADD TABLE ONLY public.offers;


--
-- Name: supabase_realtime product_categories; Type: PUBLICATION TABLE; Schema: public; Owner: -
--

ALTER PUBLICATION supabase_realtime ADD TABLE ONLY public.product_categories;


--
-- Name: supabase_realtime product_orders; Type: PUBLICATION TABLE; Schema: public; Owner: -
--

ALTER PUBLICATION supabase_realtime ADD TABLE ONLY public.product_orders;


--
-- Name: supabase_realtime profiles; Type: PUBLICATION TABLE; Schema: public; Owner: -
--

ALTER PUBLICATION supabase_realtime ADD TABLE ONLY public.profiles;


--
-- Name: supabase_realtime_messages_publication messages; Type: PUBLICATION TABLE; Schema: realtime; Owner: -
--

ALTER PUBLICATION supabase_realtime_messages_publication ADD TABLE ONLY realtime.messages;


--
-- Name: SCHEMA auth; Type: ACL; Schema: -; Owner: -
--

GRANT USAGE ON SCHEMA auth TO anon;
GRANT USAGE ON SCHEMA auth TO authenticated;
GRANT USAGE ON SCHEMA auth TO service_role;
GRANT ALL ON SCHEMA auth TO supabase_auth_admin;
GRANT ALL ON SCHEMA auth TO dashboard_user;
GRANT USAGE ON SCHEMA auth TO postgres;


--
-- Name: SCHEMA cron; Type: ACL; Schema: -; Owner: -
--

GRANT USAGE ON SCHEMA cron TO postgres WITH GRANT OPTION;


--
-- Name: SCHEMA extensions; Type: ACL; Schema: -; Owner: -
--

GRANT USAGE ON SCHEMA extensions TO anon;
GRANT USAGE ON SCHEMA extensions TO authenticated;
GRANT USAGE ON SCHEMA extensions TO service_role;
GRANT ALL ON SCHEMA extensions TO dashboard_user;


--
-- Name: SCHEMA public; Type: ACL; Schema: -; Owner: -
--

GRANT USAGE ON SCHEMA public TO postgres;
GRANT USAGE ON SCHEMA public TO anon;
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT USAGE ON SCHEMA public TO service_role;


--
-- Name: SCHEMA net; Type: ACL; Schema: -; Owner: -
--

GRANT USAGE ON SCHEMA net TO supabase_functions_admin;
GRANT USAGE ON SCHEMA net TO postgres;
GRANT USAGE ON SCHEMA net TO anon;
GRANT USAGE ON SCHEMA net TO authenticated;
GRANT USAGE ON SCHEMA net TO service_role;


--
-- Name: SCHEMA realtime; Type: ACL; Schema: -; Owner: -
--

GRANT USAGE ON SCHEMA realtime TO postgres WITH GRANT OPTION;
GRANT USAGE ON SCHEMA realtime TO anon;
GRANT USAGE ON SCHEMA realtime TO authenticated;
GRANT USAGE ON SCHEMA realtime TO service_role;
GRANT ALL ON SCHEMA realtime TO supabase_realtime_admin;


--
-- Name: SCHEMA storage; Type: ACL; Schema: -; Owner: -
--

GRANT USAGE ON SCHEMA storage TO postgres WITH GRANT OPTION;
GRANT USAGE ON SCHEMA storage TO anon;
GRANT USAGE ON SCHEMA storage TO authenticated;
GRANT USAGE ON SCHEMA storage TO service_role;
GRANT ALL ON SCHEMA storage TO supabase_storage_admin;
GRANT ALL ON SCHEMA storage TO dashboard_user;


--
-- Name: SCHEMA vault; Type: ACL; Schema: -; Owner: -
--

GRANT USAGE ON SCHEMA vault TO postgres WITH GRANT OPTION;
GRANT USAGE ON SCHEMA vault TO service_role;


--
-- Name: FUNCTION email(); Type: ACL; Schema: auth; Owner: -
--

GRANT ALL ON FUNCTION auth.email() TO dashboard_user;


--
-- Name: FUNCTION jwt(); Type: ACL; Schema: auth; Owner: -
--

GRANT ALL ON FUNCTION auth.jwt() TO postgres;
GRANT ALL ON FUNCTION auth.jwt() TO dashboard_user;


--
-- Name: FUNCTION role(); Type: ACL; Schema: auth; Owner: -
--

GRANT ALL ON FUNCTION auth.role() TO dashboard_user;


--
-- Name: FUNCTION uid(); Type: ACL; Schema: auth; Owner: -
--

GRANT ALL ON FUNCTION auth.uid() TO dashboard_user;


--
-- Name: FUNCTION alter_job(job_id bigint, schedule text, command text, database text, username text, active boolean); Type: ACL; Schema: cron; Owner: -
--

GRANT ALL ON FUNCTION cron.alter_job(job_id bigint, schedule text, command text, database text, username text, active boolean) TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION job_cache_invalidate(); Type: ACL; Schema: cron; Owner: -
--

GRANT ALL ON FUNCTION cron.job_cache_invalidate() TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION schedule(schedule text, command text); Type: ACL; Schema: cron; Owner: -
--

GRANT ALL ON FUNCTION cron.schedule(schedule text, command text) TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION schedule(job_name text, schedule text, command text); Type: ACL; Schema: cron; Owner: -
--

GRANT ALL ON FUNCTION cron.schedule(job_name text, schedule text, command text) TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION schedule_in_database(job_name text, schedule text, command text, database text, username text, active boolean); Type: ACL; Schema: cron; Owner: -
--

GRANT ALL ON FUNCTION cron.schedule_in_database(job_name text, schedule text, command text, database text, username text, active boolean) TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION unschedule(job_id bigint); Type: ACL; Schema: cron; Owner: -
--

GRANT ALL ON FUNCTION cron.unschedule(job_id bigint) TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION unschedule(job_name text); Type: ACL; Schema: cron; Owner: -
--

GRANT ALL ON FUNCTION cron.unschedule(job_name text) TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION armor(bytea); Type: ACL; Schema: extensions; Owner: -
--

REVOKE ALL ON FUNCTION extensions.armor(bytea) FROM postgres;
GRANT ALL ON FUNCTION extensions.armor(bytea) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.armor(bytea) TO dashboard_user;


--
-- Name: FUNCTION armor(bytea, text[], text[]); Type: ACL; Schema: extensions; Owner: -
--

REVOKE ALL ON FUNCTION extensions.armor(bytea, text[], text[]) FROM postgres;
GRANT ALL ON FUNCTION extensions.armor(bytea, text[], text[]) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.armor(bytea, text[], text[]) TO dashboard_user;


--
-- Name: FUNCTION crypt(text, text); Type: ACL; Schema: extensions; Owner: -
--

REVOKE ALL ON FUNCTION extensions.crypt(text, text) FROM postgres;
GRANT ALL ON FUNCTION extensions.crypt(text, text) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.crypt(text, text) TO dashboard_user;


--
-- Name: FUNCTION dearmor(text); Type: ACL; Schema: extensions; Owner: -
--

REVOKE ALL ON FUNCTION extensions.dearmor(text) FROM postgres;
GRANT ALL ON FUNCTION extensions.dearmor(text) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.dearmor(text) TO dashboard_user;


--
-- Name: FUNCTION decrypt(bytea, bytea, text); Type: ACL; Schema: extensions; Owner: -
--

REVOKE ALL ON FUNCTION extensions.decrypt(bytea, bytea, text) FROM postgres;
GRANT ALL ON FUNCTION extensions.decrypt(bytea, bytea, text) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.decrypt(bytea, bytea, text) TO dashboard_user;


--
-- Name: FUNCTION decrypt_iv(bytea, bytea, bytea, text); Type: ACL; Schema: extensions; Owner: -
--

REVOKE ALL ON FUNCTION extensions.decrypt_iv(bytea, bytea, bytea, text) FROM postgres;
GRANT ALL ON FUNCTION extensions.decrypt_iv(bytea, bytea, bytea, text) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.decrypt_iv(bytea, bytea, bytea, text) TO dashboard_user;


--
-- Name: FUNCTION digest(bytea, text); Type: ACL; Schema: extensions; Owner: -
--

REVOKE ALL ON FUNCTION extensions.digest(bytea, text) FROM postgres;
GRANT ALL ON FUNCTION extensions.digest(bytea, text) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.digest(bytea, text) TO dashboard_user;


--
-- Name: FUNCTION digest(text, text); Type: ACL; Schema: extensions; Owner: -
--

REVOKE ALL ON FUNCTION extensions.digest(text, text) FROM postgres;
GRANT ALL ON FUNCTION extensions.digest(text, text) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.digest(text, text) TO dashboard_user;


--
-- Name: FUNCTION encrypt(bytea, bytea, text); Type: ACL; Schema: extensions; Owner: -
--

REVOKE ALL ON FUNCTION extensions.encrypt(bytea, bytea, text) FROM postgres;
GRANT ALL ON FUNCTION extensions.encrypt(bytea, bytea, text) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.encrypt(bytea, bytea, text) TO dashboard_user;


--
-- Name: FUNCTION encrypt_iv(bytea, bytea, bytea, text); Type: ACL; Schema: extensions; Owner: -
--

REVOKE ALL ON FUNCTION extensions.encrypt_iv(bytea, bytea, bytea, text) FROM postgres;
GRANT ALL ON FUNCTION extensions.encrypt_iv(bytea, bytea, bytea, text) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.encrypt_iv(bytea, bytea, bytea, text) TO dashboard_user;


--
-- Name: FUNCTION gen_random_bytes(integer); Type: ACL; Schema: extensions; Owner: -
--

REVOKE ALL ON FUNCTION extensions.gen_random_bytes(integer) FROM postgres;
GRANT ALL ON FUNCTION extensions.gen_random_bytes(integer) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.gen_random_bytes(integer) TO dashboard_user;


--
-- Name: FUNCTION gen_random_uuid(); Type: ACL; Schema: extensions; Owner: -
--

REVOKE ALL ON FUNCTION extensions.gen_random_uuid() FROM postgres;
GRANT ALL ON FUNCTION extensions.gen_random_uuid() TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.gen_random_uuid() TO dashboard_user;


--
-- Name: FUNCTION gen_salt(text); Type: ACL; Schema: extensions; Owner: -
--

REVOKE ALL ON FUNCTION extensions.gen_salt(text) FROM postgres;
GRANT ALL ON FUNCTION extensions.gen_salt(text) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.gen_salt(text) TO dashboard_user;


--
-- Name: FUNCTION gen_salt(text, integer); Type: ACL; Schema: extensions; Owner: -
--

REVOKE ALL ON FUNCTION extensions.gen_salt(text, integer) FROM postgres;
GRANT ALL ON FUNCTION extensions.gen_salt(text, integer) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.gen_salt(text, integer) TO dashboard_user;


--
-- Name: FUNCTION grant_pg_cron_access(); Type: ACL; Schema: extensions; Owner: -
--

REVOKE ALL ON FUNCTION extensions.grant_pg_cron_access() FROM supabase_admin;
GRANT ALL ON FUNCTION extensions.grant_pg_cron_access() TO supabase_admin WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.grant_pg_cron_access() TO dashboard_user;


--
-- Name: FUNCTION grant_pg_graphql_access(); Type: ACL; Schema: extensions; Owner: -
--

GRANT ALL ON FUNCTION extensions.grant_pg_graphql_access() TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION grant_pg_net_access(); Type: ACL; Schema: extensions; Owner: -
--

REVOKE ALL ON FUNCTION extensions.grant_pg_net_access() FROM supabase_admin;
GRANT ALL ON FUNCTION extensions.grant_pg_net_access() TO supabase_admin WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.grant_pg_net_access() TO dashboard_user;


--
-- Name: FUNCTION hmac(bytea, bytea, text); Type: ACL; Schema: extensions; Owner: -
--

REVOKE ALL ON FUNCTION extensions.hmac(bytea, bytea, text) FROM postgres;
GRANT ALL ON FUNCTION extensions.hmac(bytea, bytea, text) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.hmac(bytea, bytea, text) TO dashboard_user;


--
-- Name: FUNCTION hmac(text, text, text); Type: ACL; Schema: extensions; Owner: -
--

REVOKE ALL ON FUNCTION extensions.hmac(text, text, text) FROM postgres;
GRANT ALL ON FUNCTION extensions.hmac(text, text, text) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.hmac(text, text, text) TO dashboard_user;


--
-- Name: FUNCTION pg_stat_statements(showtext boolean, OUT userid oid, OUT dbid oid, OUT toplevel boolean, OUT queryid bigint, OUT query text, OUT plans bigint, OUT total_plan_time double precision, OUT min_plan_time double precision, OUT max_plan_time double precision, OUT mean_plan_time double precision, OUT stddev_plan_time double precision, OUT calls bigint, OUT total_exec_time double precision, OUT min_exec_time double precision, OUT max_exec_time double precision, OUT mean_exec_time double precision, OUT stddev_exec_time double precision, OUT rows bigint, OUT shared_blks_hit bigint, OUT shared_blks_read bigint, OUT shared_blks_dirtied bigint, OUT shared_blks_written bigint, OUT local_blks_hit bigint, OUT local_blks_read bigint, OUT local_blks_dirtied bigint, OUT local_blks_written bigint, OUT temp_blks_read bigint, OUT temp_blks_written bigint, OUT shared_blk_read_time double precision, OUT shared_blk_write_time double precision, OUT local_blk_read_time double precision, OUT local_blk_write_time double precision, OUT temp_blk_read_time double precision, OUT temp_blk_write_time double precision, OUT wal_records bigint, OUT wal_fpi bigint, OUT wal_bytes numeric, OUT jit_functions bigint, OUT jit_generation_time double precision, OUT jit_inlining_count bigint, OUT jit_inlining_time double precision, OUT jit_optimization_count bigint, OUT jit_optimization_time double precision, OUT jit_emission_count bigint, OUT jit_emission_time double precision, OUT jit_deform_count bigint, OUT jit_deform_time double precision, OUT stats_since timestamp with time zone, OUT minmax_stats_since timestamp with time zone); Type: ACL; Schema: extensions; Owner: -
--

REVOKE ALL ON FUNCTION extensions.pg_stat_statements(showtext boolean, OUT userid oid, OUT dbid oid, OUT toplevel boolean, OUT queryid bigint, OUT query text, OUT plans bigint, OUT total_plan_time double precision, OUT min_plan_time double precision, OUT max_plan_time double precision, OUT mean_plan_time double precision, OUT stddev_plan_time double precision, OUT calls bigint, OUT total_exec_time double precision, OUT min_exec_time double precision, OUT max_exec_time double precision, OUT mean_exec_time double precision, OUT stddev_exec_time double precision, OUT rows bigint, OUT shared_blks_hit bigint, OUT shared_blks_read bigint, OUT shared_blks_dirtied bigint, OUT shared_blks_written bigint, OUT local_blks_hit bigint, OUT local_blks_read bigint, OUT local_blks_dirtied bigint, OUT local_blks_written bigint, OUT temp_blks_read bigint, OUT temp_blks_written bigint, OUT shared_blk_read_time double precision, OUT shared_blk_write_time double precision, OUT local_blk_read_time double precision, OUT local_blk_write_time double precision, OUT temp_blk_read_time double precision, OUT temp_blk_write_time double precision, OUT wal_records bigint, OUT wal_fpi bigint, OUT wal_bytes numeric, OUT jit_functions bigint, OUT jit_generation_time double precision, OUT jit_inlining_count bigint, OUT jit_inlining_time double precision, OUT jit_optimization_count bigint, OUT jit_optimization_time double precision, OUT jit_emission_count bigint, OUT jit_emission_time double precision, OUT jit_deform_count bigint, OUT jit_deform_time double precision, OUT stats_since timestamp with time zone, OUT minmax_stats_since timestamp with time zone) FROM postgres;
GRANT ALL ON FUNCTION extensions.pg_stat_statements(showtext boolean, OUT userid oid, OUT dbid oid, OUT toplevel boolean, OUT queryid bigint, OUT query text, OUT plans bigint, OUT total_plan_time double precision, OUT min_plan_time double precision, OUT max_plan_time double precision, OUT mean_plan_time double precision, OUT stddev_plan_time double precision, OUT calls bigint, OUT total_exec_time double precision, OUT min_exec_time double precision, OUT max_exec_time double precision, OUT mean_exec_time double precision, OUT stddev_exec_time double precision, OUT rows bigint, OUT shared_blks_hit bigint, OUT shared_blks_read bigint, OUT shared_blks_dirtied bigint, OUT shared_blks_written bigint, OUT local_blks_hit bigint, OUT local_blks_read bigint, OUT local_blks_dirtied bigint, OUT local_blks_written bigint, OUT temp_blks_read bigint, OUT temp_blks_written bigint, OUT shared_blk_read_time double precision, OUT shared_blk_write_time double precision, OUT local_blk_read_time double precision, OUT local_blk_write_time double precision, OUT temp_blk_read_time double precision, OUT temp_blk_write_time double precision, OUT wal_records bigint, OUT wal_fpi bigint, OUT wal_bytes numeric, OUT jit_functions bigint, OUT jit_generation_time double precision, OUT jit_inlining_count bigint, OUT jit_inlining_time double precision, OUT jit_optimization_count bigint, OUT jit_optimization_time double precision, OUT jit_emission_count bigint, OUT jit_emission_time double precision, OUT jit_deform_count bigint, OUT jit_deform_time double precision, OUT stats_since timestamp with time zone, OUT minmax_stats_since timestamp with time zone) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.pg_stat_statements(showtext boolean, OUT userid oid, OUT dbid oid, OUT toplevel boolean, OUT queryid bigint, OUT query text, OUT plans bigint, OUT total_plan_time double precision, OUT min_plan_time double precision, OUT max_plan_time double precision, OUT mean_plan_time double precision, OUT stddev_plan_time double precision, OUT calls bigint, OUT total_exec_time double precision, OUT min_exec_time double precision, OUT max_exec_time double precision, OUT mean_exec_time double precision, OUT stddev_exec_time double precision, OUT rows bigint, OUT shared_blks_hit bigint, OUT shared_blks_read bigint, OUT shared_blks_dirtied bigint, OUT shared_blks_written bigint, OUT local_blks_hit bigint, OUT local_blks_read bigint, OUT local_blks_dirtied bigint, OUT local_blks_written bigint, OUT temp_blks_read bigint, OUT temp_blks_written bigint, OUT shared_blk_read_time double precision, OUT shared_blk_write_time double precision, OUT local_blk_read_time double precision, OUT local_blk_write_time double precision, OUT temp_blk_read_time double precision, OUT temp_blk_write_time double precision, OUT wal_records bigint, OUT wal_fpi bigint, OUT wal_bytes numeric, OUT jit_functions bigint, OUT jit_generation_time double precision, OUT jit_inlining_count bigint, OUT jit_inlining_time double precision, OUT jit_optimization_count bigint, OUT jit_optimization_time double precision, OUT jit_emission_count bigint, OUT jit_emission_time double precision, OUT jit_deform_count bigint, OUT jit_deform_time double precision, OUT stats_since timestamp with time zone, OUT minmax_stats_since timestamp with time zone) TO dashboard_user;


--
-- Name: FUNCTION pg_stat_statements_info(OUT dealloc bigint, OUT stats_reset timestamp with time zone); Type: ACL; Schema: extensions; Owner: -
--

REVOKE ALL ON FUNCTION extensions.pg_stat_statements_info(OUT dealloc bigint, OUT stats_reset timestamp with time zone) FROM postgres;
GRANT ALL ON FUNCTION extensions.pg_stat_statements_info(OUT dealloc bigint, OUT stats_reset timestamp with time zone) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.pg_stat_statements_info(OUT dealloc bigint, OUT stats_reset timestamp with time zone) TO dashboard_user;


--
-- Name: FUNCTION pg_stat_statements_reset(userid oid, dbid oid, queryid bigint, minmax_only boolean); Type: ACL; Schema: extensions; Owner: -
--

REVOKE ALL ON FUNCTION extensions.pg_stat_statements_reset(userid oid, dbid oid, queryid bigint, minmax_only boolean) FROM postgres;
GRANT ALL ON FUNCTION extensions.pg_stat_statements_reset(userid oid, dbid oid, queryid bigint, minmax_only boolean) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.pg_stat_statements_reset(userid oid, dbid oid, queryid bigint, minmax_only boolean) TO dashboard_user;


--
-- Name: FUNCTION pgp_armor_headers(text, OUT key text, OUT value text); Type: ACL; Schema: extensions; Owner: -
--

REVOKE ALL ON FUNCTION extensions.pgp_armor_headers(text, OUT key text, OUT value text) FROM postgres;
GRANT ALL ON FUNCTION extensions.pgp_armor_headers(text, OUT key text, OUT value text) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.pgp_armor_headers(text, OUT key text, OUT value text) TO dashboard_user;


--
-- Name: FUNCTION pgp_key_id(bytea); Type: ACL; Schema: extensions; Owner: -
--

REVOKE ALL ON FUNCTION extensions.pgp_key_id(bytea) FROM postgres;
GRANT ALL ON FUNCTION extensions.pgp_key_id(bytea) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.pgp_key_id(bytea) TO dashboard_user;


--
-- Name: FUNCTION pgp_pub_decrypt(bytea, bytea); Type: ACL; Schema: extensions; Owner: -
--

REVOKE ALL ON FUNCTION extensions.pgp_pub_decrypt(bytea, bytea) FROM postgres;
GRANT ALL ON FUNCTION extensions.pgp_pub_decrypt(bytea, bytea) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.pgp_pub_decrypt(bytea, bytea) TO dashboard_user;


--
-- Name: FUNCTION pgp_pub_decrypt(bytea, bytea, text); Type: ACL; Schema: extensions; Owner: -
--

REVOKE ALL ON FUNCTION extensions.pgp_pub_decrypt(bytea, bytea, text) FROM postgres;
GRANT ALL ON FUNCTION extensions.pgp_pub_decrypt(bytea, bytea, text) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.pgp_pub_decrypt(bytea, bytea, text) TO dashboard_user;


--
-- Name: FUNCTION pgp_pub_decrypt(bytea, bytea, text, text); Type: ACL; Schema: extensions; Owner: -
--

REVOKE ALL ON FUNCTION extensions.pgp_pub_decrypt(bytea, bytea, text, text) FROM postgres;
GRANT ALL ON FUNCTION extensions.pgp_pub_decrypt(bytea, bytea, text, text) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.pgp_pub_decrypt(bytea, bytea, text, text) TO dashboard_user;


--
-- Name: FUNCTION pgp_pub_decrypt_bytea(bytea, bytea); Type: ACL; Schema: extensions; Owner: -
--

REVOKE ALL ON FUNCTION extensions.pgp_pub_decrypt_bytea(bytea, bytea) FROM postgres;
GRANT ALL ON FUNCTION extensions.pgp_pub_decrypt_bytea(bytea, bytea) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.pgp_pub_decrypt_bytea(bytea, bytea) TO dashboard_user;


--
-- Name: FUNCTION pgp_pub_decrypt_bytea(bytea, bytea, text); Type: ACL; Schema: extensions; Owner: -
--

REVOKE ALL ON FUNCTION extensions.pgp_pub_decrypt_bytea(bytea, bytea, text) FROM postgres;
GRANT ALL ON FUNCTION extensions.pgp_pub_decrypt_bytea(bytea, bytea, text) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.pgp_pub_decrypt_bytea(bytea, bytea, text) TO dashboard_user;


--
-- Name: FUNCTION pgp_pub_decrypt_bytea(bytea, bytea, text, text); Type: ACL; Schema: extensions; Owner: -
--

REVOKE ALL ON FUNCTION extensions.pgp_pub_decrypt_bytea(bytea, bytea, text, text) FROM postgres;
GRANT ALL ON FUNCTION extensions.pgp_pub_decrypt_bytea(bytea, bytea, text, text) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.pgp_pub_decrypt_bytea(bytea, bytea, text, text) TO dashboard_user;


--
-- Name: FUNCTION pgp_pub_encrypt(text, bytea); Type: ACL; Schema: extensions; Owner: -
--

REVOKE ALL ON FUNCTION extensions.pgp_pub_encrypt(text, bytea) FROM postgres;
GRANT ALL ON FUNCTION extensions.pgp_pub_encrypt(text, bytea) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.pgp_pub_encrypt(text, bytea) TO dashboard_user;


--
-- Name: FUNCTION pgp_pub_encrypt(text, bytea, text); Type: ACL; Schema: extensions; Owner: -
--

REVOKE ALL ON FUNCTION extensions.pgp_pub_encrypt(text, bytea, text) FROM postgres;
GRANT ALL ON FUNCTION extensions.pgp_pub_encrypt(text, bytea, text) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.pgp_pub_encrypt(text, bytea, text) TO dashboard_user;


--
-- Name: FUNCTION pgp_pub_encrypt_bytea(bytea, bytea); Type: ACL; Schema: extensions; Owner: -
--

REVOKE ALL ON FUNCTION extensions.pgp_pub_encrypt_bytea(bytea, bytea) FROM postgres;
GRANT ALL ON FUNCTION extensions.pgp_pub_encrypt_bytea(bytea, bytea) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.pgp_pub_encrypt_bytea(bytea, bytea) TO dashboard_user;


--
-- Name: FUNCTION pgp_pub_encrypt_bytea(bytea, bytea, text); Type: ACL; Schema: extensions; Owner: -
--

REVOKE ALL ON FUNCTION extensions.pgp_pub_encrypt_bytea(bytea, bytea, text) FROM postgres;
GRANT ALL ON FUNCTION extensions.pgp_pub_encrypt_bytea(bytea, bytea, text) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.pgp_pub_encrypt_bytea(bytea, bytea, text) TO dashboard_user;


--
-- Name: FUNCTION pgp_sym_decrypt(bytea, text); Type: ACL; Schema: extensions; Owner: -
--

REVOKE ALL ON FUNCTION extensions.pgp_sym_decrypt(bytea, text) FROM postgres;
GRANT ALL ON FUNCTION extensions.pgp_sym_decrypt(bytea, text) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.pgp_sym_decrypt(bytea, text) TO dashboard_user;


--
-- Name: FUNCTION pgp_sym_decrypt(bytea, text, text); Type: ACL; Schema: extensions; Owner: -
--

REVOKE ALL ON FUNCTION extensions.pgp_sym_decrypt(bytea, text, text) FROM postgres;
GRANT ALL ON FUNCTION extensions.pgp_sym_decrypt(bytea, text, text) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.pgp_sym_decrypt(bytea, text, text) TO dashboard_user;


--
-- Name: FUNCTION pgp_sym_decrypt_bytea(bytea, text); Type: ACL; Schema: extensions; Owner: -
--

REVOKE ALL ON FUNCTION extensions.pgp_sym_decrypt_bytea(bytea, text) FROM postgres;
GRANT ALL ON FUNCTION extensions.pgp_sym_decrypt_bytea(bytea, text) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.pgp_sym_decrypt_bytea(bytea, text) TO dashboard_user;


--
-- Name: FUNCTION pgp_sym_decrypt_bytea(bytea, text, text); Type: ACL; Schema: extensions; Owner: -
--

REVOKE ALL ON FUNCTION extensions.pgp_sym_decrypt_bytea(bytea, text, text) FROM postgres;
GRANT ALL ON FUNCTION extensions.pgp_sym_decrypt_bytea(bytea, text, text) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.pgp_sym_decrypt_bytea(bytea, text, text) TO dashboard_user;


--
-- Name: FUNCTION pgp_sym_encrypt(text, text); Type: ACL; Schema: extensions; Owner: -
--

REVOKE ALL ON FUNCTION extensions.pgp_sym_encrypt(text, text) FROM postgres;
GRANT ALL ON FUNCTION extensions.pgp_sym_encrypt(text, text) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.pgp_sym_encrypt(text, text) TO dashboard_user;


--
-- Name: FUNCTION pgp_sym_encrypt(text, text, text); Type: ACL; Schema: extensions; Owner: -
--

REVOKE ALL ON FUNCTION extensions.pgp_sym_encrypt(text, text, text) FROM postgres;
GRANT ALL ON FUNCTION extensions.pgp_sym_encrypt(text, text, text) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.pgp_sym_encrypt(text, text, text) TO dashboard_user;


--
-- Name: FUNCTION pgp_sym_encrypt_bytea(bytea, text); Type: ACL; Schema: extensions; Owner: -
--

REVOKE ALL ON FUNCTION extensions.pgp_sym_encrypt_bytea(bytea, text) FROM postgres;
GRANT ALL ON FUNCTION extensions.pgp_sym_encrypt_bytea(bytea, text) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.pgp_sym_encrypt_bytea(bytea, text) TO dashboard_user;


--
-- Name: FUNCTION pgp_sym_encrypt_bytea(bytea, text, text); Type: ACL; Schema: extensions; Owner: -
--

REVOKE ALL ON FUNCTION extensions.pgp_sym_encrypt_bytea(bytea, text, text) FROM postgres;
GRANT ALL ON FUNCTION extensions.pgp_sym_encrypt_bytea(bytea, text, text) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.pgp_sym_encrypt_bytea(bytea, text, text) TO dashboard_user;


--
-- Name: FUNCTION pgrst_ddl_watch(); Type: ACL; Schema: extensions; Owner: -
--

GRANT ALL ON FUNCTION extensions.pgrst_ddl_watch() TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION pgrst_drop_watch(); Type: ACL; Schema: extensions; Owner: -
--

GRANT ALL ON FUNCTION extensions.pgrst_drop_watch() TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION set_graphql_placeholder(); Type: ACL; Schema: extensions; Owner: -
--

GRANT ALL ON FUNCTION extensions.set_graphql_placeholder() TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION uuid_generate_v1(); Type: ACL; Schema: extensions; Owner: -
--

REVOKE ALL ON FUNCTION extensions.uuid_generate_v1() FROM postgres;
GRANT ALL ON FUNCTION extensions.uuid_generate_v1() TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.uuid_generate_v1() TO dashboard_user;


--
-- Name: FUNCTION uuid_generate_v1mc(); Type: ACL; Schema: extensions; Owner: -
--

REVOKE ALL ON FUNCTION extensions.uuid_generate_v1mc() FROM postgres;
GRANT ALL ON FUNCTION extensions.uuid_generate_v1mc() TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.uuid_generate_v1mc() TO dashboard_user;


--
-- Name: FUNCTION uuid_generate_v3(namespace uuid, name text); Type: ACL; Schema: extensions; Owner: -
--

REVOKE ALL ON FUNCTION extensions.uuid_generate_v3(namespace uuid, name text) FROM postgres;
GRANT ALL ON FUNCTION extensions.uuid_generate_v3(namespace uuid, name text) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.uuid_generate_v3(namespace uuid, name text) TO dashboard_user;


--
-- Name: FUNCTION uuid_generate_v4(); Type: ACL; Schema: extensions; Owner: -
--

REVOKE ALL ON FUNCTION extensions.uuid_generate_v4() FROM postgres;
GRANT ALL ON FUNCTION extensions.uuid_generate_v4() TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.uuid_generate_v4() TO dashboard_user;


--
-- Name: FUNCTION uuid_generate_v5(namespace uuid, name text); Type: ACL; Schema: extensions; Owner: -
--

REVOKE ALL ON FUNCTION extensions.uuid_generate_v5(namespace uuid, name text) FROM postgres;
GRANT ALL ON FUNCTION extensions.uuid_generate_v5(namespace uuid, name text) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.uuid_generate_v5(namespace uuid, name text) TO dashboard_user;


--
-- Name: FUNCTION uuid_nil(); Type: ACL; Schema: extensions; Owner: -
--

REVOKE ALL ON FUNCTION extensions.uuid_nil() FROM postgres;
GRANT ALL ON FUNCTION extensions.uuid_nil() TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.uuid_nil() TO dashboard_user;


--
-- Name: FUNCTION uuid_ns_dns(); Type: ACL; Schema: extensions; Owner: -
--

REVOKE ALL ON FUNCTION extensions.uuid_ns_dns() FROM postgres;
GRANT ALL ON FUNCTION extensions.uuid_ns_dns() TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.uuid_ns_dns() TO dashboard_user;


--
-- Name: FUNCTION uuid_ns_oid(); Type: ACL; Schema: extensions; Owner: -
--

REVOKE ALL ON FUNCTION extensions.uuid_ns_oid() FROM postgres;
GRANT ALL ON FUNCTION extensions.uuid_ns_oid() TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.uuid_ns_oid() TO dashboard_user;


--
-- Name: FUNCTION uuid_ns_url(); Type: ACL; Schema: extensions; Owner: -
--

REVOKE ALL ON FUNCTION extensions.uuid_ns_url() FROM postgres;
GRANT ALL ON FUNCTION extensions.uuid_ns_url() TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.uuid_ns_url() TO dashboard_user;


--
-- Name: FUNCTION uuid_ns_x500(); Type: ACL; Schema: extensions; Owner: -
--

REVOKE ALL ON FUNCTION extensions.uuid_ns_x500() FROM postgres;
GRANT ALL ON FUNCTION extensions.uuid_ns_x500() TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.uuid_ns_x500() TO dashboard_user;


--
-- Name: FUNCTION graphql("operationName" text, query text, variables jsonb, extensions jsonb); Type: ACL; Schema: graphql_public; Owner: -
--

GRANT ALL ON FUNCTION graphql_public.graphql("operationName" text, query text, variables jsonb, extensions jsonb) TO postgres;
GRANT ALL ON FUNCTION graphql_public.graphql("operationName" text, query text, variables jsonb, extensions jsonb) TO anon;
GRANT ALL ON FUNCTION graphql_public.graphql("operationName" text, query text, variables jsonb, extensions jsonb) TO authenticated;
GRANT ALL ON FUNCTION graphql_public.graphql("operationName" text, query text, variables jsonb, extensions jsonb) TO service_role;


--
-- Name: FUNCTION get_auth(p_usename text); Type: ACL; Schema: pgbouncer; Owner: -
--

REVOKE ALL ON FUNCTION pgbouncer.get_auth(p_usename text) FROM PUBLIC;
GRANT ALL ON FUNCTION pgbouncer.get_auth(p_usename text) TO pgbouncer;


--
-- Name: FUNCTION _ai_allowed_cols(p_table text); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public._ai_allowed_cols(p_table text) TO anon;
GRANT ALL ON FUNCTION public._ai_allowed_cols(p_table text) TO authenticated;
GRANT ALL ON FUNCTION public._ai_allowed_cols(p_table text) TO service_role;


--
-- Name: FUNCTION apply_ai_write(p_action jsonb); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public.apply_ai_write(p_action jsonb) TO anon;
GRANT ALL ON FUNCTION public.apply_ai_write(p_action jsonb) TO authenticated;
GRANT ALL ON FUNCTION public.apply_ai_write(p_action jsonb) TO service_role;


--
-- Name: FUNCTION apply_referral(p_referral_code text); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public.apply_referral(p_referral_code text) TO anon;
GRANT ALL ON FUNCTION public.apply_referral(p_referral_code text) TO authenticated;
GRANT ALL ON FUNCTION public.apply_referral(p_referral_code text) TO service_role;


--
-- Name: FUNCTION approve_payment_request(request_id uuid, admin_remarks_text text); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public.approve_payment_request(request_id uuid, admin_remarks_text text) TO anon;
GRANT ALL ON FUNCTION public.approve_payment_request(request_id uuid, admin_remarks_text text) TO authenticated;
GRANT ALL ON FUNCTION public.approve_payment_request(request_id uuid, admin_remarks_text text) TO service_role;


--
-- Name: FUNCTION assign_bg_order_number(); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public.assign_bg_order_number() TO anon;
GRANT ALL ON FUNCTION public.assign_bg_order_number() TO authenticated;
GRANT ALL ON FUNCTION public.assign_bg_order_number() TO service_role;


--
-- Name: FUNCTION assign_voucher_code(p_order_id uuid, p_game text, p_package_id text); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public.assign_voucher_code(p_order_id uuid, p_game text, p_package_id text) TO anon;
GRANT ALL ON FUNCTION public.assign_voucher_code(p_order_id uuid, p_game text, p_package_id text) TO authenticated;
GRANT ALL ON FUNCTION public.assign_voucher_code(p_order_id uuid, p_game text, p_package_id text) TO service_role;


--
-- Name: FUNCTION backup_codes_status(); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.backup_codes_status() FROM PUBLIC;
GRANT ALL ON FUNCTION public.backup_codes_status() TO authenticated;
GRANT ALL ON FUNCTION public.backup_codes_status() TO service_role;


--
-- Name: FUNCTION cancel_order(order_id uuid, cancellation_reason_text text); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public.cancel_order(order_id uuid, cancellation_reason_text text) TO anon;
GRANT ALL ON FUNCTION public.cancel_order(order_id uuid, cancellation_reason_text text) TO authenticated;
GRANT ALL ON FUNCTION public.cancel_order(order_id uuid, cancellation_reason_text text) TO service_role;


--
-- Name: FUNCTION check_milestone_rewards(); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public.check_milestone_rewards() TO anon;
GRANT ALL ON FUNCTION public.check_milestone_rewards() TO authenticated;
GRANT ALL ON FUNCTION public.check_milestone_rewards() TO service_role;


--
-- Name: FUNCTION check_referral_rewards(); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public.check_referral_rewards() TO anon;
GRANT ALL ON FUNCTION public.check_referral_rewards() TO authenticated;
GRANT ALL ON FUNCTION public.check_referral_rewards() TO service_role;


--
-- Name: FUNCTION claim_payment_recovery(p_name text, p_owner uuid); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.claim_payment_recovery(p_name text, p_owner uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION public.claim_payment_recovery(p_name text, p_owner uuid) TO service_role;


--
-- Name: FUNCTION complete_ez_payment(p_order_id text, p_provider_reference text, p_response jsonb); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.complete_ez_payment(p_order_id text, p_provider_reference text, p_response jsonb) FROM PUBLIC;
GRANT ALL ON FUNCTION public.complete_ez_payment(p_order_id text, p_provider_reference text, p_response jsonb) TO service_role;


--
-- Name: FUNCTION complete_ez_payment_core(p_order_id text, p_provider_reference text, p_response jsonb); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.complete_ez_payment_core(p_order_id text, p_provider_reference text, p_response jsonb) FROM PUBLIC;
GRANT ALL ON FUNCTION public.complete_ez_payment_core(p_order_id text, p_provider_reference text, p_response jsonb) TO service_role;


--
-- Name: FUNCTION confirm_order(order_id uuid, admin_remarks_text text); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public.confirm_order(order_id uuid, admin_remarks_text text) TO anon;
GRANT ALL ON FUNCTION public.confirm_order(order_id uuid, admin_remarks_text text) TO authenticated;
GRANT ALL ON FUNCTION public.confirm_order(order_id uuid, admin_remarks_text text) TO service_role;


--
-- Name: FUNCTION create_user_notification(p_user_id uuid, p_title text, p_message text, p_notification_type text); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public.create_user_notification(p_user_id uuid, p_title text, p_message text, p_notification_type text) TO anon;
GRANT ALL ON FUNCTION public.create_user_notification(p_user_id uuid, p_title text, p_message text, p_notification_type text) TO authenticated;
GRANT ALL ON FUNCTION public.create_user_notification(p_user_id uuid, p_title text, p_message text, p_notification_type text) TO service_role;


--
-- Name: FUNCTION delete_my_account(); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.delete_my_account() FROM PUBLIC;
GRANT ALL ON FUNCTION public.delete_my_account() TO authenticated;
GRANT ALL ON FUNCTION public.delete_my_account() TO service_role;


--
-- Name: FUNCTION delete_payment_request(request_id uuid); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public.delete_payment_request(request_id uuid) TO anon;
GRANT ALL ON FUNCTION public.delete_payment_request(request_id uuid) TO authenticated;
GRANT ALL ON FUNCTION public.delete_payment_request(request_id uuid) TO service_role;


--
-- Name: FUNCTION deliver_notification(); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public.deliver_notification() TO anon;
GRANT ALL ON FUNCTION public.deliver_notification() TO authenticated;
GRANT ALL ON FUNCTION public.deliver_notification() TO service_role;


--
-- Name: FUNCTION dry_run_wallet_order(p_game text, p_package_name text); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.dry_run_wallet_order(p_game text, p_package_name text) FROM PUBLIC;
GRANT ALL ON FUNCTION public.dry_run_wallet_order(p_game text, p_package_name text) TO authenticated;
GRANT ALL ON FUNCTION public.dry_run_wallet_order(p_game text, p_package_name text) TO service_role;


--
-- Name: FUNCTION enforce_winnings_withdrawal(); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public.enforce_winnings_withdrawal() TO anon;
GRANT ALL ON FUNCTION public.enforce_winnings_withdrawal() TO authenticated;
GRANT ALL ON FUNCTION public.enforce_winnings_withdrawal() TO service_role;


--
-- Name: FUNCTION generate_backup_codes(); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.generate_backup_codes() FROM PUBLIC;
GRANT ALL ON FUNCTION public.generate_backup_codes() TO authenticated;
GRANT ALL ON FUNCTION public.generate_backup_codes() TO service_role;


--
-- Name: FUNCTION generate_referral_code(); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public.generate_referral_code() TO anon;
GRANT ALL ON FUNCTION public.generate_referral_code() TO authenticated;
GRANT ALL ON FUNCTION public.generate_referral_code() TO service_role;


--
-- Name: FUNCTION get_dashboard_stats(); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public.get_dashboard_stats() TO anon;
GRANT ALL ON FUNCTION public.get_dashboard_stats() TO authenticated;
GRANT ALL ON FUNCTION public.get_dashboard_stats() TO service_role;


--
-- Name: FUNCTION get_payment_analytics(p_start timestamp with time zone, p_end timestamp with time zone); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public.get_payment_analytics(p_start timestamp with time zone, p_end timestamp with time zone) TO anon;
GRANT ALL ON FUNCTION public.get_payment_analytics(p_start timestamp with time zone, p_end timestamp with time zone) TO authenticated;
GRANT ALL ON FUNCTION public.get_payment_analytics(p_start timestamp with time zone, p_end timestamp with time zone) TO service_role;


--
-- Name: FUNCTION get_storage_usage(); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public.get_storage_usage() TO anon;
GRANT ALL ON FUNCTION public.get_storage_usage() TO authenticated;
GRANT ALL ON FUNCTION public.get_storage_usage() TO service_role;


--
-- Name: FUNCTION handle_new_user(); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public.handle_new_user() TO anon;
GRANT ALL ON FUNCTION public.handle_new_user() TO authenticated;
GRANT ALL ON FUNCTION public.handle_new_user() TO service_role;


--
-- Name: FUNCTION handle_products_updated_at(); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public.handle_products_updated_at() TO anon;
GRANT ALL ON FUNCTION public.handle_products_updated_at() TO authenticated;
GRANT ALL ON FUNCTION public.handle_products_updated_at() TO service_role;


--
-- Name: FUNCTION handle_updated_at(); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public.handle_updated_at() TO anon;
GRANT ALL ON FUNCTION public.handle_updated_at() TO authenticated;
GRANT ALL ON FUNCTION public.handle_updated_at() TO service_role;


--
-- Name: FUNCTION has_permission(_user_id uuid, _permission text); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public.has_permission(_user_id uuid, _permission text) TO anon;
GRANT ALL ON FUNCTION public.has_permission(_user_id uuid, _permission text) TO authenticated;
GRANT ALL ON FUNCTION public.has_permission(_user_id uuid, _permission text) TO service_role;


--
-- Name: FUNCTION has_role(_user_id uuid, _role public.app_role); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public.has_role(_user_id uuid, _role public.app_role) TO anon;
GRANT ALL ON FUNCTION public.has_role(_user_id uuid, _role public.app_role) TO authenticated;
GRANT ALL ON FUNCTION public.has_role(_user_id uuid, _role public.app_role) TO service_role;


--
-- Name: FUNCTION is_admin(); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public.is_admin() TO anon;
GRANT ALL ON FUNCTION public.is_admin() TO authenticated;
GRANT ALL ON FUNCTION public.is_admin() TO service_role;


--
-- Name: FUNCTION is_developer(); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public.is_developer() TO anon;
GRANT ALL ON FUNCTION public.is_developer() TO authenticated;
GRANT ALL ON FUNCTION public.is_developer() TO service_role;


--
-- Name: FUNCTION is_super_admin(); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public.is_super_admin() TO anon;
GRANT ALL ON FUNCTION public.is_super_admin() TO authenticated;
GRANT ALL ON FUNCTION public.is_super_admin() TO service_role;


--
-- Name: FUNCTION link_direct_order(p_payment_order_id text, p_product_category public.product_category, p_product_name text, p_package_name text, p_quantity numeric, p_product_details jsonb, p_coupon_code text); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.link_direct_order(p_payment_order_id text, p_product_category public.product_category, p_product_name text, p_package_name text, p_quantity numeric, p_product_details jsonb, p_coupon_code text) FROM PUBLIC;
GRANT ALL ON FUNCTION public.link_direct_order(p_payment_order_id text, p_product_category public.product_category, p_product_name text, p_package_name text, p_quantity numeric, p_product_details jsonb, p_coupon_code text) TO authenticated;
GRANT ALL ON FUNCTION public.link_direct_order(p_payment_order_id text, p_product_category public.product_category, p_product_name text, p_package_name text, p_quantity numeric, p_product_details jsonb, p_coupon_code text) TO service_role;


--
-- Name: FUNCTION list_my_sessions(); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.list_my_sessions() FROM PUBLIC;
GRANT ALL ON FUNCTION public.list_my_sessions() TO authenticated;
GRANT ALL ON FUNCTION public.list_my_sessions() TO service_role;


--
-- Name: FUNCTION notify_admins_on_credit_request(); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public.notify_admins_on_credit_request() TO anon;
GRANT ALL ON FUNCTION public.notify_admins_on_credit_request() TO authenticated;
GRANT ALL ON FUNCTION public.notify_admins_on_credit_request() TO service_role;


--
-- Name: FUNCTION notify_admins_on_new_order(); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public.notify_admins_on_new_order() TO anon;
GRANT ALL ON FUNCTION public.notify_admins_on_new_order() TO authenticated;
GRANT ALL ON FUNCTION public.notify_admins_on_new_order() TO service_role;


--
-- Name: FUNCTION notify_credit_approved(); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public.notify_credit_approved() TO anon;
GRANT ALL ON FUNCTION public.notify_credit_approved() TO authenticated;
GRANT ALL ON FUNCTION public.notify_credit_approved() TO service_role;


--
-- Name: FUNCTION notify_credit_rejected(); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public.notify_credit_rejected() TO anon;
GRANT ALL ON FUNCTION public.notify_credit_rejected() TO authenticated;
GRANT ALL ON FUNCTION public.notify_credit_rejected() TO service_role;


--
-- Name: FUNCTION notify_credit_request_submitted(); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public.notify_credit_request_submitted() TO anon;
GRANT ALL ON FUNCTION public.notify_credit_request_submitted() TO authenticated;
GRANT ALL ON FUNCTION public.notify_credit_request_submitted() TO service_role;


--
-- Name: FUNCTION notify_order_canceled(); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public.notify_order_canceled() TO anon;
GRANT ALL ON FUNCTION public.notify_order_canceled() TO authenticated;
GRANT ALL ON FUNCTION public.notify_order_canceled() TO service_role;


--
-- Name: FUNCTION notify_order_confirmed(); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public.notify_order_confirmed() TO anon;
GRANT ALL ON FUNCTION public.notify_order_confirmed() TO authenticated;
GRANT ALL ON FUNCTION public.notify_order_confirmed() TO service_role;


--
-- Name: FUNCTION notify_order_placed(); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public.notify_order_placed() TO anon;
GRANT ALL ON FUNCTION public.notify_order_placed() TO authenticated;
GRANT ALL ON FUNCTION public.notify_order_placed() TO service_role;


--
-- Name: FUNCTION payments_guard(); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public.payments_guard() TO anon;
GRANT ALL ON FUNCTION public.payments_guard() TO authenticated;
GRANT ALL ON FUNCTION public.payments_guard() TO service_role;


--
-- Name: TABLE product_orders; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.product_orders TO anon;
GRANT ALL ON TABLE public.product_orders TO authenticated;
GRANT ALL ON TABLE public.product_orders TO service_role;


--
-- Name: FUNCTION place_order(p_product_category public.product_category, p_product_name text, p_package_name text, p_quantity numeric, p_price numeric, p_product_details jsonb, p_payment_method text); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public.place_order(p_product_category public.product_category, p_product_name text, p_package_name text, p_quantity numeric, p_price numeric, p_product_details jsonb, p_payment_method text) TO anon;
GRANT ALL ON FUNCTION public.place_order(p_product_category public.product_category, p_product_name text, p_package_name text, p_quantity numeric, p_price numeric, p_product_details jsonb, p_payment_method text) TO authenticated;
GRANT ALL ON FUNCTION public.place_order(p_product_category public.product_category, p_product_name text, p_package_name text, p_quantity numeric, p_price numeric, p_product_details jsonb, p_payment_method text) TO service_role;


--
-- Name: FUNCTION place_order(p_product_category public.product_category, p_product_name text, p_package_name text, p_quantity numeric, p_price numeric, p_product_details jsonb, p_payment_method text, p_coupon_code text); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public.place_order(p_product_category public.product_category, p_product_name text, p_package_name text, p_quantity numeric, p_price numeric, p_product_details jsonb, p_payment_method text, p_coupon_code text) TO anon;
GRANT ALL ON FUNCTION public.place_order(p_product_category public.product_category, p_product_name text, p_package_name text, p_quantity numeric, p_price numeric, p_product_details jsonb, p_payment_method text, p_coupon_code text) TO authenticated;
GRANT ALL ON FUNCTION public.place_order(p_product_category public.product_category, p_product_name text, p_package_name text, p_quantity numeric, p_price numeric, p_product_details jsonb, p_payment_method text, p_coupon_code text) TO service_role;


--
-- Name: FUNCTION preview_ai_write(p_action jsonb); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public.preview_ai_write(p_action jsonb) TO anon;
GRANT ALL ON FUNCTION public.preview_ai_write(p_action jsonb) TO authenticated;
GRANT ALL ON FUNCTION public.preview_ai_write(p_action jsonb) TO service_role;


--
-- Name: FUNCTION process_payment_completion(p_identifier text, p_transaction_id text, p_gateway text, p_api_response jsonb); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.process_payment_completion(p_identifier text, p_transaction_id text, p_gateway text, p_api_response jsonb) FROM PUBLIC;
GRANT ALL ON FUNCTION public.process_payment_completion(p_identifier text, p_transaction_id text, p_gateway text, p_api_response jsonb) TO service_role;


--
-- Name: FUNCTION process_payment_failure(p_identifier text, p_status text, p_api_response jsonb); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.process_payment_failure(p_identifier text, p_status text, p_api_response jsonb) FROM PUBLIC;
GRANT ALL ON FUNCTION public.process_payment_failure(p_identifier text, p_status text, p_api_response jsonb) TO service_role;


--
-- Name: FUNCTION process_withdrawal_admin(p_withdrawal_id uuid, p_action text, p_remarks text); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public.process_withdrawal_admin(p_withdrawal_id uuid, p_action text, p_remarks text) TO anon;
GRANT ALL ON FUNCTION public.process_withdrawal_admin(p_withdrawal_id uuid, p_action text, p_remarks text) TO authenticated;
GRANT ALL ON FUNCTION public.process_withdrawal_admin(p_withdrawal_id uuid, p_action text, p_remarks text) TO service_role;


--
-- Name: FUNCTION protect_profile_columns(); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public.protect_profile_columns() TO anon;
GRANT ALL ON FUNCTION public.protect_profile_columns() TO authenticated;
GRANT ALL ON FUNCTION public.protect_profile_columns() TO service_role;


--
-- Name: FUNCTION recover_with_backup_code(p_code text); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.recover_with_backup_code(p_code text) FROM PUBLIC;
GRANT ALL ON FUNCTION public.recover_with_backup_code(p_code text) TO authenticated;
GRANT ALL ON FUNCTION public.recover_with_backup_code(p_code text) TO service_role;


--
-- Name: FUNCTION refresh_dashboard_stats(); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public.refresh_dashboard_stats() TO anon;
GRANT ALL ON FUNCTION public.refresh_dashboard_stats() TO authenticated;
GRANT ALL ON FUNCTION public.refresh_dashboard_stats() TO service_role;


--
-- Name: FUNCTION refund_rejected_withdrawal(); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public.refund_rejected_withdrawal() TO anon;
GRANT ALL ON FUNCTION public.refund_rejected_withdrawal() TO authenticated;
GRANT ALL ON FUNCTION public.refund_rejected_withdrawal() TO service_role;


--
-- Name: FUNCTION reject_payment_request(request_id uuid, admin_remarks_text text); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public.reject_payment_request(request_id uuid, admin_remarks_text text) TO anon;
GRANT ALL ON FUNCTION public.reject_payment_request(request_id uuid, admin_remarks_text text) TO authenticated;
GRANT ALL ON FUNCTION public.reject_payment_request(request_id uuid, admin_remarks_text text) TO service_role;


--
-- Name: FUNCTION release_payment_recovery(p_name text, p_owner uuid); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.release_payment_recovery(p_name text, p_owner uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION public.release_payment_recovery(p_name text, p_owner uuid) TO service_role;


--
-- Name: FUNCTION remove_wallet_pin(p_current text); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.remove_wallet_pin(p_current text) FROM PUBLIC;
GRANT ALL ON FUNCTION public.remove_wallet_pin(p_current text) TO authenticated;
GRANT ALL ON FUNCTION public.remove_wallet_pin(p_current text) TO service_role;


--
-- Name: FUNCTION revoke_my_session(p_session_id uuid); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.revoke_my_session(p_session_id uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION public.revoke_my_session(p_session_id uuid) TO authenticated;
GRANT ALL ON FUNCTION public.revoke_my_session(p_session_id uuid) TO service_role;


--
-- Name: FUNCTION rollback_ai_change(p_change_id uuid); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public.rollback_ai_change(p_change_id uuid) TO anon;
GRANT ALL ON FUNCTION public.rollback_ai_change(p_change_id uuid) TO authenticated;
GRANT ALL ON FUNCTION public.rollback_ai_change(p_change_id uuid) TO service_role;


--
-- Name: FUNCTION send_push_on_notification(); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public.send_push_on_notification() TO anon;
GRANT ALL ON FUNCTION public.send_push_on_notification() TO authenticated;
GRANT ALL ON FUNCTION public.send_push_on_notification() TO service_role;


--
-- Name: FUNCTION set_updated_at_timestamp(); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public.set_updated_at_timestamp() TO anon;
GRANT ALL ON FUNCTION public.set_updated_at_timestamp() TO authenticated;
GRANT ALL ON FUNCTION public.set_updated_at_timestamp() TO service_role;


--
-- Name: FUNCTION set_wallet_pin(p_new text, p_current text); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.set_wallet_pin(p_new text, p_current text) FROM PUBLIC;
GRANT ALL ON FUNCTION public.set_wallet_pin(p_new text, p_current text) TO authenticated;
GRANT ALL ON FUNCTION public.set_wallet_pin(p_new text, p_current text) TO service_role;


--
-- Name: FUNCTION snapshot_order_cost(p_order_id uuid, p_cost numeric, p_package text); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.snapshot_order_cost(p_order_id uuid, p_cost numeric, p_package text) FROM PUBLIC;
GRANT ALL ON FUNCTION public.snapshot_order_cost(p_order_id uuid, p_cost numeric, p_package text) TO authenticated;
GRANT ALL ON FUNCTION public.snapshot_order_cost(p_order_id uuid, p_cost numeric, p_package text) TO service_role;


--
-- Name: FUNCTION try_assign_voucher(p_order_id uuid, p_game text, p_package_id text); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public.try_assign_voucher(p_order_id uuid, p_game text, p_package_id text) TO anon;
GRANT ALL ON FUNCTION public.try_assign_voucher(p_order_id uuid, p_game text, p_package_id text) TO authenticated;
GRANT ALL ON FUNCTION public.try_assign_voucher(p_order_id uuid, p_game text, p_package_id text) TO service_role;


--
-- Name: TABLE ug_mlbb_orders; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.ug_mlbb_orders TO anon;
GRANT ALL ON TABLE public.ug_mlbb_orders TO authenticated;
GRANT ALL ON TABLE public.ug_mlbb_orders TO service_role;


--
-- Name: FUNCTION ug_admin_resolve_order(p_order uuid, p_action text, p_reason text, p_provider_reference text); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.ug_admin_resolve_order(p_order uuid, p_action text, p_reason text, p_provider_reference text) FROM PUBLIC;
GRANT ALL ON FUNCTION public.ug_admin_resolve_order(p_order uuid, p_action text, p_reason text, p_provider_reference text) TO authenticated;
GRANT ALL ON FUNCTION public.ug_admin_resolve_order(p_order uuid, p_action text, p_reason text, p_provider_reference text) TO service_role;


--
-- Name: FUNCTION ug_claim_submit(p_order uuid); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.ug_claim_submit(p_order uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION public.ug_claim_submit(p_order uuid) TO service_role;


--
-- Name: FUNCTION ug_coupon_quote(p_user uuid, p_code text, p_product_id text, p_lock boolean); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.ug_coupon_quote(p_user uuid, p_code text, p_product_id text, p_lock boolean) FROM PUBLIC;
GRANT ALL ON FUNCTION public.ug_coupon_quote(p_user uuid, p_code text, p_product_id text, p_lock boolean) TO service_role;


--
-- Name: FUNCTION ug_create_order(p_user uuid, p_product_id text, p_uid text, p_zone text, p_idem text, p_coupon text, p_method text); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.ug_create_order(p_user uuid, p_product_id text, p_uid text, p_zone text, p_idem text, p_coupon text, p_method text) FROM PUBLIC;
GRANT ALL ON FUNCTION public.ug_create_order(p_user uuid, p_product_id text, p_uid text, p_zone text, p_idem text, p_coupon text, p_method text) TO service_role;


--
-- Name: TABLE ug_pricing_settings; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.ug_pricing_settings TO anon;
GRANT ALL ON TABLE public.ug_pricing_settings TO authenticated;
GRANT ALL ON TABLE public.ug_pricing_settings TO service_role;


--
-- Name: TABLE ug_products; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.ug_products TO anon;
GRANT ALL ON TABLE public.ug_products TO authenticated;
GRANT ALL ON TABLE public.ug_products TO service_role;


--
-- Name: FUNCTION ug_effective_price(p public.ug_products, s public.ug_pricing_settings); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public.ug_effective_price(p public.ug_products, s public.ug_pricing_settings) TO anon;
GRANT ALL ON FUNCTION public.ug_effective_price(p public.ug_products, s public.ug_pricing_settings) TO authenticated;
GRANT ALL ON FUNCTION public.ug_effective_price(p public.ug_products, s public.ug_pricing_settings) TO service_role;


--
-- Name: FUNCTION ug_guard_manual_resolved(); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public.ug_guard_manual_resolved() TO anon;
GRANT ALL ON FUNCTION public.ug_guard_manual_resolved() TO authenticated;
GRANT ALL ON FUNCTION public.ug_guard_manual_resolved() TO service_role;


--
-- Name: FUNCTION ug_refund_customer(p_order uuid, p_note text); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.ug_refund_customer(p_order uuid, p_note text) FROM PUBLIC;
GRANT ALL ON FUNCTION public.ug_refund_customer(p_order uuid, p_note text) TO service_role;


--
-- Name: FUNCTION ug_refund_product_order(p_order uuid, p_reason text, p_meta jsonb); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.ug_refund_product_order(p_order uuid, p_reason text, p_meta jsonb) FROM PUBLIC;
GRANT ALL ON FUNCTION public.ug_refund_product_order(p_order uuid, p_reason text, p_meta jsonb) TO service_role;


--
-- Name: FUNCTION upsert_visitor_session(p_session_id text, p_traffic_source text, p_referrer text, p_page_count integer, p_is_bounce boolean); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public.upsert_visitor_session(p_session_id text, p_traffic_source text, p_referrer text, p_page_count integer, p_is_bounce boolean) TO anon;
GRANT ALL ON FUNCTION public.upsert_visitor_session(p_session_id text, p_traffic_source text, p_referrer text, p_page_count integer, p_is_bounce boolean) TO authenticated;
GRANT ALL ON FUNCTION public.upsert_visitor_session(p_session_id text, p_traffic_source text, p_referrer text, p_page_count integer, p_is_bounce boolean) TO service_role;


--
-- Name: FUNCTION use_backup_code(p_code text); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.use_backup_code(p_code text) FROM PUBLIC;
GRANT ALL ON FUNCTION public.use_backup_code(p_code text) TO authenticated;
GRANT ALL ON FUNCTION public.use_backup_code(p_code text) TO service_role;


--
-- Name: FUNCTION username_available(p_username text); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.username_available(p_username text) FROM PUBLIC;
GRANT ALL ON FUNCTION public.username_available(p_username text) TO authenticated;
GRANT ALL ON FUNCTION public.username_available(p_username text) TO service_role;


--
-- Name: FUNCTION validate_coupon(p_coupon_code text, p_order_amount numeric, p_product_category text); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public.validate_coupon(p_coupon_code text, p_order_amount numeric, p_product_category text) TO anon;
GRANT ALL ON FUNCTION public.validate_coupon(p_coupon_code text, p_order_amount numeric, p_product_category text) TO authenticated;
GRANT ALL ON FUNCTION public.validate_coupon(p_coupon_code text, p_order_amount numeric, p_product_category text) TO service_role;


--
-- Name: FUNCTION validate_order_insert(); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public.validate_order_insert() TO anon;
GRANT ALL ON FUNCTION public.validate_order_insert() TO authenticated;
GRANT ALL ON FUNCTION public.validate_order_insert() TO service_role;


--
-- Name: FUNCTION verify_wallet_pin(p_pin text); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.verify_wallet_pin(p_pin text) FROM PUBLIC;
GRANT ALL ON FUNCTION public.verify_wallet_pin(p_pin text) TO authenticated;
GRANT ALL ON FUNCTION public.verify_wallet_pin(p_pin text) TO service_role;


--
-- Name: FUNCTION wallet_pin_status(); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.wallet_pin_status() FROM PUBLIC;
GRANT ALL ON FUNCTION public.wallet_pin_status() TO authenticated;
GRANT ALL ON FUNCTION public.wallet_pin_status() TO service_role;


--
-- Name: FUNCTION apply_rls(wal jsonb, max_record_bytes integer); Type: ACL; Schema: realtime; Owner: -
--

GRANT ALL ON FUNCTION realtime.apply_rls(wal jsonb, max_record_bytes integer) TO postgres;
GRANT ALL ON FUNCTION realtime.apply_rls(wal jsonb, max_record_bytes integer) TO dashboard_user;
GRANT ALL ON FUNCTION realtime.apply_rls(wal jsonb, max_record_bytes integer) TO anon;
GRANT ALL ON FUNCTION realtime.apply_rls(wal jsonb, max_record_bytes integer) TO authenticated;
GRANT ALL ON FUNCTION realtime.apply_rls(wal jsonb, max_record_bytes integer) TO service_role;


--
-- Name: FUNCTION authorize(role_name text, topic_name text, claims text, sub text, headers text, read_extensions text[], write_extensions text[], OUT read_allowed boolean[], OUT write_allowed boolean[]); Type: ACL; Schema: realtime; Owner: -
--

GRANT ALL ON FUNCTION realtime.authorize(role_name text, topic_name text, claims text, sub text, headers text, read_extensions text[], write_extensions text[], OUT read_allowed boolean[], OUT write_allowed boolean[]) TO postgres;
GRANT ALL ON FUNCTION realtime.authorize(role_name text, topic_name text, claims text, sub text, headers text, read_extensions text[], write_extensions text[], OUT read_allowed boolean[], OUT write_allowed boolean[]) TO dashboard_user;


--
-- Name: FUNCTION broadcast_changes(topic_name text, event_name text, operation text, table_name text, table_schema text, new record, old record, level text); Type: ACL; Schema: realtime; Owner: -
--

GRANT ALL ON FUNCTION realtime.broadcast_changes(topic_name text, event_name text, operation text, table_name text, table_schema text, new record, old record, level text) TO postgres;
GRANT ALL ON FUNCTION realtime.broadcast_changes(topic_name text, event_name text, operation text, table_name text, table_schema text, new record, old record, level text) TO dashboard_user;


--
-- Name: FUNCTION build_prepared_statement_sql(prepared_statement_name text, entity regclass, columns realtime.wal_column[]); Type: ACL; Schema: realtime; Owner: -
--

GRANT ALL ON FUNCTION realtime.build_prepared_statement_sql(prepared_statement_name text, entity regclass, columns realtime.wal_column[]) TO postgres;
GRANT ALL ON FUNCTION realtime.build_prepared_statement_sql(prepared_statement_name text, entity regclass, columns realtime.wal_column[]) TO dashboard_user;
GRANT ALL ON FUNCTION realtime.build_prepared_statement_sql(prepared_statement_name text, entity regclass, columns realtime.wal_column[]) TO anon;
GRANT ALL ON FUNCTION realtime.build_prepared_statement_sql(prepared_statement_name text, entity regclass, columns realtime.wal_column[]) TO authenticated;
GRANT ALL ON FUNCTION realtime.build_prepared_statement_sql(prepared_statement_name text, entity regclass, columns realtime.wal_column[]) TO service_role;


--
-- Name: FUNCTION "cast"(val text, type_ regtype); Type: ACL; Schema: realtime; Owner: -
--

GRANT ALL ON FUNCTION realtime."cast"(val text, type_ regtype) TO postgres;
GRANT ALL ON FUNCTION realtime."cast"(val text, type_ regtype) TO dashboard_user;
GRANT ALL ON FUNCTION realtime."cast"(val text, type_ regtype) TO anon;
GRANT ALL ON FUNCTION realtime."cast"(val text, type_ regtype) TO authenticated;
GRANT ALL ON FUNCTION realtime."cast"(val text, type_ regtype) TO service_role;


--
-- Name: FUNCTION check_equality_op(op realtime.equality_op, type_ regtype, val_1 text, val_2 text); Type: ACL; Schema: realtime; Owner: -
--

GRANT ALL ON FUNCTION realtime.check_equality_op(op realtime.equality_op, type_ regtype, val_1 text, val_2 text) TO postgres;
GRANT ALL ON FUNCTION realtime.check_equality_op(op realtime.equality_op, type_ regtype, val_1 text, val_2 text) TO dashboard_user;
GRANT ALL ON FUNCTION realtime.check_equality_op(op realtime.equality_op, type_ regtype, val_1 text, val_2 text) TO anon;
GRANT ALL ON FUNCTION realtime.check_equality_op(op realtime.equality_op, type_ regtype, val_1 text, val_2 text) TO authenticated;
GRANT ALL ON FUNCTION realtime.check_equality_op(op realtime.equality_op, type_ regtype, val_1 text, val_2 text) TO service_role;


--
-- Name: FUNCTION check_equality_op(op realtime.equality_op, type_ regtype, val_1 text, val_2 text, negate boolean); Type: ACL; Schema: realtime; Owner: -
--

GRANT ALL ON FUNCTION realtime.check_equality_op(op realtime.equality_op, type_ regtype, val_1 text, val_2 text, negate boolean) TO postgres;
GRANT ALL ON FUNCTION realtime.check_equality_op(op realtime.equality_op, type_ regtype, val_1 text, val_2 text, negate boolean) TO dashboard_user;
GRANT ALL ON FUNCTION realtime.check_equality_op(op realtime.equality_op, type_ regtype, val_1 text, val_2 text, negate boolean) TO anon;
GRANT ALL ON FUNCTION realtime.check_equality_op(op realtime.equality_op, type_ regtype, val_1 text, val_2 text, negate boolean) TO authenticated;
GRANT ALL ON FUNCTION realtime.check_equality_op(op realtime.equality_op, type_ regtype, val_1 text, val_2 text, negate boolean) TO service_role;


--
-- Name: FUNCTION filters_hash(filters realtime.user_defined_filter[]); Type: ACL; Schema: realtime; Owner: -
--

GRANT ALL ON FUNCTION realtime.filters_hash(filters realtime.user_defined_filter[]) TO postgres;
GRANT ALL ON FUNCTION realtime.filters_hash(filters realtime.user_defined_filter[]) TO dashboard_user;
GRANT ALL ON FUNCTION realtime.filters_hash(filters realtime.user_defined_filter[]) TO anon;
GRANT ALL ON FUNCTION realtime.filters_hash(filters realtime.user_defined_filter[]) TO authenticated;
GRANT ALL ON FUNCTION realtime.filters_hash(filters realtime.user_defined_filter[]) TO service_role;


--
-- Name: FUNCTION is_visible_through_filters(columns realtime.wal_column[], filters realtime.user_defined_filter[]); Type: ACL; Schema: realtime; Owner: -
--

GRANT ALL ON FUNCTION realtime.is_visible_through_filters(columns realtime.wal_column[], filters realtime.user_defined_filter[]) TO postgres;
GRANT ALL ON FUNCTION realtime.is_visible_through_filters(columns realtime.wal_column[], filters realtime.user_defined_filter[]) TO dashboard_user;
GRANT ALL ON FUNCTION realtime.is_visible_through_filters(columns realtime.wal_column[], filters realtime.user_defined_filter[]) TO anon;
GRANT ALL ON FUNCTION realtime.is_visible_through_filters(columns realtime.wal_column[], filters realtime.user_defined_filter[]) TO authenticated;
GRANT ALL ON FUNCTION realtime.is_visible_through_filters(columns realtime.wal_column[], filters realtime.user_defined_filter[]) TO service_role;


--
-- Name: FUNCTION list_changes(publication name, slot_name name, max_changes integer, max_record_bytes integer); Type: ACL; Schema: realtime; Owner: -
--

GRANT ALL ON FUNCTION realtime.list_changes(publication name, slot_name name, max_changes integer, max_record_bytes integer) TO postgres;
GRANT ALL ON FUNCTION realtime.list_changes(publication name, slot_name name, max_changes integer, max_record_bytes integer) TO dashboard_user;


--
-- Name: FUNCTION list_changes_sync(publication name, slot_name name, max_changes integer, max_record_bytes integer); Type: ACL; Schema: realtime; Owner: -
--

GRANT ALL ON FUNCTION realtime.list_changes_sync(publication name, slot_name name, max_changes integer, max_record_bytes integer) TO postgres;
GRANT ALL ON FUNCTION realtime.list_changes_sync(publication name, slot_name name, max_changes integer, max_record_bytes integer) TO dashboard_user;


--
-- Name: FUNCTION quote_wal2json(entity regclass); Type: ACL; Schema: realtime; Owner: -
--

GRANT ALL ON FUNCTION realtime.quote_wal2json(entity regclass) TO postgres;
GRANT ALL ON FUNCTION realtime.quote_wal2json(entity regclass) TO dashboard_user;
GRANT ALL ON FUNCTION realtime.quote_wal2json(entity regclass) TO anon;
GRANT ALL ON FUNCTION realtime.quote_wal2json(entity regclass) TO authenticated;
GRANT ALL ON FUNCTION realtime.quote_wal2json(entity regclass) TO service_role;


--
-- Name: FUNCTION send(payload jsonb, event text, topic text, private boolean); Type: ACL; Schema: realtime; Owner: -
--

GRANT ALL ON FUNCTION realtime.send(payload jsonb, event text, topic text, private boolean) TO postgres;
GRANT ALL ON FUNCTION realtime.send(payload jsonb, event text, topic text, private boolean) TO dashboard_user;


--
-- Name: FUNCTION send_binary(payload bytea, event text, topic text, private boolean); Type: ACL; Schema: realtime; Owner: -
--

GRANT ALL ON FUNCTION realtime.send_binary(payload bytea, event text, topic text, private boolean) TO postgres;
GRANT ALL ON FUNCTION realtime.send_binary(payload bytea, event text, topic text, private boolean) TO dashboard_user;


--
-- Name: FUNCTION settled_changes(slot_name name, max_changes integer, VARIADIC opts text[]); Type: ACL; Schema: realtime; Owner: -
--

GRANT ALL ON FUNCTION realtime.settled_changes(slot_name name, max_changes integer, VARIADIC opts text[]) TO postgres;
GRANT ALL ON FUNCTION realtime.settled_changes(slot_name name, max_changes integer, VARIADIC opts text[]) TO dashboard_user;


--
-- Name: FUNCTION subscription_check_filters(); Type: ACL; Schema: realtime; Owner: -
--

GRANT ALL ON FUNCTION realtime.subscription_check_filters() TO postgres;
GRANT ALL ON FUNCTION realtime.subscription_check_filters() TO dashboard_user;
GRANT ALL ON FUNCTION realtime.subscription_check_filters() TO anon;
GRANT ALL ON FUNCTION realtime.subscription_check_filters() TO authenticated;
GRANT ALL ON FUNCTION realtime.subscription_check_filters() TO service_role;


--
-- Name: FUNCTION to_regrole(role_name text); Type: ACL; Schema: realtime; Owner: -
--

GRANT ALL ON FUNCTION realtime.to_regrole(role_name text) TO postgres;
GRANT ALL ON FUNCTION realtime.to_regrole(role_name text) TO dashboard_user;
GRANT ALL ON FUNCTION realtime.to_regrole(role_name text) TO anon;
GRANT ALL ON FUNCTION realtime.to_regrole(role_name text) TO authenticated;
GRANT ALL ON FUNCTION realtime.to_regrole(role_name text) TO service_role;


--
-- Name: FUNCTION topic(); Type: ACL; Schema: realtime; Owner: -
--

GRANT ALL ON FUNCTION realtime.topic() TO postgres;
GRANT ALL ON FUNCTION realtime.topic() TO dashboard_user;


--
-- Name: FUNCTION wal2json_escape_identifier(name text); Type: ACL; Schema: realtime; Owner: -
--

GRANT ALL ON FUNCTION realtime.wal2json_escape_identifier(name text) TO postgres;
GRANT ALL ON FUNCTION realtime.wal2json_escape_identifier(name text) TO dashboard_user;


--
-- Name: FUNCTION delete_lifecycle_objects(object_ids uuid[]); Type: ACL; Schema: storage; Owner: -
--

REVOKE ALL ON FUNCTION storage.delete_lifecycle_objects(object_ids uuid[]) FROM PUBLIC;
GRANT ALL ON FUNCTION storage.delete_lifecycle_objects(object_ids uuid[]) TO service_role;


--
-- Name: FUNCTION protect_active_lifecycle_states(); Type: ACL; Schema: storage; Owner: -
--

REVOKE ALL ON FUNCTION storage.protect_active_lifecycle_states() FROM PUBLIC;


--
-- Name: FUNCTION reconcile_lifecycle_state(target_bucket_id text, policy_changed boolean); Type: ACL; Schema: storage; Owner: -
--

REVOKE ALL ON FUNCTION storage.reconcile_lifecycle_state(target_bucket_id text, policy_changed boolean) FROM PUBLIC;
GRANT ALL ON FUNCTION storage.reconcile_lifecycle_state(target_bucket_id text, policy_changed boolean) TO service_role;


--
-- Name: FUNCTION wake_lifecycle_state(); Type: ACL; Schema: storage; Owner: -
--

REVOKE ALL ON FUNCTION storage.wake_lifecycle_state() FROM PUBLIC;


--
-- Name: FUNCTION _crypto_aead_det_decrypt(message bytea, additional bytea, key_id bigint, context bytea, nonce bytea); Type: ACL; Schema: vault; Owner: -
--

GRANT ALL ON FUNCTION vault._crypto_aead_det_decrypt(message bytea, additional bytea, key_id bigint, context bytea, nonce bytea) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION vault._crypto_aead_det_decrypt(message bytea, additional bytea, key_id bigint, context bytea, nonce bytea) TO service_role;


--
-- Name: FUNCTION create_secret(new_secret text, new_name text, new_description text, new_key_id uuid); Type: ACL; Schema: vault; Owner: -
--

GRANT ALL ON FUNCTION vault.create_secret(new_secret text, new_name text, new_description text, new_key_id uuid) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION vault.create_secret(new_secret text, new_name text, new_description text, new_key_id uuid) TO service_role;


--
-- Name: FUNCTION update_secret(secret_id uuid, new_secret text, new_name text, new_description text, new_key_id uuid); Type: ACL; Schema: vault; Owner: -
--

GRANT ALL ON FUNCTION vault.update_secret(secret_id uuid, new_secret text, new_name text, new_description text, new_key_id uuid) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION vault.update_secret(secret_id uuid, new_secret text, new_name text, new_description text, new_key_id uuid) TO service_role;


--
-- Name: TABLE audit_log_entries; Type: ACL; Schema: auth; Owner: -
--

GRANT ALL ON TABLE auth.audit_log_entries TO dashboard_user;
GRANT INSERT,REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE auth.audit_log_entries TO postgres;
GRANT SELECT ON TABLE auth.audit_log_entries TO postgres WITH GRANT OPTION;


--
-- Name: TABLE custom_oauth_providers; Type: ACL; Schema: auth; Owner: -
--

GRANT ALL ON TABLE auth.custom_oauth_providers TO postgres;
GRANT ALL ON TABLE auth.custom_oauth_providers TO dashboard_user;


--
-- Name: TABLE flow_state; Type: ACL; Schema: auth; Owner: -
--

GRANT INSERT,REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE auth.flow_state TO postgres;
GRANT SELECT ON TABLE auth.flow_state TO postgres WITH GRANT OPTION;
GRANT ALL ON TABLE auth.flow_state TO dashboard_user;


--
-- Name: TABLE identities; Type: ACL; Schema: auth; Owner: -
--

GRANT INSERT,REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE auth.identities TO postgres;
GRANT SELECT ON TABLE auth.identities TO postgres WITH GRANT OPTION;
GRANT ALL ON TABLE auth.identities TO dashboard_user;


--
-- Name: TABLE instances; Type: ACL; Schema: auth; Owner: -
--

GRANT ALL ON TABLE auth.instances TO dashboard_user;
GRANT INSERT,REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE auth.instances TO postgres;
GRANT SELECT ON TABLE auth.instances TO postgres WITH GRANT OPTION;


--
-- Name: TABLE mfa_amr_claims; Type: ACL; Schema: auth; Owner: -
--

GRANT INSERT,REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE auth.mfa_amr_claims TO postgres;
GRANT SELECT ON TABLE auth.mfa_amr_claims TO postgres WITH GRANT OPTION;
GRANT ALL ON TABLE auth.mfa_amr_claims TO dashboard_user;


--
-- Name: TABLE mfa_challenges; Type: ACL; Schema: auth; Owner: -
--

GRANT INSERT,REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE auth.mfa_challenges TO postgres;
GRANT SELECT ON TABLE auth.mfa_challenges TO postgres WITH GRANT OPTION;
GRANT ALL ON TABLE auth.mfa_challenges TO dashboard_user;


--
-- Name: TABLE mfa_factors; Type: ACL; Schema: auth; Owner: -
--

GRANT INSERT,REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE auth.mfa_factors TO postgres;
GRANT SELECT ON TABLE auth.mfa_factors TO postgres WITH GRANT OPTION;
GRANT ALL ON TABLE auth.mfa_factors TO dashboard_user;


--
-- Name: TABLE mfa_recovery_code_sets; Type: ACL; Schema: auth; Owner: -
--

GRANT ALL ON TABLE auth.mfa_recovery_code_sets TO postgres;
GRANT ALL ON TABLE auth.mfa_recovery_code_sets TO dashboard_user;


--
-- Name: TABLE mfa_recovery_codes; Type: ACL; Schema: auth; Owner: -
--

GRANT ALL ON TABLE auth.mfa_recovery_codes TO postgres;
GRANT ALL ON TABLE auth.mfa_recovery_codes TO dashboard_user;


--
-- Name: TABLE oauth_authorizations; Type: ACL; Schema: auth; Owner: -
--

GRANT ALL ON TABLE auth.oauth_authorizations TO postgres;
GRANT ALL ON TABLE auth.oauth_authorizations TO dashboard_user;


--
-- Name: TABLE oauth_client_states; Type: ACL; Schema: auth; Owner: -
--

GRANT ALL ON TABLE auth.oauth_client_states TO postgres;
GRANT ALL ON TABLE auth.oauth_client_states TO dashboard_user;


--
-- Name: TABLE oauth_clients; Type: ACL; Schema: auth; Owner: -
--

GRANT ALL ON TABLE auth.oauth_clients TO postgres;
GRANT ALL ON TABLE auth.oauth_clients TO dashboard_user;


--
-- Name: TABLE oauth_consents; Type: ACL; Schema: auth; Owner: -
--

GRANT ALL ON TABLE auth.oauth_consents TO postgres;
GRANT ALL ON TABLE auth.oauth_consents TO dashboard_user;


--
-- Name: TABLE one_time_tokens; Type: ACL; Schema: auth; Owner: -
--

GRANT INSERT,REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE auth.one_time_tokens TO postgres;
GRANT SELECT ON TABLE auth.one_time_tokens TO postgres WITH GRANT OPTION;
GRANT ALL ON TABLE auth.one_time_tokens TO dashboard_user;


--
-- Name: TABLE refresh_tokens; Type: ACL; Schema: auth; Owner: -
--

GRANT ALL ON TABLE auth.refresh_tokens TO dashboard_user;
GRANT INSERT,REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE auth.refresh_tokens TO postgres;
GRANT SELECT ON TABLE auth.refresh_tokens TO postgres WITH GRANT OPTION;


--
-- Name: SEQUENCE refresh_tokens_id_seq; Type: ACL; Schema: auth; Owner: -
--

GRANT ALL ON SEQUENCE auth.refresh_tokens_id_seq TO dashboard_user;
GRANT ALL ON SEQUENCE auth.refresh_tokens_id_seq TO postgres;


--
-- Name: TABLE saml_providers; Type: ACL; Schema: auth; Owner: -
--

GRANT INSERT,REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE auth.saml_providers TO postgres;
GRANT SELECT ON TABLE auth.saml_providers TO postgres WITH GRANT OPTION;
GRANT ALL ON TABLE auth.saml_providers TO dashboard_user;


--
-- Name: TABLE saml_relay_states; Type: ACL; Schema: auth; Owner: -
--

GRANT INSERT,REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE auth.saml_relay_states TO postgres;
GRANT SELECT ON TABLE auth.saml_relay_states TO postgres WITH GRANT OPTION;
GRANT ALL ON TABLE auth.saml_relay_states TO dashboard_user;


--
-- Name: TABLE schema_migrations; Type: ACL; Schema: auth; Owner: -
--

GRANT SELECT ON TABLE auth.schema_migrations TO postgres WITH GRANT OPTION;


--
-- Name: TABLE scim_tokens; Type: ACL; Schema: auth; Owner: -
--

GRANT ALL ON TABLE auth.scim_tokens TO postgres;
GRANT ALL ON TABLE auth.scim_tokens TO dashboard_user;


--
-- Name: TABLE scim_users; Type: ACL; Schema: auth; Owner: -
--

GRANT ALL ON TABLE auth.scim_users TO postgres;
GRANT ALL ON TABLE auth.scim_users TO dashboard_user;


--
-- Name: TABLE sessions; Type: ACL; Schema: auth; Owner: -
--

GRANT INSERT,REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE auth.sessions TO postgres;
GRANT SELECT ON TABLE auth.sessions TO postgres WITH GRANT OPTION;
GRANT ALL ON TABLE auth.sessions TO dashboard_user;


--
-- Name: TABLE sso_domains; Type: ACL; Schema: auth; Owner: -
--

GRANT INSERT,REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE auth.sso_domains TO postgres;
GRANT SELECT ON TABLE auth.sso_domains TO postgres WITH GRANT OPTION;
GRANT ALL ON TABLE auth.sso_domains TO dashboard_user;


--
-- Name: TABLE sso_providers; Type: ACL; Schema: auth; Owner: -
--

GRANT INSERT,REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE auth.sso_providers TO postgres;
GRANT SELECT ON TABLE auth.sso_providers TO postgres WITH GRANT OPTION;
GRANT ALL ON TABLE auth.sso_providers TO dashboard_user;


--
-- Name: TABLE users; Type: ACL; Schema: auth; Owner: -
--

GRANT ALL ON TABLE auth.users TO dashboard_user;
GRANT INSERT,REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE auth.users TO postgres;
GRANT SELECT ON TABLE auth.users TO postgres WITH GRANT OPTION;


--
-- Name: TABLE webauthn_challenges; Type: ACL; Schema: auth; Owner: -
--

GRANT ALL ON TABLE auth.webauthn_challenges TO postgres;
GRANT ALL ON TABLE auth.webauthn_challenges TO dashboard_user;


--
-- Name: TABLE webauthn_credentials; Type: ACL; Schema: auth; Owner: -
--

GRANT ALL ON TABLE auth.webauthn_credentials TO postgres;
GRANT ALL ON TABLE auth.webauthn_credentials TO dashboard_user;


--
-- Name: TABLE job; Type: ACL; Schema: cron; Owner: -
--

GRANT SELECT ON TABLE cron.job TO postgres WITH GRANT OPTION;


--
-- Name: TABLE job_run_details; Type: ACL; Schema: cron; Owner: -
--

GRANT SELECT,INSERT,REFERENCES,DELETE,TRUNCATE,MAINTAIN,UPDATE ON TABLE cron.job_run_details TO postgres WITH GRANT OPTION;


--
-- Name: TABLE pg_stat_statements; Type: ACL; Schema: extensions; Owner: -
--

REVOKE ALL ON TABLE extensions.pg_stat_statements FROM postgres;
GRANT ALL ON TABLE extensions.pg_stat_statements TO postgres WITH GRANT OPTION;
GRANT ALL ON TABLE extensions.pg_stat_statements TO dashboard_user;


--
-- Name: TABLE pg_stat_statements_info; Type: ACL; Schema: extensions; Owner: -
--

REVOKE ALL ON TABLE extensions.pg_stat_statements_info FROM postgres;
GRANT ALL ON TABLE extensions.pg_stat_statements_info TO postgres WITH GRANT OPTION;
GRANT ALL ON TABLE extensions.pg_stat_statements_info TO dashboard_user;


--
-- Name: TABLE activity_logs; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.activity_logs TO anon;
GRANT ALL ON TABLE public.activity_logs TO authenticated;
GRANT ALL ON TABLE public.activity_logs TO service_role;


--
-- Name: TABLE announcements; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.announcements TO anon;
GRANT ALL ON TABLE public.announcements TO authenticated;
GRANT ALL ON TABLE public.announcements TO service_role;


--
-- Name: TABLE archived_orders; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.archived_orders TO anon;
GRANT ALL ON TABLE public.archived_orders TO authenticated;
GRANT ALL ON TABLE public.archived_orders TO service_role;


--
-- Name: TABLE backup_codes; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.backup_codes TO anon;
GRANT ALL ON TABLE public.backup_codes TO authenticated;
GRANT ALL ON TABLE public.backup_codes TO service_role;


--
-- Name: TABLE banner_slides; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.banner_slides TO anon;
GRANT ALL ON TABLE public.banner_slides TO authenticated;
GRANT ALL ON TABLE public.banner_slides TO service_role;


--
-- Name: TABLE billing_info; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.billing_info TO anon;
GRANT ALL ON TABLE public.billing_info TO authenticated;
GRANT ALL ON TABLE public.billing_info TO service_role;


--
-- Name: TABLE cleanup_logs; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.cleanup_logs TO anon;
GRANT ALL ON TABLE public.cleanup_logs TO authenticated;
GRANT ALL ON TABLE public.cleanup_logs TO service_role;


--
-- Name: TABLE cleanup_settings; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.cleanup_settings TO anon;
GRANT ALL ON TABLE public.cleanup_settings TO authenticated;
GRANT ALL ON TABLE public.cleanup_settings TO service_role;


--
-- Name: TABLE coupon_rules; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.coupon_rules TO anon;
GRANT ALL ON TABLE public.coupon_rules TO authenticated;
GRANT ALL ON TABLE public.coupon_rules TO service_role;


--
-- Name: TABLE coupons; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.coupons TO anon;
GRANT ALL ON TABLE public.coupons TO authenticated;
GRANT ALL ON TABLE public.coupons TO service_role;


--
-- Name: TABLE developer_maintenance_log; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.developer_maintenance_log TO anon;
GRANT ALL ON TABLE public.developer_maintenance_log TO authenticated;
GRANT ALL ON TABLE public.developer_maintenance_log TO service_role;


--
-- Name: TABLE developer_service_pricing; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.developer_service_pricing TO anon;
GRANT ALL ON TABLE public.developer_service_pricing TO authenticated;
GRANT ALL ON TABLE public.developer_service_pricing TO service_role;


--
-- Name: TABLE dynamic_products; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.dynamic_products TO anon;
GRANT ALL ON TABLE public.dynamic_products TO authenticated;
GRANT ALL ON TABLE public.dynamic_products TO service_role;


--
-- Name: TABLE feature_flags; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.feature_flags TO anon;
GRANT ALL ON TABLE public.feature_flags TO authenticated;
GRANT ALL ON TABLE public.feature_flags TO service_role;


--
-- Name: TABLE game_page_descriptions; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.game_page_descriptions TO anon;
GRANT ALL ON TABLE public.game_page_descriptions TO authenticated;
GRANT ALL ON TABLE public.game_page_descriptions TO service_role;


--
-- Name: TABLE game_product_prices; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.game_product_prices TO anon;
GRANT ALL ON TABLE public.game_product_prices TO authenticated;
GRANT ALL ON TABLE public.game_product_prices TO service_role;


--
-- Name: TABLE login_history; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.login_history TO anon;
GRANT ALL ON TABLE public.login_history TO authenticated;
GRANT ALL ON TABLE public.login_history TO service_role;


--
-- Name: TABLE mlbb_fulfillment_mode; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.mlbb_fulfillment_mode TO anon;
GRANT ALL ON TABLE public.mlbb_fulfillment_mode TO authenticated;
GRANT ALL ON TABLE public.mlbb_fulfillment_mode TO service_role;


--
-- Name: TABLE notifications; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.notifications TO anon;
GRANT ALL ON TABLE public.notifications TO authenticated;
GRANT ALL ON TABLE public.notifications TO service_role;


--
-- Name: TABLE offers; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.offers TO anon;
GRANT ALL ON TABLE public.offers TO authenticated;
GRANT ALL ON TABLE public.offers TO service_role;


--
-- Name: TABLE payment_events; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.payment_events TO anon;
GRANT ALL ON TABLE public.payment_events TO authenticated;
GRANT ALL ON TABLE public.payment_events TO service_role;


--
-- Name: TABLE payment_health_checks; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.payment_health_checks TO anon;
GRANT ALL ON TABLE public.payment_health_checks TO authenticated;
GRANT ALL ON TABLE public.payment_health_checks TO service_role;


--
-- Name: TABLE payment_incidents; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.payment_incidents TO anon;
GRANT ALL ON TABLE public.payment_incidents TO authenticated;
GRANT ALL ON TABLE public.payment_incidents TO service_role;


--
-- Name: TABLE payment_method_status; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.payment_method_status TO anon;
GRANT ALL ON TABLE public.payment_method_status TO authenticated;
GRANT ALL ON TABLE public.payment_method_status TO service_role;


--
-- Name: TABLE payment_page_settings; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.payment_page_settings TO anon;
GRANT ALL ON TABLE public.payment_page_settings TO authenticated;
GRANT ALL ON TABLE public.payment_page_settings TO service_role;


--
-- Name: TABLE payment_recovery_leases; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.payment_recovery_leases TO anon;
GRANT ALL ON TABLE public.payment_recovery_leases TO authenticated;
GRANT ALL ON TABLE public.payment_recovery_leases TO service_role;


--
-- Name: TABLE payment_settlements; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.payment_settlements TO anon;
GRANT ALL ON TABLE public.payment_settlements TO authenticated;
GRANT ALL ON TABLE public.payment_settlements TO service_role;


--
-- Name: TABLE payment_transactions; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.payment_transactions TO anon;
GRANT ALL ON TABLE public.payment_transactions TO authenticated;
GRANT ALL ON TABLE public.payment_transactions TO service_role;


--
-- Name: TABLE payments; Type: ACL; Schema: public; Owner: -
--

GRANT MAINTAIN ON TABLE public.payments TO anon;
GRANT SELECT,MAINTAIN ON TABLE public.payments TO authenticated;
GRANT ALL ON TABLE public.payments TO service_role;


--
-- Name: TABLE payout_methods; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.payout_methods TO anon;
GRANT ALL ON TABLE public.payout_methods TO authenticated;
GRANT ALL ON TABLE public.payout_methods TO service_role;


--
-- Name: TABLE platform_revenue; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.platform_revenue TO anon;
GRANT ALL ON TABLE public.platform_revenue TO authenticated;
GRANT ALL ON TABLE public.platform_revenue TO service_role;


--
-- Name: TABLE product_categories; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.product_categories TO anon;
GRANT ALL ON TABLE public.product_categories TO authenticated;
GRANT ALL ON TABLE public.product_categories TO service_role;


--
-- Name: TABLE products; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.products TO anon;
GRANT ALL ON TABLE public.products TO authenticated;
GRANT ALL ON TABLE public.products TO service_role;


--
-- Name: TABLE profiles; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.profiles TO anon;
GRANT ALL ON TABLE public.profiles TO authenticated;
GRANT ALL ON TABLE public.profiles TO service_role;


--
-- Name: TABLE push_subscriptions; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.push_subscriptions TO anon;
GRANT ALL ON TABLE public.push_subscriptions TO authenticated;
GRANT ALL ON TABLE public.push_subscriptions TO service_role;


--
-- Name: TABLE referral_settings; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.referral_settings TO anon;
GRANT ALL ON TABLE public.referral_settings TO authenticated;
GRANT ALL ON TABLE public.referral_settings TO service_role;


--
-- Name: TABLE referrals; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.referrals TO anon;
GRANT ALL ON TABLE public.referrals TO authenticated;
GRANT ALL ON TABLE public.referrals TO service_role;


--
-- Name: TABLE reward_milestones; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.reward_milestones TO anon;
GRANT ALL ON TABLE public.reward_milestones TO authenticated;
GRANT ALL ON TABLE public.reward_milestones TO service_role;


--
-- Name: TABLE role_permissions; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.role_permissions TO anon;
GRANT ALL ON TABLE public.role_permissions TO authenticated;
GRANT ALL ON TABLE public.role_permissions TO service_role;


--
-- Name: TABLE security_flags; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.security_flags TO anon;
GRANT ALL ON TABLE public.security_flags TO authenticated;
GRANT ALL ON TABLE public.security_flags TO service_role;


--
-- Name: TABLE subscriptions; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.subscriptions TO anon;
GRANT ALL ON TABLE public.subscriptions TO authenticated;
GRANT ALL ON TABLE public.subscriptions TO service_role;


--
-- Name: TABLE support_tickets; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.support_tickets TO anon;
GRANT ALL ON TABLE public.support_tickets TO authenticated;
GRANT ALL ON TABLE public.support_tickets TO service_role;


--
-- Name: TABLE system_daily_reports; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.system_daily_reports TO anon;
GRANT ALL ON TABLE public.system_daily_reports TO authenticated;
GRANT ALL ON TABLE public.system_daily_reports TO service_role;


--
-- Name: TABLE system_settings; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.system_settings TO anon;
GRANT ALL ON TABLE public.system_settings TO authenticated;
GRANT ALL ON TABLE public.system_settings TO service_role;


--
-- Name: TABLE ticket_messages; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.ticket_messages TO anon;
GRANT ALL ON TABLE public.ticket_messages TO authenticated;
GRANT ALL ON TABLE public.ticket_messages TO service_role;


--
-- Name: TABLE ug_admin_products; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.ug_admin_products TO anon;
GRANT ALL ON TABLE public.ug_admin_products TO authenticated;
GRANT ALL ON TABLE public.ug_admin_products TO service_role;


--
-- Name: TABLE ug_coupons; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.ug_coupons TO anon;
GRANT ALL ON TABLE public.ug_coupons TO authenticated;
GRANT ALL ON TABLE public.ug_coupons TO service_role;


--
-- Name: TABLE ug_coupon_stats; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.ug_coupon_stats TO anon;
GRANT ALL ON TABLE public.ug_coupon_stats TO authenticated;
GRANT ALL ON TABLE public.ug_coupon_stats TO service_role;


--
-- Name: TABLE ug_mlbb_manual_actions; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.ug_mlbb_manual_actions TO anon;
GRANT ALL ON TABLE public.ug_mlbb_manual_actions TO authenticated;
GRANT ALL ON TABLE public.ug_mlbb_manual_actions TO service_role;


--
-- Name: TABLE ug_public_products; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.ug_public_products TO anon;
GRANT ALL ON TABLE public.ug_public_products TO authenticated;
GRANT ALL ON TABLE public.ug_public_products TO service_role;


--
-- Name: TABLE user_notifications; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.user_notifications TO anon;
GRANT ALL ON TABLE public.user_notifications TO authenticated;
GRANT ALL ON TABLE public.user_notifications TO service_role;


--
-- Name: TABLE user_roles; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.user_roles TO anon;
GRANT ALL ON TABLE public.user_roles TO authenticated;
GRANT ALL ON TABLE public.user_roles TO service_role;


--
-- Name: TABLE voucher_codes; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.voucher_codes TO anon;
GRANT ALL ON TABLE public.voucher_codes TO authenticated;
GRANT ALL ON TABLE public.voucher_codes TO service_role;


--
-- Name: TABLE wallet_activity_logs; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.wallet_activity_logs TO anon;
GRANT ALL ON TABLE public.wallet_activity_logs TO authenticated;
GRANT ALL ON TABLE public.wallet_activity_logs TO service_role;


--
-- Name: TABLE wallet_pins; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.wallet_pins TO anon;
GRANT ALL ON TABLE public.wallet_pins TO authenticated;
GRANT ALL ON TABLE public.wallet_pins TO service_role;


--
-- Name: TABLE wishlists; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.wishlists TO anon;
GRANT ALL ON TABLE public.wishlists TO authenticated;
GRANT ALL ON TABLE public.wishlists TO service_role;


--
-- Name: TABLE messages; Type: ACL; Schema: realtime; Owner: -
--

GRANT REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE realtime.messages TO postgres;
GRANT SELECT,INSERT ON TABLE realtime.messages TO postgres WITH GRANT OPTION;
GRANT ALL ON TABLE realtime.messages TO dashboard_user;
GRANT SELECT,INSERT,UPDATE ON TABLE realtime.messages TO anon;
GRANT SELECT,INSERT,UPDATE ON TABLE realtime.messages TO authenticated;
GRANT SELECT,INSERT,UPDATE ON TABLE realtime.messages TO service_role;


--
-- Name: TABLE messages_2026_11_18; Type: ACL; Schema: realtime; Owner: -
--

GRANT REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE realtime.messages_2026_11_18 TO postgres;
GRANT SELECT,INSERT ON TABLE realtime.messages_2026_11_18 TO postgres WITH GRANT OPTION;
GRANT ALL ON TABLE realtime.messages_2026_11_18 TO dashboard_user;


--
-- Name: TABLE messages_2026_11_19; Type: ACL; Schema: realtime; Owner: -
--

GRANT REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE realtime.messages_2026_11_19 TO postgres;
GRANT SELECT,INSERT ON TABLE realtime.messages_2026_11_19 TO postgres WITH GRANT OPTION;
GRANT ALL ON TABLE realtime.messages_2026_11_19 TO dashboard_user;


--
-- Name: TABLE messages_2026_11_20; Type: ACL; Schema: realtime; Owner: -
--

GRANT REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE realtime.messages_2026_11_20 TO postgres;
GRANT SELECT,INSERT ON TABLE realtime.messages_2026_11_20 TO postgres WITH GRANT OPTION;
GRANT ALL ON TABLE realtime.messages_2026_11_20 TO dashboard_user;


--
-- Name: TABLE messages_2026_11_21; Type: ACL; Schema: realtime; Owner: -
--

GRANT REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE realtime.messages_2026_11_21 TO postgres;
GRANT SELECT,INSERT ON TABLE realtime.messages_2026_11_21 TO postgres WITH GRANT OPTION;
GRANT ALL ON TABLE realtime.messages_2026_11_21 TO dashboard_user;


--
-- Name: TABLE messages_2026_11_22; Type: ACL; Schema: realtime; Owner: -
--

GRANT REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE realtime.messages_2026_11_22 TO postgres;
GRANT SELECT,INSERT ON TABLE realtime.messages_2026_11_22 TO postgres WITH GRANT OPTION;
GRANT ALL ON TABLE realtime.messages_2026_11_22 TO dashboard_user;


--
-- Name: TABLE messages_2026_11_23; Type: ACL; Schema: realtime; Owner: -
--

GRANT REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE realtime.messages_2026_11_23 TO postgres;
GRANT SELECT,INSERT ON TABLE realtime.messages_2026_11_23 TO postgres WITH GRANT OPTION;
GRANT ALL ON TABLE realtime.messages_2026_11_23 TO dashboard_user;


--
-- Name: TABLE messages_2026_11_24; Type: ACL; Schema: realtime; Owner: -
--

GRANT REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE realtime.messages_2026_11_24 TO postgres;
GRANT SELECT,INSERT ON TABLE realtime.messages_2026_11_24 TO postgres WITH GRANT OPTION;
GRANT ALL ON TABLE realtime.messages_2026_11_24 TO dashboard_user;


--
-- Name: TABLE subscription; Type: ACL; Schema: realtime; Owner: -
--

GRANT ALL ON TABLE realtime.subscription TO postgres;
GRANT ALL ON TABLE realtime.subscription TO dashboard_user;
GRANT SELECT ON TABLE realtime.subscription TO anon;
GRANT SELECT ON TABLE realtime.subscription TO authenticated;
GRANT SELECT ON TABLE realtime.subscription TO service_role;


--
-- Name: SEQUENCE subscription_id_seq; Type: ACL; Schema: realtime; Owner: -
--

GRANT ALL ON SEQUENCE realtime.subscription_id_seq TO postgres;
GRANT ALL ON SEQUENCE realtime.subscription_id_seq TO dashboard_user;
GRANT USAGE ON SEQUENCE realtime.subscription_id_seq TO anon;
GRANT USAGE ON SEQUENCE realtime.subscription_id_seq TO authenticated;
GRANT USAGE ON SEQUENCE realtime.subscription_id_seq TO service_role;


--
-- Name: TABLE bucket_lifecycle_states; Type: ACL; Schema: storage; Owner: -
--

GRANT ALL ON TABLE storage.bucket_lifecycle_states TO service_role;
GRANT SELECT ON TABLE storage.bucket_lifecycle_states TO postgres;


--
-- Name: TABLE buckets; Type: ACL; Schema: storage; Owner: -
--

REVOKE ALL ON TABLE storage.buckets FROM supabase_storage_admin;
GRANT ALL ON TABLE storage.buckets TO supabase_storage_admin WITH GRANT OPTION;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE storage.buckets TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE storage.buckets TO authenticated;
GRANT ALL ON TABLE storage.buckets TO service_role;
GRANT ALL ON TABLE storage.buckets TO postgres WITH GRANT OPTION;


--
-- Name: TABLE buckets_analytics; Type: ACL; Schema: storage; Owner: -
--

GRANT ALL ON TABLE storage.buckets_analytics TO service_role;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE storage.buckets_analytics TO authenticated;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE storage.buckets_analytics TO anon;


--
-- Name: TABLE buckets_vectors; Type: ACL; Schema: storage; Owner: -
--

GRANT SELECT ON TABLE storage.buckets_vectors TO service_role;
GRANT SELECT ON TABLE storage.buckets_vectors TO anon;
GRANT SELECT ON TABLE storage.buckets_vectors TO authenticated;


--
-- Name: TABLE lifecycle_abandoned_artifacts; Type: ACL; Schema: storage; Owner: -
--

GRANT ALL ON TABLE storage.lifecycle_abandoned_artifacts TO service_role;
GRANT SELECT ON TABLE storage.lifecycle_abandoned_artifacts TO postgres;


--
-- Name: TABLE objects; Type: ACL; Schema: storage; Owner: -
--

REVOKE ALL ON TABLE storage.objects FROM supabase_storage_admin;
GRANT ALL ON TABLE storage.objects TO supabase_storage_admin WITH GRANT OPTION;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE storage.objects TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE storage.objects TO authenticated;
GRANT ALL ON TABLE storage.objects TO service_role;
GRANT ALL ON TABLE storage.objects TO postgres WITH GRANT OPTION;


--
-- Name: TABLE s3_multipart_uploads; Type: ACL; Schema: storage; Owner: -
--

GRANT ALL ON TABLE storage.s3_multipart_uploads TO service_role;
GRANT SELECT ON TABLE storage.s3_multipart_uploads TO authenticated;
GRANT SELECT ON TABLE storage.s3_multipart_uploads TO anon;


--
-- Name: TABLE s3_multipart_uploads_parts; Type: ACL; Schema: storage; Owner: -
--

GRANT ALL ON TABLE storage.s3_multipart_uploads_parts TO service_role;
GRANT SELECT ON TABLE storage.s3_multipart_uploads_parts TO authenticated;
GRANT SELECT ON TABLE storage.s3_multipart_uploads_parts TO anon;


--
-- Name: TABLE vector_indexes; Type: ACL; Schema: storage; Owner: -
--

GRANT SELECT ON TABLE storage.vector_indexes TO service_role;
GRANT SELECT ON TABLE storage.vector_indexes TO anon;
GRANT SELECT ON TABLE storage.vector_indexes TO authenticated;


--
-- Name: TABLE secrets; Type: ACL; Schema: vault; Owner: -
--

GRANT SELECT,REFERENCES,DELETE,TRUNCATE ON TABLE vault.secrets TO postgres WITH GRANT OPTION;
GRANT SELECT,DELETE ON TABLE vault.secrets TO service_role;


--
-- Name: TABLE decrypted_secrets; Type: ACL; Schema: vault; Owner: -
--

GRANT SELECT,REFERENCES,DELETE,TRUNCATE ON TABLE vault.decrypted_secrets TO postgres WITH GRANT OPTION;
GRANT SELECT,DELETE ON TABLE vault.decrypted_secrets TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR SEQUENCES; Type: DEFAULT ACL; Schema: auth; Owner: -
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_auth_admin IN SCHEMA auth GRANT ALL ON SEQUENCES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_auth_admin IN SCHEMA auth GRANT ALL ON SEQUENCES TO dashboard_user;


--
-- Name: DEFAULT PRIVILEGES FOR FUNCTIONS; Type: DEFAULT ACL; Schema: auth; Owner: -
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_auth_admin IN SCHEMA auth GRANT ALL ON FUNCTIONS TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_auth_admin IN SCHEMA auth GRANT ALL ON FUNCTIONS TO dashboard_user;


--
-- Name: DEFAULT PRIVILEGES FOR TABLES; Type: DEFAULT ACL; Schema: auth; Owner: -
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_auth_admin IN SCHEMA auth GRANT ALL ON TABLES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_auth_admin IN SCHEMA auth GRANT ALL ON TABLES TO dashboard_user;


--
-- Name: DEFAULT PRIVILEGES FOR SEQUENCES; Type: DEFAULT ACL; Schema: cron; Owner: -
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA cron GRANT ALL ON SEQUENCES TO postgres WITH GRANT OPTION;


--
-- Name: DEFAULT PRIVILEGES FOR FUNCTIONS; Type: DEFAULT ACL; Schema: cron; Owner: -
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA cron GRANT ALL ON FUNCTIONS TO postgres WITH GRANT OPTION;


--
-- Name: DEFAULT PRIVILEGES FOR TABLES; Type: DEFAULT ACL; Schema: cron; Owner: -
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA cron GRANT ALL ON TABLES TO postgres WITH GRANT OPTION;


--
-- Name: DEFAULT PRIVILEGES FOR SEQUENCES; Type: DEFAULT ACL; Schema: extensions; Owner: -
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA extensions GRANT ALL ON SEQUENCES TO postgres WITH GRANT OPTION;


--
-- Name: DEFAULT PRIVILEGES FOR FUNCTIONS; Type: DEFAULT ACL; Schema: extensions; Owner: -
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA extensions GRANT ALL ON FUNCTIONS TO postgres WITH GRANT OPTION;


--
-- Name: DEFAULT PRIVILEGES FOR TABLES; Type: DEFAULT ACL; Schema: extensions; Owner: -
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA extensions GRANT ALL ON TABLES TO postgres WITH GRANT OPTION;


--
-- Name: DEFAULT PRIVILEGES FOR SEQUENCES; Type: DEFAULT ACL; Schema: graphql; Owner: -
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql GRANT ALL ON SEQUENCES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql GRANT ALL ON SEQUENCES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql GRANT ALL ON SEQUENCES TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql GRANT ALL ON SEQUENCES TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR FUNCTIONS; Type: DEFAULT ACL; Schema: graphql; Owner: -
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql GRANT ALL ON FUNCTIONS TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql GRANT ALL ON FUNCTIONS TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql GRANT ALL ON FUNCTIONS TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql GRANT ALL ON FUNCTIONS TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR TABLES; Type: DEFAULT ACL; Schema: graphql; Owner: -
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql GRANT ALL ON TABLES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql GRANT ALL ON TABLES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql GRANT ALL ON TABLES TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql GRANT ALL ON TABLES TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR SEQUENCES; Type: DEFAULT ACL; Schema: graphql_public; Owner: -
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql_public GRANT ALL ON SEQUENCES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql_public GRANT ALL ON SEQUENCES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql_public GRANT ALL ON SEQUENCES TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql_public GRANT ALL ON SEQUENCES TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR FUNCTIONS; Type: DEFAULT ACL; Schema: graphql_public; Owner: -
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql_public GRANT ALL ON FUNCTIONS TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql_public GRANT ALL ON FUNCTIONS TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql_public GRANT ALL ON FUNCTIONS TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql_public GRANT ALL ON FUNCTIONS TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR TABLES; Type: DEFAULT ACL; Schema: graphql_public; Owner: -
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql_public GRANT ALL ON TABLES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql_public GRANT ALL ON TABLES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql_public GRANT ALL ON TABLES TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql_public GRANT ALL ON TABLES TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR SEQUENCES; Type: DEFAULT ACL; Schema: public; Owner: -
--

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON SEQUENCES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON SEQUENCES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON SEQUENCES TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON SEQUENCES TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR SEQUENCES; Type: DEFAULT ACL; Schema: public; Owner: -
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON SEQUENCES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON SEQUENCES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON SEQUENCES TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON SEQUENCES TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR FUNCTIONS; Type: DEFAULT ACL; Schema: public; Owner: -
--

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON FUNCTIONS TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON FUNCTIONS TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON FUNCTIONS TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON FUNCTIONS TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR FUNCTIONS; Type: DEFAULT ACL; Schema: public; Owner: -
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON FUNCTIONS TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON FUNCTIONS TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON FUNCTIONS TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON FUNCTIONS TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR TABLES; Type: DEFAULT ACL; Schema: public; Owner: -
--

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON TABLES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON TABLES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON TABLES TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON TABLES TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR TABLES; Type: DEFAULT ACL; Schema: public; Owner: -
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON TABLES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON TABLES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON TABLES TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON TABLES TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR SEQUENCES; Type: DEFAULT ACL; Schema: realtime; Owner: -
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA realtime GRANT ALL ON SEQUENCES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA realtime GRANT ALL ON SEQUENCES TO dashboard_user;


--
-- Name: DEFAULT PRIVILEGES FOR FUNCTIONS; Type: DEFAULT ACL; Schema: realtime; Owner: -
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA realtime GRANT ALL ON FUNCTIONS TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA realtime GRANT ALL ON FUNCTIONS TO dashboard_user;


--
-- Name: DEFAULT PRIVILEGES FOR TABLES; Type: DEFAULT ACL; Schema: realtime; Owner: -
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA realtime GRANT REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA realtime GRANT SELECT,INSERT ON TABLES TO postgres WITH GRANT OPTION;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA realtime GRANT ALL ON TABLES TO dashboard_user;


--
-- Name: DEFAULT PRIVILEGES FOR SEQUENCES; Type: DEFAULT ACL; Schema: storage; Owner: -
--

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA storage GRANT ALL ON SEQUENCES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA storage GRANT ALL ON SEQUENCES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA storage GRANT ALL ON SEQUENCES TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA storage GRANT ALL ON SEQUENCES TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR FUNCTIONS; Type: DEFAULT ACL; Schema: storage; Owner: -
--

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA storage GRANT ALL ON FUNCTIONS TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA storage GRANT ALL ON FUNCTIONS TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA storage GRANT ALL ON FUNCTIONS TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA storage GRANT ALL ON FUNCTIONS TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR TABLES; Type: DEFAULT ACL; Schema: storage; Owner: -
--

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA storage GRANT ALL ON TABLES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA storage GRANT ALL ON TABLES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA storage GRANT ALL ON TABLES TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA storage GRANT ALL ON TABLES TO service_role;


--
-- Name: issue_graphql_placeholder; Type: EVENT TRIGGER; Schema: -; Owner: -
--

CREATE EVENT TRIGGER issue_graphql_placeholder ON sql_drop
         WHEN TAG IN ('DROP EXTENSION')
   EXECUTE FUNCTION extensions.set_graphql_placeholder();


--
-- Name: issue_pg_cron_access; Type: EVENT TRIGGER; Schema: -; Owner: -
--

CREATE EVENT TRIGGER issue_pg_cron_access ON ddl_command_end
         WHEN TAG IN ('CREATE EXTENSION')
   EXECUTE FUNCTION extensions.grant_pg_cron_access();


--
-- Name: issue_pg_graphql_access; Type: EVENT TRIGGER; Schema: -; Owner: -
--

CREATE EVENT TRIGGER issue_pg_graphql_access ON ddl_command_end
         WHEN TAG IN ('CREATE FUNCTION')
   EXECUTE FUNCTION extensions.grant_pg_graphql_access();


--
-- Name: issue_pg_net_access; Type: EVENT TRIGGER; Schema: -; Owner: -
--

CREATE EVENT TRIGGER issue_pg_net_access ON ddl_command_end
         WHEN TAG IN ('CREATE EXTENSION')
   EXECUTE FUNCTION extensions.grant_pg_net_access();


--
-- Name: pgrst_ddl_watch; Type: EVENT TRIGGER; Schema: -; Owner: -
--

CREATE EVENT TRIGGER pgrst_ddl_watch ON ddl_command_end
   EXECUTE FUNCTION extensions.pgrst_ddl_watch();


--
-- Name: pgrst_drop_watch; Type: EVENT TRIGGER; Schema: -; Owner: -
--

CREATE EVENT TRIGGER pgrst_drop_watch ON sql_drop
   EXECUTE FUNCTION extensions.pgrst_drop_watch();


--
-- PostgreSQL database dump complete
--

\unrestrict E4hBo32sn1CouF0WZFS0WdxDyFbKpGvcbeoBTLUoperqOycVnBSu2jemhWI5aVg

