using System.Net;
using System.Text.Json;
using GroceryStore.Api.Exceptions;
using MongoDB.Driver;

namespace GroceryStore.Api.Middleware;

public sealed class GlobalExceptionMiddleware(RequestDelegate next, ILogger<GlobalExceptionMiddleware> logger)
{
    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await next(context);
        }
        catch (Exception exception)
        {
            var (status, message) = exception switch
            {
                AppException appException => (appException.StatusCode, appException.Message),
                FormatException => (400, "Mã định danh không hợp lệ"),
                MongoWriteException mongo when mongo.WriteError?.Category == ServerErrorCategory.DuplicateKey
                    => (409, GetDuplicateMessage(mongo)),
                MongoException => (503, "Không thể kết nối MongoDB Atlas. Hãy kiểm tra chuỗi kết nối và Network Access trong Atlas"),
                TimeoutException => (503, "MongoDB Atlas không phản hồi. Hãy kiểm tra kết nối mạng và Network Access trong Atlas"),
                _ => ((int)HttpStatusCode.InternalServerError, "Đã xảy ra lỗi hệ thống")
            };

            logger.LogError(exception, "Request failed with status {Status}", status);
            context.Response.StatusCode = status;
            context.Response.ContentType = "application/json";
            await context.Response.WriteAsync(JsonSerializer.Serialize(new
            {
                status,
                message,
                timestamp = DateTime.UtcNow
            }));
        }
    }

    private static string GetDuplicateMessage(MongoWriteException exception)
    {
        var details = exception.WriteError?.Message ?? string.Empty;
        if (details.Contains("ux_products_code", StringComparison.OrdinalIgnoreCase))
            return "Mã sản phẩm đã tồn tại";
        if (details.Contains("ux_products_barcode", StringComparison.OrdinalIgnoreCase))
            return "Mã vạch đã tồn tại";
        if (details.Contains("ux_users_username", StringComparison.OrdinalIgnoreCase))
            return "Tên đăng nhập đã tồn tại";
        if (details.Contains("ux_customers_phone", StringComparison.OrdinalIgnoreCase))
            return "Số điện thoại khách hàng đã tồn tại";
        return "Dữ liệu đã tồn tại";
    }
}
