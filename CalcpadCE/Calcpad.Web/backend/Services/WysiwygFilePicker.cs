using System.Diagnostics;
using System.Text;

namespace Calcpad.Server.Services;

internal static class WysiwygFilePicker
{
    private const string Script = """
        $ErrorActionPreference = 'Stop'
        [Console]::OutputEncoding = [System.Text.UTF8Encoding]::new($false)
        Add-Type -AssemblyName System.Windows.Forms
        $mode = $env:CALCPAD_PICK_MODE
        if ($mode -eq 'save') {
            $dialog = [System.Windows.Forms.SaveFileDialog]::new()
            $dialog.Title = 'Save Calcpad worksheet'
            $dialog.Filter = 'Calcpad worksheets (*.cpd)|*.cpd'
            $dialog.DefaultExt = 'cpd'
            $dialog.AddExtension = $true
            $dialog.OverwritePrompt = $true
            if ($env:CALCPAD_PICK_NAME) { $dialog.FileName = $env:CALCPAD_PICK_NAME }
        } else {
            $dialog = [System.Windows.Forms.OpenFileDialog]::new()
            $dialog.CheckFileExists = $true
            if ($mode -eq 'image') {
                $dialog.Title = 'Insert image'
                $dialog.Filter = 'Images (*.png;*.jpg;*.jpeg;*.gif;*.webp;*.svg;*.bmp)|*.png;*.jpg;*.jpeg;*.gif;*.webp;*.svg;*.bmp|All files (*.*)|*.*'
            } else {
                $dialog.Title = 'Open Calcpad worksheet'
                $dialog.Filter = 'Calcpad worksheets (*.cpd)|*.cpd'
            }
        }
        if ($env:CALCPAD_PICK_DIR -and (Test-Path -LiteralPath $env:CALCPAD_PICK_DIR)) { $dialog.InitialDirectory = $env:CALCPAD_PICK_DIR }
        try {
            if ($dialog.ShowDialog() -eq [System.Windows.Forms.DialogResult]::OK) {
                [Console]::Out.Write($dialog.FileName)
            }
        } finally {
            $dialog.Dispose()
        }
        """;

    /// <param name="mode">"open", "save" or "image".</param>
    public static async Task<string?> PickAsync(CancellationToken cancellationToken, string mode = "open",
        string? initialDirectory = null, string? suggestedName = null)
    {
        var executable = Path.Combine(Environment.SystemDirectory, "WindowsPowerShell", "v1.0", "powershell.exe");
        var encoded = Convert.ToBase64String(Encoding.Unicode.GetBytes(Script));
        using var process = new Process
        {
            StartInfo = new ProcessStartInfo(executable)
            {
                UseShellExecute = false,
                CreateNoWindow = true,
                RedirectStandardOutput = true,
                RedirectStandardError = true,
                StandardOutputEncoding = Encoding.UTF8,
                StandardErrorEncoding = Encoding.UTF8,
                ArgumentList = { "-NoProfile", "-NonInteractive", "-STA", "-EncodedCommand", encoded }
            }
        };
        process.StartInfo.Environment["CALCPAD_PICK_MODE"] = mode;
        process.StartInfo.Environment["CALCPAD_PICK_DIR"] = initialDirectory ?? string.Empty;
        process.StartInfo.Environment["CALCPAD_PICK_NAME"] = suggestedName ?? string.Empty;
        if (!process.Start())
            throw new InvalidOperationException("The file picker process did not start.");
        using var registration = cancellationToken.Register(() =>
        {
            try
            {
                if (!process.HasExited)
                    process.Kill(entireProcessTree: true);
            }
            catch (InvalidOperationException) when (process.HasExited)
            {
                // The picker exited between the check and the cancellation.
            }
        });
        var output = process.StandardOutput.ReadToEndAsync(cancellationToken);
        var errors = process.StandardError.ReadToEndAsync(cancellationToken);
        await process.WaitForExitAsync(cancellationToken);
        var path = await output;
        var error = await errors;
        if (process.ExitCode != 0)
            throw new InvalidOperationException($"File picker failed: {error.Trim()}");
        return string.IsNullOrEmpty(path) ? null : path;
    }
}
