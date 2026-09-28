import { Component } from '@angular/core';

@Component({
  selector: 'app-servicios',
  standalone: true,
  imports: [],
  templateUrl: './servicios.html',
  styleUrl: './servicios.scss',
})
export class Servicios {
  modalidadSeleccionada: 'online' | 'presencial' = 'online';

  telefonoWhatsApp = '34676641622';

  // Pendiente de conocer el enlace de la empresa.
  enlacePresencial = 'https://www.ejemplo.com';

  seleccionarModalidad(modalidad: 'online' | 'presencial'): void {
    this.modalidadSeleccionada = modalidad;
  }

  abrirWhatsApp(): void {
    const mensaje = encodeURIComponent(
      'Hola Joaquín, estoy interesado en tus servicios de entrenamiento y me gustaría recibir más información.',
    );

    window.open(`https://wa.me/${this.telefonoWhatsApp}?text=${mensaje}`, '_blank');
  }

  abrirPresencial(): void {
    window.open(this.enlacePresencial, '_blank', 'noopener,noreferrer');
  }
}
