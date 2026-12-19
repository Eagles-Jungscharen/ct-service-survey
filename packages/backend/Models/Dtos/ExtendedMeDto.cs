namespace EaglesJungscharen.Azure.ServiceSurvey.Models.Dtos;

public record ExtendedMeDto(
    string UserId,
    string DisplayName,
    bool IsAdmin,
    ICollection<string> Roles,
    ICollection<GroupDto> Groups,
    string FirstName,
    string LastName,
    string? EMail,
    int? ChurchToolsPersonId,
    ICollection<int> EditableServiceGroupIds);
