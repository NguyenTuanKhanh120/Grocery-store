using System.Security.Claims;
using GroceryStore.Api.DTOs.Requests;
using GroceryStore.Api.DTOs.Responses;
using GroceryStore.Api.Exceptions;
using GroceryStore.Api.Helpers;
using GroceryStore.Api.Models;
using GroceryStore.Api.Repositories.Interfaces;
using GroceryStore.Api.Services.Interfaces;
using MongoDB.Bson;
using MongoDB.Driver;

namespace GroceryStore.Api.Services.Implementations;

public sealed class UserService(IMongoRepository<User> users) : IUserService
{
    public async Task<List<UserResponse>> GetAllAsync(string? keyword)
    {
        var list = await users.GetAllAsync();
        if (!string.IsNullOrWhiteSpace(keyword))
        {
            var term = keyword.Trim();
            list = list.Where(x => x.FullName.Contains(term, StringComparison.OrdinalIgnoreCase)
                || x.Username.Contains(term, StringComparison.OrdinalIgnoreCase)
                || (x.Phone?.Contains(term, StringComparison.OrdinalIgnoreCase) ?? false)).ToList();
        }
        return list.OrderByDescending(x => x.CreatedAt).Select(UserResponse.From).ToList();
    }

    public async Task<UserResponse> GetByIdAsync(string id) =>
        UserResponse.From(await users.GetByIdAsync(id) ?? throw AppException.NotFound("nhân viên"));

    public async Task<UserResponse> CreateAsync(CreateUserRequest request)
    {
        var username = request.Username.Trim().ToLowerInvariant();
        if (await users.FirstOrDefaultAsync(x => x.Username == username) is not null)
            throw AppException.Conflict("Tên đăng nhập đã tồn tại");
        var user = new User
        {
            FullName = request.FullName.Trim(),
            Username = username,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password),
            Phone = request.Phone?.Trim(),
            Email = request.Email?.Trim(),
            Role = request.Role,
            Status = AppStatuses.Active
        };
        await users.InsertAsync(user);
        return UserResponse.From(user);
    }

    public async Task<UserResponse> UpdateAsync(string id, UpdateUserRequest request, ClaimsPrincipal actor)
    {
        var user = await users.GetByIdAsync(id) ?? throw AppException.NotFound("nhân viên");
        if (actor.UserId() == id && request.Status != AppStatuses.Active)
            throw AppException.BadRequest("Không thể tự khóa tài khoản đang đăng nhập");
        user.FullName = request.FullName.Trim();
        user.Phone = request.Phone?.Trim();
        user.Email = request.Email?.Trim();
        user.Role = request.Role;
        user.Status = request.Status;
        if (!string.IsNullOrWhiteSpace(request.Password))
            user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password);
        await users.ReplaceAsync(user);
        return UserResponse.From(user);
    }

    public async Task DeleteAsync(string id, ClaimsPrincipal actor)
    {
        if (actor.UserId() == id) throw AppException.BadRequest("Không thể tự khóa tài khoản đang đăng nhập");
        var user = await users.GetByIdAsync(id) ?? throw AppException.NotFound("nhân viên");
        user.Status = user.Status == AppStatuses.Locked ? AppStatuses.Active : AppStatuses.Locked;
        await users.ReplaceAsync(user);
    }
}

public sealed class CategoryService(IMongoRepository<Category> categories) : ICategoryService
{
    public async Task<List<Category>> GetAllAsync() => (await categories.GetAllAsync()).OrderBy(x => x.Name).ToList();
    public async Task<Category> GetByIdAsync(string id) => await categories.GetByIdAsync(id) ?? throw AppException.NotFound("danh mục");
    public async Task<Category> CreateAsync(CreateCategoryRequest request)
    {
        if (await categories.FirstOrDefaultAsync(x => x.Name == request.Name.Trim()) is not null)
            throw AppException.Conflict("Tên danh mục đã tồn tại");
        var category = new Category { Name = request.Name.Trim(), Description = request.Description?.Trim(), Status = request.Status };
        await categories.InsertAsync(category);
        return category;
    }
    public async Task<Category> UpdateAsync(string id, CreateCategoryRequest request)
    {
        var category = await GetByIdAsync(id);
        category.Name = request.Name.Trim();
        category.Description = request.Description?.Trim();
        category.Status = request.Status;
        await categories.ReplaceAsync(category);
        return category;
    }
    public Task DeleteAsync(string id) => categories.DeleteAsync(id);
}

