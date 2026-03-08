

## Plan: Lawyer Consultation Booking & Rating/Review System

### Database Changes (Migration)

**1. `appointments` table** — stores consultation bookings between clients and lawyers:
- `id` (uuid, PK), `user_id` (uuid, NOT NULL), `lawyer_id` (uuid, FK to lawyers), `appointment_date` (date), `start_time` (time), `end_time` (time), `status` (text, default 'pending' — pending/confirmed/completed/cancelled), `consultation_type` (text — video/phone/in_person), `notes` (text, nullable), `created_at`, `updated_at`
- RLS: Users can CRUD their own appointments; lawyers can view/update appointments where they are the lawyer (via `registered_by` match)

**2. `lawyer_availability` table** — weekly availability slots for lawyers:
- `id` (uuid, PK), `lawyer_id` (uuid, FK to lawyers), `day_of_week` (int, 0-6), `start_time` (time), `end_time` (time), `is_active` (boolean, default true)
- RLS: Authenticated users can SELECT; lawyers can manage their own (via `registered_by` match on lawyers table)

**3. `lawyer_reviews` table** — client ratings and reviews:
- `id` (uuid, PK), `lawyer_id` (uuid, FK to lawyers), `user_id` (uuid, NOT NULL), `appointment_id` (uuid, FK to appointments, nullable), `rating` (integer, 1-5), `review_text` (text, nullable), `created_at`
- UNIQUE constraint on (lawyer_id, user_id) to prevent duplicate reviews
- RLS: Anyone authenticated can SELECT; users can INSERT their own; users can UPDATE their own

**4. Trigger function** to auto-update `lawyers.rating` as average of all reviews when a review is inserted/updated.

### Frontend Changes

**5. New page: `src/pages/BookAppointment.tsx`**
- Route: `/book-appointment/:lawyerId`
- Shows lawyer profile summary, availability calendar (using existing Calendar component + time slot picker)
- Consultation type selector (Video/Phone/In-Person)
- Notes field and submit button
- Fetches `lawyer_availability` for the selected lawyer, shows available time slots per day

**6. New page: `src/pages/MyAppointments.tsx`**
- Route: `/appointments`
- Lists all user's appointments with status badges, grouped by upcoming/past
- Cancel button for pending/confirmed appointments
- "Leave Review" button for completed appointments (opens review dialog)

**7. Update `src/pages/FindLawyer.tsx`**
- Replace the non-functional "Request Consultation" button with a link to `/book-appointment/:lawyerId`
- Add review summary (count + average) on lawyer cards
- Add reviews section in lawyer profile dialog showing recent reviews

**8. New component: `src/components/LawyerReviewDialog.tsx`**
- Star rating selector (1-5 clickable stars)
- Review text area
- Submit to `lawyer_reviews` table

**9. Update `src/components/layout/AppSidebar.tsx`**
- Add "My Appointments" nav link

**10. Update `src/App.tsx`**
- Add routes for `/book-appointment/:lawyerId` and `/appointments`

### Technical Details

- The availability calendar uses the existing `Calendar` component with `pointer-events-auto` class
- Time slots are derived from `lawyer_availability` entries, filtering out already-booked slots from `appointments`
- The rating trigger uses `SECURITY DEFINER` to update `lawyers.rating` without RLS issues
- A validation trigger on `lawyer_reviews` ensures rating is between 1 and 5 (instead of CHECK constraint)
- Review counts will be shown via a count query on `lawyer_reviews` grouped by `lawyer_id`

