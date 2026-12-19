using System.Security.Claims;
using EaglesJungscharen.Azure.ChurchToolIDPServices.Services;
using EaglesJungscharen.Azure.ServiceSurvey.Models.Dtos;
using Microsoft.Extensions.Logging;

namespace EaglesJungscharen.Azure.ServiceSurvey.Services;

public class ExtendedMeService(
    IMeService baseMeService,
    ChurchToolsClientFactory clientFactory,
    ILogger<ExtendedMeService> logger) : IExtendedMeService
{
    private readonly IMeService _baseMeService = baseMeService;
    private readonly ChurchToolsClientFactory _clientFactory = clientFactory;
    private readonly ILogger<ExtendedMeService> _logger = logger;

    public async Task<ExtendedMeDto> GetExtendedMeDtoAsync(ClaimsPrincipal user, string userId)
    {
        var baseMe = await _baseMeService.GetMeDtoAsync(user, userId);

        List<int> editableServiceGroupIds;
        try
        {
            var ctClient = _clientFactory.Create();
            var permissionsResponse = await ctClient.Permissions.Global.GetAsGlobalGetResponseAsync();
            editableServiceGroupIds = permissionsResponse?.Data?.Churchservice?.EditServicegroup
                ?.Where(id => id.HasValue)
                .Select(id => Convert.ToInt32(id!.Value))
                .Distinct()
                .Order()
                .ToList() ?? [];
        }
        catch (Exception ex)
        {
            // Berechtigungsabfrage darf den Profilaufruf nicht komplett unbrauchbar machen.
            _logger.LogError(ex, "Fehler beim Abrufen der bearbeitbaren Dienstgruppen.");
            editableServiceGroupIds = [];
        }

        editableServiceGroupIds.ForEach(id =>
            _logger.LogInformation("CHURCHTOOL editable service group: Id={ServiceGroupId}", id));

        return new ExtendedMeDto(
            baseMe.UserId,
            baseMe.DisplayName,
            baseMe.IsAdmin,
            baseMe.Roles,
            [.. baseMe.Groups.Select(g => new GroupDto(g.Id, g.Title))],
            baseMe.FirstName,
            baseMe.LastName,
            baseMe.EMail,
            baseMe.ChurchToolsPersonId,
            editableServiceGroupIds);
    }
}
