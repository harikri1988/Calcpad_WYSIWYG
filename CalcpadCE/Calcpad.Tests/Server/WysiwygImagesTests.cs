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

    [Fact]
    public void EvaluateWysiwyg_ReturnsSchemaAndExpandedLineAnchors()
    {
        var response = new CalcpadService().EvaluateWysiwyg(
            "beam = 2 m\nm = 3\n", 7, inlineLocalImages: false);

        Assert.Equal(1, response.SchemaVersion);
        Assert.Equal(7, response.DocumentVersion);
        Assert.False(string.IsNullOrWhiteSpace(response.EvaluationId));
        Assert.Equal(["beam = 2 m", "m = 3"], response.ExpandedLines.Select(line => line.Text));
        Assert.Equal([1, 2], response.ExpandedLines.Select(line => line.Number));
        Assert.Contains("data-expanded-line=\"1\"", response.Html);
        Assert.Contains("data-evaluation-id=", response.Html);
    }

    [Fact]
    public void EvaluateWysiwyg_IncludesMapToIncludedPhysicalLines()
    {
        var directory = Directory.CreateTempSubdirectory("calcpad-wysiwyg-evaluate-");
        try
        {
            var include = Path.Combine(directory.FullName, "part.cpd");
            var main = Path.Combine(directory.FullName, "main.cpd");
            File.WriteAllText(include, "#global\nv = 3", new System.Text.UTF8Encoding(true));

            var response = new CalcpadService().EvaluateWysiwyg(
                "#include part.cpd\nw = 4",
                3,
                sourceFilePath: main,
                inlineLocalImages: false);

            var included = Assert.Single(response.ExpandedLines, line => line.Text == "v = 3");
            Assert.Equal("source", included.Origin.Kind);
            Assert.Equal(include, included.Origin.Primary!.File);
            Assert.Equal(2, included.Origin.Primary.Line);
            Assert.Equal(Convert.ToHexString(System.Security.Cryptography.SHA256.HashData(File.ReadAllBytes(include))).ToLowerInvariant(),
                included.Origin.Primary.FileRevision);
        }
        finally
        {
            directory.Delete(true);
        }
    }

    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public void EvaluateWysiwyg_SkipsLocalIncludeLinesButPreservesRealBlanksAndOrigins(bool inlineLocalImages)
    {
        var directory = Directory.CreateTempSubdirectory("calcpad-wysiwyg-local-");
        try
        {
            var main = Path.Combine(directory.FullName, "main.cpd");
            var include = Path.Combine(directory.FullName, "part.cpd");
            var nested = Path.Combine(directory.FullName, "nested.cpd");
            File.WriteAllText(include, "#local\nhidden = 1\n#include missing.cpd\n\n#global\nv = 3\n\n#include nested.cpd\nw = 4");
            File.WriteAllText(nested, "#local\nhidden2 = 2\n#global\nz = 5\n#local\nhidden3 = 3\n\nhidden4 = 4");

            var response = new CalcpadService().EvaluateWysiwyg(
                "#include part.cpd\nlast = 6", 1, sourceFilePath: main,
                inlineLocalImages: inlineLocalImages);

            Assert.Equal("complete", response.Completeness);
            Assert.Equal(["v = 3", "", "z = 5", "w = 4", "last = 6"],
                response.ExpandedLines.Select(line => line.Text));
            Assert.Equal([1, 2, 3, 4, 5], response.ExpandedLines.Select(line => line.Number));
            Assert.Equal(include, response.ExpandedLines[0].Origin.Primary!.File);
            Assert.Equal(6, response.ExpandedLines[0].Origin.Primary!.Line);
            Assert.Equal(include, response.ExpandedLines[1].Origin.Primary!.File);
            Assert.Equal(7, response.ExpandedLines[1].Origin.Primary!.Line);
            Assert.Equal(nested, response.ExpandedLines[2].Origin.Primary!.File);
            Assert.Equal(4, response.ExpandedLines[2].Origin.Primary!.Line);
            Assert.Contains("data-expanded-line=\"3\"", response.Html);
            Assert.DoesNotContain("hidden2", response.Html);
        }
        finally
        {
            directory.Delete(true);
        }
    }

    [Fact]
    public void EvaluateWysiwyg_MapsRepeatedAndNonRenderingLines()
    {
        var response = new CalcpadService().EvaluateWysiwyg(
            "#if 0\nx = 1\n#end if\n#for i = 1 : 2\ny = i\n#loop\nz = 3",
            1, inlineLocalImages: false);

        Assert.Equal("complete", response.Completeness);
        var line = Assert.Single(response.ExpandedLines, item => item.Text == "y = i");
        Assert.Equal(2, System.Text.RegularExpressions.Regex.Matches(
            response.Html, $"data-expanded-line=\"{line.Number}\"").Count);
    }
}
