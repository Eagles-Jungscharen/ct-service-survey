using EaglesJungscharen.Azure.ServiceSurvey.Models.Dtos;

namespace EaglesJungscharen.Azure.ServiceSurvey.Services;

/// <summary>
/// Service für ChurchTools-Integration (Events und Services)
/// </summary>
public interface IChurchToolsService
{
    /// <summary>
    /// Holt alle verfügbaren Services (Dienste) aus ChurchTools
    /// </summary>
    Task<List<ServiceDto>> FetchServicesAsync();

    /// <summary>
    /// Holt Events aus ChurchTools gefiltert nach Zeitraum und Service
    /// </summary>
    /// <param name="from">Start-Datum</param>
    /// <param name="to">End-Datum</param>
    /// <param name="serviceId">Optionale Service-ID zum Filtern</param>
    /// <returns>Liste von Events (optional auf Service gefiltert)</returns>
    Task<List<ChurchToolsEventDto>> FetchEventsAsync(DateTime from, DateTime to, int? serviceId);

    /// <summary>
    /// Sucht Personen in ChurchTools nach Name oder E-Mail
    /// </summary>
    /// <param name="query">Suchbegriff (Name oder E-Mail)</param>
    /// <param name="maxResults">Maximale Anzahl Ergebnisse</param>
    /// <returns>Liste von gefundenen Personen</returns>
    Task<List<PersonDto>> SearchPersonsAsync(string query, int maxResults = 10);

    /// <summary>
    /// Holt eine Person aus ChurchTools anhand der Personen-ID
    /// </summary>
    /// <param name="personId">ID der Person</param>
    /// <returns>Gefundene Person oder null, wenn nicht gefunden</returns>
    Task<PersonDto?> GetPersonByIdAsync(string personId);
}
