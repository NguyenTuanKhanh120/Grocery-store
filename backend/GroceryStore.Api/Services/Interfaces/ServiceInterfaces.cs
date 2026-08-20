using System.Security.Claims;
using GroceryStore.Api.DTOs.Requests;
using GroceryStore.Api.DTOs.Responses;
using GroceryStore.Api.Models;

namespace GroceryStore.Api.Services.Interfaces;

public interface IAuthService
{
    Task<LoginResponse> LoginAsync(LoginRequest request);
    Task<LoginResponse> RegisterAsync(RegisterRequest request);
    Task<UserResponse> GetCurrentUserAsync(ClaimsPrincipal principal);
}

public interface IUserService
{
    Task<List<UserResponse>> GetAllAsync(string? keyword);
    Task<UserResponse> GetByIdAsync(string id);
    Task<UserResponse> CreateAsync(CreateUserRequest request);
    Task<UserResponse> UpdateAsync(string id, UpdateUserRequest request, ClaimsPrincipal actor);
    Task DeleteAsync(string id, ClaimsPrincipal actor);
}

public interface ICategoryService
{
    Task<List<Category>> GetAllAsync();
    Task<Category> GetByIdAsync(string id);
    Task<Category> CreateAsync(CreateCategoryRequest request);
    Task<Category> UpdateAsync(string id, CreateCategoryRequest request);
    Task DeleteAsync(string id);
}

public interface IProductService
{
    Task<PagedResponse<Product>> GetAsync(string? keyword, string? categoryId, string? status, int page, int pageSize);
    Task<Product> GetByIdAsync(string id);
    Task<Product> CreateAsync(CreateProductRequest request);
    Task<Product> UpdateAsync(string id, UpdateProductRequest request);
    Task DeleteAsync(string id);
    Task<List<Product>> GetLowStockAsync();
    Task<List<Product>> GetOutOfStockAsync();
}

public interface ISupplierService
{
    Task<List<Supplier>> GetAllAsync(string? keyword);
    Task<Supplier> GetByIdAsync(string id);
    Task<Supplier> CreateAsync(CreateSupplierRequest request);
    Task<Supplier> UpdateAsync(string id, CreateSupplierRequest request);
    Task DeleteAsync(string id);
    Task<List<ImportOrder>> GetImportHistoryAsync(string id);
}

public interface ICustomerService
{
    Task<List<Customer>> GetAllAsync(string? keyword);
    Task<Customer> GetByIdAsync(string id);
    Task<Customer> CreateAsync(CreateCustomerRequest request);
    Task<Customer> UpdateAsync(string id, CreateCustomerRequest request);
    Task DeleteAsync(string id);
    Task<List<Invoice>> GetInvoicesAsync(string id);
}

public interface IImportOrderService
{
    Task<List<ImportOrder>> GetAllAsync();
    Task<ImportOrder> GetByIdAsync(string id);
    Task<ImportOrder> CreateAsync(CreateImportOrderRequest request, ClaimsPrincipal principal);
}

public interface IInvoiceService
{
    Task<List<Invoice>> GetAllAsync(ClaimsPrincipal principal);
    Task<Invoice> GetByIdAsync(string id, ClaimsPrincipal principal);
    Task<Invoice> CreateAsync(CreateInvoiceRequest request, ClaimsPrincipal principal);
}

public interface IInventoryService
{
    Task<List<Product>> GetInventoryAsync();
    Task<List<InventoryTransaction>> GetTransactionsAsync(string? productId, string? type);
}

public interface IStatisticsService
{
    Task<DashboardResponse> GetDashboardAsync();
    Task<List<RevenuePoint>> GetHourlyRevenueAsync();
    Task<List<RevenuePoint>> GetDailyRevenueAsync(int days = 7);
    Task<List<RevenuePoint>> GetMonthlyRevenueAsync(int months = 12);
    Task<List<BestSellingProduct>> GetBestSellingProductsAsync(int limit = 10);
}
