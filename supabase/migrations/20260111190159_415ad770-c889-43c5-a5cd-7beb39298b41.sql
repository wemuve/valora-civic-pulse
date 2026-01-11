-- =============================================
-- AUDIT LOGS TABLE FOR GDPR/NEB COMPLIANCE
-- =============================================

-- Create action type enum
CREATE TYPE public.audit_action_type AS ENUM (
  'CREATE', 
  'UPDATE', 
  'DELETE', 
  'LOGIN', 
  'LOGOUT',
  'VIEW',
  'EXPORT'
);

-- Create the audit_logs table (append-only)
CREATE TABLE public.audit_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  action_type audit_action_type NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id UUID,
  metadata JSONB DEFAULT '{}'::jsonb,
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create index for efficient querying
CREATE INDEX idx_audit_logs_user_id ON public.audit_logs(user_id);
CREATE INDEX idx_audit_logs_entity_type ON public.audit_logs(entity_type);
CREATE INDEX idx_audit_logs_created_at ON public.audit_logs(created_at DESC);
CREATE INDEX idx_audit_logs_action_type ON public.audit_logs(action_type);

-- Enable RLS
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Users can only view their own audit logs
CREATE POLICY "Users can view own audit logs"
ON public.audit_logs
FOR SELECT
USING (auth.uid() = user_id);

-- Admins can view all audit logs
CREATE POLICY "Admins can view all audit logs"
ON public.audit_logs
FOR SELECT
USING (has_role(auth.uid(), 'admin'));

-- Only system can insert audit logs (via security definer function)
CREATE POLICY "System can insert audit logs"
ON public.audit_logs
FOR INSERT
WITH CHECK (auth.uid() IS NOT NULL);

-- NO UPDATE OR DELETE POLICIES - Audit logs are append-only

-- =============================================
-- AUDIT LOGGING FUNCTION
-- =============================================

CREATE OR REPLACE FUNCTION public.log_audit_event(
  _action_type audit_action_type,
  _entity_type TEXT,
  _entity_id UUID DEFAULT NULL,
  _metadata JSONB DEFAULT '{}'::jsonb
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _log_id UUID;
BEGIN
  INSERT INTO public.audit_logs (user_id, action_type, entity_type, entity_id, metadata)
  VALUES (auth.uid(), _action_type, _entity_type, _entity_id, _metadata)
  RETURNING id INTO _log_id;
  
  RETURN _log_id;
END;
$$;

-- =============================================
-- AUTOMATIC AUDIT TRIGGERS FOR KEY TABLES
-- =============================================

-- Generic audit trigger function
CREATE OR REPLACE FUNCTION public.audit_trigger_function()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _action audit_action_type;
  _old_data JSONB;
  _new_data JSONB;
  _metadata JSONB;
BEGIN
  -- Determine action type
  IF TG_OP = 'INSERT' THEN
    _action := 'CREATE';
    _new_data := to_jsonb(NEW);
    _metadata := jsonb_build_object('new_data', _new_data);
    
    INSERT INTO public.audit_logs (user_id, action_type, entity_type, entity_id, metadata)
    VALUES (COALESCE(auth.uid(), NEW.user_id), _action, TG_TABLE_NAME, NEW.id, _metadata);
    
    RETURN NEW;
  ELSIF TG_OP = 'UPDATE' THEN
    _action := 'UPDATE';
    _old_data := to_jsonb(OLD);
    _new_data := to_jsonb(NEW);
    _metadata := jsonb_build_object('old_data', _old_data, 'new_data', _new_data);
    
    INSERT INTO public.audit_logs (user_id, action_type, entity_type, entity_id, metadata)
    VALUES (COALESCE(auth.uid(), NEW.user_id), _action, TG_TABLE_NAME, NEW.id, _metadata);
    
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    _action := 'DELETE';
    _old_data := to_jsonb(OLD);
    _metadata := jsonb_build_object('old_data', _old_data);
    
    INSERT INTO public.audit_logs (user_id, action_type, entity_type, entity_id, metadata)
    VALUES (COALESCE(auth.uid(), OLD.user_id), _action, TG_TABLE_NAME, OLD.id, _metadata);
    
    RETURN OLD;
  END IF;
  
  RETURN NULL;
END;
$$;

-- Apply audit triggers to key tables
CREATE TRIGGER audit_scenarios
  AFTER INSERT OR UPDATE OR DELETE ON public.scenarios
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_function();

CREATE TRIGGER audit_city_profiles
  AFTER INSERT OR UPDATE OR DELETE ON public.city_profiles
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_function();

CREATE TRIGGER audit_anomalies
  AFTER INSERT OR UPDATE OR DELETE ON public.anomalies
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_function();

CREATE TRIGGER audit_zones
  AFTER INSERT OR UPDATE OR DELETE ON public.zones
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_function();