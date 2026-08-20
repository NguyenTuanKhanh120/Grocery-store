using System.ComponentModel.DataAnnotations;

namespace GroceryStore.Api.DTOs.Requests;

public sealed class LoginRequest
{
    [Required] public string Username { get; set; } = string.Empty;
    [Required] public string Password { get; set; } = string.Empty;
}

public sealed class RegisterRequest
{
    [Required] public string FullName { get; set; } = string.Empty;
    [Required, MinLength(3), MaxLength(40)] public string Username { get; set; } = string.Empty;
    [Required, MinLength(6)] public string Password { get; set; } = string.Empty;
    [Required, Compare(nameof(Password))] public string ConfirmPassword { get; set; } = string.Empty;
    public string? Phone { get; set; }
    [EmailAddress] public string? Email { get; set; }
}

public sealed class CreateUserRequest
{
    [Required] public string FullName { get; set; } = string.Empty;
    [Required] public string Username { get; set; } = string.Empty;
    [Required, MinLength(6)] public string Password { get; set; } = string.Empty;
    public string? Phone { get; set; }
    [EmailAddress] public string? Email { get; set; }
    [Required, RegularExpression("ADMIN|USER")] public string Role { get; set; } = "USER";
}

public sealed class UpdateUserRequest
{
    [Required] public string FullName { get; set; } = string.Empty;
    public string? Phone { get; set; }
    [EmailAddress] public string? Email { get; set; }
    [Required, RegularExpression("ADMIN|USER")] public string Role { get; set; } = "USER";
    [Required, RegularExpression("ACTIVE|LOCKED|INACTIVE")] public string Status { get; set; } = "ACTIVE";
    [MinLength(6)] public string? Password { get; set; }
}
