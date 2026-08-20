using System.ComponentModel.DataAnnotations;

namespace GroceryStore.Api.DTOs.Requests;

public sealed class CreateImportOrderRequest
{
    [Required] public string SupplierId { get; set; } = string.Empty;
    [MinLength(1)] public List<ImportItemRequest> Items { get; set; } = [];
    public string? Note { get; set; }
}

public sealed class ImportItemRequest
{
    [Required] public string ProductId { get; set; } = string.Empty;
    [Range(1, int.MaxValue)] public int Quantity { get; set; }
}

public sealed class CreateInvoiceRequest
{
    public string? CustomerId { get; set; }
    [Required, RegularExpression("CASH|BANK_TRANSFER")] public string PaymentMethod { get; set; } = "CASH";
    [MinLength(1)] public List<InvoiceItemRequest> Items { get; set; } = [];
}

public sealed class InvoiceItemRequest
{
    [Required] public string ProductId { get; set; } = string.Empty;
    [Range(1, int.MaxValue)] public int Quantity { get; set; }
}
