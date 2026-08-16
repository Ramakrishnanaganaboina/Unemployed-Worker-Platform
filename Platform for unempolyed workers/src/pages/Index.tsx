import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, Briefcase, CheckCircle, Star, Sparkles } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

const Index = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  // Remove auto-redirect to allow users to view homepage when logged in

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 to-secondary/5">
      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16 text-center">
        <h1 className="text-4xl md:text-6xl font-bold mb-6">
          Connect Workers with
          <span className="text-primary"> Opportunities</span>
        </h1>
        <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
          Empowering low-income workers by connecting them with people who need their services. 
          Build meaningful relationships and create opportunities for everyone.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button size="lg" onClick={() => navigate('/auth?type=worker')} className="px-8">
            <Users className="mr-2 h-5 w-5" />
            For Workers
          </Button>
          <Button size="lg" variant="outline" onClick={() => navigate('/auth?type=employer')} className="px-8">
            <Briefcase className="mr-2 h-5 w-5" />
            For Employers
          </Button>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center mb-12">How It Works</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <Card>
            <CardHeader className="text-center">
              <Users className="h-12 w-12 text-primary mx-auto mb-4" />
              <CardTitle>Create Your Profile</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-center">
                Workers showcase their skills and services. Employers create profiles to find the help they need.
              </CardDescription>
            </CardContent>
          </Card>
          
          <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => navigate('/auth?type=worker&redirect=ai-jobs')}>
            <CardHeader className="text-center">
              <Sparkles className="h-12 w-12 text-primary mx-auto mb-4" />
              <CardTitle>AI Job Recommendation</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-center">
                Get personalized job recommendations powered by AI. Find the perfect match for your skills!
              </CardDescription>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="text-center">
              <CheckCircle className="h-12 w-12 text-primary mx-auto mb-4" />
              <CardTitle>Book Services</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-center">
                Directly book services and connect with workers. Build lasting professional relationships.
              </CardDescription>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-16 text-center">
        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle className="text-2xl">Ready to Get Started?</CardTitle>
            <CardDescription>
              Join thousands of workers and employers building better communities together
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button size="lg" onClick={() => navigate('/auth')} className="px-8">
              Join WorkConnect Today
            </Button>
          </CardContent>
        </Card>
      </section>
    </div>
  );
};

export default Index;
