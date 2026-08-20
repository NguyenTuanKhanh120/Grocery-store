using GroceryStore.Api.DTOs.Responses;
using GroceryStore.Api.Models;
using GroceryStore.Api.Repositories.Interfaces;
using GroceryStore.Api.Services.Interfaces;
using MongoDB.Bson;
using MongoDB.Driver;

namespace GroceryStore.Api.Services.Implementations;

public sealed class StatisticsService(
    IMongoRepository<Invoice> invoices,
    IMongoRepository<Product> products,
    IMongoRepository<Customer> customers,
    IMongoRepository<Supplier> suppliers) : IStatisticsService
{
    private static readonly TimeSpan StoreOffset = TimeSpan.FromHours(7);

    public async Task<DashboardResponse> GetDashboardAsync()
    {
        var todayStart = ToUtc(GetStoreToday());
        var todayInvoices = await invoices.GetAllAsync(x => x.CreatedAt >= todayStart);
        return new DashboardResponse(
            todayInvoices.Sum(x => x.TotalAmount),
            todayInvoices.Count,
            await products.CountAsync(),
            await products.CountAsync(x => x.Quantity > 0 && x.Quantity <= 10),
            await products.CountAsync(x => x.Quantity == 0),
            await customers.CountAsync(),
            await suppliers.CountAsync());
    }

    public async Task<List<RevenuePoint>> GetHourlyRevenueAsync()
    {
        var start = ToUtc(GetStoreToday());
        var raw = await AggregateRevenueAsync(start, "%H:00");
        var map = raw.ToDictionary(x => x.Label, x => x);
        return Enumerable.Range(0, 24)
            .Select(hour => $"{hour:00}:00")
            .Select(label => map.GetValueOrDefault(label, new RevenuePoint(label, 0, 0)))
            .ToList();
    }

    public async Task<List<RevenuePoint>> GetDailyRevenueAsync(int days = 7)
    {
        days = Math.Clamp(days, 1, 90);
        var startDate = GetStoreToday().AddDays(-(days - 1));
        var raw = await AggregateRevenueAsync(ToUtc(startDate), "%Y-%m-%d");
        var map = raw.ToDictionary(x => x.Label, x => x);
        return Enumerable.Range(0, days)
            .Select(offset => startDate.AddDays(offset).ToString("yyyy-MM-dd"))
            .Select(label => map.GetValueOrDefault(label, new RevenuePoint(label, 0, 0)))
            .ToList();
    }

    public async Task<List<RevenuePoint>> GetMonthlyRevenueAsync(int months = 12)
    {
        months = Math.Clamp(months, 1, 24);
        var today = GetStoreToday();
        var current = new DateTime(today.Year, today.Month, 1);
        var startMonth = current.AddMonths(-(months - 1));
        var raw = await AggregateRevenueAsync(ToUtc(startMonth), "%Y-%m");
        var map = raw.ToDictionary(x => x.Label, x => x);
        return Enumerable.Range(0, months)
            .Select(offset => startMonth.AddMonths(offset).ToString("yyyy-MM"))
            .Select(label => map.GetValueOrDefault(label, new RevenuePoint(label, 0, 0)))
            .ToList();
    }

    public async Task<List<BestSellingProduct>> GetBestSellingProductsAsync(int limit = 10)
    {
        limit = Math.Clamp(limit, 1, 50);
        var pipeline = new[]
        {
            new BsonDocument("$unwind", "$items"),
            new BsonDocument("$group", new BsonDocument
            {
                { "_id", "$items.productId" },
                { "productCode", new BsonDocument("$first", "$items.productCode") },
                { "productName", new BsonDocument("$first", "$items.productName") },
                { "quantitySold", new BsonDocument("$sum", "$items.quantity") },
                { "revenue", new BsonDocument("$sum", ToDecimal("$items.subtotal")) }
            }),
            new BsonDocument("$sort", new BsonDocument("quantitySold", -1)),
            new BsonDocument("$limit", limit)
        };
        var docs = await invoices.Collection.Aggregate<BsonDocument>(pipeline).ToListAsync();
        return docs.Select(doc => new BestSellingProduct(
            doc["_id"].AsString,
            doc["productCode"].AsString,
            doc["productName"].AsString,
            doc["quantitySold"].ToInt32(),
            doc["revenue"].ToDecimal())).ToList();
    }

    private async Task<List<RevenuePoint>> AggregateRevenueAsync(DateTime start, string format)
    {
        var pipeline = new[]
        {
            new BsonDocument("$match", new BsonDocument("createdAt", new BsonDocument("$gte", start))),
            new BsonDocument("$group", new BsonDocument
            {
                { "_id", new BsonDocument("$dateToString", new BsonDocument
                    {
                        { "format", format },
                        { "date", "$createdAt" },
                        { "timezone", "+07:00" }
                    }) },
                { "revenue", new BsonDocument("$sum", ToDecimal("$totalAmount")) },
                { "invoices", new BsonDocument("$sum", 1) }
            }),
            new BsonDocument("$sort", new BsonDocument("_id", 1))
        };
        var docs = await invoices.Collection.Aggregate<BsonDocument>(pipeline).ToListAsync();
        return docs.Select(doc => new RevenuePoint(
            doc["_id"].AsString,
            doc["revenue"].ToDecimal(),
            doc["invoices"].ToInt64())).ToList();
    }

    private static BsonDocument ToDecimal(string field) =>
        new("$convert", new BsonDocument
        {
            { "input", field },
            { "to", "decimal" },
            { "onError", 0 },
            { "onNull", 0 }
        });

    private static DateTime GetStoreToday() =>
        DateTimeOffset.UtcNow.ToOffset(StoreOffset).Date;

    private static DateTime ToUtc(DateTime storeDate) =>
        new DateTimeOffset(DateTime.SpecifyKind(storeDate, DateTimeKind.Unspecified), StoreOffset).UtcDateTime;
}
