using Microsoft.AspNetCore.Mvc;

namespace PadariaVitoria.Api.Controllers;

[ApiController]
[Route("health")]
public sealed class HealthController : ControllerBase
{
    [HttpGet]
    public IActionResult Get() => Ok(new
    {
        status = "ok",
        service = "PadariaVitoria.Api",
        timestamp = DateTimeOffset.UtcNow
    });
}
