using GroceryStore.Api.Models;
using GroceryStore.Api.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace GroceryStore.Api.Controllers;

[ApiController, Route("api/inventory"), Authorize(Roles = AppRoles.Admin)]
public sealed class InventoryController(IInventoryService service) : ControllerBase
{
    [HttpGet] public async Task<IActionResult> GetInventory() => Ok(await service.GetInventoryAsync());
    [HttpGet("transactions")] public async Task<IActionResult> Transactions([FromQuery] string? productId, [FromQuery] string? type) => Ok(await service.GetTransactionsAsync(productId, type));
}
