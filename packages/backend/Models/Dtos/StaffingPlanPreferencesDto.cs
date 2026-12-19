namespace EaglesJungscharen.Azure.ServiceSurvey.Models.Dtos;

/// <summary>
/// Gespeicherte Präferenzen für die Einsatzplan-Ansicht
/// </summary>
public record StaffingPlanPreferencesDto(
    List<string> SelectedCalendarKeys,
    List<int> SelectedServiceIds,
    DateTime UpdatedAt);

/// <summary>
/// Request zum Speichern der Einsatzplan-Präferenzen
/// </summary>
public record SaveStaffingPlanPreferencesRequest(
    List<string> SelectedCalendarKeys,
    List<int> SelectedServiceIds);
