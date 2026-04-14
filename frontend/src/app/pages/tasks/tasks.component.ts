import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { RouterModule } from '@angular/router';

export interface Task {
  id: number;
  title: string;
  description: string;
  assigned_to: string;
  assigned_to_name: string;
  assigned_to_last_name: string;
  priority: string;
  status: string;
  due_date: string;
  created_at: string;
}

@Component({
  selector: 'app-tasks',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    RouterModule
  ],
  templateUrl: './tasks.component.html',
  styleUrls: ['./tasks.component.scss']
})
export class TasksComponent implements OnInit {
  displayedColumns: string[] = ['id', 'title', 'assigned_to', 'priority', 'status', 'due_date', 'actions'];
  tasks: Task[] = [];
  isLoading = true;

  constructor(private snackBar: MatSnackBar) {}

  ngOnInit(): void {
    this.loadTasks();
  }

  loadTasks(): void {
    // Simulación de carga de datos
    setTimeout(() => {
      this.tasks = [
        {
          id: 1,
          title: 'Desarrollar módulo de login',
          description: 'Implementar sistema de autenticación',
          assigned_to: '1',
          assigned_to_name: 'Juan',
          assigned_to_last_name: 'Pérez',
          priority: 'high',
          status: 'in_progress',
          due_date: '2024-12-15',
          created_at: '2024-12-01'
        },
        {
          id: 2,
          title: 'Diseñar interfaz de dashboard',
          description: 'Crear mockups y prototipos',
          assigned_to: '2',
          assigned_to_name: 'María',
          assigned_to_last_name: 'García',
          priority: 'medium',
          status: 'pending',
          due_date: '2024-12-20',
          created_at: '2024-12-02'
        },
        {
          id: 3,
          title: 'Configurar base de datos',
          description: 'Instalar y configurar MySQL',
          assigned_to: '1',
          assigned_to_name: 'Juan',
          assigned_to_last_name: 'Pérez',
          priority: 'high',
          status: 'completed',
          due_date: '2024-12-10',
          created_at: '2024-11-28'
        }
      ];
      this.isLoading = false;
    }, 1000);
  }

  addTask(): void {
    this.snackBar.open('Función de agregar tarea en desarrollo', 'Cerrar', {
      duration: 3000
    });
  }

  editTask(task: Task): void {
    this.snackBar.open(`Editando tarea: ${task.title}`, 'Cerrar', {
      duration: 3000
    });
  }

  deleteTask(task: Task): void {
    this.snackBar.open(`Eliminando tarea: ${task.title}`, 'Cerrar', {
      duration: 3000
    });
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'pending':
        return '#ff9800';
      case 'in_progress':
        return '#2196f3';
      case 'completed':
        return '#4caf50';
      case 'cancelled':
        return '#f44336';
      default:
        return '#666';
    }
  }

  getPriorityColor(priority: string): string {
    switch (priority) {
      case 'low':
        return '#4caf50';
      case 'medium':
        return '#ff9800';
      case 'high':
        return '#f44336';
      default:
        return '#666';
    }
  }

  getStatusText(status: string): string {
    switch (status) {
      case 'pending':
        return 'Pendiente';
      case 'in_progress':
        return 'En Progreso';
      case 'completed':
        return 'Completada';
      case 'cancelled':
        return 'Cancelada';
      default:
        return status;
    }
  }

  getPriorityText(priority: string): string {
    switch (priority) {
      case 'low':
        return 'Baja';
      case 'medium':
        return 'Media';
      case 'high':
        return 'Alta';
      default:
        return priority;
    }
  }
}
