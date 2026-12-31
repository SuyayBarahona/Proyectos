# Gestor

Una app para anotar tareas y moverlas de pendiente a en proceso y terminada. La hice para aprender a conectar un frontend con un backend y una base de datos.

Cada usuario tiene su cuenta y ve solo sus tareas. También se puede buscar, filtrar por prioridad o estado y usar desde el celular.

Está hecha con HTML, CSS y JavaScript sin frameworks, Node con Express y PostgreSQL.

Las dependencias principales son Express, pg, bcrypt, jsonwebtoken, cors y dotenv. Se instalan solas con npm install.

## Para probarla

Creá una base llamada `gestor` y cargá las tablas:

    createdb -U postgres gestor
    psql -U postgres -d gestor -f schema.sql

Dentro de `backend`, armá un archivo `.env` con tus datos:

    DB_USER=
    DB_HOST=localhost
    DB_NAME=gestor
    DB_PASSWORD=
    DB_PORT=5432
    JWT_SECRET=

En `JWT_SECRET` va cualquier texto largo y difícil de adivinar.

Después, en esa misma carpeta:

    npm install
    npm run dev
    npm install express pg cors dotenv bcrypt jsonwebtoken
    npm install -D nodemon

Por último abrí `frontend/login.html` con Live Server. Tiene que ser en `http://127.0.0.1:5500`, porque el servidor solo acepta pedidos desde ahí.

Por ahora funciona solo en local.