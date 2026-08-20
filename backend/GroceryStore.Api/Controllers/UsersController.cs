using GroceryStore.Api.DTOs.Requests;
using GroceryStore.Api.Models;
using GroceryStore.Api.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace GroceryStore.Api.Controllers;

[ApiController, Route("api/users"), Authorize(Roles = AppRoles.Admin)]
public sealed class UsersController(IUserService service) : ControllerBase
{
    [HttpGet] public async Task<IActionResult> GetAll([FromQuery] string? keyword) => Ok(await service.GetAllAsync(keyword));
    [HttpGet("{id}")] public async Task<IActionResult> Get(string id) => Ok(await service.GetByIdAsync(id));
    [HttpPost] public async Task<IActionResult> Create(CreateUserRequest request) => StatusCode(201, await service.CreateAsync(request));
    [HttpPut("{id}")] public async Task<IActionResult> Update(string id, UpdateUserRequest request) => Ok(await service.UpdateAsync(id, request, User));
    [HttpDelete("{id}")] public async Task<IActionResult> ToggleLock(string id) { await service.DeleteAsync(id, User); return NoContent(); }
}
