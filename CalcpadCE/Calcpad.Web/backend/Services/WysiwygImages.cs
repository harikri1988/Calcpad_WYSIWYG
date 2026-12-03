using Calcpad.Core;
using System.Net;

namespace Calcpad.Server.Services;

internal static class WysiwygImages
{
    private const long MaxBytes = 10 * 1024 * 1024;

    public static string Inline(string html, string? sourceFilePath)
    {
        var directory = string.IsNullOrEmpty(sourceFilePath) ? null : Path.GetDirectoryName(sourceFilePath);
        var cache = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);
        long totalBytes = 0;
        return ImageReferences.Source.Replace(html, match =>
        {
            var source = WebUtility.HtmlDecode(match.Groups[2].Value);
            if (source.StartsWith("data:", StringComparison.OrdinalIgnoreCase))
                return match.Value;
            if (source.StartsWith("http://", StringComparison.OrdinalIgnoreCase) ||
                source.StartsWith("https://", StringComparison.OrdinalIgnoreCase))
                throw new InvalidOperationException($"Remote images are not permitted in the isolated preview: {source}");
            if (source.StartsWith("file:", StringComparison.OrdinalIgnoreCase))
                source = new Uri(source).LocalPath;
            if (!Path.IsPathFullyQualified(source) && string.IsNullOrEmpty(directory))
                throw new InvalidOperationException($"Open the worksheet from its local path to resolve image: {source}");
            var path = Path.IsPathFullyQualified(source)
                ? Path.GetFullPath(source)
                : Path.GetFullPath(source, directory!);
            if (!cache.TryGetValue(path, out var data))
            {
                if (!File.Exists(path))
                    return match.Value;
                var mime = Path.GetExtension(path).ToLowerInvariant() switch
                {
                    ".png" => "image/png",
                    ".jpg" or ".jpeg" => "image/jpeg",
                    ".gif" => "image/gif",
                    ".webp" => "image/webp",
                    ".svg" => "image/svg+xml",
                    _ => throw new InvalidOperationException($"Unsupported image type: {path}")
                };
                var length = new FileInfo(path).Length;
                if (length > MaxBytes - totalBytes)
                    throw new InvalidOperationException("Worksheet images exceed the 10 MB preview limit.");
                var bytes = File.ReadAllBytes(path);
                totalBytes += bytes.Length;
                if (totalBytes > MaxBytes)
                    throw new InvalidOperationException("Worksheet images exceed the 10 MB preview limit.");
                data = $"data:{mime};base64,{Convert.ToBase64String(bytes)}";
                cache.Add(path, data);
            }
            return $"{match.Groups[1].Value}{data}{match.Groups[3].Value}";
        });
    }
}
