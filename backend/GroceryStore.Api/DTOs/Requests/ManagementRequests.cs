using System.ComponentModel.DataAnnotations;

namespace GroceryStore.Api.DTOs.Requests;

public sealed class CreateCategoryRequest
{
    [Required] public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string Status { get; set; } = "ACTIVE";
}

public class CreateProductRequest
{
    [Required] public string Code { get; set; } = string.Empty;
    [Required] public string Name { get; set; } = string.Empty;
    [Required] public string CategoryId { get; set; } = string.Empty;
    [Range(0, double.MaxValue)] public decimal PurchasePrice { get; set; }
    [Range(0.01, double.MaxValue)] public decimal SellingPrice { get; set; }
    [Range(0, int.MaxValue)] public int Quantity { get; set; }
    [Required] public string Unit { get; set; } = "Cái";
    public string? Barcode { get; set; }
    public string? ImageUrl { get; set; }
    public string? Description { get; set; }
    public string Status { get; set; } = "ACTIVE";
}

public sealed class UpdateProductRequest : CreateProductRequest;

public sealed class CreateSupplierRequest
{
    [Required] public string Name { get; set; } = string.Empty;
    public string? Phone { get; set; }
    [EmailAddress] public string? Email { get; set; }
    public string? Address { get; set; }
    public string Status { get; set; } = "ACTIVE";
}

public sealed class CreateCustomerRequest
{
    [Required] public string Name { get; set; } = string.Empty;
    [Required] public string Phone { get; set; } = string.Empty;
    [EmailAddress] public string? Email { get; set; }
    public string? Address { get; set; }
    public string Status { get; set; } = "ACTIVE";
}
