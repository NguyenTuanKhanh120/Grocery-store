using GroceryStore.Api.DTOs.Requests;
using GroceryStore.Api.Models;
using GroceryStore.Api.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace GroceryStore.Api.Controllers;

[ApiController, Route("api/products"), Authorize]
public sealed class ProductsController(IProductService service) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] string? keyword, [FromQuery] string? categoryId,
        [FromQuery] string? status, [FromQuery] int page = 1, [FromQuery] int pageSize = 20) =>
        Ok(await service.GetAsync(keyword, categoryId, status, page, pageSize));

    [HttpGet("{id}")] public async Task<IActionResult> Get(string id) => Ok(await service.GetByIdAsync(id));
    [HttpGet("search")] public async Task<IActionResult> Search([FromQuery] string? keyword, [FromQuery] int page = 1) => Ok(await service.GetAsync(keyword, null, null, page, 20));
    [HttpGet("category/{categoryId}")] public async Task<IActionResult> ByCategory(string categoryId, [FromQuery] int page = 1) => Ok(await service.GetAsync(null, categoryId, null, page, 20));
    [HttpGet("low-stock")] public async Task<IActionResult> LowStock() => Ok(await service.GetLowStockAsync());
    [HttpGet("out-of-stock")] public async Task<IActionResult> OutOfStock() => Ok(await service.GetOutOfStockAsync());
    [HttpPost, Authorize(Roles = AppRoles.Admin)] public async Task<IActionResult> Create(CreateProductRequest request) => StatusCode(201, await service.CreateAsync(request));
    [HttpPut("{id}"), Authorize(Roles = AppRoles.Admin)] public async Task<IActionResult> Update(string id, UpdateProductRequest request) => Ok(await service.UpdateAsync(id, request));
    [HttpDelete("{id}"), Authorize(Roles = AppRoles.Admin)] public async Task<IActionResult> Delete(string id) { await service.DeleteAsync(id); return NoContent(); }
}
