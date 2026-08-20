using GroceryStore.Api.DTOs.Requests;
using GroceryStore.Api.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace GroceryStore.Api.Controllers;

[ApiController, Route("api/invoices"), Authorize]
public sealed class InvoicesController(IInvoiceService service) : ControllerBase
{
    [HttpGet] public async Task<IActionResult> GetAll() => Ok(await service.GetAllAsync(User));
    [HttpGet("{id}")] public async Task<IActionResult> Get(string id) => Ok(await service.GetByIdAsync(id, User));
    [HttpPost] public async Task<IActionResult> Create(CreateInvoiceRequest request) => StatusCode(201, await service.CreateAsync(request, User));
}
