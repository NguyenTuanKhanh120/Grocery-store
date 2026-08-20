using GroceryStore.Api.Models;
using GroceryStore.Api.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace GroceryStore.Api.Controllers;

[ApiController, Route("api/statistics"), Authorize(Roles = AppRoles.Admin)]
public sealed class StatisticsController(IStatisticsService service) : ControllerBase
{
    [HttpGet("dashboard")] public async Task<IActionResult> Dashboard() => Ok(await service.GetDashboardAsync());
    [HttpGet("revenue/hourly")] public async Task<IActionResult> Hourly() => Ok(await service.GetHourlyRevenueAsync());
    [HttpGet("revenue/daily")] public async Task<IActionResult> Daily([FromQuery] int days = 7) => Ok(await service.GetDailyRevenueAsync(days));
    [HttpGet("revenue/monthly")] public async Task<IActionResult> Monthly([FromQuery] int months = 12) => Ok(await service.GetMonthlyRevenueAsync(months));
    [HttpGet("best-selling-products")] public async Task<IActionResult> BestSelling([FromQuery] int limit = 10) => Ok(await service.GetBestSellingProductsAsync(limit));
}
