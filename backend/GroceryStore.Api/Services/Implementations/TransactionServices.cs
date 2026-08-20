using System.Security.Claims;
using GroceryStore.Api.DTOs.Requests;
using GroceryStore.Api.Exceptions;
using GroceryStore.Api.Helpers;
using GroceryStore.Api.Models;
using GroceryStore.Api.Repositories.Interfaces;
using GroceryStore.Api.Services.Interfaces;
using MongoDB.Bson;
using MongoDB.Driver;

namespace GroceryStore.Api.Services.Implementations;

public sealed class ImportOrderService(
    IMongoClient client,
    IMongoRepository<ImportOrder> imports,
    IMongoRepository<Supplier> suppliers,
    IMongoRepository<Product> products,
    IMongoRepository<InventoryTransaction> transactions) : IImportOrderService
{
    public async Task<List<ImportOrder>> GetAllAsync() =>
        (await imports.GetAllAsync()).OrderByDescending(x => x.CreatedAt).ToList();

    public async Task<ImportOrder> GetByIdAsync(string id) =>
        await imports.GetByIdAsync(id) ?? throw AppException.NotFound("phiếu nhập");

    public Task<ImportOrder> CreateAsync(CreateImportOrderRequest request, ClaimsPrincipal principal) =>
        MongoTransactionRunner.RunAsync(client, session => CreateCoreAsync(request, principal, session));

    private async Task<ImportOrder> CreateCoreAsync(
        CreateImportOrderRequest request,
        ClaimsPrincipal principal,
        IClientSessionHandle? session)
    {
        var supplier = await FindByIdAsync(suppliers, request.SupplierId, session) ?? throw AppException.NotFound("nhà cung cấp");
        var order = new ImportOrder
        {
            ImportCode = $"PN{DateTime.UtcNow:yyMMddHHmmss}{Random.Shared.Next(10, 99)}",
            Supplier = new SupplierSnapshot { Id = supplier.Id, Name = supplier.Name },
            Employee = new EmployeeSnapshot { Id = principal.UserId(), Name = principal.FullName() },
            Note = request.Note?.Trim()
        };

        foreach (var requestedItem in request.Items)
        {
            if (requestedItem.Quantity <= 0) throw AppException.BadRequest("Số lượng nhập phải lớn hơn 0");
            var product = await FindByIdAsync(products, requestedItem.ProductId, session) ?? throw AppException.NotFound("sản phẩm");
            var before = product.Quantity;
            product.Quantity += requestedItem.Quantity;
            product.UpdatedAt = DateTime.UtcNow;
            await products.ReplaceAsync(product, session);

            var subtotal = product.PurchasePrice * requestedItem.Quantity;
            order.Items.Add(new ImportOrderItem
            {
                ProductId = product.Id, ProductCode = product.Code, ProductName = product.Name,
                Quantity = requestedItem.Quantity, PurchasePrice = product.PurchasePrice, Subtotal = subtotal
            });
            order.TotalAmount += subtotal;
            await transactions.InsertAsync(new InventoryTransaction
            {
                ProductId = product.Id, ProductCode = product.Code, ProductName = product.Name,
                Type = "IMPORT", Quantity = requestedItem.Quantity, QuantityBefore = before,
                QuantityAfter = product.Quantity, ReferenceCode = order.ImportCode
            }, session);
        }

        await imports.InsertAsync(order, session);
        return order;
    }

    private static async Task<T?> FindByIdAsync<T>(IMongoRepository<T> repository, string id, IClientSessionHandle? session)
        where T : MongoDocument => session is null
            ? await repository.GetByIdAsync(id)
            : await repository.Collection.Find(session, x => x.Id == id).FirstOrDefaultAsync();
}

