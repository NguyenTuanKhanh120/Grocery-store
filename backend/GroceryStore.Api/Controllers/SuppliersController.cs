using GroceryStore.Api.DTOs.Requests;
using GroceryStore.Api.Models;
using GroceryStore.Api.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace GroceryStore.Api.Controllers;

[ApiController, Route("api/suppliers"), Authorize(Roles = AppRoles.Admin)]
public sealed class SuppliersController(ISupplierService service) : ControllerBase
{
    [HttpGet] public async Task<IActionResult> GetAll([FromQuery] string? keyword) => Ok(await service.GetAllAsync(keyword));
    [HttpGet("{id}")] public async Task<IActionResult> Get(string id) => Ok(await service.GetByIdAsync(id));
    [HttpGet("{id}/import-orders")] public async Task<IActionResult> History(string id) => Ok(await service.GetImportHistoryAsync(id));
    [HttpPost] public async Task<IActionResult> Create(CreateSupplierRequest request) => StatusCode(201, await service.CreateAsync(request));
    [HttpPut("{id}")] public async Task<IActionResult> Update(string id, CreateSupplierRequest request) => Ok(await service.UpdateAsync(id, request));
    [HttpDelete("{id}")] public async Task<IActionResult> Delete(string id) { await service.DeleteAsync(id); return NoContent(); }
}
