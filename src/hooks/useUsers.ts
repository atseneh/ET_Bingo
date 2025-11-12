/* eslint-disable no-unused-vars, @typescript-eslint/no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */
'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { DashboardService, User } from '@/services/dashboard.service';

export const useUsers = () => {
  const { data: session } = useSession();
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUsers = async () => {
    if (session?.user?.token) {
      try {
        setIsLoading(true);
        const usersData = await DashboardService.getUsers(session.user.token);
        setUsers(usersData);
      } catch (err) {
        setError('Failed to fetch users');
      } finally {
        setIsLoading(false);
      }
    } else {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [session]);

  return { users, isLoading, error, refreshUsers: fetchUsers };
}; 