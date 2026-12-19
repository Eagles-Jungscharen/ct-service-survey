using EaglesJungscharen.Azure.ServiceSurvey.Models.Dtos;

namespace EaglesJungscharen.Azure.ServiceSurvey.Services;

public interface IStaffingPlanPreferencesService
{
    Task<StaffingPlanPreferencesDto> GetPreferencesAsync(string userId);
    Task<StaffingPlanPreferencesDto> SavePreferencesAsync(string userId, SaveStaffingPlanPreferencesRequest request);
}
