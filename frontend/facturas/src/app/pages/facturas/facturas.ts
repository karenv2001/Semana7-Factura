import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Facturas as serviciofac} from '../../services/facturas'
import jsPDF from 'jspdf';
import { forkJoin } from 'rxjs';
import { Empresa } from '../../interfaces/empresa';
import { FacturaCompleta } from '../../interfaces/factura-completa';
import { DetalleFactura } from '../../interfaces/detalle-factura';
import { Pago } from '../../interfaces/pago';

interface Columna {
  titulo: string;
  ancho: number;
  alinear?: 'left' | 'center' | 'right';
}

type Color = [number, number, number];
@Component({
  imports: [CommonModule],
  selector: 'app-facturas',
  styleUrl: './facturas.css',
  templateUrl: './facturas.html',
})
export class Facturas implements OnInit{

  constructor(private readonly facservice: serviciofac,
    private readonly cdr: ChangeDetectorRef
  ){}

  
  facturas:any[] = []
  empresas:Empresa[] = [] //------
  seleccionada: FacturaCompleta | null = null
  empresa?: Empresa
  cargando = false
  ocupado = false
  error = ''

  ngOnInit(): void {
    this.cargar()
  }

  // carga facturas y empresas juntas, sirve tambien para reintentar
  cargar(){
    this.cargando = true
    this.error = ''
    this.seleccionada = null

    forkJoin({
      lista: this.facservice.listarFacturas(),
      empresas: this.facservice.listarEmpresas()
    }).subscribe(
      {
        next: datos =>{
          const correcto = Array.isArray(datos.lista) && Array.isArray(datos.empresas)
          this.facturas = correcto ? datos.lista : []
          this.empresas = correcto ? datos.empresas : []
          this.error = correcto ? '' : 'La respuesta del servidor no es valida'
          this.cargando = false
          this.cdr.detectChanges()
        },
        error: dato =>{
          console.log(dato)
          this.facturas = []
          this.error = 'No se logro cargar las facturas. Revisa que Apache y MySQL esten encendidos.'
          this.cargando = false
          this.cdr.detectChanges()
        }
      }
    )
  }

  imprimir(){
    window.print()
  }

  cerrar(){
    this.seleccionada = null
  }

  // pide una factura completa y luego hace lo que se le indique
  private pedirFactura(id: number, accion: (f: FacturaCompleta) => void){
    this.ocupado = true
    this.error = ''

    this.facservice.obtenerFactura(id).subscribe(
      {
        next: factura => {
          try {
            if (!Array.isArray(factura?.detalles) || !Array.isArray(factura?.pagos)) {
              throw new Error('Respuesta incompleta')
            }
            accion(factura)
          } catch (e) {
            console.log(e)
            this.seleccionada = null
            this.error = 'No se pudo generar el reporte de la factura'
          }
          this.ocupado = false
          this.cdr.detectChanges()
        },
        error: dato => {
          console.log(dato)
          this.seleccionada = null
          this.error = 'No se pudo consultar la factura'
          this.ocupado = false
          this.cdr.detectChanges()
        }
      }
    )
  }

  private buscarEmpresa(f: FacturaCompleta){
    return this.empresas.find(e=> e.id_empresa == f.id_empresa)
  }

  ver(id:number){
    this.pedirFactura(id, f => {
      this.empresa = this.buscarEmpresa(f)
      this.seleccionada = f
    })
  }

  descargarPDF(id:number){
    this.pedirFactura(id, f => this.generarPDF(f, this.buscarEmpresa(f)))
  }

  porcentaje(f: FacturaCompleta): number {
    return Number(f.detalles.find(d => Number(d.porcentaje_iva) > 0)?.porcentaje_iva ?? 0)
  }

  codigo(id: number): string {
    return 'P' + String(id).padStart(3, '0')
  }

