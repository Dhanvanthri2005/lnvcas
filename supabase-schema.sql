-- ================================================================
-- LNV CAS - Supabase PostgreSQL Schema (v2)
-- Lakshmi Narayanan Visalakshi College of Arts and Science
-- Updated: 2026-06-26
-- ================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─── Students ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS students (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name          TEXT NOT NULL,
  roll_number   TEXT NOT NULL UNIQUE,
  department    TEXT NOT NULL,
  year          TEXT NOT NULL DEFAULT '1',
  phone         TEXT,
  email         TEXT,
  address       TEXT,
  photo_url     TEXT,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ─── Fee Categories ────────────────────────────────────────────
-- Each student can have multiple fee category records.
-- Supported categories: semester, exam, hostel, mess, bus, miscellaneous, attendance
CREATE TABLE IF NOT EXISTS fee_categories (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id       UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  category         TEXT NOT NULL CHECK (category IN ('semester','exam','hostel','mess','bus','miscellaneous','attendance')),
  category_label   TEXT NOT NULL,          -- Human-readable label
  total_amount     NUMERIC(12, 2) DEFAULT 0,
  paid_amount      NUMERIC(12, 2) DEFAULT 0,
  pending_amount   NUMERIC(12, 2) DEFAULT 0,
  due_date         DATE,
  payment_status   TEXT DEFAULT 'pending' CHECK (payment_status IN ('pending', 'partial', 'paid', 'overdue')),
  academic_year    TEXT,                   -- e.g. "2025-26"
  semester         TEXT,                   -- e.g. "1"
  notes            TEXT,
  payment_history  JSONB DEFAULT '[]'::jsonb,
  -- Each payment_history entry:
  -- { id, amount, payment_mode, transaction_ref, remarks, payment_date, date, receipt_number }
  created_at       TIMESTAMPTZ DEFAULT NOW(),
  updated_at       TIMESTAMPTZ DEFAULT NOW()
);

-- ─── Activity Logs ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS activity_logs (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  action        TEXT NOT NULL,
  description   TEXT,
  performed_by  TEXT NOT NULL,
  timestamp     TIMESTAMPTZ DEFAULT NOW(),
  icon          TEXT DEFAULT 'activity'
);

-- ─── Admins ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS admins (
  id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email          TEXT NOT NULL UNIQUE,
  role           TEXT DEFAULT 'staff' CHECK (role IN ('admin', 'staff')),
  created_at     TIMESTAMPTZ DEFAULT NOW()
);

-- ─── Indexes ───────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_students_department    ON students(department);
CREATE INDEX IF NOT EXISTS idx_students_year          ON students(year);
CREATE INDEX IF NOT EXISTS idx_fee_categories_student ON fee_categories(student_id);
CREATE INDEX IF NOT EXISTS idx_fee_categories_status  ON fee_categories(payment_status);
CREATE INDEX IF NOT EXISTS idx_fee_categories_cat     ON fee_categories(category);
CREATE INDEX IF NOT EXISTS idx_fee_categories_due     ON fee_categories(due_date);
CREATE INDEX IF NOT EXISTS idx_activity_logs_time     ON activity_logs(timestamp DESC);

-- ─── Updated_at trigger ────────────────────────────────────────
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_fee_categories_updated_at
  BEFORE UPDATE ON fee_categories
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ─── Auto-compute payment_status trigger ──────────────────────
-- Automatically sets payment_status based on amounts and due date
CREATE OR REPLACE FUNCTION compute_fee_payment_status()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.total_amount IS NULL OR NEW.total_amount = 0 THEN
    NEW.payment_status = 'pending';
  ELSIF NEW.paid_amount >= NEW.total_amount THEN
    NEW.payment_status = 'paid';
  ELSIF NEW.due_date IS NOT NULL AND NEW.due_date < CURRENT_DATE AND NEW.pending_amount > 0 THEN
    NEW.payment_status = 'overdue';
  ELSIF NEW.paid_amount > 0 THEN
    NEW.payment_status = 'partial';
  ELSE
    NEW.payment_status = 'pending';
  END IF;
  -- Also compute pending_amount
  NEW.pending_amount = GREATEST(0, NEW.total_amount - NEW.paid_amount);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER auto_compute_fee_status
  BEFORE INSERT OR UPDATE ON fee_categories
  FOR EACH ROW EXECUTE FUNCTION compute_fee_payment_status();

-- ─── Row Level Security ────────────────────────────────────────
ALTER TABLE students       ENABLE ROW LEVEL SECURITY;
ALTER TABLE fee_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE admins         ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs  ENABLE ROW LEVEL SECURITY;

-- ── Students policies ──
CREATE POLICY "Authenticated read students"
  ON students FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated insert students"
  ON students FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated update students"
  ON students FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Authenticated delete students"
  ON students FOR DELETE TO authenticated USING (true);

-- ── Fee categories policies ──
CREATE POLICY "Authenticated read fee_categories"
  ON fee_categories FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated insert fee_categories"
  ON fee_categories FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated update fee_categories"
  ON fee_categories FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Authenticated delete fee_categories"
  ON fee_categories FOR DELETE TO authenticated USING (true);

-- ── Activity logs policies ──
CREATE POLICY "Authenticated read logs"
  ON activity_logs FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated insert logs"
  ON activity_logs FOR INSERT TO authenticated WITH CHECK (true);

-- ─── Storage Bucket for Student Photos ────────────────────────
-- Run in Supabase Dashboard > Storage:
-- INSERT INTO storage.buckets (id, name, public) VALUES ('student-photos', 'student-photos', true);

-- ─── Sample data (Optional — remove in production) ────────────
-- To test the schema, add a student and fee categories:
/*
INSERT INTO students (name, roll_number, department, year, phone, email)
VALUES ('Priya Sharma', 'BCOM001', 'B.Com', '1', '9876543210', 'priya@example.com');

INSERT INTO fee_categories (student_id, category, category_label, total_amount, due_date, academic_year, semester)
SELECT id, 'semester', 'Semester Fees', 25000, '2026-03-31', '2025-26', '1' FROM students WHERE roll_number = 'BCOM001';

INSERT INTO fee_categories (student_id, category, category_label, total_amount, due_date, academic_year, semester)
SELECT id, 'exam', 'Exam Fees', 5000, '2026-04-15', '2025-26', '1' FROM students WHERE roll_number = 'BCOM001';
*/
