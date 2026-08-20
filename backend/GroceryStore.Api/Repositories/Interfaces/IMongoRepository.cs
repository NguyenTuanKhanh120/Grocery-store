using System.Linq.Expressions;
using GroceryStore.Api.Models;
using MongoDB.Driver;

namespace GroceryStore.Api.Repositories.Interfaces;

public interface IMongoRepository<T> where T : MongoDocument
{
    IMongoCollection<T> Collection { get; }
    Task<List<T>> GetAllAsync(Expression<Func<T, bool>>? filter = null);
    Task<T?> GetByIdAsync(string id);
    Task<T?> FirstOrDefaultAsync(Expression<Func<T, bool>> filter);
    Task<long> CountAsync(Expression<Func<T, bool>>? filter = null);
    Task<List<T>> GetPagedAsync(Expression<Func<T, bool>>? filter, SortDefinition<T>? sort, int skip, int take);
    Task InsertAsync(T document, IClientSessionHandle? session = null);
    Task ReplaceAsync(T document, IClientSessionHandle? session = null);
    Task DeleteAsync(string id, IClientSessionHandle? session = null);
}
