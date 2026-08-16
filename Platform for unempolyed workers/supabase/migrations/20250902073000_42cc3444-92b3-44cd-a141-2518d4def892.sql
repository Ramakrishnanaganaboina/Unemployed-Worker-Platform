-- Create jobs table for employers to post jobs
CREATE TABLE public.jobs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  employer_id UUID NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  budget NUMERIC,
  location TEXT,
  deadline DATE,
  requirements TEXT,
  status TEXT NOT NULL DEFAULT 'open',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;

-- Create policies for jobs
CREATE POLICY "Everyone can view open jobs" 
ON public.jobs 
FOR SELECT 
USING (status = 'open');

CREATE POLICY "Employers can manage their own jobs" 
ON public.jobs 
FOR ALL 
USING (auth.uid() = employer_id);

-- Create job applications table
CREATE TABLE public.job_applications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  job_id UUID NOT NULL REFERENCES public.jobs(id) ON DELETE CASCADE,
  worker_id UUID NOT NULL,
  message TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(job_id, worker_id)
);

-- Enable RLS for job applications
ALTER TABLE public.job_applications ENABLE ROW LEVEL SECURITY;

-- Policies for job applications
CREATE POLICY "Users can view applications for their jobs/applications"
ON public.job_applications
FOR SELECT
USING (
  auth.uid() = worker_id OR 
  auth.uid() IN (
    SELECT employer_id FROM public.jobs WHERE id = job_id
  )
);

CREATE POLICY "Workers can create applications"
ON public.job_applications
FOR INSERT
WITH CHECK (auth.uid() = worker_id);

CREATE POLICY "Workers and employers can update applications"
ON public.job_applications
FOR UPDATE
USING (
  auth.uid() = worker_id OR 
  auth.uid() IN (
    SELECT employer_id FROM public.jobs WHERE id = job_id
  )
);

-- Create trigger for jobs updated_at
CREATE TRIGGER update_jobs_updated_at
BEFORE UPDATE ON public.jobs
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create trigger for job_applications updated_at
CREATE TRIGGER update_job_applications_updated_at
BEFORE UPDATE ON public.job_applications
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();