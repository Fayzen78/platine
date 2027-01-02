# Gèle la barre des tâches pendant que Platine démarre, puis la libère.
Add-Type 'using System; using System.Runtime.InteropServices; public class Gel { [DllImport("ntdll.dll")] public static extern int NtSuspendProcess(IntPtr h); [DllImport("ntdll.dll")] public static extern int NtResumeProcess(IntPtr h); }'
$e = Get-Process explorer
$e | ForEach-Object { [void][Gel]::NtSuspendProcess($_.Handle) }
try { Start-Sleep -Seconds 9 } finally { $e | ForEach-Object { [void][Gel]::NtResumeProcess($_.Handle) } }
