namespace GroceryStore.Api.Settings;

public sealed class JwtSettings
{
    public string Key { get; set; } = string.Empty;
    public string Issuer { get; set; } = "GroceryStore.Api";
    public string Audience { get; set; } = "GroceryStore.Frontend";
    public int ExpiryMinutes { get; set; } = 480;
}
