using MongoDB.Bson.Serialization.Attributes;

namespace GroceryStore.Api.Models;

[BsonIgnoreExtraElements]
public sealed class ImportOrder : MongoDocument
{
    [BsonElement("importCode")] public string ImportCode { get; set; } = string.Empty;
    [BsonElement("supplier")] public SupplierSnapshot Supplier { get; set; } = new();
    [BsonElement("employee")] public EmployeeSnapshot Employee { get; set; } = new();
    [BsonElement("items")] public List<ImportOrderItem> Items { get; set; } = [];
    [BsonElement("totalAmount")] public decimal TotalAmount { get; set; }
    [BsonElement("note")] public string? Note { get; set; }
}

public sealed class SupplierSnapshot
{
    [BsonElement("id")] public string Id { get; set; } = string.Empty;
    [BsonElement("name")] public string Name { get; set; } = string.Empty;
}

public sealed class EmployeeSnapshot
{
    [BsonElement("id")] public string Id { get; set; } = string.Empty;
    [BsonElement("name")] public string Name { get; set; } = string.Empty;
}

public sealed class ImportOrderItem
{
    [BsonElement("productId")] public string ProductId { get; set; } = string.Empty;
    [BsonElement("productCode")] public string ProductCode { get; set; } = string.Empty;
    [BsonElement("productName")] public string ProductName { get; set; } = string.Empty;
    [BsonElement("quantity")] public int Quantity { get; set; }
    [BsonElement("purchasePrice")] public decimal PurchasePrice { get; set; }
    [BsonElement("subtotal")] public decimal Subtotal { get; set; }
}
