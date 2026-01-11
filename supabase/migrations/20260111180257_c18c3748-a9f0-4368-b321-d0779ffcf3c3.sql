-- CRITICAL SECURITY FIX: Restrict scenarios table to prevent cross-tenant data access

-- 1) Drop the insecure SELECT policy that allows all users to view all scenarios
DROP POLICY IF EXISTS "Users can view all scenarios" ON scenarios;

-- 2) Create secure SELECT policy: users see only their own, admins see all
CREATE POLICY "Users can view own scenarios"
ON scenarios
FOR SELECT
USING (
  auth.uid() = user_id
  OR has_role(auth.uid(), 'admin'::app_role)
);