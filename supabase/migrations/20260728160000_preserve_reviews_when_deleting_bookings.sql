-- A company may delete a booking even after its traveler has left a review.
-- Keep the review for the tour, but remove its reference to the deleted booking.
ALTER TABLE public.reviews
  DROP CONSTRAINT IF EXISTS reviews_booking_id_fkey;

ALTER TABLE public.reviews
  ADD CONSTRAINT reviews_booking_id_fkey
  FOREIGN KEY (booking_id)
  REFERENCES public.bookings(id)
  ON DELETE SET NULL;
