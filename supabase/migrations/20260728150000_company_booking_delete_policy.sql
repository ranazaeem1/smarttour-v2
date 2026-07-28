-- Allow a company owner to delete only bookings belonging to that company.
DROP POLICY IF EXISTS "Companies delete their bookings" ON public.bookings;

CREATE POLICY "Companies delete their bookings"
  ON public.bookings FOR DELETE
  USING (
    company_id IN (
      SELECT id FROM public.companies WHERE owner_id = auth.uid()
    )
  );
