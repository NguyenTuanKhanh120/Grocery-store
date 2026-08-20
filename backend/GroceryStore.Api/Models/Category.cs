using MongoDB.Bson.Serialization.Attributes;

namespace GroceryStore.Api.Models;

[BsonIgnoreExtraElements]
public sealed class Category : MongoDocument
{
    [BsonElement("name")] public string Name { get; set; } = string.Empty;
    [BsonElement("description")] public string? Description { get; set; }
    [BsonElement("status")] public string Status { get; set; } = AppStatuses.Active;
}
