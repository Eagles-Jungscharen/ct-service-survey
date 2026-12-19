namespace EaglesJungscharen.Azure.ServiceSurvey.Models.Dtos;

/// <summary>
/// DTO für ChurchTools-Dienst-Typen
/// </summary>
public record ServiceDto(
    int Id,
    string Name,
    int? ServiceGroupId);
