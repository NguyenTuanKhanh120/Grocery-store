namespace GroceryStore.Api.Exceptions;

public sealed class AppException(int statusCode, string message) : Exception(message)
{
    public int StatusCode { get; } = statusCode;

    public static AppException BadRequest(string message) => new(400, message);
    public static AppException Unauthorized(string message = "Tên đăng nhập hoặc mật khẩu không đúng") => new(401, message);
    public static AppException Forbidden(string message = "Bạn không có quyền thực hiện chức năng này") => new(403, message);
    public static AppException NotFound(string resource) => new(404, $"Không tìm thấy {resource}");
    public static AppException Conflict(string message) => new(409, message);
}
