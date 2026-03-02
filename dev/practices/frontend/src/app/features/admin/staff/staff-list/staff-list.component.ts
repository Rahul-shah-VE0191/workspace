import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { UserService } from '../../../../core/services/user.service';

@Component({
    selector: 'app-staff-list',
    standalone: true,
    imports: [CommonModule, RouterLink],
    templateUrl: './staff-list.component.html',
    styleUrl: './staff-list.component.scss'
})
export class StaffListComponent implements OnInit {
    users: any[] = [];
    loading = false;

    constructor(
        private userService: UserService,
        private router: Router
    ) { }

    ngOnInit(): void {
        this.loadUsers();
    }

    loadUsers(): void {
        this.loading = true;
        this.userService.getUsers().subscribe({
            next: (res) => {
                this.users = res.data.users || [];
                this.loading = false;
            },
            error: () => this.loading = false
        });
    }

    editUser(user: any): void {
        this.router.navigate(['/admin/staff', user._id]);
    }

    deleteUser(id: string): void {
        if (confirm('Are you sure you want to delete this user?')) {
            this.userService.deleteUser(id).subscribe({
                next: () => this.loadUsers()
            });
        }
    }

    getRoleBadgeClass(role: string): string {
        const map: any = {
            'SUPER_ADMIN': 'badge-danger',
            'RESTAURANT_ADMIN': 'badge-primary',
            'STAFF': 'badge-info',
            'CUSTOMER': 'badge-secondary'
        };
        return map[role] || 'badge-secondary';
    }
}
