using GroceryStore.Api.Models;

namespace GroceryStore.Api.DTOs.Responses;

public sealed record LoginResponse(string Token, UserResponse User);

public sealed record UserResponse(
    string Id, string FullName, string Username, string? Phone, string? Email,
    string Role, string Status, DateTime CreatedAt)
{
    public static UserResponse From(User user) => new(
        user.Id, user.FullName, user.Username, user.Phone, user.Email,
        user.Role, user.Status, user.CreatedAt);
}

public sealed record PagedResponse<T>(IReadOnlyList<T> Items, int Page, int PageSize, long Total)
{
    public int TotalPages => (int)Math.Ceiling(Total / (double)PageSize);
}

public sealed record DashboardResponse(
    decimal RevenueToday,
    long InvoicesToday,
    long TotalProducts,
    long LowStockProducts,
    long OutOfStockProducts,
    long TotalCustomers,
    long TotalSuppliers);

public sealed record RevenuePoint(string Label, decimal Revenue, long Invoices);
public sealed record BestSellingProduct(string ProductId, string ProductCode, string ProductName, int QuantitySold, decimal Revenue);
