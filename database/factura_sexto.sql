-- Base de datos para la tarea de facturacion (Semana 7)
-- Ojo: borra la base factura_sexto si ya existe y la vuelve a crear
SET NAMES utf8mb4;
DROP DATABASE IF EXISTS factura_sexto;
CREATE DATABASE factura_sexto CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE factura_sexto;

CREATE TABLE empresas (
  id_empresa INT AUTO_INCREMENT PRIMARY KEY,
  ruc VARCHAR(13) NOT NULL,
  razon_social VARCHAR(150) NOT NULL,
  nombre_comercial VARCHAR(150) NOT NULL,
  direccion_matriz VARCHAR(200) NOT NULL,
  telefono VARCHAR(15),
  correo VARCHAR(100),
  obligado_contabilidad VARCHAR(2) NOT NULL DEFAULT 'NO',
  ambiente CHAR(1) NOT NULL DEFAULT '1',
  tipo_emision CHAR(1) NOT NULL DEFAULT '1'
);

CREATE TABLE clientes (
  id_cliente INT AUTO_INCREMENT PRIMARY KEY,
  identificacion VARCHAR(13) NOT NULL UNIQUE,
  razon_social VARCHAR(150) NOT NULL,
  direccion VARCHAR(200),
  telefono VARCHAR(15),
  correo VARCHAR(100)
);

CREATE TABLE impuestos (
  id_impuesto INT AUTO_INCREMENT PRIMARY KEY,
  descripcion VARCHAR(50) NOT NULL,
  porcentaje DECIMAL(5,2) NOT NULL
);

CREATE TABLE productos (
  id_producto INT AUTO_INCREMENT PRIMARY KEY,
  id_impuesto INT NOT NULL,
  descripcion VARCHAR(150) NOT NULL,
  precio_unitario DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (id_impuesto) REFERENCES impuestos(id_impuesto)
);

CREATE TABLE formas_pago (
  codigo VARCHAR(2) PRIMARY KEY,
  descripcion VARCHAR(100) NOT NULL
);

CREATE TABLE facturas (
  id_factura INT AUTO_INCREMENT PRIMARY KEY,
  id_empresa INT NOT NULL,
  id_cliente INT NOT NULL,
  establecimiento CHAR(3) NOT NULL DEFAULT '001',
  punto_emision CHAR(3) NOT NULL DEFAULT '001',
  secuencial CHAR(9) NOT NULL,
  fecha_emision DATE NOT NULL,
  codigo_documento CHAR(2) NOT NULL DEFAULT '01',
  clave_acceso VARCHAR(49),
  numero_autorizacion VARCHAR(49),
  fecha_autorizacion DATETIME,
  subtotal_0 DECIMAL(10,2) NOT NULL DEFAULT 0,
  subtotal_gravado DECIMAL(10,2) NOT NULL DEFAULT 0,
  subtotal DECIMAL(10,2) NOT NULL DEFAULT 0,
  descuento DECIMAL(10,2) NOT NULL DEFAULT 0,
  iva DECIMAL(10,2) NOT NULL DEFAULT 0,
  propina DECIMAL(10,2) NOT NULL DEFAULT 0,
  total DECIMAL(10,2) NOT NULL DEFAULT 0,
  moneda VARCHAR(10) NOT NULL DEFAULT 'DOLAR',
  estado VARCHAR(20) NOT NULL DEFAULT 'BORRADOR',
  FOREIGN KEY (id_empresa) REFERENCES empresas(id_empresa),
  FOREIGN KEY (id_cliente) REFERENCES clientes(id_cliente)
);

CREATE TABLE detalle_factura (
  id_detalle INT AUTO_INCREMENT PRIMARY KEY,
  id_factura INT NOT NULL,
  id_producto INT NOT NULL,
  descripcion VARCHAR(150),
  cantidad DECIMAL(10,2) NOT NULL,
  precio_unitario DECIMAL(10,2),
  descuento DECIMAL(10,2) NOT NULL DEFAULT 0,
  porcentaje_iva DECIMAL(5,2),
  subtotal DECIMAL(10,2),
  valor_iva DECIMAL(10,2),
  total DECIMAL(10,2),
  FOREIGN KEY (id_factura) REFERENCES facturas(id_factura),
  FOREIGN KEY (id_producto) REFERENCES productos(id_producto)
);

CREATE TABLE pagos (
  id_pago INT AUTO_INCREMENT PRIMARY KEY,
  id_factura INT NOT NULL,
  codigo_forma_pago VARCHAR(2) NOT NULL,
  valor DECIMAL(10,2) NOT NULL DEFAULT 0,
  plazo INT NOT NULL DEFAULT 0,
  unidad_tiempo VARCHAR(20) NOT NULL DEFAULT 'dias',
  FOREIGN KEY (id_factura) REFERENCES facturas(id_factura),
  FOREIGN KEY (codigo_forma_pago) REFERENCES formas_pago(codigo)
);

