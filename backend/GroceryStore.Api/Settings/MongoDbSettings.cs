namespace GroceryStore.Api.Settings;

public sealed class MongoDbSettings
{
    public string ConnectionString { get; set; } = string.Empty;
    public string DatabaseName { get; set; } = "GroceryStoreDb";
}
