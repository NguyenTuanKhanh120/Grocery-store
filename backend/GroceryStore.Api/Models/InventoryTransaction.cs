using MongoDB.Bson.Serialization.Attributes;

namespace GroceryStore.Api.Models;

[BsonIgnoreExtraElements]
public sealed class InventoryTransaction : MongoDocument
{
    [BsonElement("productId")] public string ProductId { get; set; } = string.Empty;
    [BsonElement("productCode")] public string ProductCode { get; set; } = string.Empty;
    [BsonElement("productName")] public string ProductName { get; set; } = string.Empty;
    [BsonElement("type")] public string Type { get; set; } = string.Empty;
    [BsonElement("quantity")] public int Quantity { get; set; }
    [BsonElement("quantityBefore")] public int QuantityBefore { get; set; }
    [BsonElement("quantityAfter")] public int QuantityAfter { get; set; }
    [BsonElement("referenceCode")] public string ReferenceCode { get; set; } = string.Empty;
}
