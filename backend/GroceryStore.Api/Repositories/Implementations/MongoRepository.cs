using System.Linq.Expressions;
using GroceryStore.Api.Models;
using GroceryStore.Api.Repositories.Interfaces;
using MongoDB.Bson;
using MongoDB.Driver;

namespace GroceryStore.Api.Repositories.Implementations;

public sealed class MongoRepository<T> : IMongoRepository<T> where T : MongoDocument
{
    public IMongoCollection<T> Collection { get; }

    public MongoRepository(IMongoDatabase database)
    {
        Collection = database.GetCollection<T>(CollectionNames.For<T>());
    }

    public Task<List<T>> GetAllAsync(Expression<Func<T, bool>>? filter = null) =>
        filter is null
            ? Collection.Find(Builders<T>.Filter.Empty).ToListAsync()
            : Collection.Find(filter).ToListAsync();

    public async Task<T?> GetByIdAsync(string id)
    {
        if (!ObjectId.TryParse(id, out _)) return null;
        return await Collection.Find(x => x.Id == id).FirstOrDefaultAsync();
    }

    public async Task<T?> FirstOrDefaultAsync(Expression<Func<T, bool>> filter) =>
        await Collection.Find(filter).FirstOrDefaultAsync();

    public Task<long> CountAsync(Expression<Func<T, bool>>? filter = null) =>
        filter is null ? Collection.CountDocumentsAsync(Builders<T>.Filter.Empty) : Collection.CountDocumentsAsync(filter);

    public Task<List<T>> GetPagedAsync(
        Expression<Func<T, bool>>? filter,
        SortDefinition<T>? sort,
        int skip,
        int take)
    {
        var query = filter is null ? Collection.Find(Builders<T>.Filter.Empty) : Collection.Find(filter);
        if (sort is not null) query = query.Sort(sort);
        return query.Skip(Math.Max(0, skip)).Limit(Math.Clamp(take, 1, 100)).ToListAsync();
    }

    public Task InsertAsync(T document, IClientSessionHandle? session = null) =>
        session is null ? Collection.InsertOneAsync(document) : Collection.InsertOneAsync(session, document);

    public Task ReplaceAsync(T document, IClientSessionHandle? session = null) =>
        session is null
            ? Collection.ReplaceOneAsync(x => x.Id == document.Id, document)
            : Collection.ReplaceOneAsync(session, x => x.Id == document.Id, document);

    public Task DeleteAsync(string id, IClientSessionHandle? session = null) =>
        session is null
            ? Collection.DeleteOneAsync(x => x.Id == id)
            : Collection.DeleteOneAsync(session, x => x.Id == id);
}

internal static class CollectionNames
{
    public static string For<T>() => typeof(T).Name switch
    {
        nameof(User) => "users",
        nameof(Category) => "categories",
        nameof(Product) => "products",
        nameof(Supplier) => "suppliers",
        nameof(Customer) => "customers",
        nameof(ImportOrder) => "importOrders",
        nameof(Invoice) => "invoices",
        nameof(InventoryTransaction) => "inventoryTransactions",
        _ => throw new InvalidOperationException($"Collection chưa được cấu hình cho {typeof(T).Name}")
    };
}