  generarPDF(f: FacturaCompleta, empresa?: Empresa): void {

    const doc = new jsPDF({ unit: 'mm', format: 'a4' });

    const azul: Color = [30, 41, 59];
    const gris: Color = [241, 245, 249];
    const margen = 15;
    const ancho = 180;
    let y = 15;

    doc.setDrawColor(204, 204, 204);
    doc.setLineWidth(0.2);

    // ---------- Salto de pagina si ya no hay espacio ----------
    const verificarEspacio = (alto: number): boolean => {
      if (y + alto <= 275) return false;
      doc.addPage();
      doc.setDrawColor(204, 204, 204);
      doc.setLineWidth(0.2);
      y = 15;
      return true;
    };

    // ---------- Tabla reutilizable ----------
    const tabla = (columnas: Columna[], filas: string[][]): void => {
      // se dibuja el encabezado aparte para repetirlo en cada pagina
      const cabecera = (): void => {
        doc.setFillColor(...azul);
        doc.rect(margen, y, ancho, 8, 'F');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9);
        doc.setTextColor(255, 255, 255);

        let x = margen;
        for (const c of columnas) {
          doc.text(c.titulo, x + c.ancho / 2, y + 5.3, { align: 'center' });
          x += c.ancho;
        }
        y += 8;

        doc.setFont('helvetica', 'normal');
        doc.setTextColor(34, 34, 34);
      };

      cabecera();

      for (const fila of filas) {
        if (verificarEspacio(7.5)) cabecera();
        let x = margen;
        fila.forEach((celda, i) => {
          const c = columnas[i];
          const alinear = c.alinear ?? 'center';
          const tx = alinear === 'left' ? x + 2 : alinear === 'right' ? x + c.ancho - 2 : x + c.ancho / 2;
          doc.text(celda, tx, y + 5, { align: alinear });
          doc.rect(x, y, c.ancho, 7.5);
          x += c.ancho;
        });
        y += 7.5;
      }
      y += 6;
    };

    const subtitulo = (texto: string): void => {
      verificarEspacio(20); // para que el titulo no quede solo al final
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.setTextColor(...azul);
      doc.text(texto, margen, y);
      y += 4;
    };

    // ---------- 1. Encabezado ----------
    doc.rect(margen, y, 90, 50);
    doc.rect(margen + 90, y, 90, 50);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.setTextColor(...azul);
    doc.text(f.nombre_comercial, margen + 5, y + 9);

    doc.setFontSize(10);
    doc.setTextColor(34, 34, 34);
    doc.text(f.empresa, margen + 5, y + 16);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text('Dirección: ' + f.direccion_matriz, margen + 5, y + 22);
    doc.text('Teléfono: ' + (empresa?.telefono ?? ''), margen + 5, y + 27);
    doc.text('Correo: ' + (empresa?.correo ?? ''), margen + 5, y + 32);
    doc.text('Obligado a llevar contabilidad: ' + (empresa?.obligado_contabilidad ?? 'NO'), margen + 5, y + 37);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.setTextColor(...azul);
    doc.text('FACTURA', margen + 95, y + 9);

    const datos: [string, string][] = [
      ['RUC:', f.ruc],
      ['No.:', f.numero_factura],
      ['Emisión:', this.fecha(f.fecha_emision)],
      ['Ambiente:', empresa?.ambiente === '2' ? 'PRODUCCIÓN' : 'PRUEBAS'],
      ['Tipo emisión:', 'NORMAL'],
      ['Estado:', f.estado]
    ];

    let yd = y + 16;
    doc.setFontSize(9);
    doc.setTextColor(34, 34, 34);
    for (const [etq, valor] of datos) {
      doc.setFont('helvetica', 'bold');
      doc.text(etq, margen + 95, yd);
      doc.setFont('helvetica', 'normal');
      doc.text(valor, margen + 125, yd);
      yd += 5;
    }

    y += 58;

    // ---------- 2. Cliente ----------
    subtitulo('Datos del cliente');

