using System.ComponentModel.DataAnnotations;

namespace PadariaVitoria.Api.DTOs.Auth;

public sealed class LoginRequest
{
    [Required]
    public string? Username { get; set; }

    [Required]
    public string? Password { get; set; }
}
