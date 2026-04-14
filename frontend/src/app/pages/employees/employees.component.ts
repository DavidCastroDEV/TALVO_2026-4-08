import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { RouterModule } from '@angular/router';

export interface Employee {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  position: string;
  department: string;
  status: string;
  hire_date: string;
}

@Component({
  selector: 'app-employees',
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
  templateUrl: './employees.component.html',
  styleUrls: ['./employees.component.scss']
})
export class EmployeesComponent implements OnInit {
  displayedColumns: string[] = ['id', 'name', 'email', 'position', 'department', 'status', 'actions'];
  employees: Employee[] = [];
  isLoading = true;

  constructor(private snackBar: MatSnackBar) {}

  ngOnInit(): void {
    this.loadEmployees();
  }

  loadEmployees(): void {
    // Simulación de carga de datos
    setTimeout(() => {
      this.employees = [
        {
          id: 1,
          first_name: 'Juan',
          last_name: 'Pérez',
          email: 'juan.perez@empresa.com',
          phone: '123-456-7890',
          position: 'Desarrollador',
          department: 'TI',
          status: 'active',
          hire_date: '2023-01-15'
        },
        {
          id: 2,
          first_name: 'María',
          last_name: 'García',
          email: 'maria.garcia@empresa.com',
          phone: '098-765-4321',
          position: 'Diseñadora',
          department: 'Marketing',
          status: 'active',
          hire_date: '2023-02-20'
        }
      ];
      this.isLoading = false;
    }, 1000);
  }

  addEmployee(): void {
    this.snackBar.open('Función de agregar empleado en desarrollo', 'Cerrar', {
      duration: 3000
    });
  }

  editEmployee(employee: Employee): void {
    this.snackBar.open(`Editando empleado: ${employee.first_name} ${employee.last_name}`, 'Cerrar', {
      duration: 3000
    });
  }

  deleteEmployee(employee: Employee): void {
    this.snackBar.open(`Eliminando empleado: ${employee.first_name} ${employee.last_name}`, 'Cerrar', {
      duration: 3000
    });
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'active':
        return '#4caf50';
      case 'inactive':
        return '#f44336';
      case 'on_leave':
        return '#ff9800';
      default:
        return '#666';
    }
  }
}
