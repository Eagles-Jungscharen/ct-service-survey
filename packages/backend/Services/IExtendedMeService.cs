using System.Security.Claims;
using EaglesJungscharen.Azure.ServiceSurvey.Models.Dtos;

namespace EaglesJungscharen.Azure.ServiceSurvey.Services;

public interface IExtendedMeService
{
    Task<ExtendedMeDto> GetExtendedMeDtoAsync(ClaimsPrincipal user, string userId);
}
