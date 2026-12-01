using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PadariaVitoria.Api.Authorization;
using PadariaVitoria.Api.DTOs.Relatorios;
using PadariaVitoria.Api.Services.Relatorios;

namespace PadariaVitoria.Api.Controllers;

[ApiController]
[Authorize]
public sealed class DashboardController(IRelatoriosService service) : ControllerBase
{
    [HttpGet("dashboard")]
    [Authorize(Roles = Perfis.Gerencia)]
    [ProducesResponseType(typeof(DashboardResponse), StatusCodes.Status200OK)]
    public ActionResult<DashboardResponse> ObterDashboard()
        => Ok(service.ObterDashboard());

    [HttpGet("notificacoes")]
    [ProducesResponseType(typeof(IReadOnlyList<NotificacaoResponse>), StatusCodes.Status200OK)]
    public ActionResult<IReadOnlyList<NotificacaoResponse>> ObterNotificacoes()
    {
        var perfil = User.FindFirstValue(ClaimTypes.Role) ?? string.Empty;
        return Ok(service.ObterNotificacoes(perfil));
    }
}