    const celda = (etq: string, valor: string, x: number, w: number): void => {
      doc.setFillColor(...gris);
      doc.rect(x, y, 28, 8, 'FD');
      doc.rect(x + 28, y, w - 28, 8);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(34, 34, 34);
      doc.text(etq, x + 2, y + 5.3);
      doc.setFont('helvetica', 'normal');
      doc.text(valor ?? '', x + 30, y + 5.3);
    };

    celda('Cliente:', f.cliente, margen, 90);
    celda('Identificación:', f.identificacion, margen + 90, 90);
    y += 8;
    celda('Dirección:', f.direccion_cliente, margen, 90);
    celda('Teléfono:', f.telefono_cliente, margen + 90, 90);
    y += 8;
    celda('Correo:', f.correo_cliente, margen, 180);
    y += 14;

    // ---------- 3. Detalle ----------
    subtitulo('Detalle de factura');

    tabla(
      [
        { titulo: 'Código', ancho: 18 },
        { titulo: 'Descripción', ancho: 62, alinear: 'left' },
        { titulo: 'Cant.', ancho: 16 },
        { titulo: 'P. unitario', ancho: 26, alinear: 'right' },
        { titulo: 'Descuento', ancho: 26, alinear: 'right' },
        { titulo: 'Subtotal', ancho: 32, alinear: 'right' }
      ],
      f.detalles.map((d:DetalleFactura) => [
        this.codigo(d.id_producto),
        d.descripcion,
        String(Number(d.cantidad)),
        this.dinero(d.precio_unitario),
        this.dinero(d.descuento),
        this.dinero(d.subtotal)
      ])
    );

    // ---------- 4. Totales ----------
    const pct = this.porcentaje(f);

    const totales: [string, string][] = [
      [`Subtotal IVA ${pct}%`, this.dinero(f.subtotal_gravado)],
      ['Subtotal IVA 0%', this.dinero(f.subtotal_0)],
      ['Subtotal sin impuestos', this.dinero(f.subtotal)],
      ['Descuento', this.dinero(f.descuento)],
      [`IVA ${pct}%`, this.dinero(f.iva)],
      ['Propina', this.dinero(f.propina)]
    ];

    verificarEspacio(50); // los totales van juntos en la misma pagina
    const xt = margen + ancho - 85;
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(34, 34, 34);

    for (const [etq, valor] of totales) {
      doc.rect(xt, y, 85, 7);
      doc.text(etq, xt + 2, y + 4.8);
      doc.text(valor, xt + 83, y + 4.8, { align: 'right' });
      y += 7;
    }

    doc.setFillColor(...azul);
    doc.rect(xt, y, 85, 8, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(255, 255, 255);
    doc.text('VALOR TOTAL', xt + 2, y + 5.5);
    doc.text(this.dinero(f.total), xt + 83, y + 5.5, { align: 'right' });
    y += 20;

    // ---------- 5. Forma de pago ----------
    subtitulo('Forma de pago');

    tabla(
      [
        { titulo: 'Forma de pago', ancho: 100, alinear: 'left' },
        { titulo: 'Valor', ancho: 40, alinear: 'right' },
        { titulo: 'Plazo', ancho: 40 }
      ],
      f.pagos.map((p: Pago) => [
        p.forma_pago,
        this.dinero(p.valor),
        p.plazo + ' ' + p.unidad_tiempo
      ])
    );

    // ---------- 6. Pie ----------
    const paginas = doc.getNumberOfPages();
    for (let i = 1; i <= paginas; i++) {
      doc.setPage(i);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);
      doc.text('Gracias por su compra. Documento de prueba sin validez tributaria.', 105, 285, { align: 'center' });
      doc.text(`Página ${i} de ${paginas}`, 195, 290, { align: 'right' });
    }

    // ---------- 7. Descargar ----------
    doc.save('Factura-' + f.numero_factura + '.pdf');
  }

  dinero(valor:string | number | null | undefined):string{
    return '$' + Number(valor ?? 0).toFixed(2)
  }

  fecha(valor:string):string{
    const [a,m,d] = valor.substring(0,10).split('-')
    return `${d}/${m}/${a}`
  }


}
