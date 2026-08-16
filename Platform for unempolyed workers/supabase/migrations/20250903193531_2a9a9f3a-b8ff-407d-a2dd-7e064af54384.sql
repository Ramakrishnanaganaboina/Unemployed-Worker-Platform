-- Add missing timestamp columns to worker_services table
ALTER TABLE public.worker_services 
ADD COLUMN created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
ADD COLUMN updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now();

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_worker_services_updated_at
BEFORE UPDATE ON public.worker_services
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Insert dummy worker services data
INSERT INTO public.worker_services (title, description, category, price_per_hour, availability, experience_years, worker_id) 
VALUES 
('Professional House Cleaning', 'Deep cleaning services for homes and apartments. Includes kitchen, bathrooms, bedrooms, and common areas.', 'cleaning', 25.00, 'Monday to Friday, 9 AM - 5 PM', 3, (SELECT user_id FROM profiles WHERE user_type = 'worker' LIMIT 1 OFFSET 0)),
('Garden Maintenance & Landscaping', 'Complete garden care including lawn mowing, pruning, planting, and seasonal maintenance.', 'gardening', 30.00, 'Weekdays and weekends available', 5, (SELECT user_id FROM profiles WHERE user_type = 'worker' LIMIT 1 OFFSET 0)),
('Home Repairs & Maintenance', 'General handyman services including plumbing, electrical, carpentry, and home repairs.', 'handyman', 40.00, 'Monday to Saturday, 8 AM - 6 PM', 7, (SELECT user_id FROM profiles WHERE user_type = 'worker' LIMIT 1 OFFSET 0)),
('Fast Delivery Service', 'Quick and reliable delivery service for packages, documents, and small items across the city.', 'delivery', 20.00, 'Daily, 24/7 availability', 2, (SELECT user_id FROM profiles WHERE user_type = 'worker' LIMIT 1 OFFSET 0)),
('Childcare & Babysitting', 'Experienced childcare provider for infants to school-age children. First aid certified.', 'childcare', 22.00, 'Evenings and weekends', 4, (SELECT user_id FROM profiles WHERE user_type = 'worker' LIMIT 1 OFFSET 0)),
('Senior Companion Care', 'Compassionate care for elderly clients including companionship, medication reminders, and light housekeeping.', 'eldercare', 28.00, 'Daily, flexible hours', 6, (SELECT user_id FROM profiles WHERE user_type = 'worker' LIMIT 1 OFFSET 0)),
('Personal Chef Services', 'Custom meal preparation and cooking services for families and events. Specializing in healthy meals.', 'cooking', 35.00, 'Weekdays preferred, some weekends', 8, (SELECT user_id FROM profiles WHERE user_type = 'worker' LIMIT 1 OFFSET 0)),
('Math & Science Tutoring', 'Experienced tutor for high school and college level mathematics and science subjects.', 'tutoring', 45.00, 'After school and weekends', 10, (SELECT user_id FROM profiles WHERE user_type = 'worker' LIMIT 1 OFFSET 0)),
('Moving & Relocation Services', 'Professional moving services including packing, loading, transport, and unpacking assistance.', 'moving', 50.00, 'Weekends and evenings', 5, (SELECT user_id FROM profiles WHERE user_type = 'worker' LIMIT 1 OFFSET 0)),
('Custom Services Available', 'Flexible worker available for various tasks and custom projects. Contact for specific requirements.', 'other', 25.00, 'Very flexible schedule', 3, (SELECT user_id FROM profiles WHERE user_type = 'worker' LIMIT 1 OFFSET 0));