using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PadariaVitoria.Api.Authorization;
using PadariaVitoria.Api.DTOs.Relatorios;
using PadariaVitoria.Api.Services.Relatorios;

namespace PadariaVitoria.Api.Controllers;

[ApiController]
[Route("relatorios")]
[Authorize(Roles = Perfis.Gerencia)]
public sealed class RelatoriosController(IRelatoriosService service) : ControllerBase
{
    [HttpGet]
    [ProducesResponseType(typeof(RelatorioResponse), StatusCodes.Status200OK)]
    public ActionResult<RelatorioResponse> Obter(
        [FromQuery] string? period,
        [FromQuery] string? start,
        [FromQuery] string? end)
        => Ok(service.GerarRelatorio(period, start, end));
}
