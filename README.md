# ⚔️ RPG Battle API

API REST para gestión de personajes RPG y simulación de batallas entre ellos. Construida con Node.js, Express.js y TypeScript.

## 📋 Tabla de Contenidos

- [Características](#-características)
- [Requisitos](#-requisitos)
- [Instalación](#-instalación)
- [Ejecución](#-ejecución)
- [Endpoints](#-endpoints)
  - [Crear Personaje](#1-crear-personaje)
  - [Listar Personajes](#2-listar-todos-los-personajes)
  - [Obtener Personaje por ID](#3-obtener-personaje-por-id)
  - [Actualizar Personaje](#4-actualizar-personaje)
  - [Eliminar Personaje](#5-eliminar-personaje)
  - [Simular Batalla](#6-simular-batalla)
- [Modelo de Datos](#-modelo-de-datos)
- [Sistema de Combate](#-sistema-de-combate)
- [Manejo de Errores](#-manejo-de-errores)
- [Tests](#-tests)
- [Estructura del Proyecto](#-estructura-del-proyecto)
- [Tecnologías](#-tecnologías)

## ✨ Características

- CRUD completo de personajes RPG con atributos y estadísticas de combate
- Sistema de batallas que calcula puntajes y determina un ganador
- Validación de datos (campos obligatorios, estadísticas en rango 1-100)
- Estadísticas por defecto (valor 10) cuando no se proporcionan
- Persistencia en archivo JSON local
- Manejo de errores global con respuestas consistentes
- Tests unitarios, de propiedades (fast-check) y de integración

## 📦 Requisitos

- Node.js >= 18
- npm

## 🚀 Instalación

```bash
git clone https://github.com/jadevx/dweb-cor2-t1.git
cd dweb-cor2-t1
npm install
```

## ▶️ Ejecución

```bash
# Modo desarrollo (con ts-node)
npm run dev

# Compilar a JavaScript
npm run build

# Modo producción (requiere compilar primero)
npm start

# Ejecutar tests
npm test
```

El servidor arranca en `http://localhost:3000` por defecto. Puedes cambiar el puerto con la variable de entorno `PORT`.

---

## 📡 Endpoints

### 1. Crear Personaje

**POST** `/api/personajes`

Crea un nuevo personaje RPG. Los campos `nombre` y `raza` son obligatorios. Las estadísticas son opcionales y toman valor 10 por defecto.

**Ejemplo con todas las estadísticas:**

```bash
# Crear personaje con estadísticas por defecto (todas quedan en 10)
curl -X POST http://localhost:3000/api/personajes \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Frodo",
    "raza": "Hobbit"
  }'
```

Respuesta `201 Created`:
```json
{
  "id": "502dfd63-b9c2-48ca-a1d4-b153e2d7bb08",
  "nombre": "Frodo",
  "colorDePiel": "",
  "raza": "Hobbit",
  "fuerza": 10,
  "agilidad": 10,
  "magia": 10,
  "conocimiento": 10
}
```

---

### 2. Listar todos los personajes

`GET /api/personajes`

Devuelve un arreglo con todos los personajes registrados. Si no hay ninguno, devuelve `[]`.

```bash
curl http://localhost:3000/api/personajes
```

Respuesta `200 OK`:
```json
[
  {
    "id": "ff56ccbb-301e-4ae2-9be0-2a9e959245ec",
    "nombre": "Gandalf",
    "colorDePiel": "blanco",
    "raza": "Mago",
    "fuerza": 30,
    "agilidad": 40,
    "magia": 95,
    "conocimiento": 90
  },
  {
    "id": "14d02e1a-c9a8-4034-8a94-115a103301ed",
    "nombre": "Aragorn",
    "colorDePiel": "",
    "raza": "Humano",
    "fuerza": 85,
    "agilidad": 75,
    "magia": 20,
    "conocimiento": 50
  }
]
```

---

### 3. Obtener personaje por ID

`GET /api/personajes/:id`

```bash
curl http://localhost:3000/api/personajes/ff56ccbb-301e-4ae2-9be0-2a9e959245ec
```

Respuesta `200 OK`:
```json
{
  "id": "ff56ccbb-301e-4ae2-9be0-2a9e959245ec",
  "nombre": "Gandalf",
  "colorDePiel": "blanco",
  "raza": "Mago",
  "fuerza": 30,
  "agilidad": 40,
  "magia": 95,
  "conocimiento": 90
}
```

Si el ID no existe, responde `404 Not Found`:
```json
{
  "error": "Personaje con id abc-123 no encontrado"
}
```

---

### 4. Actualizar personaje

`PUT /api/personajes/:id`

Actualiza solo los campos enviados. El ID no se puede cambiar.

```bash
curl -X PUT http://localhost:3000/api/personajes/ff56ccbb-301e-4ae2-9be0-2a9e959245ec \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Gandalf el Blanco",
    "magia": 99
  }'
```

Respuesta `200 OK`:
```json
{
  "id": "ff56ccbb-301e-4ae2-9be0-2a9e959245ec",
  "nombre": "Gandalf el Blanco",
  "colorDePiel": "blanco",
  "raza": "Mago",
  "fuerza": 30,
  "agilidad": 40,
  "magia": 99,
  "conocimiento": 90
}
```

---

### 5. Eliminar personaje

`DELETE /api/personajes/:id`

```bash
curl -X DELETE http://localhost:3000/api/personajes/502dfd63-b9c2-48ca-a1d4-b153e2d7bb08
```

Respuesta `200 OK`:
```json
{
  "mensaje": "Personaje eliminado exitosamente"
}
```

Si el ID no existe, responde `404 Not Found`:
```json
{
  "error": "Personaje con id 502dfd63-... no encontrado"
}
```

---

### 6. Simular batalla

`POST /api/batallas`

Enfrenta a dos personajes por sus IDs. Calcula el puntaje de combate de cada uno y determina un ganador.

```bash
curl -X POST http://localhost:3000/api/batallas \
  -H "Content-Type: application/json" \
  -d '{
    "personaje1Id": "ff56ccbb-301e-4ae2-9be0-2a9e959245ec",
    "personaje2Id": "14d02e1a-c9a8-4034-8a94-115a103301ed"
  }'
```

Respuesta `200 OK`:
```json
{
  "ganador": {
    "id": "14d02e1a-c9a8-4034-8a94-115a103301ed",
    "nombre": "Aragorn",
    "colorDePiel": "",
    "raza": "Humano",
    "fuerza": 85,
    "agilidad": 75,
    "magia": 20,
    "conocimiento": 50
  },
  "empate": false,
  "puntajes": {
    "personaje1": {
      "personaje": { "...": "datos de Gandalf" },
      "puntaje": 55.3
    },
    "personaje2": {
      "personaje": { "...": "datos de Aragorn" },
      "puntaje": 64.25
    }
  },
  "resumen": "Aragorn ganó la batalla con un puntaje de 64.25 contra 55.3"
}
```

Si los puntajes son iguales, `ganador` es `null` y `empate` es `true`.

---

## Fórmula de puntaje de combate

```
puntaje = fuerza × 0.4 + agilidad × 0.25 + magia × 0.2 + conocimiento × 0.15
```

| Estadística | Peso | Rol |
|-------------|------|-----|
| Fuerza | 0.40 | Daño físico |
| Agilidad | 0.25 | Evasión |
| Magia | 0.20 | Ataques especiales |
| Conocimiento | 0.15 | Bonificación estratégica |

---

## Manejo de errores

Todas las respuestas de error siguen el formato:

```json
{
  "error": "Mensaje descriptivo del error"
}
```

| Situación | Código HTTP | Ejemplo de mensaje |
|-----------|-------------|-------------------|
| Campo obligatorio faltante | 400 | `"El campo nombre es obligatorio"` |
| Estadística fuera de rango | 400 | `"La estadística fuerza debe ser un número entero entre 1 y 100"` |
| Personaje no encontrado | 404 | `"Personaje con id abc-123 no encontrado"` |
| Batalla contra sí mismo | 400 | `"Un personaje no puede batallar contra sí mismo"` |
| JSON malformado | 400 | `"Formato JSON inválido"` |
| Error interno | 500 | `"Error interno del servidor"` |

### Ejemplos de errores con curl

```bash
# Crear sin nombre → 400
curl -X POST http://localhost:3000/api/personajes \
  -H "Content-Type: application/json" \
  -d '{"raza": "Elfo"}'

# Crear sin raza → 400
curl -X POST http://localhost:3000/api/personajes \
  -H "Content-Type: application/json" \
  -d '{"nombre": "Legolas"}'

# Estadística fuera de rango → 400
curl -X POST http://localhost:3000/api/personajes \
  -H "Content-Type: application/json" \
  -d '{"nombre": "Sauron", "raza": "Maia", "fuerza": 200}'

# Obtener ID inexistente → 404
curl http://localhost:3000/api/personajes/no-existe

# Batalla con mismo ID → 400
curl -X POST http://localhost:3000/api/batallas \
  -H "Content-Type: application/json" \
  -d '{"personaje1Id": "abc-123", "personaje2Id": "abc-123"}'

# JSON malformado → 400
curl -X POST http://localhost:3000/api/personajes \
  -H "Content-Type: application/json" \
  -d '{invalid json}'
```

---

## Estructura del proyecto

```
src/
├── app.ts                         # Configuración de Express
├── server.ts                      # Punto de entrada
├── models/
│   ├── personaje.model.ts         # Interfaces de Personaje y DTOs
│   └── batalla.model.ts           # Interfaces de Batalla
├── errors/
│   └── app-error.ts               # Clases de error personalizadas
├── storage/
│   └── json-storage.service.ts    # Lectura/escritura de archivo JSON
├── repositories/
│   └── personaje.repository.ts    # Acceso a datos de personajes
├── services/
│   ├── personaje.service.ts       # Lógica de negocio de personajes
│   └── batalla.service.ts         # Lógica de combate
├── controllers/
│   ├── personaje.controller.ts    # Controlador HTTP de personajes
│   └── batalla.controller.ts      # Controlador HTTP de batallas
├── routes/
│   ├── personaje.routes.ts        # Rutas /api/personajes
│   └── batalla.routes.ts          # Rutas /api/batallas
├── middleware/
│   └── error.middleware.ts        # Middleware global de errores
└── utils/
    └── serialization.ts           # Utilidades de serialización
data/
    └── personajes.json            # Archivo de persistencia (autogenerado)
```

## Testing

El proyecto incluye tests unitarios, de integración y property-based testing con fast-check.

```bash
# Ejecutar todos los tests
npm test
```

- 17 test suites
- 115 tests
- 12 propiedades de correctitud validadas con datos aleatorios

## Tecnologías

- TypeScript
- Express.js 5
- UUID v4
- Jest + ts-jest
- fast-check (property-based testing)
- Supertest (integration testing)