public sealed class ProductService(
    IMongoRepository<Product> products,
    IMongoRepository<Category> categories) : IProductService
{
    public async Task<PagedResponse<Product>> GetAsync(string? keyword, string? categoryId, string? status, int page, int pageSize)
    {
        page = Math.Max(1, page);
        pageSize = Math.Clamp(pageSize, 1, 100);
        var builder = Builders<Product>.Filter;
        var filter = builder.Empty;
        if (!string.IsNullOrWhiteSpace(keyword))
        {
            var escaped = new BsonRegularExpression(System.Text.RegularExpressions.Regex.Escape(keyword.Trim()), "i");
            filter &= builder.Or(builder.Regex(x => x.Name, escaped), builder.Regex(x => x.Code, escaped), builder.Regex(x => x.Barcode, escaped));
        }
        if (!string.IsNullOrWhiteSpace(categoryId)) filter &= builder.Eq(x => x.CategoryId, categoryId);
        if (!string.IsNullOrWhiteSpace(status)) filter &= builder.Eq(x => x.Status, status);
        var total = await products.Collection.CountDocumentsAsync(filter);
        var items = await products.Collection.Find(filter)
            .SortByDescending(x => x.UpdatedAt)
            .Skip((page - 1) * pageSize)
            .Limit(pageSize)
            .ToListAsync();
        return new PagedResponse<Product>(items, page, pageSize, total);
    }

    public async Task<Product> GetByIdAsync(string id) => await products.GetByIdAsync(id) ?? throw AppException.NotFound("sản phẩm");

    public async Task<Product> CreateAsync(CreateProductRequest request)
    {
        await ValidateAsync(request);
        var product = Map(request, new Product());
        await products.InsertAsync(product);
        return product;
    }

    public async Task<Product> UpdateAsync(string id, UpdateProductRequest request)
    {
        var product = await GetByIdAsync(id);
        await ValidateAsync(request, id);
        Map(request, product);
        await products.ReplaceAsync(product);
        return product;
    }

    public async Task DeleteAsync(string id)
    {
        _ = await GetByIdAsync(id);
        await products.DeleteAsync(id);
    }

    public Task<List<Product>> GetLowStockAsync() => products.GetAllAsync(x => x.Quantity > 0 && x.Quantity <= 10);
    public Task<List<Product>> GetOutOfStockAsync() => products.GetAllAsync(x => x.Quantity == 0);

    private async Task ValidateAsync(CreateProductRequest request, string? currentId = null)
    {
        if (await categories.GetByIdAsync(request.CategoryId) is null) throw AppException.NotFound("danh mục");
        var sameCode = await products.FirstOrDefaultAsync(x => x.Code == request.Code.Trim().ToUpperInvariant());
        if (sameCode is not null && sameCode.Id != currentId) throw AppException.Conflict("Mã sản phẩm đã tồn tại");
        if (!string.IsNullOrWhiteSpace(request.Barcode))
        {
            var sameBarcode = await products.FirstOrDefaultAsync(x => x.Barcode == request.Barcode.Trim());
            if (sameBarcode is not null && sameBarcode.Id != currentId) throw AppException.Conflict("Mã vạch đã tồn tại");
        }
    }

    private static Product Map(CreateProductRequest request, Product product)
    {
        product.Code = request.Code.Trim().ToUpperInvariant();
        product.Name = request.Name.Trim();
        product.CategoryId = request.CategoryId;
        product.PurchasePrice = request.PurchasePrice;
        product.SellingPrice = request.SellingPrice;
        product.Quantity = request.Quantity;
        product.Unit = request.Unit.Trim();
        product.Barcode = string.IsNullOrWhiteSpace(request.Barcode) ? null : request.Barcode.Trim();
        product.ImageUrl = string.IsNullOrWhiteSpace(request.ImageUrl) ? null : request.ImageUrl.Trim();
        product.Description = request.Description?.Trim();
        product.Status = request.Status;
        product.UpdatedAt = DateTime.UtcNow;
        return product;
    }
}

