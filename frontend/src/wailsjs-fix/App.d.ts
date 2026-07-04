// Fixed type definitions for App
// This avoids importing the broken generated models file

export function CreateCategory(arg1: any): Promise<any>;

export function CreateLanguage(arg1: any): Promise<any>;

export function DeleteCategory(arg1: string): Promise<void>;

export function DeleteLanguage(arg1: string): Promise<void>;

export function GetCategories(arg1: any): Promise<Record<string, any>>;

export function GetCategoryByID(arg1: string): Promise<any>;

export function GetLanguageByID(arg1: string): Promise<any>;

export function GetLanguages(arg1: any): Promise<Record<string, any>>;

export function Greet(arg1: string): Promise<string>;

export function UpdateCategory(arg1: string, arg2: any): Promise<void>;

export function UpdateCategoryOrder(arg1: Array<{id: string, order: number}>): Promise<void>;

export function UpdateLanguage(arg1: string, arg2: any): Promise<void>;