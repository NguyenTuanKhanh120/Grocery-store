using MongoDB.Bson.Serialization.Attributes;

namespace GroceryStore.Api.Models;

[BsonIgnoreExtraElements]
public sealed class Invoice : MongoDocument
{
    [BsonElement("invoiceCode")] public string InvoiceCode { get; set; } = string.Empty;
    [BsonElement("customer")] public CustomerSnapshot? Customer { get; set; }
    [BsonElement("employee")] public EmployeeSnapshot Employee { get; set; } = new();
    [BsonElement("items")] public List<InvoiceItem> Items { get; set; } = [];
    [BsonElement("totalAmount")] public decimal TotalAmount { get; set; }
    [BsonElement("paymentMethod")] public string PaymentMethod { get; set; } = "CASH";
}

public sealed class CustomerSnapshot
{
    [BsonElement("id")] public string Id { get; set; } = string.Empty;
    [BsonElement("name")] public string Name { get; set; } = string.Empty;
    [BsonElement("phone")] public string Phone { get; set; } = string.Empty;
}

public sealed class InvoiceItem
{
    [BsonElement("productId")] public string ProductId { get; set; } = string.Empty;
    [BsonElement("productCode")] public string ProductCode { get; set; } = string.Empty;
    [BsonElement("productName")] public string ProductName { get; set; } = string.Empty;
    [BsonElement("quantity")] public int Quantity { get; set; }
    [BsonElement("price")] public decimal Price { get; set; }
    [BsonElement("subtotal")] public decimal Subtotal { get; set; }
}
