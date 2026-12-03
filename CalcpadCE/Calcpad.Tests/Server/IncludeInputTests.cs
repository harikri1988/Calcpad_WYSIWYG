using Calcpad.Server.Services;

namespace Calcpad.Tests;

public class IncludeInputTests
{
    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public void Convert_UsesIncludeValuesForCalculations(bool inlineLocalImages)
    {
        var directory = Directory.CreateTempSubdirectory("calcpad_include_inputs_");
        try
        {
            File.WriteAllText(Path.Combine(directory.FullName, "seismic.cpd"), """
                #local
                ignored = ?{99}
                #global
                'Importance level:'IL = ? {2}
                Northing = ? {-37.7928063380507}
                Easting = ? {175.2843447867821}
                T_1 = ? {0.4}s
                C_h = ? {3.0}
                μ = ? {3}
                #if IL ≡ 3
                'Included values used
                #else
                'Included values ignored
                #end if
                """);

            var (html, _, errors, _, _) = new CalcpadService().Convert(
                "#include seismic.cpd #{3; -37.39279671937717; 175.86581549070843; 0.4; 3.0; 1.25}",
                sourceFilePath: Path.Combine(directory.FullName, "main.cpd"),
                inlineLocalImages: inlineLocalImages);

            Assert.Empty(errors);
            Assert.Contains("Included values used", html);
            Assert.DoesNotContain("Included values ignored", html);
            Assert.Contains(">-37.39279671937717</u>", html);
            Assert.Contains(">175.86581549070843</u>", html);
            Assert.Contains(">0.4</u>", html);
            Assert.Contains(">3.0</u>", html);
            Assert.Contains(">1.25</u>", html);
        }
        finally
        {
            directory.Delete(recursive: true);
        }
    }

    [Fact]
    public void Convert_PreservesDefaultsAndKeepsNestedIncludeValuesSeparate()
    {
        var directory = Directory.CreateTempSubdirectory("calcpad_include_inputs_");
        try
        {
            File.WriteAllText(Path.Combine(directory.FullName, "parent.cpd"), """
                #include child.cpd #{8}
                a = ?{1} + ?{2}
                #if a ≡ 5 ∧ child ≡ 8
                'Separate values used
                #else
                'Wrong values
                #end if
                """);
            File.WriteAllText(Path.Combine(directory.FullName, "child.cpd"), "child = ?{9}");

            var (html, _, errors, _, _) = new CalcpadService().Convert(
                "#include parent.cpd #{3}", sourceFilePath: Path.Combine(directory.FullName, "main.cpd"));

            Assert.Empty(errors);
            Assert.Contains("Separate values used", html);
            Assert.DoesNotContain("Wrong values", html);
        }
        finally
        {
            directory.Delete(recursive: true);
        }
    }

    [Fact]
    public void Convert_InvalidIncludeValueDoesNotFallBackToDefault()
    {
        var directory = Directory.CreateTempSubdirectory("calcpad_include_inputs_");
        try
        {
            File.WriteAllText(Path.Combine(directory.FullName, "module.cpd"), "IL = ?{2}");
            var (_, _, errors, _, _) = new CalcpadService().Convert(
                "#include module.cpd #{bad}", sourceFilePath: Path.Combine(directory.FullName, "main.cpd"));

            Assert.NotEmpty(errors);
        }
        finally
        {
            directory.Delete(recursive: true);
        }
    }
}
