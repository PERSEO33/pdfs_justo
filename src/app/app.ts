import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { jsPDF } from 'jspdf';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {
  private fb = inject(FormBuilder);
  private sanitizer = inject(DomSanitizer);

  missionForm!: FormGroup;
  previewUrl: SafeResourceUrl | null = null;
  
  // Sello dinámico en Base64
  private stampBase64 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMgAAADIBAMAAABfdrOtAAAAG1BMVEX/AAD/////Hx//39//v7//n5//X1//Pz//f39wZM7TAAAACXBIWXMAAA7EAAAOxAGVKw4bAAAEAElEQVR4nO2XS1PbMBCAhePYOaLawRxNmKE9xnRaeoxbaHvEtMxwTNppyhEPfR0TOjD52Y1Wq9UjhrYnLvsdwJKt/fRYS44QDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwj040Go1Kr8YWR2LjKr1c3X2yjX+t7q6CgD9Wq09BldiTa7ITW5/KsQkhJ3SFF9/V0zKf6lJSq9I7L95vVTWcBpL8+PhNJeWZqRjIgkLvBJJvMl/NLz9iN9JKXswva/naCbcvX6gHstKXPFF/Dxpp5L3dIYU2z6JkIF9BRaqfnWXw/3NmZyyqjvQQ/UnUEhE1pv/tmZmbSNannqQZui1Tqe9GdUF1A+xW2jUSIfoZVjRX9dSEbgtXMqDRAvtGGWdU19sRXRiJqDCCFDPq/7PclbR+hGZirqrFRrR7JI1+MhmKrScmdIlmLakmbsNUluaypdDt9sOSpe5/XIj+DknaQytJbFRF3y5QvEvR/k2yNxYJTVKJkUDSG/oN7XIntChbheginC7lwi6vJZG8Ikkw37OxvZYmY2O/IxuSSj+oMhx9a4lYTkiyHHsNceS60dSMSYa7jCfBIUfqXzsmic5JkNSnXsN6Ya8butUcPSTZ16s9UGvYK0iicwgkJseRyunzbGKuYrkQm6AkrXRneqpIy11iJ0ECM3EwB0pnHYS3Pk12c5/koMYshJlKMyuBJLKSFrZhdekmdGslaS3fbkry8/PjSg6xX3rNqyuSDDKUQEk8WynWksiTOK9H2shd55aWQM8o8yq4rzNHx1F7hpXgUw9IRPRZvgwlxWj08wtuqOY91C+ujqP2DDtdJLlvuhTX4errNcHcMjuKSVwVR2VBp6R74YEm2Iy1JMFzAHNtkFtJBAsgvBRWEjejbQpjX/1tzoTFV2smkZIkqpsgsW8cSLpfRvPAwiuiBJeufq6BSUVJb1dLnDlRkqXTe9pWDMEWhBK9W1PKwPixlKp9UngbpJI4ix0Fs7NxrmBTvXUNcrfWtG1OQeLssEqy1bXVB1HDIqwjHdEwMCPZK8JDS0k6D62/SGCKaZRJ5kiSLDx+lSS1OTzbONm7p0vvUTZLVASa6vpGf0hQh2HbaehLM8gl4WeFI4HR2+1b6UjSFiBJ6EWG53pmAWNzYelOYTg4UknVs21H0s/0jeWwdCQpfp9G9SE1i3Uv4+6XEeTOWm7tOJKo8j9Tv+vluJbq6IiWzodvD77F07pzWxHwrjlZ2c/d9J/RB3d2sbqtZV7qIciT1W1lv9XhGxyqpvdI1n133mk1e1YS+z8d3mP9+uhY/+xwHOuqD6qq43D8H6L5/GtpiwdeCXi6WcUwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDPOY/AFvAKSt0pC/WgAAAABJRU5ErkJggg==';

  ngOnInit(): void {
    this.missionForm = this.fb.group({
      code: ['M-001', [Validators.required, Validators.pattern('^M-\\d{3,4}$')]],
      rank: ['A', Validators.required],
      agent: ['Agente Smith', [Validators.required, Validators.minLength(3)]],
      description: [
        'Objetivo de la misión: Infiltrarse en las instalaciones enemigas y recuperar el artefacto. La operación requiere de máxima discreción.',
        [Validators.required, Validators.minLength(20)]
      ]
    });

    // Generar PDF inicial
    this.generatePdf();

    // Actualizar previsualización en tiempo real
    this.missionForm.valueChanges.subscribe(() => {
      this.generatePdf();
    });
  }

  generatePdf(download: boolean = false): void {
    const doc = new jsPDF({
      orientation: 'p',
      unit: 'mm',
      format: 'a4'
    });

    const values = this.missionForm.value;

    // Colores y fuentes de Pergamino Oficial
    doc.setFillColor(250, 245, 230); // Color crema pergamino
    doc.rect(0, 0, 210, 297, 'F');

    // Marco exterior e interior
    doc.setDrawColor(80, 50, 20);
    doc.setLineWidth(1.5);
    doc.rect(10, 10, 190, 277);
    doc.setLineWidth(0.5);
    doc.rect(12, 12, 186, 273);

    // Cabecera
    doc.setFont('times', 'bold');
    doc.setFontSize(24);
    doc.setTextColor(80, 50, 20);
    doc.text('PERGAMINO DE MISIÓN', 105, 30, { align: 'center' });
    
    // Línea separadora
    doc.setLineWidth(1);
    doc.line(20, 35, 190, 35);

    // Datos Principales
    doc.setFontSize(14);
    doc.setFont('times', 'normal');
    doc.setTextColor(0, 0, 0);

    doc.setFont('times', 'bold');
    doc.text('Código de Misión:', 20, 50);
    doc.setFont('times', 'normal');
    doc.text(values.code || '', 70, 50);

    doc.setFont('times', 'bold');
    doc.text('Rango:', 20, 60);
    doc.setFont('times', 'normal');
    // Color según el rango
    if (values.rank === 'S') doc.setTextColor(200, 0, 0);
    else if (values.rank === 'A') doc.setTextColor(0, 0, 200);
    else doc.setTextColor(0, 100, 0);
    doc.text(values.rank || '', 70, 60);
    
    doc.setTextColor(0, 0, 0);
    doc.setFont('times', 'bold');
    doc.text('Agente Encargado:', 20, 70);
    doc.setFont('times', 'normal');
    doc.text(values.agent || '', 70, 70);

    // Descripción de la Misión (Multi-página)
    doc.setFont('times', 'bold');
    doc.text('Objetivos y Descripción:', 20, 90);
    doc.setFont('times', 'normal');
    doc.setFontSize(12);

    const descriptionText = values.description || '';
    // Ajustar texto a 170mm de ancho (210 - 20 izq - 20 der)
    const lines = doc.splitTextToSize(descriptionText, 170);
    
    let yPos = 100;
    
    for (let i = 0; i < lines.length; i++) {
      if (yPos > 270) {
        // Añadir nueva página
        doc.addPage();
        doc.setFillColor(250, 245, 230); // Restaurar fondo
        doc.rect(0, 0, 210, 297, 'F');
        
        // Restaurar marcos
        doc.setDrawColor(80, 50, 20);
        doc.setLineWidth(1.5);
        doc.rect(10, 10, 190, 277);
        doc.setLineWidth(0.5);
        doc.rect(12, 12, 186, 273);

        yPos = 30; // Resetear Y para nueva página
        doc.setFont('times', 'normal');
        doc.setFontSize(12);
      }
      doc.text(lines[i], 20, yPos);
      yPos += 7; // Altura de línea
    }

    // Firma al final
    yPos += 20;
    if (yPos > 260) {
      doc.addPage();
      doc.setFillColor(250, 245, 230);
      doc.rect(0, 0, 210, 297, 'F');
      doc.setDrawColor(80, 50, 20);
      doc.setLineWidth(1.5);
      doc.rect(10, 10, 190, 277);
      doc.setLineWidth(0.5);
      doc.rect(12, 12, 186, 273);
      yPos = 50;
    }

    doc.setLineWidth(0.5);
    doc.line(120, yPos, 180, yPos);
    doc.setFontSize(10);
    doc.text('Firma Autorizada', 150, yPos + 5, { align: 'center' });

    // Sello Dinámico de Rango S (Desafío)
    if (values.rank === 'S') {
      // Posición del sello en la primera página o última, lo pondremos abajo a la derecha
      // La imagen base64 es un placeholder, lo renderizamos a tamaño 40x40
      doc.addImage(this.stampBase64, 'PNG', 140, 220, 40, 40);
      
      // Dibujar texto adicional en el sello por si la imagen es genérica
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.text('RANGO S', 160, 240, { align: 'center', angle: -15 });
    }

    if (download) {
      if (this.missionForm.valid) {
        doc.save(`mision_${values.code || 'oficial'}.pdf`);
      } else {
        alert('Por favor, rellene correctamente los campos antes de descargar.');
      }
    } else {
      // Previsualización
      const dataUri = doc.output('datauristring');
      this.previewUrl = this.sanitizer.bypassSecurityTrustResourceUrl(dataUri);
    }
  }

  downloadPdf(): void {
    this.generatePdf(true);
  }
}
