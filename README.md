<div align="center">

# 🤖 AndroidOS Web

**Una experiencia Android simulada, interactiva y ligera que funciona directamente en tu navegador.**

![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=111)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-00c9a7?style=for-the-badge)

[Repositorio](https://github.com/anyelo888ra-ux/AndroidOS-Web) · [Reportar un error](https://github.com/anyelo888ra-ux/AndroidOS-Web/issues)

</div>

---

## 🇪🇸 Español

### ¿Qué es?

AndroidOS Web recrea la experiencia visual de un teléfono Android como una aplicación web. No es una máquina virtual ni ejecuta el sistema operativo Android real: sus aplicaciones y funciones son simulaciones implementadas con React, TypeScript, CSS y APIs permitidas del navegador.

El objetivo es ofrecer una interfaz convincente sin necesitar un dispositivo potente ni instalar una aplicación nativa.

### Funciones actuales

- Pantalla de inicio con reloj, widget del clima de demostración y dock.
- Cajón de aplicaciones con búsqueda.
- Panel de ajustes rápidos y notificaciones.
- Ajustes de tema y brillo.
- Pantalla de bloqueo y navegación del sistema.
- Multitarea con aplicaciones recientes: cambiar entre apps abiertas, cerrar una o todas y conservar su estado mientras permanezcan abiertas.
- Aplicaciones de demostración: Internet, Mensajes, Teléfono, Fotos, Cámara, Archivos, Notas, Clima, Play Store, YouTube, Gmail, GitHub, Maps, Drive, Calendario, Reloj y Calculadora.\n- Play Store permite instalar y desinstalar las aplicaciones de demostración; YouTube, Gmail, GitHub, Maps y Drive tienen interfaces locales de muestra.
- Diseño adaptable a pantallas pequeñas.
- Respeto por la preferencia de movimiento reducido.

> Las llamadas, mensajes, tienda y otras aplicaciones son demostraciones. No se conectan a servicios telefónicos ni representan funciones nativas de Android.

### Ejecutar localmente

Necesitas Node.js 20 o superior.

```bash
git clone https://github.com/anyelo888ra-ux/AndroidOS-Web.git
cd AndroidOS-Web
npm install
npm run dev
```

### Compilar

```bash
npm run build
```

Vite genera los archivos estáticos en `dist/`. GitHub Actions compila el proyecto y publica esa carpeta en GitHub Pages cuando hay cambios en `main`.

### Publicación

En GitHub, abre **Settings → Pages** y selecciona **GitHub Actions** como fuente de publicación si todavía no está configurada. Después de un despliegue correcto, el sitio estará disponible en:

https://anyelo888ra-ux.github.io/AndroidOS-Web/

### Tecnologías

- React 18
- TypeScript
- Vite 6
- CSS
- GitHub Actions
- GitHub Pages

### Colaboración con IA

El proyecto puede recibir contribuciones de ChatGPT, Gemini, GitHub Copilot y colaboradores humanos. Cada agente debe revisar el código existente, evitar sobrescribir trabajo ajeno y describir claramente sus cambios.

---

## 🇬🇧 English

AndroidOS Web is a lightweight browser-based Android-style interface simulation built with React and TypeScript. It does not run or emulate the actual Android operating system.

The project includes a home screen, app drawer, quick settings, notifications, lock screen, recent-app multitasking, and interactive demo apps. Open apps can be switched between or closed individually and retain their state while open. GitHub Actions builds the Vite app and deploys the static `dist/` output to GitHub Pages.

### Local development

Requires Node.js 20 or newer.

```bash
git clone https://github.com/anyelo888ra-ux/AndroidOS-Web.git
cd AndroidOS-Web
npm install
npm run dev
```

Build with `npm run build`. The generated static site is placed in `dist/`.

---

## License

This project is released under the MIT License. See [LICENSE](LICENSE).

## Disclaimer

Android is a trademark of Google LLC. This is an independent interface simulation and is not affiliated with or endorsed by Google.
