# Vinyl Room VR

Tocadiscos web interactivo, independiente de Órbita VR. Abre `index.html` desde un alojamiento HTTPS, p. ej. GitHub Pages, en Meta Quest Browser. Añade archivos de audio propios o prueba las tres demos originales, pulsa Entrar en VR, apunta a una funda con un mando, mantén el gatillo y suéltalo al apuntar al plato del tocadiscos. También puedes usar el reproductor en el navegador sin VR. Los archivos importados se guardan localmente con IndexedDB; no se suben al servidor.

La sección Spotify abre la biblioteca y la búsqueda oficiales y permite pegar una URL de Spotify para mostrar su reproductor oficial fuera de la escena 3D. No integra Spotify Connect ni recoge credenciales ni controla Spotify mediante gestos. Esta separación respeta las restricciones de la [política de desarrolladores de Spotify](https://developer.spotify.com/policy). La disponibilidad de reproducción depende del reproductor oficial y de la sesión del usuario.

Se necesita WebGL 2 y WebXR para la experiencia inmersiva. Si no están disponibles se ofrece una vista previa 2D funcional. La interacción inmersiva requiere comprobación en un visor físico.
