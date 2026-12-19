using Microsoft.Extensions.DependencyInjection;
using EaglesJungscharen.Azure.ServiceSurvey.Models.Dtos;
using EaglesJungscharen.Azure.ServiceSurvey.Models.Entities;
using GuedesPlace.AzureTools.Tables;

namespace EaglesJungscharen.Azure.ServiceSurvey.Services;

public class StaffingPlanPreferencesService([FromKeyedServices("SurveyStorage")] ExtendedAzureTableClientService tableService) : IStaffingPlanPreferencesService
{
    private const string PartitionKey = "StaffingPlanPreferences";
    private readonly TypedAzureTableClient<StaffingPlanPreferencesEntity> _preferencesTable = tableService.GetTypedTableClient<StaffingPlanPreferencesEntity>();

    public async Task<StaffingPlanPreferencesDto> GetPreferencesAsync(string userId)
    {
        try
        {
            var response = await _preferencesTable.GetByIdAsync(userId, PartitionKey);
            var entity = response.Entity;
            if (entity == null)
            {
                return new StaffingPlanPreferencesDto([], [], DateTime.UtcNow);
            }

            return new StaffingPlanPreferencesDto(
                entity.SelectedCalendarKeys,
                entity.SelectedServiceIds,
                entity.UpdatedAt);
        }
        catch (global::Azure.RequestFailedException ex) when (ex.Status == 404)
        {
            return new StaffingPlanPreferencesDto([], [], DateTime.UtcNow);
        }
    }

    public async Task<StaffingPlanPreferencesDto> SavePreferencesAsync(string userId, SaveStaffingPlanPreferencesRequest request)
    {
        var selectedCalendarKeys = request.SelectedCalendarKeys
            .Where(k => !string.IsNullOrWhiteSpace(k))
            .Select(k => k.Trim())
            .Distinct()
            .ToList();

        var selectedServiceIds = request.SelectedServiceIds
            .Distinct()
            .ToList();

        var entity = new StaffingPlanPreferencesEntity
        {
            UserId = userId,
            SelectedCalendarKeys = selectedCalendarKeys,
            SelectedServiceIds = selectedServiceIds,
            UpdatedAt = DateTime.UtcNow
        };

        await _preferencesTable.InsertOrReplaceAsync(userId, PartitionKey, entity);

        return new StaffingPlanPreferencesDto(
            entity.SelectedCalendarKeys,
            entity.SelectedServiceIds,
            entity.UpdatedAt);
    }
}
