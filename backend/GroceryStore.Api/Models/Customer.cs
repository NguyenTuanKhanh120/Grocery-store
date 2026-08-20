using MongoDB.Bson.Serialization.Attributes;

namespace GroceryStore.Api.Models;

[BsonIgnoreExtraElements]
public sealed class Customer : MongoDocument
{
    [BsonElement("name")] public string Name { get; set; } = string.Empty;
    [BsonElement("phone")] public string Phone { get; set; } = string.Empty;
    [BsonElement("email")] public string? Email { get; set; }
    [BsonElement("address")] public string? Address { get; set; }
    [BsonElement("points")] public int Points { get; set; }
    [BsonElement("totalSpent")] public decimal TotalSpent { get; set; }
    [BsonElement("status")] public string Status { get; set; } = AppStatuses.Active;
}
