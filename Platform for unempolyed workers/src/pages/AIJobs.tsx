import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Textarea } from '@/components/ui/textarea';
import { Bot, User, Send, Briefcase, MapPin, DollarSign, LogOut, Home } from 'lucide-react';
import { toast } from 'sonner';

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

interface ChatMessage {
  role: 'bot' | 'user';
  content: string;
  timestamp: Date;
}

const AIJobs = () => {
  const { user, userProfile, signOut } = useAuth();
  const navigate = useNavigate();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [filteredJobs, setFilteredJobs] = useState<Job[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [currentStep, setCurrentStep] = useState(0);
  const [userSkills, setUserSkills] = useState<string[]>([]);
  const [userInterests, setUserInterests] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [showJobs, setShowJobs] = useState(false);

  // Predefined questions for the chatbot
  const questions = [
    "Hi! I'm your AI job assistant. Let's find the perfect job for you! What are your main skills? (e.g., cleaning, cooking, gardening, handyman work, childcare, tutoring, etc.)",
    "Great! What type of work environment do you prefer or what are you most interested in? (e.g., indoor/outdoor work, working with people, flexible hours, specific locations, etc.)",
    "Perfect! Based on your skills and interests, let me find the best job matches for you."
  ];

  useEffect(() => {
    if (!user) {
      navigate('/auth?type=worker&redirect=ai-jobs');
      return;
    }

    if (userProfile?.user_type !== 'worker') {
      toast.error('This feature is only available for workers');
      navigate('/dashboard');
      return;
    }

    // Start the conversation
    setMessages([{
      role: 'bot',
      content: questions[0],
      timestamp: new Date()
    }]);

    fetchJobs();
  }, [user, userProfile, navigate]);

  const fetchJobs = async () => {
    try {
      const { data: jobsData, error: jobsError } = await supabase
        .from('jobs')
        .select('*')
        .eq('status', 'open')
        .order('created_at', { ascending: false });

      if (jobsError) {
        console.error('Error fetching jobs:', jobsError);
        toast.error('Failed to load jobs');
        return;
      }

      // Get employer profiles
      const employerIds = jobsData.map(job => job.employer_id);
      const { data: profilesData, error: profilesError } = await supabase
        .from('profiles')
        .select('user_id, full_name, location, phone, bio')
        .in('user_id', employerIds);

      if (profilesError) {
        console.error('Error fetching profiles:', profilesError);
        toast.error('Failed to load employer profiles');
        return;
      }

      // Combine jobs with profiles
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
    } catch (error) {
      console.error('Error fetching jobs:', error);
      toast.error('Failed to load jobs');
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = () => {
    if (!inputMessage.trim()) return;

    // Add user message
    const userMessage: ChatMessage = {
      role: 'user',
      content: inputMessage,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);

    // Process the user's response
    if (currentStep === 0) {
      // Extract skills from user input
      const skills = extractSkillsFromText(inputMessage);
      setUserSkills(skills);
    } else if (currentStep === 1) {
      // Extract interests from user input
      const interests = extractInterestsFromText(inputMessage);
      setUserInterests(interests);
    }

    // Clear input
    setInputMessage('');

    // Add bot response after a short delay
    setTimeout(() => {
      if (currentStep < questions.length - 1) {
        const nextStep = currentStep + 1;
        setCurrentStep(nextStep);
        
        const botMessage: ChatMessage = {
          role: 'bot',
          content: questions[nextStep],
          timestamp: new Date()
        };
        
        setMessages(prev => [...prev, botMessage]);
        
        // If this is the last question, show job recommendations
        if (nextStep === questions.length - 1) {
          setTimeout(() => {
            filterJobsBasedOnProfile();
            setShowJobs(true);
          }, 1500);
        }
      }
    }, 1000);
  };

  const extractSkillsFromText = (text: string): string[] => {
    const textLower = text.toLowerCase();
    const skills: string[] = [];
    
    // Define skill patterns with variations and related terms
    const skillPatterns = {
      'plumbing': ['plumb', 'pipe', 'water', 'drain', 'toilet', 'sink', 'faucet', 'leak'],
      'electrical': ['electric', 'wiring', 'wire', 'electrical', 'electrician', 'power', 'light'],
      'carpentry': ['carpenter', 'wood', 'cabinet', 'furniture', 'install', 'build', 'construction'],
      'painting': ['paint', 'painter', 'wall', 'brush', 'color'],
      'cleaning': ['clean', 'house', 'office', 'sanitize', 'maid', 'janitor'],
      'cooking': ['cook', 'chef', 'kitchen', 'food', 'meal', 'culinary'],
      'gardening': ['garden', 'lawn', 'plant', 'landscape', 'yard', 'outdoor'],
      'handyman': ['handyman', 'repair', 'fix', 'maintenance', 'general'],
      'childcare': ['child', 'kid', 'baby', 'nanny', 'babysit'],
      'tutoring': ['tutor', 'teach', 'education', 'academic', 'lesson'],
      'delivery': ['deliver', 'drive', 'transport', 'courier'],
      'eldercare': ['elder', 'senior', 'elderly', 'caregiver'],
      'moving': ['move', 'relocation', 'pack', 'furniture'],
      'welding': ['weld', 'metal', 'steel', 'fabrication'],
      'mechanic': ['mechanic', 'auto', 'car', 'vehicle', 'engine']
    };
    
    // Check each skill pattern
    Object.entries(skillPatterns).forEach(([skill, patterns]) => {
      const hasMatch = patterns.some(pattern => textLower.includes(pattern));
      if (hasMatch) {
        skills.push(skill);
        console.log(`Extracted skill "${skill}" from text containing: ${patterns.filter(p => textLower.includes(p)).join(', ')}`);
      }
    });
    
    console.log('Final extracted skills:', skills);
    return skills;
  };

  const extractInterestsFromText = (text: string): string[] => {
    const interestKeywords = ['indoor', 'outdoor', 'people', 'flexible', 'full-time', 'part-time', 'weekend', 'evening', 'morning', 'remote', 'local'];
    const interests: string[] = [];
    
    interestKeywords.forEach(interest => {
      if (text.toLowerCase().includes(interest)) {
        interests.push(interest);
      }
    });
    
    return interests;
  };

  const filterJobsBasedOnProfile = () => {
    console.log('Filtering jobs with skills:', userSkills);
    console.log('Filtering jobs with interests:', userInterests);
    console.log('Total jobs available:', jobs.length);
    
    let matchedJobs = jobs;

    // Filter based on skills (match with job category, title, description, or requirements)
    if (userSkills.length > 0) {
      matchedJobs = matchedJobs.filter(job => {
        const skillMatch = userSkills.some(skill => {
          const categoryLower = job.category.toLowerCase();
          const titleLower = job.title.toLowerCase();
          const descriptionLower = job.description.toLowerCase();
          const requirementsLower = job.requirements?.toLowerCase() || '';
          
          // Define skill to job category mappings
          const skillJobMappings: { [key: string]: string[] } = {
            'plumbing': ['plumber'],
            'electrical': ['electrician'],
            'carpentry': ['carpenter'],
            'painting': ['painter'],
            'welding': ['welder'],
            'mechanic': ['mechanic'],
            'cleaning': ['cleaning', 'janitor', 'housekeeping'],
            'cooking': ['chef', 'cook', 'kitchen'],
            'gardening': ['landscaping', 'gardener'],
            'handyman': ['handyman', 'maintenance', 'repair'],
            'childcare': ['childcare', 'babysitter', 'nanny'],
            'tutoring': ['tutor', 'teacher'],
            'delivery': ['delivery', 'driver'],
            'eldercare': ['caregiver', 'elderly'],
            'moving': ['moving', 'relocation']
          };
          
          // Check if the skill matches job categories directly
          const jobCategories = skillJobMappings[skill.toLowerCase()] || [skill.toLowerCase()];
          
          const directMatch = jobCategories.some(category => 
            categoryLower.includes(category) ||
            titleLower.includes(category) ||
            descriptionLower.includes(category) ||
            requirementsLower.includes(category)
          );
          
          if (directMatch) {
            console.log(`Job "${job.title}" (${job.category}) matches skill "${skill}"`);
            return true;
          }
          
          return false;
        });
        
        return skillMatch;
      });
    }

    console.log('Jobs after filtering:', matchedJobs.length);
    matchedJobs.forEach(job => {
      console.log(`Matched job: "${job.title}" - ${job.category}`);
    });

    setFilteredJobs(matchedJobs);
  };

  const handleApplyToJob = async (job: Job) => {
    try {
      const { error } = await supabase
        .from('job_applications')
        .insert({
          job_id: job.id,
          worker_id: user!.id,
          message: `Application for ${job.title} - Matched through AI recommendation`
        });

      if (error) {
        if (error.code === '23505') {
          toast.error('You have already applied for this job');
        } else {
          console.error('Error applying to job:', error);
          toast.error('Failed to apply for job');
        }
      } else {
        toast.success('Application submitted successfully! The employer will be contacted.');
      }
    } catch (error) {
      console.error('Error applying to job:', error);
      toast.error('Failed to apply for job');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading AI Job Assistant...</p>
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
            <h1 className="text-2xl font-bold">AI Job Recommendations</h1>
            <p className="text-sm text-muted-foreground">Personalized job matching powered by AI</p>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="outline" size="sm" onClick={() => navigate('/')}>
              <Home className="h-4 w-4 mr-2" />
              Homepage
            </Button>
            <Button variant="outline" size="sm" onClick={() => navigate('/dashboard')}>
              <Briefcase className="h-4 w-4 mr-2" />
              Dashboard
            </Button>
            <Button variant="outline" size="sm" onClick={signOut}>
              <LogOut className="h-4 w-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Chat Interface */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bot className="h-5 w-5 text-primary" />
                  AI Job Assistant
                </CardTitle>
                <CardDescription>
                  Answer a few questions to get personalized job recommendations
                </CardDescription>
              </CardHeader>
              <CardContent>
                {/* Chat Messages */}
                <div className="space-y-4 mb-4 max-h-96 overflow-y-auto">
                  {messages.map((message, index) => (
                    <div
                      key={index}
                      className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`flex gap-3 max-w-[80%] ${message.role === 'user' ? 'flex-row-reverse' : ''}`}>
                        <Avatar className="h-8 w-8">
                          <AvatarFallback>
                            {message.role === 'bot' ? <Bot className="h-4 w-4" /> : <User className="h-4 w-4" />}
                          </AvatarFallback>
                        </Avatar>
                        <div className={`p-3 rounded-lg ${
                          message.role === 'bot' 
                            ? 'bg-muted text-muted-foreground' 
                            : 'bg-primary text-primary-foreground ml-auto'
                        }`}>
                          <p className="text-sm">{message.content}</p>
                          <p className="text-xs opacity-70 mt-1">
                            {message.timestamp.toLocaleTimeString()}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Input */}
                {!showJobs && (
                  <div className="flex gap-2">
                    <Textarea
                      value={inputMessage}
                      onChange={(e) => setInputMessage(e.target.value)}
                      placeholder="Type your response here..."
                      className="flex-1"
                      rows={2}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleSendMessage();
                        }
                      }}
                    />
                    <Button onClick={handleSendMessage} disabled={!inputMessage.trim()}>
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Job Recommendations */}
          {showJobs && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Briefcase className="h-5 w-5 text-primary" />
                    Recommended Jobs for You
                  </CardTitle>
                  <CardDescription>
                    Based on your skills: {userSkills.join(', ') || 'Various skills'}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4 max-h-96 overflow-y-auto">
                    {filteredJobs.length === 0 ? (
                      <p className="text-center text-muted-foreground py-8">
                        No jobs found matching your criteria. Try browsing all available jobs in the dashboard.
                      </p>
                    ) : (
                      filteredJobs.slice(0, 5).map((job) => (
                        <Card key={job.id} className="border-l-4 border-l-primary/20">
                          <CardHeader className="pb-2">
                            <div className="flex justify-between items-start">
                              <div className="flex-1">
                                <CardTitle className="text-base font-semibold">
                                  {job.title}
                                </CardTitle>
                                <CardDescription className="flex items-center">
                                  <Briefcase className="h-3 w-3 mr-1" />
                                  {job.category}
                                </CardDescription>
                              </div>
                              <Badge variant="secondary">
                                {job.category}
                              </Badge>
                            </div>
                          </CardHeader>
                          <CardContent className="pt-0 space-y-3">
                            <p className="text-sm text-muted-foreground line-clamp-2">
                              {job.description}
                            </p>
                            
                            {/* Employer Info */}
                            <div className="flex items-center gap-2 text-sm">
                              <Avatar className="h-6 w-6">
                                <AvatarFallback className="text-xs">
                                  {job.profiles?.full_name?.charAt(0) || 'E'}
                                </AvatarFallback>
                              </Avatar>
                              <span className="font-medium">{job.profiles?.full_name}</span>
                              {job.profiles?.location && (
                                <span className="text-muted-foreground flex items-center gap-1">
                                  <MapPin className="h-3 w-3" />
                                  {job.profiles.location}
                                </span>
                              )}
                            </div>

                            {job.budget && (
                              <div className="flex items-center text-sm">
                                <DollarSign className="h-4 w-4 mr-1 text-green-500" />
                                <span className="font-medium">${job.budget.toLocaleString()}</span>
                              </div>
                            )}

                            <Button 
                              onClick={() => handleApplyToJob(job)}
                              className="w-full"
                              size="sm"
                            >
                              Apply Now
                            </Button>
                          </CardContent>
                        </Card>
                      ))
                    )}
                  </div>
                  
                  {filteredJobs.length > 5 && (
                    <div className="text-center mt-4">
                      <Button variant="outline" onClick={() => navigate('/dashboard')}>
                        View All Jobs ({filteredJobs.length})
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AIJobs;