-- Temporarily drop the foreign key constraint to allow dummy data
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_user_id_fkey;

-- Insert dummy employer profiles
INSERT INTO public.profiles (user_id, user_type, full_name, phone, location, bio) VALUES
('550e8400-e29b-41d4-a716-446655440001', 'employer', 'Sarah Johnson', '+1-555-0101', 'New York, NY', 'Small business owner looking for reliable contractors for home renovations and repairs.'),
('550e8400-e29b-41d4-a716-446655440002', 'employer', 'Michael Chen', '+1-555-0102', 'Los Angeles, CA', 'Restaurant owner seeking part-time kitchen and cleaning staff.'),
('550e8400-e29b-41d4-a716-446655440003', 'employer', 'Emma Rodriguez', '+1-555-0103', 'Chicago, IL', 'Property manager needing maintenance and landscaping services.'),
('550e8400-e29b-41d4-a716-446655440004', 'employer', 'David Thompson', '+1-555-0104', 'Houston, TX', 'Construction company owner looking for skilled laborers and helpers.');

-- Insert dummy worker profiles
INSERT INTO public.profiles (user_id, user_type, full_name, phone, location, bio) VALUES
('550e8400-e29b-41d4-a716-446655440010', 'worker', 'Carlos Martinez', '+1-555-0110', 'Brooklyn, NY', '10 years experience in plumbing and general maintenance. Available evenings and weekends.'),
('550e8400-e29b-41d4-a716-446655440011', 'worker', 'Maria Santos', '+1-555-0111', 'Queens, NY', 'Professional cleaner with excellent references. Detail-oriented and reliable.'),
('550e8400-e29b-41d4-a716-446655440012', 'worker', 'James Wilson', '+1-555-0112', 'Los Angeles, CA', 'Experienced carpenter and handyman. Can handle small to medium construction projects.'),
('550e8400-e29b-41d4-a716-446655440013', 'worker', 'Ana Garcia', '+1-555-0113', 'Chicago, IL', 'Landscaping specialist with 8 years of experience. Love creating beautiful outdoor spaces.'),
('550e8400-e29b-41d4-a716-446655440014', 'worker', 'Robert Kim', '+1-555-0114', 'Houston, TX', 'Electrical technician and general laborer. Safety-focused and experienced.'),
('550e8400-e29b-41d4-a716-446655440015', 'worker', 'Lisa Brown', '+1-555-0115', 'Miami, FL', 'Childcare provider and elderly care assistant. Compassionate and patient.'),
('550e8400-e29b-41d4-a716-446655440016', 'worker', 'Jose Hernandez', '+1-555-0116', 'Phoenix, AZ', 'Moving and delivery specialist. Strong, reliable, and punctual.'),
('550e8400-e29b-41d4-a716-446655440017', 'worker', 'Amanda Lee', '+1-555-0117', 'Seattle, WA', 'Professional organizer and cleaning service provider. Transform cluttered spaces.');

-- Insert worker services
INSERT INTO public.worker_services (worker_id, title, description, category, price_per_hour, experience_years, availability) VALUES
-- Carlos Martinez - Plumbing/Maintenance
('550e8400-e29b-41d4-a716-446655440010', 'Plumbing Repairs & Installation', 'Fix leaky faucets, install fixtures, unclog drains, and general plumbing maintenance', 'maintenance', 45.00, 10, 'Evenings Mon-Fri, Weekends'),
('550e8400-e29b-41d4-a716-446655440010', 'General Home Maintenance', 'Painting, drywall repair, fixture installation, and general handyman services', 'maintenance', 35.00, 10, 'Evenings Mon-Fri, Weekends'),

-- Maria Santos - Cleaning
('550e8400-e29b-41d4-a716-446655440011', 'Residential Cleaning Service', 'Deep cleaning, regular maintenance cleaning, move-in/out cleaning', 'cleaning', 25.00, 6, 'Mon-Fri 9AM-5PM'),
('550e8400-e29b-41d4-a716-446655440011', 'Office Cleaning', 'Commercial office cleaning, sanitization, and maintenance', 'cleaning', 30.00, 6, 'Evenings and Weekends'),

-- James Wilson - Construction/Carpentry  
('550e8400-e29b-41d4-a716-446655440012', 'Carpentry & Woodworking', 'Custom shelving, furniture repair, deck building, and finish carpentry', 'construction', 50.00, 12, 'Mon-Sat 8AM-6PM'),
('550e8400-e29b-41d4-a716-446655440012', 'Home Renovations', 'Kitchen remodeling, bathroom updates, room additions, and general construction', 'construction', 55.00, 12, 'Mon-Sat 8AM-6PM'),

-- Ana Garcia - Landscaping
('550e8400-e29b-41d4-a716-446655440013', 'Garden Design & Maintenance', 'Lawn care, pruning, planting, and landscape design services', 'landscaping', 30.00, 8, 'Tue-Sat 7AM-4PM'),
('550e8400-e29b-41d4-a716-446655440013', 'Seasonal Cleanup', 'Fall leaf removal, spring garden prep, snow removal, and property maintenance', 'landscaping', 25.00, 8, 'Flexible, seasonal availability'),

-- Robert Kim - Labor/Electrical
('550e8400-e29b-41d4-a716-446655440014', 'Basic Electrical Work', 'Outlet installation, light fixtures, ceiling fan installation, and electrical troubleshooting', 'maintenance', 60.00, 7, 'Mon-Fri 6PM-10PM, Weekends'),
('550e8400-e29b-41d4-a716-446655440014', 'General Labor', 'Moving assistance, demolition, loading/unloading, and heavy lifting projects', 'labor', 20.00, 5, 'Flexible hours, call ahead'),

-- Lisa Brown - Childcare/Elderly Care
('550e8400-e29b-41d4-a716-446655440015', 'Childcare Services', 'Babysitting, after-school care, weekend childcare, and light tutoring', 'childcare', 18.00, 12, 'Afternoons and Weekends'),
('550e8400-e29b-41d4-a716-446655440015', 'Elderly Companion Care', 'Companionship, light housekeeping, medication reminders, and transportation', 'other', 22.00, 8, 'Flexible, including evenings'),

-- Jose Hernandez - Moving/Delivery
('550e8400-e29b-41d4-a716-446655440016', 'Moving & Furniture Delivery', 'Local moving, furniture delivery, appliance installation, and heavy item transport', 'labor', 30.00, 6, 'Mon-Sat 8AM-8PM'),
('550e8400-e29b-41d4-a716-446655440016', 'Package & Grocery Delivery', 'Same-day delivery service, grocery shopping, and errand running', 'other', 15.00, 3, 'Daily 9AM-9PM'),

-- Amanda Lee - Organization/Cleaning
('550e8400-e29b-41d4-a716-446655440017', 'Professional Organizing', 'Declutter and organize homes, offices, closets, and storage spaces', 'cleaning', 40.00, 5, 'Mon-Fri 10AM-6PM'),
('550e8400-e29b-41d4-a716-446655440017', 'Deep Cleaning & Organization', 'Combine cleaning with organizational services for complete space transformation', 'cleaning', 45.00, 5, 'Mon-Fri 10AM-6PM');