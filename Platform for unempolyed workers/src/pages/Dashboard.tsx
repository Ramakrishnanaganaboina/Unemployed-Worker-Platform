import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { MapPin, Clock, DollarSign, Star, Phone, LogOut, User, Edit, Search, Briefcase } from 'lucide-react';
import { toast } from 'sonner';
import ProfileForm from '@/components/ProfileForm';

interface WorkerService {
  id: string;
  title: string;
  description: string;
  category: string;
  price_per_hour: number;
  availability: string;
  experience_years: number;
  worker_id: string;
  profiles: {
    full_name: string;
    location: string;
    phone: string;
    bio: string;
  };
}

interface Job {
  id: string;
  title: string;
  description: string;
  category: string;
  budget: number;
  location: string;
  deadline: string;
  requirements: string;
  employer_id: string;
  profiles: {
    full_name: string;
    location: string;
    phone: string;
    bio: string;
  };
}

const Dashboard = () => {
  const { user, userProfile, signOut } = useAuth();
  const navigate = useNavigate();
  const [services, setServices] = useState<WorkerService[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [filteredJobs, setFilteredJobs] = useState<Job[]>([]);
  const [filteredServices, setFilteredServices] = useState<WorkerService[]>([]);
  const [jobSearchTerm, setJobSearchTerm] = useState("");
  const [serviceSearchTerm, setServiceSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [showProfileDialog, setShowProfileDialog] = useState(false);
  const [showProfileCompletion, setShowProfileCompletion] = useState(false);

  useEffect(() => {
    if (userProfile) {
      if (userProfile.user_type === 'worker') {
        fetchJobs();
      } else {
        fetchServices();
      }
    }
  }, [userProfile]);

  useEffect(() => {
    // Check if profile is incomplete
    if (user && userProfile) {
      const isIncomplete = !userProfile.phone || !userProfile.location || !userProfile.bio;
      if (isIncomplete) {
        setShowProfileCompletion(true);
      }
    }
  }, [user, userProfile]);

  const fetchServices = async () => {
    try {
      const { data, error } = await supabase
        .from('worker_services')
        .select(`
          *,
          profiles!worker_services_worker_id_fkey (
            full_name,
            location,
            phone,
            bio
          )
        `)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching services:', error);
        toast.error('Failed to load services');
      } else {
        setServices(data || []);
        setFilteredServices(data || []);
      }
    } catch (error) {
      console.error('Error fetching services:', error);
      toast.error('Failed to load services');
    } finally {
      setLoading(false);
    }
  };

  const fetchJobs = async () => {
    try {
      // First get the jobs
      const { data: jobsData, error: jobsError } = await supabase
        .from('jobs')
        .select('*')
        .eq('status', 'open')
        .order('created_at', { ascending: false });

      if (jobsError) {
        console.error('Error fetching jobs:', jobsError);
        toast.error('Failed to load jobs');
        setLoading(false);
        return;
      }

      // Then get the employer profiles for these jobs
      const employerIds = jobsData.map(job => job.employer_id);
      const { data: profilesData, error: profilesError } = await supabase
        .from('profiles')
        .select('user_id, full_name, location, phone, bio')
        .in('user_id', employerIds);

      if (profilesError) {
        console.error('Error fetching profiles:', profilesError);
        toast.error('Failed to load employer profiles');
        setLoading(false);
        return;
      }

      // Combine jobs with their employer profiles
      const jobsWithProfiles = jobsData.map(job => ({
        ...job,
        profiles: profilesData.find(profile => profile.user_id === job.employer_id) || {
          full_name: 'Unknown Employer',
          location: '',
          phone: '',
          bio: ''
        }
      }));

      setJobs(jobsWithProfiles);
      setFilteredJobs(jobsWithProfiles);
    } catch (error) {
      console.error('Error fetching jobs:', error);
      toast.error('Failed to load jobs');
    } finally {
      setLoading(false);
    }
  };

  // Filter jobs based on search term
  useEffect(() => {
    if (jobSearchTerm.trim() === "") {
      setFilteredJobs(jobs);
    } else {
      const filtered = jobs.filter(job =>
        job.title.toLowerCase().includes(jobSearchTerm.toLowerCase()) ||
        job.category.toLowerCase().includes(jobSearchTerm.toLowerCase()) ||
        job.description.toLowerCase().includes(jobSearchTerm.toLowerCase()) ||
        job.requirements?.toLowerCase().includes(jobSearchTerm.toLowerCase())
      );
      setFilteredJobs(filtered);
    }
  }, [jobSearchTerm, jobs]);

  // Filter services based on search term
  useEffect(() => {
    if (serviceSearchTerm.trim() === "") {
      setFilteredServices(services);
    } else {
      const filtered = services.filter(service =>
        service.title.toLowerCase().includes(serviceSearchTerm.toLowerCase()) ||
        service.category.toLowerCase().includes(serviceSearchTerm.toLowerCase()) ||
        service.description.toLowerCase().includes(serviceSearchTerm.toLowerCase()) ||
        service.profiles?.full_name?.toLowerCase().includes(serviceSearchTerm.toLowerCase()) ||
        service.profiles?.location?.toLowerCase().includes(serviceSearchTerm.toLowerCase())
      );
      setFilteredServices(filtered);
    }
  }, [serviceSearchTerm, services]);

  const handleApplyToJob = async (job: Job) => {
    if (!user || !userProfile) {
      toast.error('Please log in to apply for jobs');
      navigate('/auth');
      return;
    }

    if (userProfile.user_type !== 'worker') {
      toast.error('Only workers can apply for jobs');
      return;
    }

    try {
      const { data: applicationData, error } = await supabase
        .from('job_applications')
        .insert({
          job_id: job.id,
          worker_id: user.id,
          message: `Application for ${job.title}`
        })
        .select()
        .single();

      if (error) {
        if (error.code === '23505') {
          toast.error('You have already applied for this job');
        } else {
          console.error('Error applying to job:', error);
          toast.error('Failed to apply for job');
        }
      } else {
        toast.success('Application submitted successfully! The employer will be contacted.');
        
        // Send notification to employer
        try {
          const { error: notificationError } = await supabase.functions.invoke('send-job-application-notification', {
            body: {
              applicationId: applicationData.id,
              employerId: job.employer_id,
              employerName: job.profiles.full_name,
              workerName: userProfile.full_name,
              jobTitle: job.title,
              applicationMessage: `Application for ${job.title}`
            }
          });

          if (notificationError) {
            console.error('Error sending notification:', notificationError);
            // Don't show error to user as the main action succeeded
          }
        } catch (notificationError) {
          console.error('Error sending notification:', notificationError);
          // Don't show error to user as the main action succeeded
        }
      }
    } catch (error) {
      console.error('Error applying to job:', error);
      toast.error('Failed to apply for job');
    }
  };

  const handleBookService = async (service: WorkerService) => {
    if (!user || !userProfile) {
      toast.error('Please log in to book a service');
      navigate('/auth');
      return;
    }

    if (userProfile.user_type !== 'employer') {
      toast.error('Only employers can book services');
      return;
    }

    try {
      const { data: bookingData, error } = await supabase
        .from('bookings')
        .insert({
          employer_id: user.id,
          worker_id: service.worker_id,
          service_id: service.id,
          description: `Booking for ${service.title}`,
          total_amount: service.price_per_hour
        })
        .select()
        .single();

      if (error) {
        console.error('Error creating booking:', error);
        toast.error('Failed to book service');
      } else {
        toast.success('Service booked successfully! The worker will be contacted.');
        
        // Send notification to worker
        try {
          const { error: notificationError } = await supabase.functions.invoke('send-booking-notification', {
            body: {
              bookingId: bookingData.id,
              workerId: service.worker_id,
              workerName: service.profiles.full_name,
              workerPhone: service.profiles.phone,
              employerName: userProfile.full_name,
              serviceName: service.title,
              description: `Booking for ${service.title}`,
              scheduledDate: bookingData.scheduled_date,
              scheduledTime: bookingData.scheduled_time
            }
          });

          if (notificationError) {
            console.error('Error sending notification:', notificationError);
            // Don't show error to user as the main action succeeded
          }
        } catch (notificationError) {
          console.error('Error sending notification:', notificationError);
          // Don't show error to user as the main action succeeded
        }
      }
    } catch (error) {
      console.error('Error creating booking:', error);
      toast.error('Failed to book service');
    }
  };

  const handleContactWorker = (service: WorkerService) => {
    if (!service.profiles?.phone) {
      toast.error('Worker contact information not available');
      return;
    }
    
    // Create a phone call link
    window.open(`tel:${service.profiles.phone}`, '_self');
    toast.success(`Contacting ${service.profiles.full_name}...`);
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      cleaning: 'bg-blue-100 text-blue-800',
      gardening: 'bg-green-100 text-green-800',
      handyman: 'bg-orange-100 text-orange-800',
      delivery: 'bg-purple-100 text-purple-800',
      childcare: 'bg-pink-100 text-pink-800',
      eldercare: 'bg-indigo-100 text-indigo-800',
      cooking: 'bg-yellow-100 text-yellow-800',
      tutoring: 'bg-red-100 text-red-800',
      moving: 'bg-gray-100 text-gray-800',
      other: 'bg-slate-100 text-slate-800'
    };
    return colors[category] || colors.other;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">
            Loading {userProfile?.user_type === 'worker' ? 'jobs' : 'services'}...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold">WorkConnect</h1>
            <p className="text-sm text-muted-foreground">Connecting workers and employers</p>
          </div>
          <div className="flex items-center gap-4">
            {user && userProfile ? (
              <>
                 <div className="flex items-center gap-2">
                   <Avatar 
                     className="cursor-pointer hover:opacity-80"
                     onClick={() => setShowProfileDialog(true)}
                   >
                     <AvatarFallback>
                       {userProfile.full_name?.charAt(0) || 'U'}
                     </AvatarFallback>
                   </Avatar>
                   <div className="text-sm">
                     <p className="font-medium">{userProfile.full_name}</p>
                     <p className="text-muted-foreground capitalize">{userProfile.user_type}</p>
                   </div>
                   <Button
                     variant="ghost"
                     size="sm"
                     onClick={() => setShowProfileDialog(true)}
                     className="ml-2"
                   >
                     <Edit className="h-4 w-4" />
                   </Button>
                 </div>
                <Button variant="outline" size="sm" onClick={signOut}>
                  <LogOut className="h-4 w-4 mr-2" />
                  Sign Out
                </Button>
              </>
            ) : (
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => navigate('/')}>
                  Back to Home
                </Button>
                <Button size="sm" onClick={() => navigate('/auth')}>
                  Sign In
                </Button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-2">
            {userProfile?.user_type === 'worker' ? 'Available Jobs' : 'Available Services'}
          </h2>
          <p className="text-muted-foreground">
            {userProfile?.user_type === 'worker' 
              ? 'Find and apply to jobs posted by employers'
              : 'Browse and connect with skilled workers in your area'
            }
          </p>
        </div>

        {/* Search bar for workers */}
        {userProfile?.user_type === 'worker' && (
          <div className="mb-8">
            <div className="relative max-w-md mx-auto">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search jobs by role, category, or keywords..."
                value={jobSearchTerm}
                onChange={(e) => setJobSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 w-full"
              />
            </div>
            <p className="text-sm text-muted-foreground text-center mt-2">
              {filteredJobs.length} jobs found
            </p>
          </div>
        )}

        {/* Search bar for employers */}
        {userProfile?.user_type === 'employer' && (
          <div className="mb-8">
            <div className="relative max-w-md mx-auto">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search workers by service, category, name, or location..."
                value={serviceSearchTerm}
                onChange={(e) => setServiceSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 w-full"
              />
            </div>
            <p className="text-sm text-muted-foreground text-center mt-2">
              {filteredServices.length} services found
            </p>
          </div>
        )}

        {userProfile?.user_type === 'worker' ? (
          /* Jobs view for workers */
          filteredJobs.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Briefcase className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-lg text-muted-foreground mb-4">
                  {jobSearchTerm ? "No jobs match your search." : "No jobs available yet"}
                </p>
                <p className="text-sm text-muted-foreground text-center">
                  {jobSearchTerm ? "Try different keywords or clear your search." : "Employers can post job listings to get started"}
                </p>
                {jobSearchTerm && (
                  <Button 
                    variant="outline" 
                    onClick={() => setJobSearchTerm("")}
                    className="mt-4"
                  >
                    Clear Search
                  </Button>
                )}
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredJobs.map((job) => (
                <Card key={job.id} className="hover:shadow-lg transition-all duration-300 hover:scale-[1.02] border-l-4 border-l-primary/20">
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <CardTitle className="text-lg font-semibold text-foreground mb-1">
                          {job.title}
                        </CardTitle>
                        <CardDescription className="flex items-center">
                          <Briefcase className="h-4 w-4 mr-1 text-primary" />
                          {job.category}
                        </CardDescription>
                      </div>
                      <Badge variant="secondary" className="ml-2">
                        {job.category}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0 space-y-4">
                    <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed">
                      {job.description}
                    </p>
                    
                    {/* Employer Info */}
                    <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                      <Avatar>
                        <AvatarFallback>
                          {job.profiles?.full_name?.charAt(0) || 'E'}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <p className="font-medium">{job.profiles?.full_name}</p>
                        {job.profiles?.location && (
                          <p className="text-sm text-muted-foreground flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {job.profiles.location}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Job Details */}
                    <div className="space-y-3">
                      {job.budget && (
                        <div className="flex items-center text-sm">
                          <DollarSign className="h-4 w-4 mr-2 text-green-500" />
                          <span className="text-foreground font-medium">${job.budget?.toLocaleString()}</span>
                        </div>
                      )}
                      {job.location && (
                        <div className="flex items-center text-sm">
                          <MapPin className="h-4 w-4 mr-2 text-blue-500" />
                          <span className="text-foreground">{job.location}</span>
                        </div>
                      )}
                      {job.deadline && (
                        <div className="flex items-center text-sm">
                          <Clock className="h-4 w-4 mr-2 text-orange-500" />
                          <span className="text-foreground">
                            Due: {new Date(job.deadline).toLocaleDateString()}
                          </span>
                        </div>
                      )}
                      {job.profiles?.phone && (
                        <div className="flex items-center text-sm">
                          <Phone className="h-4 w-4 mr-2 text-purple-500" />
                          <span className="text-foreground">{job.profiles.phone}</span>
                        </div>
                      )}
                    </div>

                    {/* Requirements */}
                    {job.requirements && (
                      <div className="text-sm text-muted-foreground bg-muted/30 p-3 rounded-lg">
                        <p className="font-medium mb-1">Requirements:</p>
                        <p className="line-clamp-2">{job.requirements}</p>
                      </div>
                    )}

                    {/* Action Button */}
                    {!user ? (
                      <Button 
                        onClick={() => navigate('/auth')}
                        className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-medium py-2.5 transition-colors"
                      >
                        Sign In to Apply
                      </Button>
                    ) : userProfile?.user_type === 'worker' ? (
                      <Button 
                        onClick={() => handleApplyToJob(job)}
                        className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-medium py-2.5 transition-colors"
                      >
                        Apply for Job
                      </Button>
                    ) : (
                      <Button variant="outline" className="w-full" disabled>
                        Worker Only
                      </Button>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )
        ) : (
          /* Services view for employers */
          filteredServices.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <User className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-lg text-muted-foreground mb-4">
                  {serviceSearchTerm ? "No services match your search." : "No services available yet"}
                </p>
                <p className="text-sm text-muted-foreground text-center">
                  {serviceSearchTerm ? "Try different keywords or clear your search." : "Workers can create service listings to get started"}
                </p>
                {serviceSearchTerm && (
                  <Button 
                    variant="outline" 
                    onClick={() => setServiceSearchTerm("")}
                    className="mt-4"
                  >
                    Clear Search
                  </Button>
                )}
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredServices.map((service) => (
                <Card key={service.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex justify-between items-start mb-2">
                      <CardTitle className="text-lg">{service.title}</CardTitle>
                      <Badge className={getCategoryColor(service.category)}>
                        {service.category}
                      </Badge>
                    </div>
                    <CardDescription className="text-base">
                      {service.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Worker Info */}
                    <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                      <Avatar>
                        <AvatarFallback>
                          {service.profiles?.full_name?.charAt(0) || 'W'}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <p className="font-medium">{service.profiles?.full_name}</p>
                        {service.profiles?.location && (
                          <p className="text-sm text-muted-foreground flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {service.profiles.location}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Service Details */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm">
                        <DollarSign className="h-4 w-4 text-green-600" />
                        <span className="font-medium">${service.price_per_hour}/hour</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Star className="h-4 w-4 text-yellow-600" />
                        <span>{service.experience_years} years experience</span>
                      </div>
                      {service.availability && (
                        <div className="flex items-center gap-2 text-sm">
                          <Clock className="h-4 w-4 text-blue-600" />
                          <span>{service.availability}</span>
                        </div>
                      )}
                      {service.profiles?.phone && (
                        <div className="flex items-center gap-2 text-sm">
                          <Phone className="h-4 w-4 text-purple-600" />
                          <span>{service.profiles.phone}</span>
                        </div>
                      )}
                    </div>

                    {/* Bio */}
                    {service.profiles?.bio && (
                      <div className="text-sm text-muted-foreground bg-muted/30 p-3 rounded-lg">
                        <p className="font-medium mb-1">About the worker:</p>
                        <p>{service.profiles.bio}</p>
                      </div>
                    )}

                    {/* Action Buttons */}
                    {!user ? (
                      <Button 
                        onClick={() => navigate('/auth')}
                        className="w-full"
                      >
                        Sign In to Contact
                      </Button>
                    ) : userProfile?.user_type === 'employer' ? (
                      <div className="flex gap-2">
                        <Button 
                          onClick={() => handleContactWorker(service)}
                          variant="outline"
                          className="flex-1"
                        >
                          <Phone className="h-4 w-4 mr-2" />
                          Contact Worker
                        </Button>
                        <Button 
                          onClick={() => handleBookService(service)}
                          className="flex-1"
                        >
                          Book Service
                        </Button>
                      </div>
                    ) : (
                      <Button variant="outline" className="w-full" disabled>
                        Employer Only
                      </Button>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )
        )}
      </main>

       {/* Profile Completion Dialog */}
       <Dialog open={showProfileCompletion} onOpenChange={setShowProfileCompletion}>
         <DialogContent>
           <DialogHeader>
             <DialogTitle className="flex items-center gap-2">
               <User className="h-5 w-5" />
               Complete Your Profile
             </DialogTitle>
             <DialogDescription>
               Please complete your profile to get the most out of our platform and help others connect with you.
             </DialogDescription>
           </DialogHeader>
           <ProfileForm 
             isModal={true}
             onComplete={() => setShowProfileCompletion(false)}
           />
         </DialogContent>
       </Dialog>

       {/* Profile Edit Dialog */}
       <Dialog open={showProfileDialog} onOpenChange={setShowProfileDialog}>
         <DialogContent>
           <DialogHeader>
             <DialogTitle className="flex items-center gap-2">
               <User className="h-5 w-5" />
               Edit Profile
             </DialogTitle>
             <DialogDescription>
               Update your profile information.
             </DialogDescription>
           </DialogHeader>
           <ProfileForm 
             isModal={true}
             onComplete={() => setShowProfileDialog(false)}
           />
         </DialogContent>
       </Dialog>
     </div>
   );
 };

export default Dashboard;