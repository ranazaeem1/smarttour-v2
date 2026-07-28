-- Participants may delete their own conversation. Its messages are removed by
-- the existing messages.conversation_id ON DELETE CASCADE foreign key.
DROP POLICY IF EXISTS "Participants can delete conversations" ON public.conversations;

CREATE POLICY "Participants can delete conversations"
  ON public.conversations FOR DELETE
  USING (
    auth.uid() = user_id
    OR public.auth_user_owns_company(company_id)
  );
