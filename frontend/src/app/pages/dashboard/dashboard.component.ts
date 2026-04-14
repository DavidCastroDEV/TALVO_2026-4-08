import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { ChartConfiguration, ChartType } from 'chart.js';

import { DashboardService } from '../../services/dashboard.service';
import { Employee, Task } from '../../models/user.model';

interface DashboardStats {
  employees: {
    total: number;
    by_department: Array<{ name: string; count: number }>;
    by_status: Array<{ status: string; count: number }>;
    recent_hires: number;
  };
  tasks: {
    total: number;
    by_status: Array<{ status: string; count: number }>;
    by_priority: Array<{ priority: string; count: number }>;
    overdue: number;
    completed_this_month: number;
  };
  last_updated: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatGridListModule,
    MatProgressSpinnerModule,
    MatIconModule,
    MatButtonModule,
    MatChipsModule
  ],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  isLoading = true;
  dashboardStats: DashboardStats | null = null;
  recentActivities: any = null;

  // Chart configurations
  public employeeByDeptChartConfig: ChartConfiguration<'pie'> = {
    type: 'pie',
    data: {
      labels: [],
      datasets: [{
        data: [],
        backgroundColor: [
          '#3f51b5',
          '#e91e63',
          '#4caf50',
          '#ff9800',
          '#9c27b0',
          '#00bcd4'
        ]
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom'
        }
      }
    }
  };

  public taskStatusChartConfig: ChartConfiguration<'doughnut'> = {
    type: 'doughnut',
    data: {
      labels: ['Pendientes', 'En Progreso', 'Completadas', 'Canceladas'],
      datasets: [{
        data: [],
        backgroundColor: [
          '#ff9800',
          '#2196f3',
          '#4caf50',
          '#f44336'
        ]
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom'
        }
      }
    }
  };

  public taskPriorityChartConfig: ChartConfiguration<'bar'> = {
    type: 'bar',
    data: {
      labels: ['Baja', 'Media', 'Alta'],
      datasets: [{
        label: 'Tareas por Prioridad',
        data: [],
        backgroundColor: [
          '#4caf50',
          '#ff9800',
          '#f44336'
        ]
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            stepSize: 1
          }
        }
      },
      plugins: {
        legend: {
          display: false
        }
      }
    }
  };

  constructor(private dashboardService: DashboardService) {}

  ngOnInit(): void {
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    this.isLoading = true;
    
    this.dashboardService.getDashboardStats().subscribe({
      next: (stats) => {
        this.dashboardStats = stats;
        this.updateCharts();
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading dashboard data:', error);
        this.isLoading = false;
      }
    });

    this.dashboardService.getRecentActivities().subscribe({
      next: (activities) => {
        this.recentActivities = activities;
      },
      error: (error) => {
        console.error('Error loading recent activities:', error);
      }
    });
  }

  private updateCharts(): void {
    if (!this.dashboardStats) return;

    // Update employee by department chart
    const deptData = this.dashboardStats.employees.by_department;
    this.employeeByDeptChartConfig.data.labels = deptData.map(d => d.name);
    this.employeeByDeptChartConfig.data.datasets[0].data = deptData.map(d => d.count);

    // Update task status chart
    const statusData = this.dashboardStats.tasks.by_status;
    this.taskStatusChartConfig.data.datasets[0].data = [
      this.getStatusCount(statusData, 'pending'),
      this.getStatusCount(statusData, 'in_progress'),
      this.getStatusCount(statusData, 'completed'),
      this.getStatusCount(statusData, 'cancelled')
    ];

    // Update task priority chart
    const priorityData = this.dashboardStats.tasks.by_priority;
    this.taskPriorityChartConfig.data.datasets[0].data = [
      this.getPriorityCount(priorityData, 'low'),
      this.getPriorityCount(priorityData, 'medium'),
      this.getPriorityCount(priorityData, 'high')
    ];
  }

  public getStatusCount(statusData: any[], status: string): number {
    const item = statusData.find(s => s.status === status);
    return item ? item.count : 0;
  }

  private getPriorityCount(priorityData: any[], priority: string): number {
    const item = priorityData.find(p => p.priority === priority);
    return item ? item.count : 0;
  }

  refreshData(): void {
    this.loadDashboardData();
  }

  getTaskStatusColor(status: string): string {
    const colors = {
      'pending': '#ff9800',
      'in_progress': '#2196f3',
      'completed': '#4caf50',
      'cancelled': '#f44336'
    };
    return colors[status as keyof typeof colors] || '#666';
  }

  getTaskPriorityColor(priority: string): string {
    const colors = {
      'low': '#4caf50',
      'medium': '#ff9800',
      'high': '#f44336'
    };
    return colors[priority as keyof typeof colors] || '#666';
  }

  getEmployeeStatusColor(status: string): string {
    const colors = {
      'active': '#4caf50',
      'inactive': '#f44336',
      'on_leave': '#ff9800'
    };
    return colors[status as keyof typeof colors] || '#666';
  }
}
