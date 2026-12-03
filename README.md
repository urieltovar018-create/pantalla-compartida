# Pantalla compartida

Compartí la pantalla de tu computadora y dejá que otros la vean con un código de 6 caracteres.
No hace falta cuenta para entrar. El video va directo entre navegadores (WebRTC);
el servidor solo los presenta entre sí.

## Probarlo en tu compu (opcional)
1. Instalá Node.js 18 o más nuevo: https://nodejs.org
2. En esta carpeta: `npm install` y después `npm start`
3. Abrí http://localhost:3000 (en localhost la captura de pantalla funciona sin HTTPS)

## Publicarlo gratis en Render
1. Creá una cuenta en https://github.com y subí esta carpeta como repositorio nuevo.
2. Creá una cuenta en https://render.com y elegí New > Web Service, conectá tu repositorio.
3. Configuración: Runtime Node, Build Command `npm install`, Start Command `npm start`, plan Free.
4. Cuando termine, Render te da un enlace https://tu-app.onrender.com. Ese es tu sitio.

Notas:
- La captura de pantalla exige HTTPS; Render lo da automáticamente.
- En el plan gratis, el sitio se duerme tras un rato sin uso y la primera visita tarda ~1 minuto en despertar.
- Funciona en Chrome o Edge de computadora. En celular no se puede compartir pantalla desde el navegador (sí se puede ver).
- Solo usa servidores STUN. En redes muy restrictivas (algunas empresas o colegios) puede fallar y haría falta un servidor TURN.
- Máximo 20 espectadores por sala (se cambia en server.js).
