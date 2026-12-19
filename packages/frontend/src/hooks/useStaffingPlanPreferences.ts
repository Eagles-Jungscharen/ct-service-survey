import type { SaveStaffingPlanPreferencesRequest } from '@ct-service-survey/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAppAuth } from './useAppAuthContext';
import { meApi } from '../services/api';

const staffingPlanPreferencesKey = ['me', 'staffing-plan-preferences'] as const;

export function useStaffingPlanPreferences() {
  const auth = useAppAuth();

  return useQuery({
    queryKey: staffingPlanPreferencesKey,
    queryFn: () => meApi.getStaffingPlanPreferences(auth.token!),
    enabled: auth.isAuthenticated && !!auth.token,
    retry: false,
  });
}

export function useSaveStaffingPlanPreferences() {
  const auth = useAppAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: SaveStaffingPlanPreferencesRequest) => meApi.saveStaffingPlanPreferences(auth.token!, data),
    onSuccess: (saved) => {
      queryClient.setQueryData(staffingPlanPreferencesKey, saved);
    },
  });
}
