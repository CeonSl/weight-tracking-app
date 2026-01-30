# Weight Tracking App

Una aplicación web para hacer seguimiento de tu peso diariamente, construida con Astro, React, shadcn/ui y PostgreSQL.

## 🚀 Características

- ✅ Registro diario de peso
- 📊 Visualización gráfica del progreso
- 📝 Notas opcionales para cada entrada
- 🗑️ Eliminación de entradas
- 💾 Persistencia de datos en PostgreSQL
- 🎨 Interfaz moderna con shadcn/ui
- 📱 Diseño responsive

## 📋 Requisitos Previos

- Node.js 18+
- PostgreSQL 12+

## 🛠️ Instalación

1. **Instalar dependencias:**

```bash
npm install
```

2. **Configurar la base de datos:**

Crear una base de datos PostgreSQL llamada `weight_tracker`:

```bash
createdb weight_tracker
```

3. **Configurar variables de entorno:**

Copia el archivo `.env.example` a `.env` y ajusta las credenciales:

```bash
cp .env.example .env
```

Edita `.env` con tus credenciales de PostgreSQL:

```
DB_USER=postgres
DB_HOST=localhost
DB_NAME=weight_tracker
DB_PASSWORD=tu_contraseña
DB_PORT=5432
```

4. **Iniciar el servidor de desarrollo:**

```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:4321`

## 🗄️ Base de Datos

La tabla se crea automáticamente al iniciar la aplicación. La estructura es:

```sql
CREATE TABLE weight_entries (
  id SERIAL PRIMARY KEY,
  weight DECIMAL(5, 2) NOT NULL,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(date)
);
```

## 🏗️ Estructura del Proyecto

```
/
├── src/
│   ├── components/
│   │   ├── ui/              # Componentes shadcn/ui
│   │   ├── WeightForm.tsx   # Formulario de ingreso
│   │   ├── WeightChart.tsx  # Gráfico y historial
│   │   └── WeightTracker.tsx # Componente principal
│   ├── lib/
│   │   ├── db.ts           # Configuración PostgreSQL
│   │   └── utils.ts        # Utilidades
│   ├── pages/
│   │   ├── api/
│   │   │   └── weight.ts   # API endpoints
│   │   └── index.astro     # Página principal
│   └── styles/
│       └── globals.css     # Estilos globales
├── astro.config.mjs
├── tailwind.config.mjs
└── package.json
```

## 🎨 Tecnologías

- **Astro** - Framework web
- **React** - Librería UI
- **shadcn/ui** - Componentes UI
- **Tailwind CSS** - Estilos
- **PostgreSQL** - Base de datos
- **Recharts** - Gráficos
- **TypeScript** - Tipado estático

## 📝 Uso

1. Ingresa tu peso diario en el formulario
2. Selecciona la fecha (por defecto es hoy)
3. Opcionalmente agrega notas
4. Visualiza tu progreso en el gráfico
5. Revisa tu historial de entradas
6. Elimina entradas si es necesario

## 🧞 Comandos

| Command           | Action                                       |
| :---------------- | :------------------------------------------- |
| `npm install`     | Installs dependencies                        |
| `npm run dev`     | Starts local dev server at `localhost:4321`  |
| `npm run build`   | Build your production site to `./dist/`      |
| `npm run preview` | Preview your build locally, before deploying |

## 🚀 Producción

Para compilar para producción:

```bash
npm run build
npm run preview
```

## 📄 Licencia

MIT
