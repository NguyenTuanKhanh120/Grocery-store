using System.Security.Claims;
using GroceryStore.Api.Exceptions;

namespace GroceryStore.Api.Helpers;

public static class ClaimsExtensions
{
    public static string UserId(this ClaimsPrincipal principal) =>
        principal.FindFirstValue(ClaimTypes.NameIdentifier)
        ?? throw AppException.Unauthorized("Phiên đăng nhập không hợp lệ");

    public static string FullName(this ClaimsPrincipal principal) =>
        principal.FindFirstValue(ClaimTypes.Name) ?? "Nhân viên";

    public static string RoleName(this ClaimsPrincipal principal) =>
        principal.FindFirstValue(ClaimTypes.Role) ?? string.Empty;
}
