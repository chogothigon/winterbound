# Developer-only input/screenshot helper for the offline dev client (Windows PowerShell 5.1).
# Usage: powershell -File tools/dev/GameInput.ps1 -Steps "focus;key:T;text:/give @s stone;key:ENTER;wait:500;shot:name"
# Steps: cmd:<chat command> | focus | click:<clientX>:<clientY> | hover:<clientX>:<clientY> (background mode) | wheel:<clientX>:<clientY>:<delta, 120 per notch, negative scrolls down> | key:<VK name or letter> | down:<key> | up:<key> | text:<string> | wait:<ms> | lmb | rmb | lmbdown | lmbup | rmbdown | rmbup
#        hold:<key>:<ms> | move:<dx>:<dy> | shot:<file stem>  (screenshots go to .winterbound/dev-shots/)
param([Parameter(Mandatory=$true)][string]$Steps, [switch]$Background)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
Add-Type @"
using System; using System.Runtime.InteropServices;
public static class WbInput {
  [StructLayout(LayoutKind.Sequential)] public struct MOUSEINPUT { public int dx; public int dy; public uint mouseData; public uint dwFlags; public uint time; public IntPtr dwExtraInfo; }
  [StructLayout(LayoutKind.Sequential)] public struct KEYBDINPUT { public ushort wVk; public ushort wScan; public uint dwFlags; public uint time; public IntPtr dwExtraInfo; }
  [StructLayout(LayoutKind.Explicit)] public struct INPUTUNION { [FieldOffset(0)] public MOUSEINPUT mi; [FieldOffset(0)] public KEYBDINPUT ki; }
  [StructLayout(LayoutKind.Sequential)] public struct INPUT { public uint type; public INPUTUNION u; }
  [DllImport("user32.dll")] public static extern uint SendInput(uint n, INPUT[] inputs, int size);
  [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h);
  [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr h, int cmd);
  [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr h, out RECT r);
  [DllImport("user32.dll")] public static extern uint MapVirtualKey(uint code, uint type);
  [StructLayout(LayoutKind.Sequential)] public struct RECT { public int Left, Top, Right, Bottom; }
  [DllImport("user32.dll")] public static extern bool PostMessage(IntPtr h, uint msg, IntPtr w, IntPtr l);
  [DllImport("user32.dll")] public static extern bool PrintWindow(IntPtr h, IntPtr hdc, uint flags);
  [DllImport("user32.dll")] public static extern bool GetClientRect(IntPtr h, out RECT r);
  public static bool Ext(ushort vk) { return (vk >= 0x21 && vk <= 0x28) || vk == 0x2D || vk == 0x2E; }
  public static IntPtr KeyL(ushort vk, bool up) { uint sc = MapVirtualKey(vk, 0); uint l = 1u | (sc << 16); if (Ext(vk)) l |= 0x01000000u; if (up) l |= 0xC0000000u; return (IntPtr)(int)l; }
  public static void Key(ushort vk, bool up) { var i = new INPUT[1]; i[0].type = 1; i[0].u.ki.wVk = vk; i[0].u.ki.wScan = (ushort)MapVirtualKey(vk, 0); i[0].u.ki.dwFlags = (uint)(up ? 2 : 0) | 8u | (Ext(vk) ? 1u : 0u); SendInput(1, i, Marshal.SizeOf(typeof(INPUT))); }
  public static void Unicode(char c) { var i = new INPUT[2]; for (int k = 0; k < 2; k++) { i[k].type = 1; i[k].u.ki.wScan = c; i[k].u.ki.dwFlags = 4u | (uint)(k == 1 ? 2 : 0); } SendInput(2, i, Marshal.SizeOf(typeof(INPUT))); }
  public static void Mouse(uint flags, int dx, int dy) { var i = new INPUT[1]; i[0].type = 0; i[0].u.mi.dwFlags = flags; i[0].u.mi.dx = dx; i[0].u.mi.dy = dy; SendInput(1, i, Marshal.SizeOf(typeof(INPUT))); }
}
"@
$root = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..\..'))
$shots = Join-Path $root '.winterbound\dev-shots'
New-Item -ItemType Directory -Force -Path $shots | Out-Null
$proc = Get-Process java,javaw -ErrorAction SilentlyContinue | Where-Object { $_.MainWindowHandle -ne 0 -and $_.MainWindowTitle -like 'Minecraft*' } | Select-Object -First 1
if (!$proc) { throw 'Minecraft window not found.' }
$h = $proc.MainWindowHandle
$vk = @{ ENTER=0x0D; ESC=0x1B; TAB=0x09; SPACE=0x20; SHIFT=0x10; CTRL=0x11; ALT=0x12; BACK=0x08; UP=0x26; DOWN=0x28; LEFT=0x25; RIGHT=0x27; F1=0x70; F2=0x71; F3=0x72; F5=0x74; SLASH=0xBF; GRAVE=0xC0; END=0x23; HOME=0x24 }
function Send-Button([uint32]$flag, [uint32]$msg) { if ($Background) { $c = New-Object WbInput+RECT; [WbInput]::GetClientRect($h, [ref]$c) | Out-Null; $l = [IntPtr]((([int]($c.Bottom/2)) -shl 16) -bor [int]($c.Right/2)); $w = if ($msg -eq 0x201) { 1 } elseif ($msg -eq 0x204) { 2 } else { 0 }; [WbInput]::PostMessage($h, $msg, [IntPtr]$w, $l) | Out-Null } else { [WbInput]::Mouse($flag, 0, 0) } }
function Get-Vk([string]$k) { if ($vk.ContainsKey($k.ToUpper())) { return [uint16]$vk[$k.ToUpper()] } if ($k.Length -eq 1) { return [uint16][char]$k.ToUpper() } throw "Unknown key $k" }
foreach ($step in $Steps.Split(';')) {
  $p = $step.Split(':', 2); $cmd = $p[0]; $a = if ($p.Count -gt 1) { $p[1] } else { '' }
  switch ($cmd) {
    'focus' { [WbInput]::ShowWindow($h, 9) | Out-Null; [WbInput]::SetForegroundWindow($h) | Out-Null; Start-Sleep -Milliseconds 400 }
    'key' { $k = Get-Vk $a; if ($Background) { [WbInput]::PostMessage($h, 0x100, [IntPtr]$k, [WbInput]::KeyL($k, $false)) | Out-Null; Start-Sleep -Milliseconds 60; [WbInput]::PostMessage($h, 0x101, [IntPtr]$k, [WbInput]::KeyL($k, $true)) | Out-Null } else { [WbInput]::Key($k, $false); Start-Sleep -Milliseconds 60; [WbInput]::Key($k, $true) }; Start-Sleep -Milliseconds 80 }
    'down' { [WbInput]::Key((Get-Vk $a), $false) }
    'up' { [WbInput]::Key((Get-Vk $a), $true) }
    'hold' { $q = $a.Split(':'); $k = Get-Vk $q[0]; if ($Background) { [WbInput]::PostMessage($h, 0x100, [IntPtr]$k, [WbInput]::KeyL($k, $false)) | Out-Null; Start-Sleep -Milliseconds ([int]$q[1]); [WbInput]::PostMessage($h, 0x101, [IntPtr]$k, [WbInput]::KeyL($k, $true)) | Out-Null } else { [WbInput]::Key($k, $false); Start-Sleep -Milliseconds ([int]$q[1]); [WbInput]::Key($k, $true) } }
    'text' { foreach ($c in $a.ToCharArray()) { if ($Background) { [WbInput]::PostMessage($h, 0x102, [IntPtr][int]$c, [IntPtr]1) | Out-Null } else { [WbInput]::Unicode($c) }; Start-Sleep -Milliseconds 15 } }
    'cmd' { foreach ($x in @('T')) { $k = Get-Vk $x; if ($Background) { [WbInput]::PostMessage($h, 0x100, [IntPtr]$k, [WbInput]::KeyL($k, $false)) | Out-Null; Start-Sleep -Milliseconds 60; [WbInput]::PostMessage($h, 0x101, [IntPtr]$k, [WbInput]::KeyL($k, $true)) | Out-Null } else { [WbInput]::Key($k, $false); Start-Sleep -Milliseconds 60; [WbInput]::Key($k, $true) } }; Start-Sleep -Milliseconds 1100
      foreach ($c in $a.ToCharArray()) { if ($Background) { [WbInput]::PostMessage($h, 0x102, [IntPtr][int]$c, [IntPtr]1) | Out-Null } else { [WbInput]::Unicode($c) }; Start-Sleep -Milliseconds 12 }
      Start-Sleep -Milliseconds 250; $k = Get-Vk 'ENTER'; if ($Background) { [WbInput]::PostMessage($h, 0x100, [IntPtr]$k, [WbInput]::KeyL($k, $false)) | Out-Null; Start-Sleep -Milliseconds 60; [WbInput]::PostMessage($h, 0x101, [IntPtr]$k, [WbInput]::KeyL($k, $true)) | Out-Null } else { [WbInput]::Key($k, $false); Start-Sleep -Milliseconds 60; [WbInput]::Key($k, $true) }; Start-Sleep -Milliseconds 900 }
    'wait' { Start-Sleep -Milliseconds ([int]$a) }
    'lmb' { Send-Button 0x2 0x201; Start-Sleep -Milliseconds 70; Send-Button 0x4 0x202; Start-Sleep -Milliseconds 80 }
    'rmb' { Send-Button 0x8 0x204; Start-Sleep -Milliseconds 70; Send-Button 0x10 0x205; Start-Sleep -Milliseconds 80 }
    'lmbdown' { Send-Button 0x2 0x201 }
    'lmbup' { Send-Button 0x4 0x202 }
    'rmbdown' { Send-Button 0x8 0x204 }
    'rmbup' { Send-Button 0x10 0x205 }
    'click' { $q = $a.Split(':'); $l = [IntPtr](([int]$q[1] -shl 16) -bor [int]$q[0]); [WbInput]::PostMessage($h, 0x200, [IntPtr]0, $l) | Out-Null; Start-Sleep -Milliseconds 80; [WbInput]::PostMessage($h, 0x201, [IntPtr]1, $l) | Out-Null; Start-Sleep -Milliseconds 70; [WbInput]::PostMessage($h, 0x202, [IntPtr]0, $l) | Out-Null; Start-Sleep -Milliseconds 120 }
    'rclick' { $q = $a.Split(':'); $l = [IntPtr](([int]$q[1] -shl 16) -bor [int]$q[0]); [WbInput]::PostMessage($h, 0x200, [IntPtr]0, $l) | Out-Null; Start-Sleep -Milliseconds 80; [WbInput]::PostMessage($h, 0x204, [IntPtr]2, $l) | Out-Null; Start-Sleep -Milliseconds 70; [WbInput]::PostMessage($h, 0x205, [IntPtr]0, $l) | Out-Null; Start-Sleep -Milliseconds 120 }
    'sclick' { $q = $a.Split(':'); $l = [IntPtr](([int]$q[1] -shl 16) -bor [int]$q[0]); $k = Get-Vk 'SHIFT'; [WbInput]::PostMessage($h, 0x100, [IntPtr]$k, [WbInput]::KeyL($k, $false)) | Out-Null; Start-Sleep -Milliseconds 60; [WbInput]::PostMessage($h, 0x200, [IntPtr]4, $l) | Out-Null; Start-Sleep -Milliseconds 80; [WbInput]::PostMessage($h, 0x201, [IntPtr]5, $l) | Out-Null; Start-Sleep -Milliseconds 70; [WbInput]::PostMessage($h, 0x202, [IntPtr]4, $l) | Out-Null; Start-Sleep -Milliseconds 80; [WbInput]::PostMessage($h, 0x101, [IntPtr]$k, [WbInput]::KeyL($k, $true)) | Out-Null; Start-Sleep -Milliseconds 120 }
    'wheel' { $q = $a.Split(':'); $wr = New-Object WbInput+RECT; [WbInput]::GetWindowRect($h, [ref]$wr) | Out-Null; $l = [IntPtr](((($wr.Top + 31 + [int]$q[1]) -band 0xFFFF) -shl 16) -bor (($wr.Left + 8 + [int]$q[0]) -band 0xFFFF)); [WbInput]::PostMessage($h, 0x20A, [IntPtr]([int]$q[2] -shl 16), $l) | Out-Null; Start-Sleep -Milliseconds 120 }
    'hover' { $q = $a.Split(':'); $l = [IntPtr](([int]$q[1] -shl 16) -bor [int]$q[0]); [WbInput]::PostMessage($h, 0x200, [IntPtr]0, $l) | Out-Null; Start-Sleep -Milliseconds 150 }
    'move' { $q = $a.Split(':'); [WbInput]::Mouse(0x1, [int]$q[0], [int]$q[1]) }
    'shot' {
      $r = New-Object WbInput+RECT; [WbInput]::GetWindowRect($h, [ref]$r) | Out-Null
      $w = $r.Right - $r.Left; $hh = $r.Bottom - $r.Top
      $bmp = New-Object System.Drawing.Bitmap $w, $hh
      $g = [System.Drawing.Graphics]::FromImage($bmp)
      if ($Background) { $dc = $g.GetHdc(); [WbInput]::PrintWindow($h, $dc, 2) | Out-Null; $g.ReleaseHdc($dc) } else { $g.CopyFromScreen($r.Left, $r.Top, 0, 0, $bmp.Size) }
      $g.Dispose()
      $file = Join-Path $shots ($a + '.png'); $bmp.Save($file, [System.Drawing.Imaging.ImageFormat]::Png); $bmp.Dispose(); Write-Output "shot $file"
    }
    default { throw "Unknown step $cmd" }
  }
}
