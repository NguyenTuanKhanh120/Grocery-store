using GroceryStore.Api.Settings;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Options;
using MongoDB.Bson;
using MongoDB.Driver;

namespace GroceryStore.Api.Controllers;

[ApiController, Route("api/database")]
public sealed class DatabaseController(IMongoClient client, IMongoDatabase database, IOptions<MongoDbSettings> options) : ControllerBase
{
    [AllowAnonymous]
    [HttpGet("ping")]
    public async Task<IActionResult> Ping()
    {
        if (string.IsNullOrWhiteSpace(options.Value.ConnectionString))
        {
            return StatusCode(StatusCodes.Status503ServiceUnavailable, new
            {
                success = false,
                message = "MongoDB Atlas chưa được cấu hình. Chạy setup-local.ps1 tại thư mục gốc rồi khởi động lại backend.",
                database = options.Value.DatabaseName
            });
        }

        await client.GetDatabase("admin").RunCommandAsync<BsonDocument>(new BsonDocument("ping", 1));
        return Ok(new { success = true, message = "Kết nối MongoDB Atlas thành công", database = options.Value.DatabaseName });
    }

    [Authorize(Roles = "ADMIN")]
    [HttpGet("collections")]
    public async Task<IActionResult> Collections() => Ok(await (await database.ListCollectionNamesAsync()).ToListAsync());
}
