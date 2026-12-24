import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { api } from '../services/api';
import { useAuthStore } from '../store/authStore';

export function useAuth() {
  const queryClient = useQueryClient();
  const { user, setUser } = useAuthStore();

  const meQuery = useQuery({
    queryKey: ['me'],
    queryFn: api.me,
    retry: false,
  });

  useEffect(() => {
    if (meQuery.data) setUser(meQuery.data);
    if (meQuery.isError) setUser(null);
  }, [meQuery.data, meQuery.isError, setUser]);

  const login = useMutation({
    mutationFn: api.login,
    onSuccess: (data) => {
      setUser(data);
      queryClient.setQueryData(['me'], data);
    },
  });

  const register = useMutation({
    mutationFn: api.register,
    onSuccess: (data) => {
      setUser(data);
      queryClient.setQueryData(['me'], data);
    },
  });

  const logout = useMutation({
    mutationFn: api.logout,
    onSuccess: () => {
      setUser(null);
      queryClient.clear();
    },
  });

  return {
    user: user ?? meQuery.data ?? null,
    isLoading: meQuery.isLoading,
    isAuthenticated: Boolean(user ?? meQuery.data),
    login,
    register,
    logout,
  };
}
