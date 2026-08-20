using GroceryStore.Api.DTOs.Requests;
using GroceryStore.Api.Models;
using GroceryStore.Api.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace GroceryStore.Api.Controllers;

[ApiController, Route("api/categories"), Authorize]
public sealed class CategoriesController(ICategoryService service) : ControllerBase
{
    [HttpGet] public async Task<IActionResult> GetAll() => Ok(await service.GetAllAsync());
    [HttpGet("{id}")] public async Task<IActionResult> Get(string id) => Ok(await service.GetByIdAsync(id));
    [HttpPost, Authorize(Roles = AppRoles.Admin)] public async Task<IActionResult> Create(CreateCategoryRequest request) => StatusCode(201, await service.CreateAsync(request));
    [HttpPut("{id}"), Authorize(Roles = AppRoles.Admin)] public async Task<IActionResult> Update(string id, CreateCategoryRequest request) => Ok(await service.UpdateAsync(id, request));
    [HttpDelete("{id}"), Authorize(Roles = AppRoles.Admin)] public async Task<IActionResult> Delete(string id) { await service.DeleteAsync(id); return NoContent(); }
}
