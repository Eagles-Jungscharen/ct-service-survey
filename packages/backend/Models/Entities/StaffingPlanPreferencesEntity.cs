namespace EaglesJungscharen.Azure.ServiceSurvey.Models.Entities;

/// <summary>
/// Table Storage Entity für gespeicherte Einsatzplan-Präferenzen pro Benutzer
/// PartitionKey: "StaffingPlanPreferences"
/// RowKey: {userId}
/// </summary>
public class StaffingPlanPreferencesEntity
{
    public string UserId { get; set; } = string.Empty;
    public List<string> SelectedCalendarKeys { get; set; } = [];
    public List<int> SelectedServiceIds { get; set; } = [];
    public DateTime UpdatedAt { get; set; }
}
