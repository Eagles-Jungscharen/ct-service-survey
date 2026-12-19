using EaglesJungscharen.Azure.ServiceSurvey.Models.Dtos;
using EaglesJungscharen.Azure.ServiceSurvey.Services;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Azure.Functions.Worker;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Logging;

namespace EaglesJungscharen.Azure.ServiceSurvey.Functions;

public class StaffingPlanPreferencesFunction(
    ILogger<StaffingPlanPreferencesFunction> logger,
    IStaffingPlanPreferencesService preferencesService,
    IMemoryCache cache,
    IExtendedMeService meService) : AbstractFunctionBase(logger, cache, meService)
{
    private readonly ILogger<StaffingPlanPreferencesFunction> _typedLogger = logger;
    private readonly IStaffingPlanPreferencesService _preferencesService = preferencesService;

    [Function("GetStaffingPlanPreferences")]
    public async Task<IActionResult> GetStaffingPlanPreferences(
        [HttpTrigger(AuthorizationLevel.Anonymous, "get", Route = "me/staffing-plan-preferences")] HttpRequest req)
    {
        return await ExecuteAsync(req, async (_, meDto) =>
        {
            try
            {
                var preferences = await _preferencesService.GetPreferencesAsync(meDto.UserId);
                return new OkObjectResult(preferences);
            }
            catch (Exception ex)
            {
                _typedLogger.LogError(ex, "Fehler beim Laden der Einsatzplan-Präferenzen für User {UserId}.", meDto.UserId);
                return new ObjectResult(new ErrorRecord("Fehler beim Laden der Einsatzplan-Präferenzen.", 5000))
                {
                    StatusCode = 500
                };
            }
        });
    }

    [Function("SaveStaffingPlanPreferences")]
    public async Task<IActionResult> SaveStaffingPlanPreferences(
        [HttpTrigger(AuthorizationLevel.Anonymous, "put", Route = "me/staffing-plan-preferences")] HttpRequest req)
    {
        return await ExecuteAsync(req, async (request, meDto) =>
        {
            try
            {
                var saveRequest = await request.ReadFromJsonAsync<SaveStaffingPlanPreferencesRequest>();
                if (saveRequest == null)
                {
                    return new BadRequestObjectResult(new ErrorRecord("Ungültige Anfrage.", 2001));
                }

                var preferences = await _preferencesService.SavePreferencesAsync(meDto.UserId, saveRequest);
                return new OkObjectResult(preferences);
            }
            catch (Exception ex)
            {
                _typedLogger.LogError(ex, "Fehler beim Speichern der Einsatzplan-Präferenzen für User {UserId}.", meDto.UserId);
                return new ObjectResult(new ErrorRecord("Fehler beim Speichern der Einsatzplan-Präferenzen.", 5004))
                {
                    StatusCode = 500
                };
            }
        });
    }
}
