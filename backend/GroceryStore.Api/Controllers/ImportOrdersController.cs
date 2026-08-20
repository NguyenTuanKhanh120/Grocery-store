using GroceryStore.Api.DTOs.Requests;
using GroceryStore.Api.Models;
using GroceryStore.Api.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace GroceryStore.Api.Controllers;

[ApiController, Route("api/import-orders"), Authorize(Roles = AppRoles.Admin)]
public sealed class ImportOrdersController(IImportOrderService service) : ControllerBase
{
    [HttpGet] public async Task<IActionResult> GetAll() => Ok(await service.GetAllAsync());
    [HttpGet("{id}")] public async Task<IActionResult> Get(string id) => Ok(await service.GetByIdAsync(id));
    [HttpPost] public async Task<IActionResult> Create(CreateImportOrderRequest request) => StatusCode(201, await service.CreateAsync(request, User));
}
