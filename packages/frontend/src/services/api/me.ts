import type { ExtendedMeDto, SaveStaffingPlanPreferencesRequest, StaffingPlanPreferencesDto } from '@ct-service-survey/shared'

import { apiClient } from './client'

export const meApi = {
  // Aktuelle Benutzerinformationen abrufen
  getMe: async (token: string): Promise<ExtendedMeDto> => {
    return apiClient.get<ExtendedMeDto>('/api/me', token)
  },

  // Einsatzplan-Präferenzen abrufen
  getStaffingPlanPreferences: async (token: string): Promise<StaffingPlanPreferencesDto> => {
    return apiClient.get<StaffingPlanPreferencesDto>('/api/me/staffing-plan-preferences', token)
  },

  // Einsatzplan-Präferenzen speichern
  saveStaffingPlanPreferences: async (token: string, data: SaveStaffingPlanPreferencesRequest): Promise<StaffingPlanPreferencesDto> => {
    return apiClient.put<StaffingPlanPreferencesDto>('/api/me/staffing-plan-preferences', token, data)
  },
}
