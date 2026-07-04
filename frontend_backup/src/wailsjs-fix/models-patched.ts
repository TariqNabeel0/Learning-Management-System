export namespace models {
	
	export class Category {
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
	    // Go type: time
	    created_at: any;
	    // Go type: time
	    updated_at: any;
	
	    static createFrom(source: any = {}) {
	        return new Category(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.name = source["name"];
	        this.slug = source["slug"];
	        this.description = source["description"];
	        this.icon = source["icon"];
	        this.color = source["color"];
	        this.status = source["status"];
	        this.courses = source["courses"];
	        this.students = source["students"];
	        this.trending = source["trending"];
	        this.order = source["order"];
	        this.created_at = this.convertValues(source["created_at"], null);
	        this.updated_at = this.convertValues(source["updated_at"], null);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class CategoryFilter {
	    status: string;
	    search: string;
	    trending?: boolean;
	    order_by: string;
	    order: string;
	    page: number;
	    page_size: number;
	
	    static createFrom(source: any = {}) {
	        return new CategoryFilter(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.status = source["status"];
	        this.search = source["search"];
	        this.trending = source["trending"];
	        this.order_by = source["order_by"];
	        this.order = source["order"];
	        this.page = source["page"];
	        this.page_size = source["page_size"];
	    }
	}
	export class Language {
	    id?: string;
	    name: string;
	    code: string;
	    native_name: string;
	    flag: string;
	    status: string;
	    progress: number;
	    courses: number;
	    students: number;
	    // Go type: time
	    created_at: any;
	    // Go type: time
	    updated_at: any;
	
	    static createFrom(source: any = {}) {
	        return new Language(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.name = source["name"];
	        this.code = source["code"];
	        this.native_name = source["native_name"];
	        this.flag = source["flag"];
	        this.status = source["status"];
	        this.progress = source["progress"];
	        this.courses = source["courses"];
	        this.students = source["students"];
	        this.created_at = this.convertValues(source["created_at"], null);
	        this.updated_at = this.convertValues(source["updated_at"], null);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class LanguageFilter {
	    status: string;
	    search: string;
	    order_by: string;
	    order: string;
	    page: number;
	    page_size: number;
	
	    static createFrom(source: any = {}) {
	        return new LanguageFilter(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.status = source["status"];
	        this.search = source["search"];
	        this.order_by = source["order_by"];
	        this.order = source["order"];
	        this.page = source["page"];
	        this.page_size = source["page_size"];
	    }
	}

}


// Fixed CategoryOrderUpdate
export namespace models {
	export class CategoryOrderUpdate {
	    id: string;
	    order: number;
	
	    static createFrom(source: any = {}) {
	        return new CategoryOrderUpdate(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.order = source["order"];
	    }
	}
}
