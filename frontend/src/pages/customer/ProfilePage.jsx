import { useEffect, useState } from 'react';
import { User, KeyRound } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const toast = useToast();

  const [profile, setProfile] = useState({
    name: '',
    phone: '',
    address: '',
    city: '',
    postalCode: '',
    country: '',
  });
  const [profileErrors, setProfileErrors] = useState({});
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
  });
  const [passwordError, setPasswordError] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    if (user) {
      setProfile({
        name: user.name || '',
        phone: user.phone || '',
        address: user.address || '',
        city: user.city || '',
        postalCode: user.postalCode || '',
        country: user.country || '',
      });
    }
  }, [user]);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    if (profile.name.trim().length < 2) {
      setProfileErrors({ name: 'Name must be at least 2 characters.' });
      return;
    }
    setProfileErrors({});
    setSavingProfile(true);
    try {
      await updateProfile(profile);
      toast.success('Profile updated successfully.');
    } catch (err) {
      toast.error(err.message || 'Could not update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordError('');
    if (!passwords.currentPassword || passwords.newPassword.length < 6) {
      setPasswordError('Enter your current password and a new password (min 6 characters).');
      return;
    }
    setSavingPassword(true);
    try {
      await api.put('/auth/password', passwords);
      setPasswords({ currentPassword: '', newPassword: '' });
      toast.success('Password changed successfully.');
    } catch (err) {
      setPasswordError(err.message || 'Could not change password.');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">My Profile</h1>
          <p className="mt-1 text-sm text-slate-500">{user?.email}</p>
        </div>
        <Badge tone={user?.role === 'ADMIN' ? 'indigo' : 'emerald'}>{user?.role}</Badge>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Profile Form */}
        <form
          onSubmit={handleProfileSubmit}
          noValidate
          className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4"
        >
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <User className="h-5 w-5 text-indigo-600" aria-hidden="true" />
            <h2 className="text-lg font-bold text-slate-900">Personal & Shipping Info</h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Full name"
              name="name"
              autoComplete="name"
              required
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              error={profileErrors.name}
            />
            <Input
              label="Phone number"
              name="phone"
              type="tel"
              autoComplete="tel"
              value={profile.phone}
              onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
            />
          </div>

          <Input
            as="textarea"
            rows={2}
            label="Default street address"
            name="address"
            autoComplete="street-address"
            value={profile.address}
            onChange={(e) => setProfile({ ...profile, address: e.target.value })}
          />

          <div className="grid gap-4 sm:grid-cols-3">
            <Input
              label="City"
              name="city"
              autoComplete="address-level2"
              value={profile.city}
              onChange={(e) => setProfile({ ...profile, city: e.target.value })}
            />
            <Input
              label="Postal code"
              name="postalCode"
              autoComplete="postal-code"
              value={profile.postalCode}
              onChange={(e) => setProfile({ ...profile, postalCode: e.target.value })}
            />
            <Input
              label="Country"
              name="country"
              autoComplete="country-name"
              value={profile.country}
              onChange={(e) => setProfile({ ...profile, country: e.target.value })}
            />
          </div>

          <div className="pt-2">
            <Button type="submit" loading={savingProfile}>
              Save Profile Changes
            </Button>
          </div>
        </form>

        {/* Password Form */}
        <form
          onSubmit={handlePasswordSubmit}
          noValidate
          className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4 h-fit"
        >
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <KeyRound className="h-5 w-5 text-indigo-600" aria-hidden="true" />
            <h2 className="text-lg font-bold text-slate-900">Change Password</h2>
          </div>

          <Input
            label="Current password"
            name="currentPassword"
            type="password"
            autoComplete="current-password"
            required
            value={passwords.currentPassword}
            onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
          />

          <Input
            label="New password"
            hint="Minimum 6 characters"
            name="newPassword"
            type="password"
            autoComplete="new-password"
            required
            minLength={6}
            value={passwords.newPassword}
            onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
          />

          {passwordError && <p className="text-xs font-medium text-rose-600">{passwordError}</p>}

          <Button type="submit" variant="secondary" loading={savingPassword} className="w-full">
            Update Password
          </Button>
        </form>
      </div>
    </div>
  );
}
