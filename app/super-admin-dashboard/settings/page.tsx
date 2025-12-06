'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';

interface UserInfo {
  id: string;
  name: string;
  email: string;
  role: string;
}

export default function SettingsPage() {
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
  const [isResetting, setIsResetting] = useState(false);

  useEffect(() => {
    // Get user info from localStorage
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const user = JSON.parse(storedUser);
        setUserInfo({
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        });
      } catch (error) {
        console.error('Error parsing user data:', error);
      }
    }
  }, []);

  const handlePasswordReset = async () => {
    if (!userInfo?.id) {
      toast.error('User information not found. Please log in again.');
      return;
    }

    const confirmed = window.confirm(
      'Are you sure you want to reset your password? A new password will be sent to your email.'
    );

    if (!confirmed) return;

    setIsResetting(true);
    try {
      const response = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId: userInfo.id }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to reset password');
      }

      if (data.emailSent) {
        toast.success('Password reset successfully! Check your email for the new password.');
      } else {
        toast.warning('Password was reset but email delivery failed. Please contact support.');
      }
    } catch (error) {
      console.error('Password reset error:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to reset password');
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-[#1a1a1a] mb-2">Settings</h1>
        <p className="text-[#64748b] text-sm">
          Configure your account settings and preferences
        </p>
      </div>

      {/* Profile Section */}
      <div className="bg-white rounded-lg border border-[#e2e8f0] mb-6">
        <div className="p-6 border-b border-[#e2e8f0]">
          <h2 className="text-lg font-semibold text-[#1a1a1a]">Profile Information</h2>
          <p className="text-sm text-[#64748b] mt-1">Your account details</p>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-[#374151] mb-1">
                Full Name
              </label>
              <div className="px-4 py-3 bg-[#f8fafc] rounded-lg border border-[#e2e8f0] text-[#1a1a1a]">
                {userInfo?.name || 'Loading...'}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-[#374151] mb-1">
                Email Address
              </label>
              <div className="px-4 py-3 bg-[#f8fafc] rounded-lg border border-[#e2e8f0] text-[#1a1a1a]">
                {userInfo?.email || 'Loading...'}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-[#374151] mb-1">
                Role
              </label>
              <div className="px-4 py-3 bg-[#f8fafc] rounded-lg border border-[#e2e8f0]">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                  {userInfo?.role || 'Loading...'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Security Section */}
      <div className="bg-white rounded-lg border border-[#e2e8f0]">
        <div className="p-6 border-b border-[#e2e8f0]">
          <h2 className="text-lg font-semibold text-[#1a1a1a]">Security</h2>
          <p className="text-sm text-[#64748b] mt-1">Manage your account security</p>
        </div>
        <div className="p-6">
          <div className="flex items-start justify-between p-4 bg-[#f8fafc] rounded-lg border border-[#e2e8f0]">
            <div>
              <h3 className="font-medium text-[#1a1a1a]">Password</h3>
              <p className="text-sm text-[#64748b] mt-1">
                Reset your password. A new password will be generated and sent to your email.
              </p>
            </div>
            <button
              onClick={handlePasswordReset}
              disabled={isResetting}
              className="px-4 py-2 bg-[#2563eb] text-white rounded-lg hover:bg-[#1e40af] transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isResetting ? (
                <>
                  <svg
                    className="animate-spin h-4 w-4"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  Resetting...
                </>
              ) : (
                <>
                  <span>🔐</span>
                  Reset Password
                </>
              )}
            </button>
          </div>

          <div className="mt-4 p-4 bg-amber-50 rounded-lg border border-amber-200">
            <div className="flex items-start gap-3">
              <span className="text-amber-600 text-lg">⚠️</span>
              <div>
                <h4 className="font-medium text-amber-800">Important Security Notice</h4>
                <p className="text-sm text-amber-700 mt-1">
                  When you reset your password, you will be sent a new randomly generated password via email. 
                  You will need to use this new password to log in. Make sure you have access to your email before resetting.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
