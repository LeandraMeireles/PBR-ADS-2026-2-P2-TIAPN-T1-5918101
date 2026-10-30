using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using PadariaVitoria.Api.Configuration;
using PadariaVitoria.Api.Repositories.Balcao;
using PadariaVitoria.Api.Repositories.Financeiro;
using PadariaVitoria.Api.Repositories.Producao;
using PadariaVitoria.Api.Repositories.Recorrencias;
using PadariaVitoria.Api.Repositories.Usuarios;
using PadariaVitoria.Api.Services.Auth;
using PadariaVitoria.Api.Services.Balcao;
using PadariaVitoria.Api.Services.Financeiro;
using PadariaVitoria.Api.Services.Producao;
using PadariaVitoria.Api.Services.Recorrencias;
using Scalar.AspNetCore;

var builder = WebApplication.CreateBuilder(args);

const string CorsPolicy = "PadariaFront";

builder.Services.Configure<JwtOptions>(builder.Configuration.GetSection(JwtOptions.SectionName));
builder.Services.Configure<AutenticacaoOptions>(builder.Configuration.GetSection(AutenticacaoOptions.SectionName));
var jwtOptions = builder.Configuration.GetSection(JwtOptions.SectionName).Get<JwtOptions>() ?? new JwtOptions();

builder.Services.AddSingleton<IUsuarioRepository, UsuarioRepositoryInMemory>();
builder.Services.AddSingleton<ITokenService, JwtTokenService>();
builder.Services.AddScoped<IAuthService, AuthService>();

builder.Services.AddSingleton<IRecorrenciaRepository, RecorrenciaRepositoryInMemory>();
builder.Services.AddScoped<IRecorrenciaService, RecorrenciaService>();

builder.Services.AddSingleton<IProducaoRepository, ProducaoRepositoryInMemory>();
builder.Services.AddScoped<IProducaoService, ProducaoService>();

builder.Services.AddSingleton<IBalcaoRepository, BalcaoRepositoryInMemory>();
builder.Services.AddScoped<IBalcaoService, BalcaoService>();

builder.Services.AddSingleton<IFinanceiroRepository, FinanceiroRepositoryInMemory>();
builder.Services.AddScoped<IFinanceiroService, FinanceiroService>();

builder.Services.AddControllers(options =>
{
    options.Conventions.Add(new ApiRoutePrefixConvention("api/v1"));
});

// Respostas de erro no formato ProblemDetails (RFC 7807), que o front já consome.
builder.Services.AddProblemDetails();
builder.Services.AddOpenApi();

var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? [];
builder.Services.AddCors(options =>
{
    options.AddPolicy(CorsPolicy, policy =>
        policy.WithOrigins(allowedOrigins)
              .AllowAnyHeader()
              .AllowAnyMethod());
});

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = jwtOptions.Issuer,
            ValidAudience = jwtOptions.Audience,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtOptions.SecretKey))
        };
    });
builder.Services.AddAuthorization();

var app = builder.Build();

app.UseExceptionHandler();
app.UseStatusCodePages();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.MapScalarApiReference();
}

app.UseHttpsRedirection();
app.UseCors(CorsPolicy);
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

app.Run();