public sealed class InvoiceService(
    IMongoClient client,
    IMongoRepository<Invoice> invoices,
    IMongoRepository<Customer> customers,
    IMongoRepository<Product> products,
    IMongoRepository<InventoryTransaction> transactions) : IInvoiceService
{
    public async Task<List<Invoice>> GetAllAsync(ClaimsPrincipal principal)
    {
        var list = principal.RoleName() == AppRoles.Admin
            ? await invoices.GetAllAsync()
            : await invoices.GetAllAsync(x => x.Employee.Id == principal.UserId());
        return list.OrderByDescending(x => x.CreatedAt).ToList();
    }

    public async Task<Invoice> GetByIdAsync(string id, ClaimsPrincipal principal)
    {
        var invoice = await invoices.GetByIdAsync(id) ?? throw AppException.NotFound("hóa đơn");
        if (principal.RoleName() != AppRoles.Admin && invoice.Employee.Id != principal.UserId()) throw AppException.Forbidden();
        return invoice;
    }

    public Task<Invoice> CreateAsync(CreateInvoiceRequest request, ClaimsPrincipal principal) =>
        MongoTransactionRunner.RunAsync(client, session => CreateCoreAsync(request, principal, session));

    private async Task<Invoice> CreateCoreAsync(CreateInvoiceRequest request, ClaimsPrincipal principal, IClientSessionHandle? session)
    {
        Customer? customer = null;
        if (!string.IsNullOrWhiteSpace(request.CustomerId))
            customer = await FindByIdAsync(customers, request.CustomerId, session) ?? throw AppException.NotFound("khách hàng");

        var invoice = new Invoice
        {
            InvoiceCode = $"HD{DateTime.UtcNow:yyMMddHHmmss}{Random.Shared.Next(10, 99)}",
            Customer = customer is null ? null : new CustomerSnapshot { Id = customer.Id, Name = customer.Name, Phone = customer.Phone },
            Employee = new EmployeeSnapshot { Id = principal.UserId(), Name = principal.FullName() },
            PaymentMethod = request.PaymentMethod
        };

        foreach (var requestedItem in request.Items)
        {
            if (requestedItem.Quantity <= 0) throw AppException.BadRequest("Số lượng bán phải lớn hơn 0");
            var product = await FindByIdAsync(products, requestedItem.ProductId, session) ?? throw AppException.NotFound("sản phẩm");
            if (product.Quantity < requestedItem.Quantity)
                throw AppException.BadRequest($"Sản phẩm {product.Name} không đủ tồn kho");
            var before = product.Quantity;
            product.Quantity -= requestedItem.Quantity;
            product.UpdatedAt = DateTime.UtcNow;
            await products.ReplaceAsync(product, session);

            var subtotal = product.SellingPrice * requestedItem.Quantity;
            invoice.Items.Add(new InvoiceItem
            {
                ProductId = product.Id, ProductCode = product.Code, ProductName = product.Name,
                Quantity = requestedItem.Quantity, Price = product.SellingPrice, Subtotal = subtotal
            });
            invoice.TotalAmount += subtotal;
            await transactions.InsertAsync(new InventoryTransaction
            {
                ProductId = product.Id, ProductCode = product.Code, ProductName = product.Name,
                Type = "SALE", Quantity = requestedItem.Quantity, QuantityBefore = before,
                QuantityAfter = product.Quantity, ReferenceCode = invoice.InvoiceCode
            }, session);
        }

        if (customer is not null)
        {
            customer.TotalSpent += invoice.TotalAmount;
            customer.Points += (int)(invoice.TotalAmount / 10_000m);
            await customers.ReplaceAsync(customer, session);
        }
        await invoices.InsertAsync(invoice, session);
        return invoice;
    }

    private static async Task<T?> FindByIdAsync<T>(IMongoRepository<T> repository, string id, IClientSessionHandle? session)
        where T : MongoDocument => session is null
            ? await repository.GetByIdAsync(id)
            : await repository.Collection.Find(session, x => x.Id == id).FirstOrDefaultAsync();
}

public sealed class InventoryService(
    IMongoRepository<Product> products,
    IMongoRepository<InventoryTransaction> transactions) : IInventoryService
{
    public async Task<List<Product>> GetInventoryAsync() =>
        (await products.GetAllAsync()).OrderBy(x => x.Quantity).ThenBy(x => x.Name).ToList();

    public async Task<List<InventoryTransaction>> GetTransactionsAsync(string? productId, string? type)
    {
        var list = await transactions.GetAllAsync();
        if (!string.IsNullOrWhiteSpace(productId)) list = list.Where(x => x.ProductId == productId).ToList();
        if (!string.IsNullOrWhiteSpace(type)) list = list.Where(x => x.Type == type.ToUpperInvariant()).ToList();
        return list.OrderByDescending(x => x.CreatedAt).ToList();
    }
}

internal static class MongoTransactionRunner
{
    public static async Task<T> RunAsync<T>(IMongoClient client, Func<IClientSessionHandle?, Task<T>> action)
    {
        using var session = await client.StartSessionAsync();
        try
        {
            session.StartTransaction();
            var result = await action(session);
            await session.CommitTransactionAsync();
            return result;
        }
        catch (MongoCommandException exception) when (
            exception.Code == 20 || exception.Message.Contains("Transaction numbers are only allowed", StringComparison.OrdinalIgnoreCase))
        {
            if (session.IsInTransaction) await session.AbortTransactionAsync();
            return await action(null);
        }
        catch
        {
            if (session.IsInTransaction) await session.AbortTransactionAsync();
            throw;
        }
    }
}
