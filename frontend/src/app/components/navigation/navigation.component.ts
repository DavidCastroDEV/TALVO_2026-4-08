import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';

import { AuthService } from '../../services/auth.service';
import { User } from '../../models/user.model';

@Component({
  selector: 'app-navigation',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    RouterLinkActive,
    MatToolbarModule,
    MatSidenavModule,
    MatIconModule,
    MatListModule,
    MatButtonModule,
    MatMenuModule
  ],
  templateUrl: './navigation.component.html',
  styleUrls: ['./navigation.component.scss']
})
export class NavigationComponent {
  currentUser: User | null = null;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
    });
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  get userDisplayName(): string {
    if (!this.currentUser) return '';
    
    if (this.currentUser.employee) {
      return `${this.currentUser.employee.first_name} ${this.currentUser.employee.last_name}`;
    }
    
    return this.currentUser.username;
  }

  get userRole(): string {
    if (!this.currentUser) return '';
    
    const roleMap = {
      'admin': 'Administrador',
      'manager': 'Gerente',
      'employee': 'Empleado'
    };
    
    return roleMap[this.currentUser.role as keyof typeof roleMap] || this.currentUser.role;
  }

  canManageEmployees(): boolean {
    return this.authService.canManageEmployees();
  }
}
