/* eslint-disable no-unused-vars, @typescript-eslint/no-unused-vars */
'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { DashboardService, User, UserUpdatePayload } from '@/services/dashboard.service';
import { useRouter } from 'next/navigation';

export const useUser = (userId?: string) => {
  const { data: session } = useSession();
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    const fetchUser = async () => {
      if (session?.user?.token && userId) {
        try {
          setIsLoading(true);
          const userData = await DashboardService.getUserDetails(session.user.token, userId);
          setUser(userData);
        } catch (err) {
          setError('Failed to fetch user details');
        } finally {
          setIsLoading(false);
        }
      } else {
        setIsLoading(false);
      }
    };

    fetchUser();
  }, [session, userId]);

  const updateUser = async (formData: Omit<UserUpdatePayload, 'id'>) => {
    if (session?.user?.token && userId) {
      setIsUpdating(true);
      const payload: UserUpdatePayload = { ...formData, id: userId };
      const result = await DashboardService.updateUser(session.user.token, payload);
      setIsUpdating(false);
      if (result.success) {
        router.push('/specialusers');
      } else {
        setError(result.message || 'Failed to update user');
      }
    }
  };

  return { user, isLoading, error, isUpdating, updateUser };
}; 