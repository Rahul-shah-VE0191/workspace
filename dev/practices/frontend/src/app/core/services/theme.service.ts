import { Injectable, signal } from '@angular/core';

export type Theme = 'light' | 'dark';

@Injectable({
    providedIn: 'root'
})
export class ThemeService {
    private readonly THEME_KEY = 'app-theme';

    // Signal for reactive theme updates
    currentTheme = signal<Theme>(this.getInitialTheme());

    constructor() {
        this.applyTheme(this.currentTheme());
    }

    private getInitialTheme(): Theme {
        const saved = localStorage.getItem(this.THEME_KEY) as Theme;
        if (saved) return saved;

        // Check system preference
        if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            return 'dark';
        }
        return 'light';
    }

    toggleTheme(): void {
        const newTheme: Theme = this.currentTheme() === 'light' ? 'dark' : 'light';
        this.setTheme(newTheme);
    }

    setTheme(theme: Theme): void {
        this.currentTheme.set(theme);
        localStorage.setItem(this.THEME_KEY, theme);
        this.applyTheme(theme);
    }

    private applyTheme(theme: Theme): void {
        document.documentElement.setAttribute('data-theme', theme);
    }

    isDarkMode(): boolean {
        return this.currentTheme() === 'dark';
    }
}
