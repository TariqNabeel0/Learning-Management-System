// Type definitions for Wails generated models
// This file provides type definitions without importing the broken generated file

export namespace models {
    export interface Category {
        id?: string;
        name: string;
        slug: string;
        description: string;
        icon: string;
        color: string;
        status: string;
        courses: number;
        students: number;
        trending: boolean;
        order: number;
        created_at?: string;
        updated_at?: string;
    }

    export interface CategoryFilter {
        status?: string;
        search?: string;
        trending?: boolean;
        order_by?: string;
        order?: string;
        page?: number;
        page_size?: number;
    }

    export interface Language {
        id?: string;
        name: string;
        code: string;
        native_name: string;
        flag: string;
        status: string;
        progress: number;
        courses: number;
        students: number;
        created_at?: string;
        updated_at?: string;
    }

    export interface LanguageFilter {
        status?: string;
        search?: string;
        order_by?: string;
        order?: string;
        page?: number;
        page_size?: number;
    }

    export interface CategoryOrderUpdate {
        id: string;
        order: number;
    }
}