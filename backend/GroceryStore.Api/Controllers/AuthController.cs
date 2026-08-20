using GroceryStore.Api.DTOs.Requests;
using GroceryStore.Api.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace GroceryStore.Api.Controllers;

[ApiController]
[Route("api/auth")]
public sealed class AuthController(IAuthService service) : ControllerBase
{
    [AllowAnonymous]
    [HttpPost("login")]
    public async Task<IActionResult> Login(LoginRequest request) => Ok(await service.LoginAsync(request));

    [AllowAnonymous]
    [HttpPost("register")]
    public async Task<IActionResult> Register(RegisterRequest request) =>
        StatusCode(StatusCodes.Status201Created, await service.RegisterAsync(request));

    [Authorize]
    [HttpGet("me")]
    public async Task<IActionResult> Me() => Ok(await service.GetCurrentUserAsync(User));
}
