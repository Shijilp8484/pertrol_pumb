import React from 'react';
import { useAuth } from '../context/AuthContext';
import { User as UserIcon, Lock, Key } from 'lucide-react';

const Profile = () => {
  const { user } = useAuth();
  
  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Admin Profile</h1>
        <p className="text-muted-foreground">Manage your account credentials.</p>
      </div>

      <div className="bg-card border border-border rounded-xl p-6 flex items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-primary/10 text-primary flex items-center justify-center text-2xl font-bold">
          {user?.username?.[0]?.toUpperCase() || 'A'}
        </div>
        <div>
          <h2 className="text-xl font-semibold">{user?.username || 'Administrator'}</h2>
          <p className="text-muted-foreground text-sm">System Administrator</p>
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl p-6">
        <div className="flex items-center gap-2 mb-4 text-foreground">
          <Lock size={18} />
          <h3 className="font-semibold">Security Settings</h3>
        </div>
        <p className="text-sm text-muted-foreground mb-6">Password changes are currently disabled in this interface. Contact superadmin to rotate credentials.</p>
        
        <form className="space-y-4 opacity-60 pointer-events-none">
          <div className="space-y-2">
            <label className="text-sm font-medium">Current Password</label>
            <input type="password" disabled className="w-full px-3 py-2 border border-input rounded-md bg-muted" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">New Password</label>
            <input type="password" disabled className="w-full px-3 py-2 border border-input rounded-md bg-muted" />
          </div>
          <button type="button" disabled className="bg-primary text-primary-foreground px-4 py-2 rounded-md font-medium flex items-center gap-2">
            <Key size={16} /> Update Password
          </button>
        </form>
      </div>
    </div>
  );
};
export default Profile;