-- ===== Datos de prueba (inventados) =====
INSERT INTO empresas (ruc, razon_social, nombre_comercial, direccion_matriz, telefono, correo, obligado_contabilidad) VALUES
('0000000000000','COMERCIAL DEMOSTRACIÓN S.A.','TECNO STORE','Av. Quito y Tulcán, Santo Domingo','022750000','tecnostore.ventas@gmail.com','SI');

INSERT INTO clientes (identificacion, razon_social, direccion, telefono, correo) VALUES
('0000000001','Valeria Mendoza','Coop. 30 de Julio, Santo Domingo','0987451236','valeria0128@gmail.com'),
('0000000002','Kevin Zambrano','Av. Abraham Calazacón, Santo Domingo','0993126547','kevinzambrano21@gmail.com'),
('0000000003','Daniela Cedeño','Urb. Los Rosales, Santo Domingo','0968412305','dani.cedeno07@gmail.com');

INSERT INTO impuestos (descripcion, porcentaje) VALUES ('IVA 15%',15),('IVA 0%',0);

INSERT INTO productos (id_impuesto, descripcion, precio_unitario) VALUES
(1,'Laptop Lenovo',650),(1,'Mouse inalámbrico',15),(1,'Teclado USB',25),(1,'Monitor 24 pulgadas',160),
(1,'Impresora multifunción',210),(1,'Memoria USB 64GB',12),(1,'Disco SSD 480GB',45),(1,'Audífonos con micrófono',20),
(2,'Libro de programación',30),(1,'Soporte técnico',25);

INSERT INTO formas_pago VALUES ('01','Sin utilización del sistema financiero'),('16','Tarjeta de débito'),
('19','Tarjeta de crédito'),('20','Transferencia bancaria');

INSERT INTO facturas (id_empresa, id_cliente, secuencial, fecha_emision) VALUES
(1,1,'000000001','2026-12-08'),(1,2,'000000002','2026-12-09'),(1,3,'000000003','2026-12-10'),
(1,1,'000000004','2026-12-11'),(1,2,'000000005','2026-12-11'),(1,3,'000000006','2026-12-12');

-- factura 3 tiene muchos productos para probar el salto de pagina
INSERT INTO detalle_factura (id_factura, id_producto, cantidad, descuento) VALUES
(1,1,1,25),(1,10,1,0),
(2,2,2,0),(2,3,1,0),(2,9,1,0),
(4,4,1,10),(4,6,2,0),
(5,9,2,0),
(6,1,1,25),(6,10,1,0),
(3,1,1,0),
(3,2,2,0),
(3,3,3,0),
(3,4,1,0),
(3,5,2,0),
(3,6,3,0),
(3,7,1,0),
(3,8,2,0),
(3,9,3,0),
(3,10,1,0),
(3,1,2,0),
(3,2,3,0),
(3,3,1,0),
(3,4,2,0),
(3,5,3,0),
(3,6,1,0),
(3,7,2,0),
(3,8,3,0),
(3,9,1,0),
(3,10,2,0),
(3,1,3,0),
(3,2,1,0),
(3,3,2,0),
(3,4,3,0),
(3,5,1,0),
(3,6,2,0),
(3,7,3,0),
(3,8,1,0),
(3,9,2,0),
(3,10,3,0),
(3,1,1,0),
(3,2,2,0),
(3,3,3,0),
(3,4,1,0),
(3,5,2,0);

-- copia descripcion, precio e IVA desde productos
UPDATE detalle_factura d
INNER JOIN productos p ON p.id_producto = d.id_producto
INNER JOIN impuestos i ON i.id_impuesto = p.id_impuesto
SET d.descripcion = p.descripcion,
    d.precio_unitario = p.precio_unitario,
    d.porcentaje_iva = i.porcentaje,
    d.subtotal = d.cantidad * p.precio_unitario - d.descuento;

UPDATE detalle_factura SET valor_iva = ROUND(subtotal * porcentaje_iva / 100, 2);
UPDATE detalle_factura SET total = subtotal + valor_iva;

-- totales de cada factura
UPDATE facturas f
INNER JOIN (
  SELECT id_factura,
         SUM(IF(porcentaje_iva = 0, subtotal, 0)) AS base0,
         SUM(IF(porcentaje_iva > 0, subtotal, 0)) AS gravado,
         SUM(subtotal) AS sub, SUM(descuento) AS descu, SUM(valor_iva) AS iva
  FROM detalle_factura GROUP BY id_factura
) t ON t.id_factura = f.id_factura
SET f.subtotal_0 = t.base0, f.subtotal_gravado = t.gravado, f.subtotal = t.sub,
    f.descuento = t.descu, f.iva = t.iva, f.total = t.sub + t.iva;

INSERT INTO pagos (id_factura, codigo_forma_pago, valor)
SELECT id_factura, ELT(id_factura, '16', '20', '19', '01', '16', '16'), total FROM facturas;
