-- ==========================================
-- STEP 1: Create all tables first (no cross-references in policies)
-- ==========================================

-- Create departments table
CREATE TABLE public.departments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  short_name TEXT NOT NULL,
  head_user_id UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create initiatives table
CREATE TABLE public.initiatives (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  owner_user_id UUID NOT NULL,
  lead_department_id UUID,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('planning', 'active', 'on_hold', 'completed', 'cancelled')),
  priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('critical', 'high', 'medium', 'low')),
  budget_eur NUMERIC,
  budget_spent_eur NUMERIC DEFAULT 0,
  start_date DATE,
  target_end_date DATE,
  actual_end_date DATE,
  last_update_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create initiative_members table
CREATE TABLE public.initiative_members (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  initiative_id UUID NOT NULL,
  user_id UUID NOT NULL,
  department_id UUID,
  role TEXT NOT NULL DEFAULT 'contributor' CHECK (role IN ('lead', 'contributor', 'observer')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(initiative_id, user_id)
);

-- Create initiative_updates table
CREATE TABLE public.initiative_updates (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  initiative_id UUID NOT NULL,
  author_user_id UUID NOT NULL,
  department_id UUID,
  update_type TEXT NOT NULL DEFAULT 'status' CHECK (update_type IN ('status', 'milestone', 'blocker', 'decision', 'risk')),
  title TEXT NOT NULL,
  content TEXT,
  status_change TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create risk_signals table
CREATE TABLE public.risk_signals (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  initiative_id UUID NOT NULL,
  signal_type TEXT NOT NULL CHECK (signal_type IN ('scope_drift', 'budget_pressure', 'timeline_erosion', 'dependency_risk', 'update_silence', 'narrative_inconsistency')),
  severity TEXT NOT NULL DEFAULT 'medium' CHECK (severity IN ('critical', 'high', 'medium', 'low')),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  evidence TEXT,
  is_resolved BOOLEAN NOT NULL DEFAULT false,
  resolved_at TIMESTAMP WITH TIME ZONE,
  resolved_by_user_id UUID,
  detection_method TEXT NOT NULL DEFAULT 'automatic' CHECK (detection_method IN ('automatic', 'manual')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- ==========================================
-- STEP 2: Add foreign key constraints
-- ==========================================
ALTER TABLE public.initiatives ADD CONSTRAINT initiatives_lead_department_fkey 
  FOREIGN KEY (lead_department_id) REFERENCES public.departments(id) ON DELETE SET NULL;

ALTER TABLE public.initiative_members ADD CONSTRAINT initiative_members_initiative_fkey 
  FOREIGN KEY (initiative_id) REFERENCES public.initiatives(id) ON DELETE CASCADE;

ALTER TABLE public.initiative_members ADD CONSTRAINT initiative_members_department_fkey 
  FOREIGN KEY (department_id) REFERENCES public.departments(id) ON DELETE SET NULL;

ALTER TABLE public.initiative_updates ADD CONSTRAINT initiative_updates_initiative_fkey 
  FOREIGN KEY (initiative_id) REFERENCES public.initiatives(id) ON DELETE CASCADE;

ALTER TABLE public.initiative_updates ADD CONSTRAINT initiative_updates_department_fkey 
  FOREIGN KEY (department_id) REFERENCES public.departments(id) ON DELETE SET NULL;

ALTER TABLE public.risk_signals ADD CONSTRAINT risk_signals_initiative_fkey 
  FOREIGN KEY (initiative_id) REFERENCES public.initiatives(id) ON DELETE CASCADE;

-- ==========================================
-- STEP 3: Enable RLS on all tables
-- ==========================================
ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.initiatives ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.initiative_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.initiative_updates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.risk_signals ENABLE ROW LEVEL SECURITY;

-- ==========================================
-- STEP 4: Create RLS policies
-- ==========================================

-- Departments policies
CREATE POLICY "Authenticated users can view departments" 
ON public.departments FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Admins can manage departments" 
ON public.departments FOR ALL USING (has_role(auth.uid(), 'admin'));

-- Initiatives policies (now initiative_members exists)
CREATE POLICY "Users can view accessible initiatives" 
ON public.initiatives FOR SELECT 
USING (
  auth.uid() = owner_user_id 
  OR has_role(auth.uid(), 'admin')
  OR has_role(auth.uid(), 'executive')
  OR EXISTS (SELECT 1 FROM public.initiative_members WHERE initiative_id = id AND user_id = auth.uid())
);

CREATE POLICY "Users can create initiatives" 
ON public.initiatives FOR INSERT WITH CHECK (auth.uid() = owner_user_id);

CREATE POLICY "Owners can update initiatives" 
ON public.initiatives FOR UPDATE USING (auth.uid() = owner_user_id OR has_role(auth.uid(), 'admin'));

CREATE POLICY "Owners can delete initiatives" 
ON public.initiatives FOR DELETE USING (auth.uid() = owner_user_id OR has_role(auth.uid(), 'admin'));

-- Initiative members policies
CREATE POLICY "Users can view initiative members" 
ON public.initiative_members FOR SELECT 
USING (
  user_id = auth.uid()
  OR EXISTS (
    SELECT 1 FROM public.initiatives WHERE id = initiative_id 
    AND (owner_user_id = auth.uid() OR has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'executive'))
  )
);

CREATE POLICY "Owners can manage members" 
ON public.initiative_members FOR ALL 
USING (
  EXISTS (SELECT 1 FROM public.initiatives WHERE id = initiative_id AND owner_user_id = auth.uid())
  OR has_role(auth.uid(), 'admin')
);

-- Initiative updates policies
CREATE POLICY "Users can view initiative updates" 
ON public.initiative_updates FOR SELECT 
USING (
  author_user_id = auth.uid()
  OR EXISTS (SELECT 1 FROM public.initiatives WHERE id = initiative_id AND (owner_user_id = auth.uid() OR has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'executive')))
  OR EXISTS (SELECT 1 FROM public.initiative_members WHERE initiative_id = initiative_updates.initiative_id AND user_id = auth.uid())
);

CREATE POLICY "Members can create updates" 
ON public.initiative_updates FOR INSERT 
WITH CHECK (
  EXISTS (SELECT 1 FROM public.initiatives WHERE id = initiative_id AND owner_user_id = auth.uid())
  OR EXISTS (SELECT 1 FROM public.initiative_members WHERE initiative_id = initiative_updates.initiative_id AND user_id = auth.uid())
);

-- Risk signals policies
CREATE POLICY "Users can view risk signals" 
ON public.risk_signals FOR SELECT 
USING (
  EXISTS (SELECT 1 FROM public.initiatives WHERE id = initiative_id AND (owner_user_id = auth.uid() OR has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'executive')))
  OR EXISTS (SELECT 1 FROM public.initiative_members WHERE initiative_id = risk_signals.initiative_id AND user_id = auth.uid())
);

CREATE POLICY "Owners can manage risk signals" 
ON public.risk_signals FOR ALL 
USING (
  EXISTS (SELECT 1 FROM public.initiatives WHERE id = initiative_id AND owner_user_id = auth.uid())
  OR has_role(auth.uid(), 'admin')
);

-- ==========================================
-- STEP 5: Create update triggers
-- ==========================================
CREATE TRIGGER update_departments_updated_at
BEFORE UPDATE ON public.departments
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_initiatives_updated_at
BEFORE UPDATE ON public.initiatives
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_risk_signals_updated_at
BEFORE UPDATE ON public.risk_signals
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ==========================================
-- STEP 6: Create audit triggers
-- ==========================================
CREATE TRIGGER audit_initiatives_trigger
AFTER INSERT OR UPDATE OR DELETE ON public.initiatives
FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_function();

CREATE TRIGGER audit_risk_signals_trigger
AFTER INSERT OR UPDATE OR DELETE ON public.risk_signals
FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_function();