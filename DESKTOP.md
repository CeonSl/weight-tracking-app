# Ejecutar la aplicación Desktop

## ⚠️ IMPORTANTE: Problema resuelto

La aplicación desktop no guardaba porque:

1. ❌ No tenía permisos HTTP en Tauri
2. ❌ Usaba rutas relativas que no funcionan en protocolo `tauri://`
3. ❌ **Necesita que el servidor Astro esté corriendo en el puerto 4321**

### Solución implementada

✅ Se agregaron permisos HTTP en `src-tauri/capabilities/default.json`
✅ Se modificaron los componentes para usar URLs absolutas cuando se ejecutan en Tauri
✅ Se detecta automáticamente el entorno (web vs desktop)

## Cómo ejecutar la aplicación Desktop

### Paso 1: Asegurar que PostgreSQL esté corriendo

```bash
# Verifica que PostgreSQL esté activo en el puerto 5433
docker-compose up -d
```

### Paso 2: Ejecutar en modo desarrollo

**Opción A: Comando completo (recomendado)**

```bash
npm run tauri dev
```

Este comando hace automáticamente:

- Inicia el servidor Astro en `http://localhost:4321`
- Compila y ejecuta la aplicación Tauri
- La app se conecta al servidor local

**Opción B: Iniciar manualmente (para debugging)**

Terminal 1 - Servidor Astro:

```bash
npm run dev
```

Terminal 2 - App Tauri:

```bash
cd src-tauri
cargo tauri dev
```

### Paso 3: Verificar que funciona

1. La aplicación desktop debería abrir automáticamente
2. Intenta registrar un peso
3. Deberías ver el dato guardado y el gráfico actualizado

## Arquitectura de la aplicación

```
┌─────────────────────┐
│   Tauri Desktop     │
│  (Rust + WebView)   │
│                     │
│  ┌───────────────┐  │
│  │ Astro Frontend│  │
│  │  (React/TS)   │  │
│  └───────┬───────┘  │
└──────────┼──────────┘
           │ HTTP fetch a localhost:4321
           ▼
    ┌──────────────┐
    │ Astro Server │
    │ localhost:   │
    │    4321      │
    └──────┬───────┘
           │
           ▼
    ┌──────────────┐
    │ PostgreSQL   │
    │  Port 5433   │
    └──────────────┘
```

**La app desktop necesita que el servidor Astro esté corriendo** porque:

- Astro maneja las rutas API (`/api/weight`)
- Astro se conecta a PostgreSQL
- La app desktop hace peticiones HTTP al servidor local

---

# Convertir a Aplicación de Escritorio

## Prerrequisitos

Antes de compilar la aplicación de escritorio necesitas instalar:

### Windows

1. **Microsoft Visual Studio C++ Build Tools**
   - Descarga desde: https://visualstudio.microsoft.com/visual-cpp-build-tools/
   - Durante la instalación, selecciona "Desktop development with C++"

2. **WebView2** (generalmente ya viene instalado en Windows 10/11)
   - Si no está instalado: https://developer.microsoft.com/microsoft-edge/webview2/

3. **Rust**
   ```bash
   # Descarga e instala desde: https://rustup.rs/
   # O usa este comando en PowerShell:
   winget install --id=Rustlang.Rustup -e
   ```

### macOS

```bash
# Instalar Xcode Command Line Tools
xcode-select --install

# Instalar Rust
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
```

### Linux

```bash
# Debian/Ubuntu
sudo apt update
sudo apt install libwebkit2gtk-4.1-dev \
  build-essential \
  curl \
  wget \
  file \
  libxdo-dev \
  libssl-dev \
  libayatana-appindicator3-dev \
  librsvg2-dev

# Instalar Rust
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
```

## Instalación

1. **Instalar dependencias de Tauri:**

```bash
npm install
```

2. **Generar iconos de la aplicación:**

Necesitas crear un icono PNG de 1024x1024 y colocarlo en `src-tauri/icons/icon.png`, luego ejecutar:

```bash
# Este comando generará todos los tamaños necesarios automáticamente
npm run tauri icon src-tauri/icons/icon.png
```

Si no tienes un icono, puedes usar un PNG temporal por ahora.

## Desarrollo

Para ejecutar la aplicación en modo desarrollo:

```bash
npm run tauri:dev
```

Esto iniciará:

1. El servidor de Astro en http://localhost:4321
2. La ventana de escritorio de Tauri

## Compilar para Producción

Para crear el ejecutable de la aplicación:

```bash
npm run tauri:build
```

El ejecutable se generará en:

- Windows: `src-tauri/target/release/bundle/nsis/`
- macOS: `src-tauri/target/release/bundle/dmg/`
- Linux: `src-tauri/target/release/bundle/deb/` o `appimage/`

## Características de la App de Escritorio

✅ Ventana nativa del sistema operativo
✅ Sin necesidad de navegador
✅ Instalable como aplicación normal
✅ Tamaño reducido (~10MB vs ~100MB con Electron)
✅ Mejor rendimiento
✅ Acceso al sistema de archivos (si se necesita en el futuro)

## Notas Importantes

1. **Base de datos**: La app de escritorio necesitará PostgreSQL instalado localmente o usar SQLite como alternativa más portable.

2. **Variables de entorno**: Asegúrate de que el archivo `.env` esté presente o la app use valores por defecto.

3. **Primera compilación**: La primera vez que compiles puede tardar varios minutos porque Rust descarga y compila todas las dependencias.

## Alternativa: SQLite para Mayor Portabilidad

Si quieres que la app sea completamente portable sin necesidad de PostgreSQL, considera cambiar a SQLite. Avísame si necesitas ayuda con esa migración.
