-- Migration: Full Features for bimbingin.co
-- 1. Kolom kanal sesi & jumlah ulasan pada tabel merchants
ALTER TABLE public.merchants
  ADD COLUMN IF NOT EXISTS session_media text DEFAULT 'All media',
  ADD COLUMN IF NOT EXISTS review_count integer DEFAULT 0;

-- 2. Tabel jadwal slot dinamis mentor
CREATE TABLE IF NOT EXISTS public.mentor_slots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  merchant_id uuid NOT NULL REFERENCES public.merchants(id) ON DELETE CASCADE,
  day_of_week text NOT NULL CHECK (day_of_week IN ('Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu')),
  slot_time text NOT NULL,
  is_available boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (merchant_id, day_of_week, slot_time)
);

ALTER TABLE public.mentor_slots ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can view mentor slots" ON public.mentor_slots;
CREATE POLICY "Anyone can view mentor slots"
  ON public.mentor_slots FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "Mentors can manage own slots" ON public.mentor_slots;
CREATE POLICY "Mentors can manage own slots"
  ON public.mentor_slots FOR ALL
  TO authenticated
  USING (auth.uid() = merchant_id)
  WITH CHECK (auth.uid() = merchant_id);

-- 3. Tabel ulasan & rating pasca-sesi
CREATE TABLE IF NOT EXISTS public.reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_id uuid NOT NULL UNIQUE REFERENCES public.transactions(id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  merchant_id uuid NOT NULL REFERENCES public.merchants(id) ON DELETE CASCADE,
  rating integer NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment text DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can read reviews" ON public.reviews;
CREATE POLICY "Anyone can read reviews"
  ON public.reviews FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "Students can create review for own session" ON public.reviews;
CREATE POLICY "Students can create review for own session"
  ON public.reviews FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = student_id);

-- Trigger otomatis memperbarui rata-rata rating & jumlah ulasan di tabel merchants
CREATE OR REPLACE FUNCTION public.update_merchant_rating()
RETURNS trigger AS $$
BEGIN
  UPDATE public.merchants
  SET
    rating = COALESCE((SELECT ROUND(AVG(rating)::numeric, 2) FROM public.reviews WHERE merchant_id = NEW.merchant_id), 5.0),
    review_count = (SELECT COUNT(*) FROM public.reviews WHERE merchant_id = NEW.merchant_id)
  WHERE id = NEW.merchant_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_update_merchant_rating ON public.reviews;
CREATE TRIGGER trg_update_merchant_rating
  AFTER INSERT OR UPDATE ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION public.update_merchant_rating();

-- 4. Tabel pencairan dana (payout) mentor
CREATE TABLE IF NOT EXISTS public.mentor_payouts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  merchant_id uuid NOT NULL REFERENCES public.merchants(id) ON DELETE CASCADE,
  amount integer NOT NULL CHECK (amount > 0),
  bank_name text NOT NULL,
  account_number text NOT NULL,
  account_name text NOT NULL,
  status text NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')),
  admin_note text DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  processed_at timestamptz
);

ALTER TABLE public.mentor_payouts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Mentors can view own payouts" ON public.mentor_payouts;
CREATE POLICY "Mentors can view own payouts"
  ON public.mentor_payouts FOR SELECT
  TO authenticated
  USING (
    auth.uid() = merchant_id
    OR EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND is_admin = true)
  );

DROP POLICY IF EXISTS "Mentors can request payout" ON public.mentor_payouts;
CREATE POLICY "Mentors can request payout"
  ON public.mentor_payouts FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = merchant_id);

DROP POLICY IF EXISTS "Admins can update payout status" ON public.mentor_payouts;
CREATE POLICY "Admins can update payout status"
  ON public.mentor_payouts FOR UPDATE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND is_admin = true));

-- 5. Storage bucket untuk lampiran file & voice note di ruang chat
INSERT INTO storage.buckets (id, name, public)
VALUES ('chat_attachments', 'chat_attachments', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Authenticated users can upload chat attachments" ON storage.objects;
CREATE POLICY "Authenticated users can upload chat attachments"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'chat_attachments');

DROP POLICY IF EXISTS "Anyone can view chat attachments" ON storage.objects;
CREATE POLICY "Anyone can view chat attachments"
  ON storage.objects FOR SELECT
  TO public
  USING (bucket_id = 'chat_attachments');
