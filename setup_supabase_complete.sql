-- Complete Supabase Setup for AI Event Planner
-- This script sets up all tables, functions, and sample data

-- ========================================
-- 1. CREATE ESSENTIAL FUNCTIONS
-- ========================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ========================================
-- 2. CREATE PROFILES TABLE
-- ========================================

CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  first_name TEXT,
  last_name TEXT,
  role TEXT CHECK (role IN ('user', 'vendor', 'admin')) DEFAULT 'user',
  phone TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create trigger for profiles
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

-- ========================================
-- 3. CREATE VENDORS TABLE
-- ========================================

CREATE TABLE IF NOT EXISTS vendors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  company_name TEXT NOT NULL,
  vendor_type TEXT NOT NULL,
  description TEXT,
  contact_email TEXT,
  contact_phone TEXT,
  address TEXT,
  city TEXT,
  state TEXT,
  zip_code TEXT,
  website TEXT,
  social_media JSONB,
  services JSONB,
  pricing_info JSONB,
  availability JSONB,
  portfolio_urls TEXT[],
  certifications TEXT[],
  insurance_info JSONB,
  payment_terms TEXT,
  cancellation_policy TEXT,
  rating DECIMAL(3,2) DEFAULT 0,
  total_reviews INTEGER DEFAULT 0,
  is_verified BOOLEAN DEFAULT FALSE,
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id)
);

-- Create trigger for vendors
CREATE TRIGGER update_vendors_updated_at
  BEFORE UPDATE ON vendors
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

-- ========================================
-- 4. CREATE EVENTS TABLE
-- ========================================

CREATE TABLE IF NOT EXISTS events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  event_type TEXT,
  start_date DATE NOT NULL,
  end_date DATE,
  start_time TIME,
  end_time TIME,
  location TEXT,
  venue_address TEXT,
  guest_count INTEGER,
  budget DECIMAL(10,2),
  status TEXT CHECK (status IN ('draft', 'planning', 'confirmed', 'completed', 'cancelled')) DEFAULT 'draft',
  theme TEXT,
  color_scheme TEXT,
  special_requirements TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create trigger for events
CREATE TRIGGER update_events_updated_at
  BEFORE UPDATE ON events
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

-- ========================================
-- 5. CREATE VENDOR SERVICES TABLE
-- ========================================

CREATE TABLE IF NOT EXISTS vendor_services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vendor_id UUID REFERENCES vendors(id) ON DELETE CASCADE,
  service_name TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL,
  base_price DECIMAL(10,2),
  price_unit TEXT,
  min_order_amount DECIMAL(10,2),
  max_capacity INTEGER,
  duration_hours DECIMAL(4,2),
  setup_time_hours DECIMAL(4,2),
  cleanup_time_hours DECIMAL(4,2),
  included_items JSONB,
  add_ons JSONB,
  restrictions TEXT,
  cancellation_policy TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create trigger for vendor_services
CREATE TRIGGER update_vendor_services_updated_at
  BEFORE UPDATE ON vendor_services
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

-- ========================================
-- 6. CREATE EVENT TASKS TABLE
-- ========================================

