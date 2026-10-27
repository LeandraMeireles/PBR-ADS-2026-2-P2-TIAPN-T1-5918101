using PadariaVitoria.Api.DTOs.Auth;

namespace PadariaVitoria.Api.Services.Auth;

public interface IAuthService
{
    LoginResponse? Autenticar(LoginRequest request);
}
