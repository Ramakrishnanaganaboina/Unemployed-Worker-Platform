-- Insert sample jobs posted by employers (with valid UUIDs)
INSERT INTO public.jobs (title, description, category, location, budget, requirements, deadline, employer_id, status) VALUES
('Senior React Developer', 'We are looking for an experienced React developer to join our team. You will be responsible for building modern web applications using React, TypeScript, and related technologies.', 'Software Development', 'San Francisco, CA', 8000.00, 'Experience with React, TypeScript, Node.js, and modern web development practices. 5+ years of experience required.', '2025-03-15', '123e4567-e89b-12d3-a456-426614174001', 'open'),

('UI/UX Designer', 'Join our creative team as a UI/UX Designer. Design beautiful and intuitive user interfaces for web and mobile applications.', 'Design', 'New York, NY', 6500.00, 'Proficiency in Figma, Adobe Creative Suite, user research, and prototyping. Portfolio required.', '2025-03-20', '123e4567-e89b-12d3-a456-426614174001', 'open'),

('Full Stack JavaScript Developer', 'Build end-to-end web applications using modern JavaScript stack. Work with both frontend and backend technologies.', 'Software Development', 'Remote', 7500.00, 'Experience with JavaScript, React, Node.js, databases, and REST APIs. 3+ years experience.', '2025-04-01', '123e4567-e89b-12d3-a456-426614174002', 'open'),

('Digital Marketing Specialist', 'Drive our digital marketing campaigns across multiple channels. Manage social media, SEO, and paid advertising.', 'Marketing', 'Los Angeles, CA', 5500.00, 'Experience with Google Ads, Facebook Ads, SEO tools, and analytics. Marketing degree preferred.', '2025-03-25', '123e4567-e89b-12d3-a456-426614174002', 'open'),

('Python Data Analyst', 'Analyze complex datasets and create insights for business decisions. Work with Python, SQL, and visualization tools.', 'Data Analysis', 'Chicago, IL', 6000.00, 'Proficiency in Python, SQL, Pandas, NumPy, and data visualization libraries. Statistics background.', '2025-04-10', '123e4567-e89b-12d3-a456-426614174003', 'open'),

('Mobile App Developer (React Native)', 'Develop cross-platform mobile applications using React Native. Work on both iOS and Android platforms.', 'Mobile Development', 'Austin, TX', 7000.00, 'Experience with React Native, JavaScript, mobile app deployment, and native modules integration.', '2025-03-30', '123e4567-e89b-12d3-a456-426614174003', 'open'),

('Content Writer & Copywriter', 'Create engaging content for websites, blogs, and marketing materials. Help build our brand voice across all channels.', 'Content Writing', 'Remote', 4500.00, 'Excellent writing skills, SEO knowledge, and experience with content management systems.', '2025-04-05', '123e4567-e89b-12d3-a456-426614174004', 'open'),

('DevOps Engineer', 'Manage cloud infrastructure and deployment pipelines. Ensure scalable and reliable application deployments.', 'DevOps', 'Seattle, WA', 9000.00, 'Experience with AWS/Azure, Docker, Kubernetes, CI/CD pipelines, and infrastructure as code.', '2025-04-15', '123e4567-e89b-12d3-a456-426614174004', 'open'),

('Graphic Designer', 'Create visual designs for print and digital media. Work on branding, marketing materials, and web graphics.', 'Design', 'Miami, FL', 5000.00, 'Proficiency in Adobe Creative Suite, strong portfolio, and understanding of design principles.', '2025-03-28', '123e4567-e89b-12d3-a456-426614174005', 'open'),

('Sales Representative', 'Drive sales growth by building relationships with clients and identifying new business opportunities.', 'Sales', 'Denver, CO', 6500.00, 'Strong communication skills, sales experience, and ability to meet targets. CRM experience preferred.', '2025-04-08', '123e4567-e89b-12d3-a456-426614174005', 'open');