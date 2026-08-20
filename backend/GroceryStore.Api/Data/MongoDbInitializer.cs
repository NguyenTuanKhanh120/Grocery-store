using GroceryStore.Api.Models;
using GroceryStore.Api.Repositories.Interfaces;
using GroceryStore.Api.Settings;
using Microsoft.Extensions.Options;
using MongoDB.Bson;
using MongoDB.Driver;

namespace GroceryStore.Api.Data;

public sealed class MongoDbInitializer(
    IMongoClient client,
    IMongoRepository<User> users,
    IMongoRepository<Category> categories,
    IMongoRepository<Product> products,
    IMongoRepository<Customer> customers,
    IMongoRepository<Invoice> invoices,
    IMongoRepository<ImportOrder> imports,
    IConfiguration configuration,
    IOptions<MongoDbSettings> options,
    ILogger<MongoDbInitializer> logger)
{
    public async Task InitializeAsync()
    {
        if (string.IsNullOrWhiteSpace(options.Value.ConnectionString))
        {
            logger.LogWarning("MongoDb:ConnectionString is empty. Run setup-local.ps1 from the project root, then restart the backend.");
            return;
        }

        await client.GetDatabase("admin").RunCommandAsync<BsonDocument>(new BsonDocument("ping", 1));
        await users.Collection.UpdateManyAsync(
            x => x.Role == AppRoles.LegacyEmployee,
            Builders<User>.Update.Set(x => x.Role, AppRoles.User));
        await products.Collection.UpdateManyAsync(
            Builders<Product>.Filter.Or(
                Builders<Product>.Filter.Eq(x => x.Barcode, null),
                Builders<Product>.Filter.Eq(x => x.Barcode, string.Empty)),
            Builders<Product>.Update.Unset(x => x.Barcode));
        await CreateIndexesAsync();
        await SeedAsync();
        logger.LogInformation("MongoDB database {Database} initialized", options.Value.DatabaseName);
    }

    private async Task CreateIndexesAsync()
    {
        await users.Collection.Indexes.CreateOneAsync(new CreateIndexModel<User>(
            Builders<User>.IndexKeys.Ascending(x => x.Username), new CreateIndexOptions { Unique = true, Name = "ux_users_username" }));
        await products.Collection.Indexes.CreateManyAsync(new[]
        {
            new CreateIndexModel<Product>(Builders<Product>.IndexKeys.Ascending(x => x.Code), new CreateIndexOptions { Unique = true, Name = "ux_products_code" }),
            new CreateIndexModel<Product>(Builders<Product>.IndexKeys.Ascending(x => x.Barcode), new CreateIndexOptions { Unique = true, Sparse = true, Name = "ux_products_barcode" }),
            new CreateIndexModel<Product>(Builders<Product>.IndexKeys.Ascending(x => x.Name), new CreateIndexOptions { Name = "ix_products_name" }),
            new CreateIndexModel<Product>(Builders<Product>.IndexKeys.Ascending(x => x.CategoryId), new CreateIndexOptions { Name = "ix_products_category" })
        });
        await customers.Collection.Indexes.CreateOneAsync(new CreateIndexModel<Customer>(
            Builders<Customer>.IndexKeys.Ascending(x => x.Phone), new CreateIndexOptions { Unique = true, Name = "ux_customers_phone" }));
        await invoices.Collection.Indexes.CreateOneAsync(new CreateIndexModel<Invoice>(
            Builders<Invoice>.IndexKeys.Ascending(x => x.InvoiceCode), new CreateIndexOptions { Unique = true, Name = "ux_invoices_code" }));
        await imports.Collection.Indexes.CreateOneAsync(new CreateIndexModel<ImportOrder>(
            Builders<ImportOrder>.IndexKeys.Ascending(x => x.ImportCode), new CreateIndexOptions { Unique = true, Name = "ux_imports_code" }));
    }

    private async Task SeedAsync()
    {
        if (await categories.CountAsync() == 0)
        {
            var names = new[] { "Nước giải khát", "Mì ăn liền", "Bánh kẹo", "Sữa", "Gia vị" };
            foreach (var name in names)
                await categories.InsertAsync(new Category { Name = name, Description = $"Danh mục {name.ToLowerInvariant()}" });
        }

        if (await products.CountAsync() == 0)
        {
            var allCategories = await categories.GetAllAsync();
            var drink = allCategories.First(x => x.Name == "Nước giải khát");
            var noodle = allCategories.First(x => x.Name == "Mì ăn liền");
            await products.InsertAsync(new Product { Code = "SP001", Name = "Coca Cola 330ml", CategoryId = drink.Id, PurchasePrice = 7000, SellingPrice = 10000, Quantity = 50, Unit = "Lon", Barcode = "8934588012228" });
            await products.InsertAsync(new Product { Code = "SP002", Name = "Pepsi 330ml", CategoryId = drink.Id, PurchasePrice = 7000, SellingPrice = 10000, Quantity = 42, Unit = "Lon", Barcode = "8934588022227" });
            await products.InsertAsync(new Product { Code = "SP003", Name = "Mì Hảo Hảo", CategoryId = noodle.Id, PurchasePrice = 3000, SellingPrice = 4000, Quantity = 80, Unit = "Gói", Barcode = "8934563138164" });
        }

        if (await users.CountAsync() == 0)
        {
            var section = configuration.GetSection("SeedAdmin");
            await users.InsertAsync(new User
            {
                FullName = section["FullName"] ?? "Quản trị viên",
                Username = (section["Username"] ?? "admin").ToLowerInvariant(),
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(section["Password"] ?? "Admin@123"),
                Role = AppRoles.Admin,
                Status = AppStatuses.Active,
                Email = "admin@grocerystore.local"
            });
        }
    }
}
