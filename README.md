<p align="center"><img src="docs/cover.png" alt="Teselia" width="100%"></p>

# Teselia

Plataforma web para gestionar una cartera de activos inmobiliarios (inmuebles adjudicados, créditos hipotecarios, cesiones de remate y subastas) y el embudo comercial de los inversores que los compran.

[![Licencia MIT](https://img.shields.io/badge/licencia-MIT-blue.svg)](LICENSE)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6)
![Next.js](https://img.shields.io/badge/Next.js-16-black)
![Estado](https://img.shields.io/badge/estado-funcional%20(demo)-success)

> Desarrollado para una empresa del sector inmobiliario (anonimizada). Esta es una **versión de porfolio**: reproduce la arquitectura y la lógica de dominio de la plataforma original, pero sin su marca, sus datos ni sus integraciones privadas. Todos los activos, carteras, personas y precios que se ven son **inventados** y se generan al vuelo.

## Qué hace

- **Catálogo de activos** con filtros (texto, modalidad, tipo, provincia, precio máximo, solo disponibles), orden por descuento, precio o fecha y dos vistas: tarjetas y tabla.
- **Motor de precio único**: una sola función decide el precio publicado de cada activo según su modalidad (REO, NPL, CDR, subasta) y lo explica paso a paso en la ficha («De dónde sale el precio»).
- **Ficha de activo** con números de la inversión (coste total, renta estimada, rentabilidad bruta y neta, escenario de reventa), cronología de la ejecución hipotecaria en los NPL, mapa y la lista de inversores afines.
- **CRM de inversores**: tablero por fases (Nuevo, Contactado, Oferta, Reservado, Escritura), con días en fase, aviso de demora y la **próxima acción** que toca con cada cliente.
- **Afinidad inversor-activo** de 0 a 100 con los motivos que la justifican (provincia, tipo, modalidad, presupuesto, rentabilidad mínima, ocupación).
- **Panel** con indicadores de la cartera, el embudo acumulado con conversión entre fases, la lista «Hoy toca» y la actividad reciente; y un **mapa** de todos los activos disponibles.

## Capturas

| Panel | Mapa |
|---|---|
| ![Panel](docs/screenshots/panel.png) | ![Mapa](docs/screenshots/mapa.png) |

| Catálogo (tarjetas) | Catálogo (tabla, por descuento) |
|---|---|
| ![Activos](docs/screenshots/activos.png) | ![Lista de activos](docs/screenshots/activos-lista.png) |

| Ficha de un inmueble adjudicado | Ficha de un crédito (NPL) con su ejecución |
|---|---|
| ![Ficha REO](docs/screenshots/ficha-reo.png) | ![Ficha NPL](docs/screenshots/ficha-npl.png) |

| Tablero de clientes | Detalle de un cliente |
|---|---|
| ![Clientes](docs/screenshots/clientes.png) | ![Cliente](docs/screenshots/cliente.png) |

## Arquitectura

```mermaid
flowchart LR
    subgraph Navegador
        UI[Páginas React<br/>Panel, Activos, Mapa, Clientes]
        MAP[MapLibre GL]
    end
    subgraph Servidor Next.js
        RSC[Server Components<br/>y API /api/activos]
        DOM[dominio/<br/>precio, embudo, afinidad,<br/>métricas, ejecución]
        REPO{{Repositorio}}
        DEMO[Repositorio demo<br/>datos inventados en memoria]
        SB[Repositorio Supabase<br/>PostgREST, clave solo en servidor]
    end
    PG[(PostgreSQL / Supabase<br/>supabase/schema.sql)]

    UI --> RSC
    MAP --> UI
    RSC --> DOM
    RSC --> REPO
    REPO -- sin credenciales --> DEMO
    REPO -- SUPABASE_URL + clave --> SB
    SB --> PG
```

- `src/dominio/`: lógica pura y testeada (sin React ni base de datos). Es lo que tiene valor del proyecto.
- `src/datos/`: un «puerto» `Repositorio` con dos adaptadores. Las páginas no saben si leen la demo o Supabase.
- `src/app/`: rutas del App Router, todas renderizadas en el servidor; solo el mapa es componente de cliente.
- `supabase/schema.sql`: estructura de tablas, tipos, índices y vistas. `supabase/seed.sql` carga los mismos datos de la demo.

## Tecnologías

- Next.js 16 (App Router, Server Components, Turbopack) y React 19
- TypeScript estricto
- Tailwind CSS 4
- Supabase (PostgreSQL + PostgREST) mediante `@supabase/supabase-js`
- MapLibre GL con teselas libres de OpenFreeMap (sin clave)
- Vitest para los tests del dominio

## Puesta en marcha

Requisitos: Node.js 20.9 o superior y npm.

```bash
git clone https://github.com/pau-olive/teselia-plataforma-inmobiliaria.git
cd teselia-plataforma-inmobiliaria
npm install
npm run dev          # http://localhost:3000
```

Sin configurar nada arranca en **modo demo** (el lateral lo indica): 72 activos, 4 carteras, 4 gestores y unos 40 clientes inventados, generados de forma determinista. Las fechas son relativas a hoy, así que el panel siempre tiene actividad reciente.

Compilación de producción:

```bash
npm run build
npm start            # http://localhost:3000
```

### Con tu propia base de datos (opcional)

1. Crea un proyecto en Supabase (o cualquier PostgreSQL 15 con PostgREST).
2. Ejecuta `supabase/schema.sql` y, si quieres datos de ejemplo, `supabase/seed.sql` (se regenera con `npm run seed:sql`).
3. Copia `.env.example` a `.env.local` y rellena `SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY`. Se leen solo en el servidor.
4. `TESELIA_DEMO=1` fuerza el modo demo aunque haya credenciales.

## Uso

- `/` panel general.
- `/activos?categoria=NPL&provincia=Murcia&orden=descuento&disponibles=1` catálogo filtrado (los filtros viven en la URL, se pueden compartir).
- `/activos/<id>` ficha del activo con el desglose del precio.
- `/clientes?gestor=g-2` tablero de un gestor concreto; `/clientes/<id>` detalle.
- `/mapa` mapa de los activos disponibles.
- API JSON:

```bash
curl "http://localhost:3000/api/activos?categoria=REO&tipo=vivienda&disponibles=1&orden=descuento"
# { "total": 15, "filtro": {...}, "activos": [ { "referencia": "TS-1161", "precioPublicado": 40900, ... } ] }
```

La API no expone el precio interno de la cartera, solo el publicado.

Tests y comprobación de tipos:

```bash
npm test             # 40 tests del dominio
npm run type-check
```

Si tu shell tiene `NODE_ENV=production`, npm no instala las dependencias de desarrollo (Vitest): usa `npm install --include=dev`. La compilación no lo necesita.

## Estructura del repositorio

```
src/
  app/                 rutas: panel, activos, activos/[id], clientes, clientes/[id], mapa, api/activos
  componentes/         UI compartida (navegación, tarjetas, mapa, iconos SVG)
  datos/
    repositorio.ts     interfaz común
    demo/              generador determinista de datos inventados
    supabase/          adaptador PostgREST
  dominio/             precio, embudo, afinidad, filtros, métricas, ejecución hipotecaria (+ tests)
supabase/
  schema.sql           estructura (sin datos reales)
  seed.sql             datos de demo generados
scripts/generar-seed.ts
docs/                  portada y capturas
```

## Decisiones técnicas

- **Un único motor de precio con explicación.** Si el precio se calcula en cada pantalla, tarde o temprano la ficha, el catálogo y la API enseñan cifras distintas. Aquí `calcularPrecio()` es la única implementación: recibe una entrada declarativa, aplica reglas por modalidad con prioridad explícita (precio manual, tope por valoración, margen de cartera, deuda frente a valoración en NPL) y devuelve, además del precio, la regla aplicada y los pasos. La ficha muestra esos pasos tal cual, así nadie tiene que preguntar de dónde sale un número.
- **Umbrales de plausibilidad.** Los datos de las carteras llegan de hojas de cálculo: un «150» puede ser 150.000 euros o un porcentaje. Cualquier cifra por debajo de un mínimo se trata como ausente y el activo pasa a «Consultar precio» en lugar de publicarse a 150 euros.
- **Próxima acción como función pura.** La base de datos guarda diez estados finos por cliente; el equipo trabaja con cinco fases. `proximaAccion()` mira solo la fila del cliente (estado, fechas, acuerdo de confidencialidad, oferta aceptada) y devuelve qué hacer, por qué y con qué urgencia. No escribe nada, así que se puede testear y reutilizar en el panel, el tablero y la ficha.
- **Puerto de datos con modo demo determinista.** Las páginas dependen de una interfaz `Repositorio`. Sin credenciales se usa un generador con semilla fija (mismos datos en cada arranque, capturas y tests estables) y el mismo generador produce `seed.sql`, de modo que la demo y la base de datos de ejemplo coinciden.
- **Secretos solo en el servidor.** La clave de Supabase se lee en módulos marcados `server-only`; el navegador nunca habla con la base de datos y la API pública filtra los campos internos.

## Estado y siguientes pasos

Funcional en modo demo y con Supabase en lectura. Respecto a la plataforma original, esta versión deja fuera a propósito todo lo que no se podía anonimizar con seguridad o depende de servicios privados:

- Autenticación y roles (en el original, Supabase Auth con roles de gestor, inversor y administrador). El esquema ya reserva `gestores.usuario_id`.
- Escritura desde la interfaz: alta de interacciones, cambio de fase y edición de activos.
- Importación de carteras desde hojas de cálculo y los procesos de valoración por comparables.
- Envío de correos, firma de acuerdos de confidencialidad, generación de dosieres en PDF e internacionalización (el original tenía cinco idiomas).

## Licencia

MIT. Ver [LICENSE](LICENSE).

## Autor

Pau Olivé - https://pau-olive.github.io - https://github.com/pau-olive