public sealed class SupplierService(
    IMongoRepository<Supplier> suppliers,
    IMongoRepository<ImportOrder> imports) : ISupplierService
{
    public async Task<List<Supplier>> GetAllAsync(string? keyword)
    {
        var items = await suppliers.GetAllAsync();
        if (!string.IsNullOrWhiteSpace(keyword))
            items = items.Where(x => x.Name.Contains(keyword, StringComparison.OrdinalIgnoreCase)
                || (x.Phone?.Contains(keyword, StringComparison.OrdinalIgnoreCase) ?? false)).ToList();
        return items.OrderBy(x => x.Name).ToList();
    }
    public async Task<Supplier> GetByIdAsync(string id) => await suppliers.GetByIdAsync(id) ?? throw AppException.NotFound("nhà cung cấp");
    public async Task<Supplier> CreateAsync(CreateSupplierRequest request)
    {
        var supplier = Map(request, new Supplier());
        await suppliers.InsertAsync(supplier);
        return supplier;
    }
    public async Task<Supplier> UpdateAsync(string id, CreateSupplierRequest request)
    {
        var supplier = await GetByIdAsync(id);
        Map(request, supplier);
        await suppliers.ReplaceAsync(supplier);
        return supplier;
    }
    public Task DeleteAsync(string id) => suppliers.DeleteAsync(id);
    public Task<List<ImportOrder>> GetImportHistoryAsync(string id) => imports.GetAllAsync(x => x.Supplier.Id == id);
    private static Supplier Map(CreateSupplierRequest request, Supplier supplier)
    {
        supplier.Name = request.Name.Trim(); supplier.Phone = request.Phone?.Trim(); supplier.Email = request.Email?.Trim();
        supplier.Address = request.Address?.Trim(); supplier.Status = request.Status; return supplier;
    }
}

public sealed class CustomerService(
    IMongoRepository<Customer> customers,
    IMongoRepository<Invoice> invoices) : ICustomerService
{
    public async Task<List<Customer>> GetAllAsync(string? keyword)
    {
        var items = await customers.GetAllAsync();
        if (!string.IsNullOrWhiteSpace(keyword))
            items = items.Where(x => x.Name.Contains(keyword, StringComparison.OrdinalIgnoreCase)
                || x.Phone.Contains(keyword, StringComparison.OrdinalIgnoreCase)).ToList();
        return items.OrderByDescending(x => x.TotalSpent).ToList();
    }
    public async Task<Customer> GetByIdAsync(string id) => await customers.GetByIdAsync(id) ?? throw AppException.NotFound("khách hàng");
    public async Task<Customer> CreateAsync(CreateCustomerRequest request)
    {
        if (await customers.FirstOrDefaultAsync(x => x.Phone == request.Phone.Trim()) is not null)
            throw AppException.Conflict("Số điện thoại đã tồn tại");
        var customer = Map(request, new Customer());
        await customers.InsertAsync(customer);
        return customer;
    }
    public async Task<Customer> UpdateAsync(string id, CreateCustomerRequest request)
    {
        var customer = await GetByIdAsync(id);
        var samePhone = await customers.FirstOrDefaultAsync(x => x.Phone == request.Phone.Trim());
        if (samePhone is not null && samePhone.Id != id) throw AppException.Conflict("Số điện thoại đã tồn tại");
        Map(request, customer);
        await customers.ReplaceAsync(customer);
        return customer;
    }
    public Task DeleteAsync(string id) => customers.DeleteAsync(id);
    public Task<List<Invoice>> GetInvoicesAsync(string id) => invoices.GetAllAsync(x => x.Customer != null && x.Customer.Id == id);
    private static Customer Map(CreateCustomerRequest request, Customer customer)
    {
        customer.Name = request.Name.Trim(); customer.Phone = request.Phone.Trim(); customer.Email = request.Email?.Trim();
        customer.Address = request.Address?.Trim(); customer.Status = request.Status; return customer;
    }
}
