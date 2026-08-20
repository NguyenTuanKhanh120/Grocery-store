using MongoDB.Bson.Serialization.Attributes;

namespace GroceryStore.Api.Models;

[BsonIgnoreExtraElements]
public sealed class User : MongoDocument
{
    [BsonElement("fullName")] public string FullName { get; set; } = string.Empty;
    [BsonElement("username")] public string Username { get; set; } = string.Empty;
    [BsonElement("passwordHash")] public string PasswordHash { get; set; } = string.Empty;
    [BsonElement("phone")] public string? Phone { get; set; }
    [BsonElement("email")] public string? Email { get; set; }
    [BsonElement("role")] public string Role { get; set; } = AppRoles.User;
    [BsonElement("status")] public string Status { get; set; } = AppStatuses.Active;
}
