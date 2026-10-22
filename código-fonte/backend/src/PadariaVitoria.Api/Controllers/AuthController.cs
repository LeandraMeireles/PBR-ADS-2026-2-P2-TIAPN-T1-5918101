using Microsoft.AspNetCore.Mvc;
using PadariaVitoria.Api.DTOs.Auth;
using PadariaVitoria.Api.Services.Auth;

namespace PadariaVitoria.Api.Controllers;

[ApiController]
[Route("auth")]
public sealed class AuthController(IAuthService auth) : ControllerBase
{
    [HttpPost("login")]
    [ProducesResponseType(typeof(LoginResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public ActionResult<LoginResponse> Login([FromBody] LoginRequest request)
    {
        var resultado = auth.Autenticar(request);
        if (resultado is null)
        {
            return Problem(
                title: "Credenciais inválidas",
                detail: "Usuário ou senha incorretos.",
                statusCode: StatusCodes.Status401Unauthorized);
        }

        return Ok(resultado);
    }
}
