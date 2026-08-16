-- Add missing timestamp columns to worker_services table (if they don't exist)
ALTER TABLE public.worker_services 
ADD COLUMN IF NOT EXISTS created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now();

-- Insert dummy worker services data
INSERT INTO public.worker_services (title, description, category, price_per_hour, availability, experience_years, worker_id) 
SELECT * FROM (VALUES 
('Professional House Cleaning', 'Deep cleaning services for homes and apartments. Includes kitchen, bathrooms, bedrooms, and common areas.', 'cleaning'::service_category, 25.00, 'Monday to Friday, 9 AM - 5 PM', 3, (SELECT user_id FROM profiles WHERE user_type = 'worker' LIMIT 1)),
('Garden Maintenance & Landscaping', 'Complete garden care including lawn mowing, pruning, planting, and seasonal maintenance.', 'gardening'::service_category, 30.00, 'Weekdays and weekends available', 5, (SELECT user_id FROM profiles WHERE user_type = 'worker' LIMIT 1)),
('Home Repairs & Maintenance', 'General handyman services including plumbing, electrical, carpentry, and home repairs.', 'handyman'::service_category, 40.00, 'Monday to Saturday, 8 AM - 6 PM', 7, (SELECT user_id FROM profiles WHERE user_type = 'worker' LIMIT 1)),
('Fast Delivery Service', 'Quick and reliable delivery service for packages, documents, and small items across the city.', 'delivery'::service_category, 20.00, 'Daily, 24/7 availability', 2, (SELECT user_id FROM profiles WHERE user_type = 'worker' LIMIT 1)),
('Childcare & Babysitting', 'Experienced childcare provider for infants to school-age children. First aid certified.', 'childcare'::service_category, 22.00, 'Evenings and weekends', 4, (SELECT user_id FROM profiles WHERE user_type = 'worker' LIMIT 1)),
('Senior Companion Care', 'Compassionate care for elderly clients including companionship, medication reminders, and light housekeeping.', 'eldercare'::service_category, 28.00, 'Daily, flexible hours', 6, (SELECT user_id FROM profiles WHERE user_type = 'worker' LIMIT 1)),
('Personal Chef Services', 'Custom meal preparation and cooking services for families and events. Specializing in healthy meals.', 'cooking'::service_category, 35.00, 'Weekdays preferred, some weekends', 8, (SELECT user_id FROM profiles WHERE user_type = 'worker' LIMIT 1)),
('Math & Science Tutoring', 'Experienced tutor for high school and college level mathematics and science subjects.', 'tutoring'::service_category, 45.00, 'After school and weekends', 10, (SELECT user_id FROM profiles WHERE user_type = 'worker' LIMIT 1)),
('Moving & Relocation Services', 'Professional moving services including packing, loading, transport, and unpacking assistance.', 'moving'::service_category, 50.00, 'Weekends and evenings', 5, (SELECT user_id FROM profiles WHERE user_type = 'worker' LIMIT 1)),
('Custom Services Available', 'Flexible worker available for various tasks and custom projects. Contact for specific requirements.', 'other'::service_category, 25.00, 'Very flexible schedule', 3, (SELECT user_id FROM profiles WHERE user_type = 'worker' LIMIT 1))
) AS data(title, description, category, price_per_hour, availability, experience_years, worker_id)
WHERE NOT EXISTS (SELECT 1 FROM public.worker_services LIMIT 1);