import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useAuth } from '@/contexts/AuthContext';
import { Loader2, Users, Briefcase, ArrowLeft } from 'lucide-react';

const Auth = () => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [bio, setBio] = useState('');
  const [userType, setUserType] = useState<'worker' | 'employer'>('employer');
  const [isLoading, setIsLoading] = useState(false);
  const [redirectHandled, setRedirectHandled] = useState(false);
  
  const { signIn, signUp, user, userProfile } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const type = searchParams.get('type');
    
    if (type === 'worker') {
      setUserType('worker');
    }
  }, [searchParams]);

  useEffect(() => {
    if (user && userProfile && !redirectHandled) {
      setRedirectHandled(true);
      const redirect = searchParams.get('redirect');
      
      console.log('Auth redirect logic:', { user: !!user, userProfile: !!userProfile, redirect });
      
      if (redirect === 'ai-jobs') {
        console.log('Redirecting to AI jobs page');
        navigate('/ai-jobs');
      } else {
        console.log('Redirecting to dashboard');
        navigate('/dashboard');
      }
    }
  }, [user, userProfile, navigate, searchParams, redirectHandled]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (isSignUp) {
        await signUp(email, password, { 
          full_name: fullName, 
          user_type: userType,
          phone,
          location,
          bio
        });
      } else {
        await signIn(email, password);
      }
      
      // Don't redirect here, let the useEffect handle it
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 to-secondary/5 p-4">
      <div className="w-full max-w-md space-y-4">
        <Button
          variant="ghost"
          onClick={() => navigate('/')}
          className="flex items-center gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Button>
        <Card className="w-full">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold text-center">
            {isSignUp ? 'Create Account' : 'Welcome Back'}
          </CardTitle>
          <CardDescription className="text-center">
            {isSignUp 
              ? 'Join our platform to connect workers and employers' 
              : 'Sign in to your account to continue'
            }
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignUp && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="fullName">Full Name</Label>
                  <Input
                    id="fullName"
                    type="text"
                    placeholder="Enter your full name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                  />
                </div>
                
                 <div className="space-y-3">
                   <Label>I am a...</Label>
                   <RadioGroup
                     value={userType}
                     onValueChange={(value: 'worker' | 'employer') => setUserType(value)}
                     className="grid grid-cols-2 gap-4"
                   >
                     <div className="flex items-center space-x-2 border rounded-lg p-3 hover:bg-accent">
                       <RadioGroupItem value="employer" id="employer" />
                       <Label htmlFor="employer" className="flex items-center gap-2 cursor-pointer">
                         <Briefcase className="h-4 w-4" />
                         Employer
                       </Label>
                     </div>
                     <div className="flex items-center space-x-2 border rounded-lg p-3 hover:bg-accent">
                       <RadioGroupItem value="worker" id="worker" />
                       <Label htmlFor="worker" className="flex items-center gap-2 cursor-pointer">
                         <Users className="h-4 w-4" />
                         Worker
                       </Label>
                     </div>
                   </RadioGroup>
                 </div>

                 <div className="space-y-2">
                   <Label htmlFor="phone">Phone Number</Label>
                   <Input
                     id="phone"
                     type="tel"
                     placeholder="Enter your phone number"
                     value={phone}
                     onChange={(e) => setPhone(e.target.value)}
                     required
                   />
                 </div>

                 <div className="space-y-2">
                   <Label htmlFor="location">Location</Label>
                   <Input
                     id="location"
                     type="text"
                     placeholder="Enter your city/location"
                     value={location}
                     onChange={(e) => setLocation(e.target.value)}
                     required
                   />
                 </div>

                 <div className="space-y-2">
                   <Label htmlFor="bio">
                     {userType === 'worker' ? 'About your skills & experience' : 'About your company'}
                   </Label>
                   <Textarea
                     id="bio"
                     placeholder={
                       userType === 'worker' 
                         ? 'Describe your skills, experience, and services you offer...'
                         : 'Tell us about your company and what services you need...'
                     }
                     value={bio}
                     onChange={(e) => setBio(e.target.value)}
                     rows={3}
                     required
                   />
                 </div>
              </>
            )}
            
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isSignUp ? 'Create Account' : 'Sign In'}
            </Button>
          </form>
          
          <div className="mt-4 text-center">
            <Button
              variant="link"
              onClick={() => setIsSignUp(!isSignUp)}
              className="text-sm"
            >
              {isSignUp 
                ? 'Already have an account? Sign in' 
                : "Don't have an account? Sign up"
              }
            </Button>
          </div>
        </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Auth;