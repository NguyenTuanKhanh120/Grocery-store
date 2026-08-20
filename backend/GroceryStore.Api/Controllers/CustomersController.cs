using GroceryStore.Api.DTOs.Requests;
using GroceryStore.Api.Models;
using GroceryStore.Api.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace GroceryStore.Api.Controllers;

[ApiController, Route("api/customers"), Authorize]
public sealed class CustomersController(ICustomerService service) : ControllerBase
{
    [HttpGet] public async Task<IActionResult> GetAll([FromQuery] string? keyword) => Ok(await service.GetAllAsync(keyword));
    [HttpGet("search")] public async Task<IActionResult> Search([FromQuery] string? keyword) => Ok(await service.GetAllAsync(keyword));
    [HttpGet("{id}")] public async Task<IActionResult> Get(string id) => Ok(await service.GetByIdAsync(id));
    [HttpGet("{id}/invoices")] public async Task<IActionResult> Invoices(string id) => Ok(await service.GetInvoicesAsync(id));
    [HttpPost] public async Task<IActionResult> Create(CreateCustomerRequest request) => StatusCode(201, await service.CreateAsync(request));
    [HttpPut("{id}"), Authorize(Roles = AppRoles.Admin)] public async Task<IActionResult> Update(string id, CreateCustomerRequest request) => Ok(await service.UpdateAsync(id, request));
    [HttpDelete("{id}"), Authorize(Roles = AppRoles.Admin)] public async Task<IActionResult> Delete(string id) { await service.DeleteAsync(id); return NoContent(); }
}
