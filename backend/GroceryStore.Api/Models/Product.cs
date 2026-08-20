using MongoDB.Bson.Serialization.Attributes;

namespace GroceryStore.Api.Models;

[BsonIgnoreExtraElements]
public sealed class Product : MongoDocument
{
    [BsonElement("code")] public string Code { get; set; } = string.Empty;
    [BsonElement("name")] public string Name { get; set; } = string.Empty;
    [BsonElement("categoryId")] public string CategoryId { get; set; } = string.Empty;
    [BsonElement("purchasePrice")] public decimal PurchasePrice { get; set; }
    [BsonElement("sellingPrice")] public decimal SellingPrice { get; set; }
    [BsonElement("quantity")] public int Quantity { get; set; }
    [BsonElement("unit")] public string Unit { get; set; } = "Cái";
    [BsonElement("barcode"), BsonIgnoreIfNull] public string? Barcode { get; set; }
    [BsonElement("imageUrl"), BsonIgnoreIfNull] public string? ImageUrl { get; set; }
    [BsonElement("description")] public string? Description { get; set; }
    [BsonElement("status")] public string Status { get; set; } = AppStatuses.Active;
    [BsonElement("updatedAt")] public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
