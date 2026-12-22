<div align="center">

<img src="public/img/fito-celebrando.webp" alt="Fito, la mascota de FitLife, celebrando" width="180">

# FitLife

**Arma tu plan. Carga la barra. Mira tu avance.**

App web para planificar entrenamientos, registrar cada sesión, anotar comidas y seguir tu progreso.

![React](https://img.shields.io/badge/React_19-0d0d0d?logo=react&logoColor=c4ff03)
![TypeScript](https://img.shields.io/badge/TypeScript-0d0d0d?logo=typescript&logoColor=c4ff03)
![Vite](https://img.shields.io/badge/Vite_7-0d0d0d?logo=vite&logoColor=c4ff03)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_4-0d0d0d?logo=tailwindcss&logoColor=c4ff03)
![Supabase](https://img.shields.io/badge/Supabase-0d0d0d?logo=supabase&logoColor=c4ff03)

</div>

![Portada de FitLife](docs/landing.webp)

## La idea

El progreso se carga en una barra: cada día que entrenas y cada sesión que terminas pone un disco. De un vistazo ves cuánto llevas y cuánto falta.

## Pruébala sin registrarte

**[Abrir FitLife](https://gaelfdzz.github.io/FitLife/)**

Pulsa **Probar la demo** en la portada, o inicia sesión con:

| Correo | Contraseña |
| --- | --- |
| `demo@fitlife.com` | `password` |

La demo trae perfil, planes e historial de sesiones. Vive en tu navegador, no en la base de datos: puedes editar y borrar lo que quieras, y se reinicia cada vez que entras.

## Funciones

- **Planes:** crea rutinas con objetivo, fechas, ejercicios y hora de aviso.
- **Sesiones:** cronómetro con pausa, series, repeticiones y peso por ejercicio. Si sales a la mitad, la retomas donde la dejaste.
- **Ejercicios:** biblioteca con búsqueda y filtros por nivel, equipo y tipo.
- **Nutrición:** comidas del día con calorías y macros.
- **Progreso:** gráficas de peso, entrenamientos, calorías y medidas, con exportación a CSV.
- **Logros, notificaciones y perfil:** medallas por puntos, avisos y cálculo de IMC.

| Inicio | Planes |
| --- | --- |
| ![Inicio](docs/inicio.webp) | ![Planes](docs/planes.webp) |
| **Sesión** | **Progreso** |
| ![Sesión de entrenamiento](docs/sesion.webp) | ![Progreso](docs/progreso.webp) |

## Fito

<img src="public/img/fito-barra.webp" alt="Fito levantando una barra" width="150" align="right">

Fito es la mascota de FitLife y reacciona a lo que pasa en la app: celebra cuando terminas una sesión, descansa cuando la pausas, se duerme si no quedan avisos y se confunde cuando algo falla. En Inicio te sigue con la mirada y te anima si lo tocas.

<br clear="right">

## Tecnologías

| Área | Herramientas |
| --- | --- |
| Interfaz | React 19, TypeScript, React Router |
| Estilos | Tailwind CSS 4, Archivo Variable, Lucide |
| Animación | GSAP, con respeto a la preferencia de movimiento reducido |
| Gráficas | MUI X Charts |
| Cuentas y datos | Supabase |
| Compilación | Vite 7, ESLint |

## Instalación

Necesitas Node.js 20.19 o posterior (o 22.12+).

```bash
git clone https://github.com/GaelFdzz/FitLife.git
cd FitLife
npm install
```

Crea un archivo `.env` en la raíz:

```env
VITE_SUPABASE_URL=http://localhost:54321
VITE_SUPABASE_ANON_KEY=demo
```

Con esos valores de relleno funciona la cuenta demo. Para registrar cuentas reales, cámbialos por los de tu proyecto de Supabase.

```bash
npm run dev
```

La app se abre en `http://localhost:5173`.

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Revisa los tipos y compila en `dist` |
| `npm run preview` | Sirve la versión compilada |
| `npm run lint` | Revisa el código con ESLint |

<details>
<summary><b>Tablas que usa en Supabase</b></summary>

El repositorio no incluye el esquema SQL. El código espera estas tablas:

| Tabla | Contenido |
| --- | --- |
| `profiles` | Datos y medidas de cada persona |
| `exercises` | Catálogo de ejercicios |
| `exercise_plans` | Planes, fechas y sesiones completadas |
| `plan_exercises` | Ejercicios de cada plan, con series, repeticiones y peso |
| `workout_sessions` | Sesiones iniciadas, terminadas y canceladas |
| `user_exercise_logs` | Lo que se hizo en cada ejercicio |
| `notifications` | Avisos programados |

También usa la función `increment_session_exercises(session_id)`.

</details>

## Publicación

Cada cambio en `main` se publica en GitHub Pages con [este flujo](.github/workflows/pages.yml). Para activar las cuentas reales, añade `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` en **Settings → Secrets and variables → Actions → Variables**.

## Estructura

```text
src/
├── components/   Piezas compartidas, Fito y secciones de la portada
│   ├── landing/
│   └── ui/       Barra, botones, modales y campos
├── context/      Sesión de usuario
├── hooks/        Avisos de entrenamiento
├── layout/       Menú y estructura del panel
├── lib/          Supabase, cuenta demo y animaciones
└── pages/        Una por pantalla
```

## Estado del proyecto

Proyecto de portafolio. Las cuentas, el perfil, los planes y las sesiones usan datos reales. Las estadísticas de Inicio, Nutrición, Progreso, Logros y la lista de notificaciones muestran por ahora datos de ejemplo.

## Créditos

Fotos de [Unsplash](https://unsplash.com) y de [Santeri Viinamäki](https://commons.wikimedia.org/wiki/File:Dumbbells_on_rack_20180112.jpg), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0).
