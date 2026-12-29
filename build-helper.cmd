@echo off
setlocal
set "ROOT=%~dp0"
set "CSC=%WINDIR%\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
if not exist "%CSC%" set "CSC=%WINDIR%\Microsoft.NET\Framework\v4.0.30319\csc.exe"
if not exist "%CSC%" (
  echo .NET Framework 4.x csc.exe was not found.
  exit /b 1
)
if not exist "%ROOT%bin" mkdir "%ROOT%bin"
"%CSC%" /nologo /target:winexe /platform:anycpu /optimize+ /out:"%ROOT%bin\screenshot-helper.exe" /r:System.dll /r:System.Core.dll /r:System.Drawing.dll /r:System.Windows.Forms.dll "%ROOT%helper\ScreenshotHelper.cs"
if errorlevel 1 exit /b 1
echo Built "%ROOT%bin\screenshot-helper.exe"
