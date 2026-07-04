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
	    created_at?: string;
	    updated_at?: string;
	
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
	        this.created_at = source["created_at"];
	        this.updated_at = source["updated_at"];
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
	export class Course {
	    id?: string;
	    title: string;
	    slug: string;
	    description: string;
	    thumbnailUrl: string;
	    category?: string;
	    categoryColor?: string;
	    instructor: string;
	    instructorAvatar?: string;
	    price: number;
	    originalPrice: number;
	    duration: string;
	    lessons: number;
	    students: number;
	    rating: number;
	    reviews: number;
	    level: string;
	    languages: string[];
	    status: string;
	    featured: boolean;
	    completionRate: number;
	    tags: string[];
	    courseType: string;
	    created_at?: string;
	    updated_at?: string;
	    updatedAt?: string;
	
	    static createFrom(source: any = {}) {
	        return new Course(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.title = source["title"];
	        this.slug = source["slug"];
	        this.description = source["description"];
	        this.thumbnailUrl = source["thumbnailUrl"];
	        this.category = source["category"];
	        this.categoryColor = source["categoryColor"];
	        this.instructor = source["instructor"];
	        this.instructorAvatar = source["instructorAvatar"];
	        this.price = source["price"];
	        this.originalPrice = source["originalPrice"];
	        this.duration = source["duration"];
	        this.lessons = source["lessons"];
	        this.students = source["students"];
	        this.rating = source["rating"];
	        this.reviews = source["reviews"];
	        this.level = source["level"];
	        this.languages = source["languages"];
	        this.status = source["status"];
	        this.featured = source["featured"];
	        this.completionRate = source["completionRate"];
	        this.tags = source["tags"];
	        this.courseType = source["courseType"];
	        this.created_at = source["created_at"];
	        this.updated_at = source["updated_at"];
	        this.updatedAt = source["updatedAt"];
	    }
	}
	export class CourseCreateRequest {
	    title: string;
	    description: string;
	    thumbnailUrl: string;
	    category: string;
	    instructor: string;
	    price: number;
	    originalPrice: number;
	    duration: string;
	    lessons: number;
	    level: string;
	    languages: string[];
	    status: string;
	    featured: boolean;
	    tags: string[];
	    courseType: string;
	
	    static createFrom(source: any = {}) {
	        return new CourseCreateRequest(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.title = source["title"];
	        this.description = source["description"];
	        this.thumbnailUrl = source["thumbnailUrl"];
	        this.category = source["category"];
	        this.instructor = source["instructor"];
	        this.price = source["price"];
	        this.originalPrice = source["originalPrice"];
	        this.duration = source["duration"];
	        this.lessons = source["lessons"];
	        this.level = source["level"];
	        this.languages = source["languages"];
	        this.status = source["status"];
	        this.featured = source["featured"];
	        this.tags = source["tags"];
	        this.courseType = source["courseType"];
	    }
	}
	export class CourseFilter {
	    status: string;
	    search: string;
	    category: string;
	    level: string;
	    languages: string[];
	    featured?: boolean;
	    order_by: string;
	    order: string;
	    page: number;
	    page_size: number;
	
	    static createFrom(source: any = {}) {
	        return new CourseFilter(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.status = source["status"];
	        this.search = source["search"];
	        this.category = source["category"];
	        this.level = source["level"];
	        this.languages = source["languages"];
	        this.featured = source["featured"];
	        this.order_by = source["order_by"];
	        this.order = source["order"];
	        this.page = source["page"];
	        this.page_size = source["page_size"];
	    }
	}
	export class CourseUpdateRequest {
	    title?: string;
	    description?: string;
	    thumbnailUrl?: string;
	    category?: string;
	    instructor?: string;
	    price?: number;
	    originalPrice?: number;
	    duration?: string;
	    lessons?: number;
	    level?: string;
	    languages?: string[];
	    status?: string;
	    featured?: boolean;
	    tags?: string[];
	    courseType?: string;
	
	    static createFrom(source: any = {}) {
	        return new CourseUpdateRequest(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.title = source["title"];
	        this.description = source["description"];
	        this.thumbnailUrl = source["thumbnailUrl"];
	        this.category = source["category"];
	        this.instructor = source["instructor"];
	        this.price = source["price"];
	        this.originalPrice = source["originalPrice"];
	        this.duration = source["duration"];
	        this.lessons = source["lessons"];
	        this.level = source["level"];
	        this.languages = source["languages"];
	        this.status = source["status"];
	        this.featured = source["featured"];
	        this.tags = source["tags"];
	        this.courseType = source["courseType"];
	    }
	}
	export class Episode {
	    id: string;
	    courseId: string;
	    moduleId: string;
	    title: string;
	    description: string;
	    duration: string;
	    order: number;
	    isLocked: boolean;
	    isCompleted: boolean;
	    thumbnail: string;
	    videoUrl?: string;
	    hasSequentialDependency: boolean;
	    uploadedFileName?: string;
	    // Go type: time
	    createdAt: any;
	    // Go type: time
	    updatedAt: any;
	
	    static createFrom(source: any = {}) {
	        return new Episode(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.courseId = source["courseId"];
	        this.moduleId = source["moduleId"];
	        this.title = source["title"];
	        this.description = source["description"];
	        this.duration = source["duration"];
	        this.order = source["order"];
	        this.isLocked = source["isLocked"];
	        this.isCompleted = source["isCompleted"];
	        this.thumbnail = source["thumbnail"];
	        this.videoUrl = source["videoUrl"];
	        this.hasSequentialDependency = source["hasSequentialDependency"];
	        this.uploadedFileName = source["uploadedFileName"];
	        this.createdAt = this.convertValues(source["createdAt"], null);
	        this.updatedAt = this.convertValues(source["updatedAt"], null);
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
	export class EpisodeCreateRequest {
	    courseId: string;
	    moduleId: string;
	    title: string;
	    description: string;
	    duration: string;
	    order: number;
	    isLocked: boolean;
	    thumbnail: string;
	    videoUrl?: string;
	    hasSequentialDependency: boolean;
	
	    static createFrom(source: any = {}) {
	        return new EpisodeCreateRequest(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.courseId = source["courseId"];
	        this.moduleId = source["moduleId"];
	        this.title = source["title"];
	        this.description = source["description"];
	        this.duration = source["duration"];
	        this.order = source["order"];
	        this.isLocked = source["isLocked"];
	        this.thumbnail = source["thumbnail"];
	        this.videoUrl = source["videoUrl"];
	        this.hasSequentialDependency = source["hasSequentialDependency"];
	    }
	}
	export class EpisodeUpdateRequest {
	    title?: string;
	    description?: string;
	    duration?: string;
	    order?: number;
	    isLocked?: boolean;
	    thumbnail?: string;
	    videoUrl?: string;
	    hasSequentialDependency?: boolean;
	
	    static createFrom(source: any = {}) {
	        return new EpisodeUpdateRequest(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.title = source["title"];
	        this.description = source["description"];
	        this.duration = source["duration"];
	        this.order = source["order"];
	        this.isLocked = source["isLocked"];
	        this.thumbnail = source["thumbnail"];
	        this.videoUrl = source["videoUrl"];
	        this.hasSequentialDependency = source["hasSequentialDependency"];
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
	    created_at?: string;
	    updated_at?: string;
	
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
	        this.created_at = source["created_at"];
	        this.updated_at = source["updated_at"];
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
	export class LocalizedQuestionData {
	    question: string;
	    description: string;
	    options?: string[];
	    emojis?: string[];
	
	    static createFrom(source: any = {}) {
	        return new LocalizedQuestionData(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.question = source["question"];
	        this.description = source["description"];
	        this.options = source["options"];
	        this.emojis = source["emojis"];
	    }
	}
	export class Module {
	    id: number[];
	    courseId: string;
	    title: string;
	    description: string;
	    order: number;
	    episodes: number[][];
	    // Go type: time
	    createdAt: any;
	    // Go type: time
	    updatedAt: any;
	
	    static createFrom(source: any = {}) {
	        return new Module(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.courseId = source["courseId"];
	        this.title = source["title"];
	        this.description = source["description"];
	        this.order = source["order"];
	        this.episodes = source["episodes"];
	        this.createdAt = this.convertValues(source["createdAt"], null);
	        this.updatedAt = this.convertValues(source["updatedAt"], null);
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
	export class ModuleCreateRequest {
	    courseId: string;
	    title: string;
	    description: string;
	    order: number;
	
	    static createFrom(source: any = {}) {
	        return new ModuleCreateRequest(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.courseId = source["courseId"];
	        this.title = source["title"];
	        this.description = source["description"];
	        this.order = source["order"];
	    }
	}
	export class ModuleFilter {
	    courseId?: string;
	    search?: string;
	    order_by?: string;
	    order?: string;
	
	    static createFrom(source: any = {}) {
	        return new ModuleFilter(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.courseId = source["courseId"];
	        this.search = source["search"];
	        this.order_by = source["order_by"];
	        this.order = source["order"];
	    }
	}
	export class ModuleUpdateRequest {
	    title?: string;
	    description?: string;
	    order?: number;
	
	    static createFrom(source: any = {}) {
	        return new ModuleUpdateRequest(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.title = source["title"];
	        this.description = source["description"];
	        this.order = source["order"];
	    }
	}
	export class ModuleWithEpisodes {
	    id: string;
	    courseId: string;
	    title: string;
	    description: string;
	    order: number;
	    episodes: Episode[];
	    // Go type: time
	    createdAt: any;
	    // Go type: time
	    updatedAt: any;
	
	    static createFrom(source: any = {}) {
	        return new ModuleWithEpisodes(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.courseId = source["courseId"];
	        this.title = source["title"];
	        this.description = source["description"];
	        this.order = source["order"];
	        this.episodes = this.convertValues(source["episodes"], Episode);
	        this.createdAt = this.convertValues(source["createdAt"], null);
	        this.updatedAt = this.convertValues(source["updatedAt"], null);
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
	export class QuizQuestion {
	    id: string;
	    type: string;
	    timestamp: string;
	    content: Record<string, LocalizedQuestionData>;
	    correctAnswer?: any;
	    rating?: number;
	    selectedEmoji?: string;
	
	    static createFrom(source: any = {}) {
	        return new QuizQuestion(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.type = source["type"];
	        this.timestamp = source["timestamp"];
	        this.content = this.convertValues(source["content"], LocalizedQuestionData, true);
	        this.correctAnswer = source["correctAnswer"];
	        this.rating = source["rating"];
	        this.selectedEmoji = source["selectedEmoji"];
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
	export class Quiz {
	    id: string;
	    courseId: string;
	    title: string;
	    languages: string[];
	    defaultLanguage: string;
	    shuffleQuiz: boolean;
	    questions: QuizQuestion[];
	    status: string;
	    // Go type: time
	    createdAt: any;
	    // Go type: time
	    updatedAt: any;
	
	    static createFrom(source: any = {}) {
	        return new Quiz(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.courseId = source["courseId"];
	        this.title = source["title"];
	        this.languages = source["languages"];
	        this.defaultLanguage = source["defaultLanguage"];
	        this.shuffleQuiz = source["shuffleQuiz"];
	        this.questions = this.convertValues(source["questions"], QuizQuestion);
	        this.status = source["status"];
	        this.createdAt = this.convertValues(source["createdAt"], null);
	        this.updatedAt = this.convertValues(source["updatedAt"], null);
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
	export class QuizCreateRequest {
	    courseId: string;
	    title: string;
	    languages: string[];
	    defaultLanguage: string;
	    shuffleQuiz: boolean;
	    questions: QuizQuestion[];
	
	    static createFrom(source: any = {}) {
	        return new QuizCreateRequest(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.courseId = source["courseId"];
	        this.title = source["title"];
	        this.languages = source["languages"];
	        this.defaultLanguage = source["defaultLanguage"];
	        this.shuffleQuiz = source["shuffleQuiz"];
	        this.questions = this.convertValues(source["questions"], QuizQuestion);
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
	export class QuizFilter {
	    courseId: string;
	    status: string;
	    search: string;
	    page: number;
	    page_size: number;
	
	    static createFrom(source: any = {}) {
	        return new QuizFilter(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.courseId = source["courseId"];
	        this.status = source["status"];
	        this.search = source["search"];
	        this.page = source["page"];
	        this.page_size = source["page_size"];
	    }
	}
	
	export class QuizUpdateRequest {
	    title: string;
	    languages: string[];
	    defaultLanguage: string;
	    shuffleQuiz?: boolean;
	    questions: QuizQuestion[];
	    status: string;
	
	    static createFrom(source: any = {}) {
	        return new QuizUpdateRequest(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.title = source["title"];
	        this.languages = source["languages"];
	        this.defaultLanguage = source["defaultLanguage"];
	        this.shuffleQuiz = source["shuffleQuiz"];
	        this.questions = this.convertValues(source["questions"], QuizQuestion);
	        this.status = source["status"];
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

}

