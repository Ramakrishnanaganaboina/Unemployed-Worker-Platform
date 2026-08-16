import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Loader2, User, Save } from 'lucide-react';
import { toast } from 'sonner';

interface ProfileFormProps {
  onComplete?: () => void;
  isModal?: boolean;
}

const ProfileForm: React.FC<ProfileFormProps> = ({ onComplete, isModal = false }) => {
  const { user, userProfile, refreshProfile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    full_name: '',
    phone: '',
    location: '',
    bio: '',
  });

  useEffect(() => {
    if (userProfile) {
      setFormData({
        full_name: userProfile.full_name || '',
        phone: userProfile.phone || '',
        location: userProfile.location || '',
        bio: userProfile.bio || '',
      });
    }
  }, [userProfile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: formData.full_name,
          phone: formData.phone,
          location: formData.location,
          bio: formData.bio,
        })
        .eq('user_id', user.id);

      if (error) {
        console.error('Profile update error:', error);
        toast.error('Failed to update profile');
      } else {
        toast.success('Profile updated successfully!');
        await refreshProfile();
        onComplete?.();
      }
    } catch (error) {
      console.error('Profile update error:', error);
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const isProfileIncomplete = () => {
    return !userProfile?.phone || !userProfile?.location || !userProfile?.bio;
  };

  const CardWrapper = isModal ? 'div' : Card;
  const cardProps = isModal ? {} : {};

  return (
    <CardWrapper {...cardProps}>
      {!isModal && (
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            {isProfileIncomplete() ? 'Complete Your Profile' : 'Edit Profile'}
          </CardTitle>
          <CardDescription>
            {isProfileIncomplete() 
              ? 'Please complete your profile to get the most out of our platform'
              : 'Update your profile information'
            }
          </CardDescription>
        </CardHeader>
      )}
      <CardContent className={isModal ? 'p-0' : ''}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="full_name">Full Name</Label>
            <Input
              id="full_name"
              type="text"
              placeholder="Enter your full name"
              value={formData.full_name}
              onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone">Phone Number</Label>
            <Input
              id="phone"
              type="tel"
              placeholder="Enter your phone number"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="location">Location</Label>
            <Input
              id="location"
              type="text"
              placeholder="Enter your city/location"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="bio">
              {userProfile?.user_type === 'worker' ? 'About your skills & experience' : 'About you/your company'}
            </Label>
            <Textarea
              id="bio"
              placeholder={
                userProfile?.user_type === 'worker' 
                  ? 'Describe your skills, experience, and services you offer...'
                  : 'Tell us about yourself or your company...'
              }
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              rows={3}
              required
            />
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            <Save className="mr-2 h-4 w-4" />
            {isProfileIncomplete() ? 'Complete Profile' : 'Update Profile'}
          </Button>
        </form>
      </CardContent>
    </CardWrapper>
  );
};

export default ProfileForm;