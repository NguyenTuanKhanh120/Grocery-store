using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace GroceryStore.Api.Models;

public abstract class MongoDocument
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string Id { get; set; } = ObjectId.GenerateNewId().ToString();

    [BsonElement("createdAt")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

public static class AppRoles
{
    public const string Admin = "ADMIN";
    public const string User = "USER";
    public const string LegacyEmployee = "EMPLOYEE";
}

public static class AppStatuses
{
    public const string Active = "ACTIVE";
    public const string Locked = "LOCKED";
    public const string Inactive = "INACTIVE";
}
