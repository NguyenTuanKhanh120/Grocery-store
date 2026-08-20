using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using GroceryStore.Api.DTOs.Requests;
using GroceryStore.Api.DTOs.Responses;
using GroceryStore.Api.Exceptions;
using GroceryStore.Api.Helpers;
using GroceryStore.Api.Models;
using GroceryStore.Api.Repositories.Interfaces;
using GroceryStore.Api.Services.Interfaces;
using GroceryStore.Api.Settings;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;

namespace GroceryStore.Api.Services.Implementations;

public sealed class AuthService(
    IMongoRepository<User> users,
    IOptions<JwtSettings> jwtOptions) : IAuthService
{
    private readonly JwtSettings _jwt = jwtOptions.Value;

    public async Task<LoginResponse> LoginAsync(LoginRequest request)
    {
        var username = request.Username.Trim().ToLowerInvariant();
        var user = await users.FirstOrDefaultAsync(x => x.Username == username);
        if (user is null || !BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
            throw AppException.Unauthorized();
        if (user.Status != AppStatuses.Active)
            throw AppException.Forbidden("Tài khoản đã bị khóa");

        var token = CreateToken(user);
        return new LoginResponse(token, UserResponse.From(user));
    }

    public async Task<LoginResponse> RegisterAsync(RegisterRequest request)
    {
        var username = request.Username.Trim().ToLowerInvariant();
        if (await users.FirstOrDefaultAsync(x => x.Username == username) is not null)
            throw AppException.Conflict("Tên đăng nhập đã tồn tại");

        if (!string.IsNullOrWhiteSpace(request.Phone)
            && await users.FirstOrDefaultAsync(x => x.Phone == request.Phone.Trim()) is not null)
            throw AppException.Conflict("Số điện thoại đã được sử dụng");

        var user = new User
        {
            FullName = request.FullName.Trim(),
            Username = username,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password),
            Phone = string.IsNullOrWhiteSpace(request.Phone) ? null : request.Phone.Trim(),
            Email = string.IsNullOrWhiteSpace(request.Email) ? null : request.Email.Trim().ToLowerInvariant(),
            Role = AppRoles.User,
            Status = AppStatuses.Active
        };

        await users.InsertAsync(user);
        return new LoginResponse(CreateToken(user), UserResponse.From(user));
    }

    public async Task<UserResponse> GetCurrentUserAsync(ClaimsPrincipal principal)
    {
        var user = await users.GetByIdAsync(principal.UserId()) ?? throw AppException.NotFound("người dùng");
        return UserResponse.From(user);
    }

    private string CreateToken(User user)
    {
        var keyValue = string.IsNullOrWhiteSpace(_jwt.Key)
            ? "GroceryStore-Local-Development-Key-Change-Me-2026"
            : _jwt.Key;
        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, user.Id),
            new Claim(ClaimTypes.Name, user.FullName),
            new Claim(ClaimTypes.Role, user.Role),
            new Claim("username", user.Username)
        };
        var credentials = new SigningCredentials(
            new SymmetricSecurityKey(Encoding.UTF8.GetBytes(keyValue)),
            SecurityAlgorithms.HmacSha256);
        var token = new JwtSecurityToken(
            _jwt.Issuer,
            _jwt.Audience,
            claims,
            expires: DateTime.UtcNow.AddMinutes(_jwt.ExpiryMinutes <= 0 ? 480 : _jwt.ExpiryMinutes),
            signingCredentials: credentials);
        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}
