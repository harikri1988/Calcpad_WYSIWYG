using Calcpad.Core;
using Calcpad.Server.Services;

namespace Calcpad.Tests;

public class WysiwygImagesTests
{
    [Theory]
    [InlineData(11, 0)]
    [InlineData(6, 5)]
    public void Convert_InlinesImagesLargerThanTheFormerPreviewLimit(int firstMegabytes, int secondMegabytes)
    {
        var directory = Path.Combine(Path.GetTempPath(), Path.GetRandomFileName());
        Directory.CreateDirectory(directory);
        try
        {
            var sizes = secondMegabytes == 0 ? new[] { firstMegabytes } : new[] { firstMegabytes, secondMegabytes };
            var lines = new List<string>();
            for (var i = 0; i < sizes.Length; i++)
            {
                var name = $"image{i}.png";
                using (var file = File.Create(Path.Combine(directory, name)))
                    file.SetLength((long)sizes[i] * 1024 * 1024);
                lines.Add($"'<img src=\"{name}\" />");
            }

            var (html, _, errors, _, _) = new CalcpadService().Convert(
                string.Join("\n", lines), sourceFilePath: Path.Combine(directory, "main.cpd"),
                inlineLocalImages: true);

            Assert.Empty(errors);
            var matches = ImageReferences.Source.Matches(html);
            Assert.Equal(sizes.Length, matches.Count);
            for (var i = 0; i < sizes.Length; i++)
            {
                var source = matches[i].Groups[2].Value;
                const string prefix = "data:image/png;base64,";
                Assert.StartsWith(prefix, source);
                Assert.Equal(((sizes[i] * 1024 * 1024 + 2) / 3) * 4, source.Length - prefix.Length);
            }
        }
        finally
        {
            Directory.Delete(directory, recursive: true);
        }
    }

    [Fact]
    public void Inline_StillRejectsRemoteImages()
    {
        Assert.Throws<InvalidOperationException>(() =>
            WysiwygImages.Inline("<img src=\"https://example.com/image.png\">", null));
    }
}