CREATE TABLE IF NOT EXISTS event_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID REFERENCES events(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  assigned_to UUID REFERENCES profiles(id),
  due_date DATE,
  priority TEXT CHECK (priority IN ('low', 'medium', 'high')) DEFAULT 'medium',
  status TEXT CHECK (status IN ('pending', 'in_progress', 'completed', 'cancelled')) DEFAULT 'pending',
  category TEXT,
  estimated_hours DECIMAL(4,2),
  actual_hours DECIMAL(4,2),
  dependencies JSONB,
  attachments JSONB,
  notes TEXT,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create trigger for event_tasks
CREATE TRIGGER update_event_tasks_updated_at
  BEFORE UPDATE ON event_tasks
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

-- ========================================
-- 7. CREATE EVENT VENDOR BOOKINGS TABLE
-- ========================================

CREATE TABLE IF NOT EXISTS event_vendor_bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID REFERENCES events(id) ON DELETE CASCADE,
  vendor_id UUID REFERENCES vendors(id) ON DELETE CASCADE,
  service_id UUID REFERENCES vendor_services(id),
  booking_date DATE NOT NULL,
  start_time TIME,
  end_time TIME,
  service_details JSONB,
  special_requests TEXT,
  total_cost DECIMAL(10,2),
  deposit_amount DECIMAL(10,2),
  deposit_paid BOOLEAN DEFAULT FALSE,
  payment_status TEXT CHECK (payment_status IN ('pending', 'partial', 'paid', 'refunded')) DEFAULT 'pending',
  status TEXT CHECK (status IN ('requested', 'confirmed', 'cancelled', 'completed')) DEFAULT 'requested',
  cancellation_reason TEXT,
  vendor_notes TEXT,
  client_notes TEXT,
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  review TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create trigger for event_vendor_bookings
CREATE TRIGGER update_event_vendor_bookings_updated_at
  BEFORE UPDATE ON event_vendor_bookings
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

-- ========================================
-- 8. CREATE VENDOR REVIEWS TABLE
-- ========================================

CREATE TABLE IF NOT EXISTS vendor_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vendor_id UUID REFERENCES vendors(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  event_id UUID REFERENCES events(id),
  booking_id UUID REFERENCES event_vendor_bookings(id),
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  title TEXT,
  comment TEXT,
  pros TEXT,
  cons TEXT,
  would_recommend BOOLEAN DEFAULT TRUE,
  response_from_vendor TEXT,
  photos JSONB,
  is_verified_purchase BOOLEAN DEFAULT FALSE,
  helpful_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create trigger for vendor_reviews
CREATE TRIGGER update_vendor_reviews_updated_at
  BEFORE UPDATE ON vendor_reviews
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

-- ========================================
-- 9. CREATE NOTIFICATIONS TABLE
-- ========================================

CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  title TEXT,
  message TEXT NOT NULL,
  entity_type TEXT,
  entity_id UUID,
  priority TEXT CHECK (priority IN ('low', 'medium', 'high')) DEFAULT 'medium',
  is_read BOOLEAN DEFAULT FALSE,
  read_at TIMESTAMPTZ,
  action_url TEXT,
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ========================================
-- 10. CREATE AI RECOMMENDATIONS TABLE
-- ========================================

CREATE TABLE IF NOT EXISTS ai_recommendations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID REFERENCES events(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  recommendation_type TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  vendor_id UUID REFERENCES vendors(id),
  service_id UUID REFERENCES vendor_services(id),
  priority INTEGER DEFAULT 0,
  confidence_score DECIMAL(3,2),
  reasoning TEXT,
  metadata JSONB,
  is_accepted BOOLEAN,
  accepted_at TIMESTAMPTZ,
  feedback TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ========================================
-- 11. INSERT SAMPLE DATA
-- ========================================

-- Insert sample profiles
INSERT INTO profiles (id, email, first_name, last_name, role, phone) VALUES
  ('11111111-1111-1111-1111-111111111111', 'admin@ai.com', 'Admin', 'User', 'admin', '555-0100'),
  ('22222222-2222-2222-2222-222222222222', 'john.doe@example.com', 'John', 'Doe', 'user', '555-0101'),
  ('33333333-3333-3333-3333-333333333333', 'jane.smith@example.com', 'Jane', 'Smith', 'user', '555-0102'),
  ('44444444-4444-4444-4444-444444444444', 'vendor1@example.com', 'Elite', 'Catering', 'vendor', '555-0201'),
  ('55555555-5555-5555-5555-555555555555', 'vendor2@example.com', 'Floral', 'Designs', 'vendor', '555-0202'),
  ('66666666-6666-6666-6666-666666666666', 'vendor3@example.com', 'Sound', 'Systems', 'vendor', '555-0203')
ON CONFLICT (email) DO NOTHING;

-- Insert sample vendors
INSERT INTO vendors (id, user_id, company_name, vendor_type, description, contact_email, rating, is_verified) VALUES
  ('aaaa1111-aaaa-1111-aaaa-111111111111', '44444444-4444-4444-4444-444444444444', 'Elite Catering Services', 'Catering', 'Premium catering for all events', 'contact@elitecatering.com', 4.8, true),
  ('bbbb2222-bbbb-2222-bbbb-222222222222', '55555555-5555-5555-5555-555555555555', 'Floral Designs Inc', 'Florist', 'Beautiful floral arrangements', 'info@floraldesigns.com', 4.6, true),
  ('cccc3333-cccc-3333-cccc-333333333333', '66666666-6666-6666-6666-666666666666', 'Sound Systems Pro', 'Audio/Visual', 'Professional AV equipment', 'contact@soundpro.com', 4.9, true)
ON CONFLICT (user_id) DO NOTHING;

-- Insert sample events
INSERT INTO events (id, user_id, title, description, event_type, start_date, end_date, location, guest_count, budget, status) VALUES
  ('eeee1111-eeee-1111-eeee-111111111111', '22222222-2222-2222-2222-222222222222', 'Annual Company Conference', 'Tech conference for 200 attendees', 'Corporate', '2024-03-15', '2024-03-17', 'San Francisco Convention Center', 200, 50000, 'planning'),
  ('eeee2222-eeee-2222-eeee-222222222222', '22222222-2222-2222-2222-222222222222', 'Summer Team Building', 'Team retreat at Lake Tahoe', 'Corporate', '2024-06-20', '2024-06-21', 'Lake Tahoe Resort', 50, 15000, 'confirmed'),
  ('eeee3333-eeee-3333-eeee-333333333333', '33333333-3333-3333-3333-333333333333', 'Product Launch Event', 'New product unveiling', 'Corporate', '2024-04-10', '2024-04-10', 'Downtown Event Space', 150, 25000, 'planning'),
  ('eeee4444-eeee-4444-eeee-444444444444', '33333333-3333-3333-3333-333333333333', 'Holiday Gala', 'Annual holiday celebration', 'Social', '2024-12-15', '2024-12-15', 'Grand Ballroom', 300, 75000, 'planning');

-- Insert sample vendor services
INSERT INTO vendor_services (vendor_id, service_name, description, category, base_price, price_unit) VALUES
  ('aaaa1111-aaaa-1111-aaaa-111111111111', 'Full Service Catering', 'Complete catering package', 'Catering', 50, 'per person'),
  ('aaaa1111-aaaa-1111-aaaa-111111111111', 'Cocktail Reception', 'Appetizers and drinks', 'Catering', 35, 'per person'),
  ('bbbb2222-bbbb-2222-bbbb-222222222222', 'Wedding Bouquet', 'Custom bridal bouquet', 'Floral', 250, 'per item'),
  ('bbbb2222-bbbb-2222-bbbb-222222222222', 'Centerpiece Arrangements', 'Table centerpieces', 'Floral', 75, 'per table'),
  ('cccc3333-cccc-3333-cccc-333333333333', 'PA System Rental', 'Professional sound system', 'Audio', 500, 'per day'),
  ('cccc3333-cccc-3333-cccc-333333333333', 'LED Screen Rental', 'Large LED display', 'Visual', 1500, 'per day');

-- Insert sample bookings
INSERT INTO event_vendor_bookings (event_id, vendor_id, booking_date, total_cost, status) VALUES
  ('eeee1111-eeee-1111-eeee-111111111111', 'aaaa1111-aaaa-1111-aaaa-111111111111', '2024-03-15', 10000, 'confirmed'),
  ('eeee1111-eeee-1111-eeee-111111111111', 'cccc3333-cccc-3333-cccc-333333333333', '2024-03-15', 2000, 'requested'),
  ('eeee2222-eeee-2222-eeee-222222222222', 'aaaa1111-aaaa-1111-aaaa-111111111111', '2024-06-20', 1750, 'confirmed'),
  ('eeee3333-eeee-3333-eeee-333333333333', 'bbbb2222-bbbb-2222-bbbb-222222222222', '2024-04-10', 1500, 'requested');

-- Insert sample tasks
INSERT INTO event_tasks (event_id, title, description, due_date, priority, status) VALUES
  ('eeee1111-eeee-1111-eeee-111111111111', 'Send invitations', 'Email invites to all attendees', '2024-03-01', 'high', 'pending'),
  ('eeee1111-eeee-1111-eeee-111111111111', 'Book keynote speaker', 'Confirm main speaker', '2024-02-15', 'high', 'completed'),
  ('eeee2222-eeee-2222-eeee-222222222222', 'Arrange transportation', 'Bus service for team', '2024-06-10', 'medium', 'pending'),
  ('eeee3333-eeee-3333-eeee-333333333333', 'Prepare demo materials', 'Product demo setup', '2024-04-05', 'high', 'in_progress');

-- Insert sample reviews
INSERT INTO vendor_reviews (vendor_id, user_id, event_id, rating, title, comment) VALUES
  ('aaaa1111-aaaa-1111-aaaa-111111111111', '22222222-2222-2222-2222-222222222222', 'eeee2222-eeee-2222-eeee-222222222222', 5, 'Excellent Service', 'The food was amazing and service was impeccable!'),
  ('bbbb2222-bbbb-2222-bbbb-222222222222', '33333333-3333-3333-3333-333333333333', 'eeee3333-eeee-3333-eeee-333333333333', 4, 'Beautiful Arrangements', 'Flowers were fresh and beautifully arranged'),
  ('cccc3333-cccc-3333-cccc-333333333333', '22222222-2222-2222-2222-222222222222', 'eeee1111-eeee-1111-eeee-111111111111', 5, 'Professional Setup', 'Sound quality was perfect throughout the event');

-- Insert sample notifications
INSERT INTO notifications (user_id, type, title, message, priority) VALUES
  ('22222222-2222-2222-2222-222222222222', 'booking', 'Booking Confirmed', 'Your catering booking has been confirmed', 'high'),
  ('33333333-3333-3333-3333-333333333333', 'task', 'Task Due Soon', 'Demo materials preparation is due in 5 days', 'medium'),
  ('44444444-4444-4444-4444-444444444444', 'booking', 'New Booking Request', 'You have a new booking request for March 15', 'high');

-- ========================================
-- 12. ENABLE ROW LEVEL SECURITY
-- ========================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE vendors ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE vendor_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE event_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE event_vendor_bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE vendor_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_recommendations ENABLE ROW LEVEL SECURITY;

-- ========================================
-- 13. CREATE RLS POLICIES
-- ========================================

-- Profiles policies
CREATE POLICY "Public profiles are viewable by everyone" 
  ON profiles FOR SELECT 
  USING (true);

CREATE POLICY "Users can update own profile" 
  ON profiles FOR UPDATE 
  USING (auth.uid()::text = id::text);

-- Events policies
CREATE POLICY "Users can view own events" 
  ON events FOR SELECT 
  USING (auth.uid()::text = user_id::text);

CREATE POLICY "Users can create own events" 
  ON events FOR INSERT 
  WITH CHECK (auth.uid()::text = user_id::text);

CREATE POLICY "Users can update own events" 
  ON events FOR UPDATE 
  USING (auth.uid()::text = user_id::text);

-- Vendors policies
CREATE POLICY "Vendors are viewable by everyone" 
  ON vendors FOR SELECT 
  USING (true);

CREATE POLICY "Vendors can update own profile" 
  ON vendors FOR UPDATE 
  USING (auth.uid()::text = user_id::text);

-- Notifications policies
CREATE POLICY "Users can view own notifications" 
  ON notifications FOR SELECT 
  USING (auth.uid()::text = user_id::text);

CREATE POLICY "System can create notifications" 
  ON notifications FOR INSERT 
  WITH CHECK (true);

-- ========================================
-- 14. CREATE INDEXES FOR PERFORMANCE
-- ========================================

CREATE INDEX idx_events_user_id ON events(user_id);
CREATE INDEX idx_events_start_date ON events(start_date);
CREATE INDEX idx_events_status ON events(status);
CREATE INDEX idx_vendors_user_id ON vendors(user_id);
CREATE INDEX idx_vendor_services_vendor_id ON vendor_services(vendor_id);
CREATE INDEX idx_event_tasks_event_id ON event_tasks(event_id);
CREATE INDEX idx_event_vendor_bookings_event_id ON event_vendor_bookings(event_id);
CREATE INDEX idx_event_vendor_bookings_vendor_id ON event_vendor_bookings(vendor_id);
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_is_read ON notifications(is_read);

-- ========================================
-- SETUP COMPLETE!
-- ========================================

-- Your database is now ready with:
-- ✓ All necessary tables
-- ✓ Sample data for testing
-- ✓ Row Level Security enabled
-- ✓ Proper indexes for performance
-- ✓ Admin, user, and vendor accounts
