<#
  Entrega la aplicación en http://localhost:22633/ con lo que ya trae Windows.
  Responde solo a este equipo y solo con los archivos de la carpeta «aplicacion».
  Lo abre Iniciar-BANFE.bat.
#>
param([switch]$SinNavegador)

$ErrorActionPreference = 'Stop'

# El puerto no cambia nunca: el navegador guarda las evaluaciones por dirección, y con otro
# puerto parecerían perdidas.
$direccion = 'http://localhost:22633/'

$tipos = @{
  '.html'  = 'text/html; charset=utf-8'
  '.js'    = 'text/javascript; charset=utf-8'
  '.css'   = 'text/css; charset=utf-8'
  '.svg'   = 'image/svg+xml'
  '.png'   = 'image/png'
  '.jpg'   = 'image/jpeg'
  '.webp'  = 'image/webp'
  '.woff2' = 'font/woff2'
}

# Las mismas cabeceras de seguridad que el sitio publicado.
$configuracion = Get-Content -LiteralPath (Join-Path $PSScriptRoot 'vercel.json') -Raw -Encoding UTF8
$cabeceras = ($configuracion | ConvertFrom-Json).headers.headers

# Todo lo que se entrega se lee ahora. Después no se vuelve al disco: una dirección que no esté
# en esta lista no existe, y reemplazar la carpeta no mezcla dos versiones.
$carpeta = (Get-Item -LiteralPath (Join-Path $PSScriptRoot 'aplicacion')).FullName
$archivos = @{}
foreach ($archivo in Get-ChildItem -LiteralPath $carpeta -Recurse -File) {
  $archivos[$archivo.FullName.Substring($carpeta.Length).Replace('\', '/')] = @{
    tipo      = $tipos[$archivo.Extension]
    contenido = [System.IO.File]::ReadAllBytes($archivo.FullName)
  }
}
$archivos['/'] = $archivos['/index.html']

$servidor = New-Object System.Net.HttpListener
$servidor.Prefixes.Add($direccion)
try {
  $servidor.Start()
} catch {
  $motivo = $_.Exception.GetBaseException().Message
  $ocupante = try { (Invoke-WebRequest -Uri $direccion -UseBasicParsing -TimeoutSec 5).Content } catch { '' }
  if ($ocupante -match '<title>BANFE-2</title>') {
    Write-Host 'La aplicación ya estaba abierta en otra ventana.'
    if (-not $SinNavegador) { Start-Process $direccion }
    exit 0
  }
  Write-Host 'No se pudo abrir: otro programa usa el puerto 22633.' -ForegroundColor Yellow
  Write-Host 'Reinicia el equipo y prueba de nuevo. Tus evaluaciones siguen en el navegador.'
  Write-Host "Detalle: $motivo"
  exit 1
}

Write-Host "La aplicación está abierta en $direccion"
Write-Host 'Deja esta ventana abierta mientras la usas. Para apagarla, ciérrala.'
Write-Host ''
Write-Host 'Las evaluaciones se guardan en el navegador, no en esta carpeta: usa siempre el mismo.'
if (-not $SinNavegador) { Start-Process $direccion }

try {
  while ($true) {
    # Se espera por ratos: durante una espera sin límite, Ctrl+C no responde.
    $llegada = $servidor.GetContextAsync()
    while (-not $llegada.Wait(500)) { }
    $peticion = $llegada.Result.Request
    $respuesta = $llegada.Result.Response
    try {
      foreach ($cabecera in $cabeceras) { $respuesta.Headers.Set($cabecera.key, $cabecera.value) }
      $respuesta.Headers.Set('Cache-Control', 'no-cache')
      $archivo = $archivos[$peticion.Url.AbsolutePath]
      if (-not $peticion.IsLocal) {
        $respuesta.StatusCode = 403
      } elseif ($peticion.HttpMethod -notin 'GET', 'HEAD') {
        $respuesta.StatusCode = 405
      } elseif (-not $archivo) {
        $respuesta.StatusCode = 404
      } else {
        $respuesta.ContentType = $archivo.tipo
        $respuesta.ContentLength64 = $archivo.contenido.Length
        if ($peticion.HttpMethod -eq 'GET') {
          $respuesta.OutputStream.Write($archivo.contenido, 0, $archivo.contenido.Length)
        }
      }
      $respuesta.Close()
    } catch [System.Net.HttpListenerException], [System.ObjectDisposedException] {
      # El navegador cortó antes de recibirlo todo, por ejemplo al recargar.
      $respuesta.Abort()
    } catch {
      Write-Host "No se pudo entregar $($peticion.RawUrl): $($_.Exception.GetBaseException().Message)"
      $respuesta.Abort()
    }
  }
} finally {
  $servidor.Close()
}
