# Semana 7 - Reporte de factura con JavaScript

Autora: Karen Jacqueline Vilela Vásquez

Materia: Aplicaciones Web

En este proyecto consulto las facturas guardadas en MySQL, las muestro en pantalla y genero su reporte en PDF con JavaScript, usando la librería jsPDF. Lo hice a partir del ejercicio de clase. Los datos son de prueba y la factura no tiene validez tributaria.

# Tecnologías
Angular 22 (frontend)
PHP con PDO (API)
MySQL (base de datos)
jsPDF (PDF)

# Qué hace
Lista las facturas y muestra el detalle con el botón Ver
Descarga la factura en PDF, con IVA del 15%
Si hay muchos productos, pasa a otra página y numera las hojas
Avisa cuando hay un error y permite reintentar
Carpetas
backend: la API (api.php)
database: el script de la base de datos
frontend/facturas: el proyecto Angular

# Cómo ejecutarlo

Se necesita XAMPP (Apache), MySQL y Node.js 22.22.3 o superior.

Ejecutar database/factura_sexto.sql en MySQL Workbench. 
Copiar la carpeta backend en C:\xampp\htdocs\.......
El usuario y la clave de MySQL en api.php.
Encender Apache.
Abrir una terminal en frontend/facturas y ejecutar:
npm install
npm start
Entrar a http://localhost:4200/facturas.

Si Apache usa otro puerto, hay que cambiar la variable ruta en src/app/services/facturas.ts.
