import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, Sparkles,
  AlertCircle, Loader, X,
  ChevronDown, Globe, CheckCircle,
  BookOpen, DollarSign, Clock, User, Hash, Palette, Star,
  Upload, Radio, Video
} from 'lucide-react';
import categoryService from '../../services/categoryService';
import languageService from '../../services/languageService';
import courseService from '../../services/courseService';
import { Category, Language } from '../../types/models';
import RichTextEditor from '../common/RichTextEditor';


const CourseCreate: React.FC = () => {
  const navigate = useNavigate();
  const languageDropdownRef = useRef<HTMLDivElement>(null);
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    instructor: '',
    price: '',
    originalPrice: '',
    duration: '',
    lessons: '',
    level: 'Beginner' as 'Beginner' | 'Intermediate' | 'Advanced',
    languages: ['en'] as string[],
    status: 'draft' as 'published' | 'draft' | 'archived',
    featured: false,
    thumbnailUrl: '',
    thumbnailFile: null as File | null,
    tags: [] as string[],
    courseType: 'recorded' as 'live' | 'recorded'
  });

  const [formErrors, setFormErrors] = useState<{[key: string]: string}>({});
  const [isSaving, setIsSaving] = useState(false);
  const [showLanguageDropdown, setShowLanguageDropdown] = useState(false);
  const [activeSection, setActiveSection] = useState<'basic' | 'pricing'>('basic');
  const [categories, setCategories] = useState<Category[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [languages, setLanguages] = useState<Language[]>([]);
  const [loadingLanguages, setLoadingLanguages] = useState(true);

  const [previewUrl, setPreviewUrl] = useState<string>('');

  // Click outside handler for language dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (languageDropdownRef.current && !languageDropdownRef.current.contains(event.target as Node)) {
        setShowLanguageDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Fetch categories on component mount
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoadingCategories(true);
        const response = await categoryService.getCategories({ status: 'active' });
        setCategories(response.data || []);
      } catch (error) {
        console.error('Error fetching categories:', error);
      } finally {
        setLoadingCategories(false);
      }
    };

    fetchCategories();
  }, []);

  // Fetch languages on component mount
  useEffect(() => {
    const fetchLanguages = async () => {
      try {
        setLoadingLanguages(true);
        const response = await languageService.getLanguages({ status: 'active' });
        setLanguages(response.data || []);
      } catch (error) {
        console.error('Error fetching languages:', error);
      } finally {
        setLoadingLanguages(false);
      }
    };

    fetchLanguages();
  }, []);


  const validateFormBaise  =():boolean =>{
    const errors: {[key: string]: string} = {};
    if (!formData.title.trim()) {
      errors.title = 'Course title is required';
    } else if (formData.title.length < 5) {
      errors.title = 'Course title must be at least 5 characters';
    } else if (formData.title.length > 100) {
      errors.title = 'Course title must be less than 100 characters';
    }
     // Strip HTML tags for validation
    const stripHtml = (html: string) => {
      const tmp = document.createElement('DIV');
      tmp.innerHTML = html;
      return tmp.textContent || tmp.innerText || '';
    };
    
    const plainDescription = stripHtml(formData.description);
    
    if (!plainDescription.trim()) {
      errors.description = 'Course description is required';
    } else if (plainDescription.length < 20) {
      errors.description = 'Course description must be at least 20 characters';
    } else if (plainDescription.length > 1000) {
      errors.description = 'Course description must be less than 1000 characters';
    }
    
    if (!formData.category) {
      errors.category = 'Please select a category';
    }
    if(Object.keys(errors).length >0){
       setFormErrors(errors);
       return false
    }
   return true
  }
  const validateForm = (): boolean => {
    const errors: {[key: string]: string} = {};
    
    // Basic Info validation
    if (!formData.title.trim()) {
      errors.title = 'Course title is required';
    } else if (formData.title.length < 5) {
      errors.title = 'Course title must be at least 5 characters';
    } else if (formData.title.length > 100) {
      errors.title = 'Course title must be less than 100 characters';
    }
    
    // Strip HTML tags for validation
    const stripHtml = (html: string) => {
      const tmp = document.createElement('DIV');
      tmp.innerHTML = html;
      return tmp.textContent || tmp.innerText || '';
    };
    
    const plainDescription = stripHtml(formData.description);
    
    if (!plainDescription.trim()) {
      errors.description = 'Course description is required';
    } else if (plainDescription.length < 20) {
      errors.description = 'Course description must be at least 20 characters';
    } else if (plainDescription.length > 1000) {
      errors.description = 'Course description must be less than 1000 characters';
    }
    
    if (!formData.category) {
      errors.category = 'Please select a category';
    }
    
    if (!formData.instructor.trim()) {
      errors.instructor = 'Instructor name is required';
    } else if (formData.instructor.length < 2) {
      errors.instructor = 'Instructor name must be at least 2 characters';
    }
    
    if (!formData.thumbnailFile && !formData.thumbnailUrl) {
      errors.thumbnail = 'Please upload a course thumbnail image';
    }
    
    if (formData.languages.length === 0) {
      errors.languages = 'Please select at least one language';
    }
    
    // Pricing & Details validation
    if (!formData.price || formData.price.trim() === '') {
      errors.price = 'Course price is required';
    } else if (isNaN(parseFloat(formData.price))) {
      errors.price = 'Please enter a valid number';
    } else if (parseFloat(formData.price) < 0) {
      errors.price = 'Price cannot be negative';
    }
    
    if (formData.originalPrice && formData.originalPrice.trim() !== '') {
      if (isNaN(parseFloat(formData.originalPrice))) {
        errors.originalPrice = 'Please enter a valid number';
      } else if (parseFloat(formData.originalPrice) < parseFloat(formData.price)) {
        errors.originalPrice = 'Original price must be greater than current price';
      }
    }
    
    if (formData.courseType =="live" && !formData.duration.trim()) {
      errors.duration = 'Course duration is required';
    }
    
    if (formData.courseType =="live" && (!formData.lessons || formData.lessons.trim() === '')) {
      errors.lessons = 'Number of lessons is required';
    } else if (formData.courseType =="live" && formData.lessons && isNaN(parseInt(formData.lessons))) {
      errors.lessons = 'Please enter a valid number';
    } else if (formData.courseType =="live" && formData.lessons && parseInt(formData.lessons) <= 0) {
      errors.lessons = 'Number of lessons must be greater than 0';
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // console.log({formData})

  const handleSave = async () => {
    console.log('handleSave called');
    console.log('Form data:', formData);
    
    if (!validateForm()) {
      console.log('Validation failed', formErrors);
      return;
    }
    
    setIsSaving(true);
    
    try {
      let thumbnailUrl = formData.thumbnailUrl || '';
      
      // Upload thumbnail file if present
      if (formData.thumbnailFile && previewUrl) {
        try {
          // Convert file to base64 for upload through Wails
          const reader = new FileReader();
          const base64Promise = new Promise<string>((resolve, reject) => {
            reader.onloadend = () => {
              if (reader.result) {
                resolve(reader.result as string);
              } else {
                reject(new Error('Failed to read file'));
              }
            };
            reader.onerror = reject;
          });
          
          reader.readAsDataURL(formData.thumbnailFile);
          const base64Data = await base64Promise;
          
          console.log('Uploading thumbnail image...');
          thumbnailUrl = await courseService.uploadCourseThumbnail(base64Data);
          console.log('Thumbnail uploaded:', thumbnailUrl);
        } catch (uploadError) {
          console.error('Failed to upload thumbnail:', uploadError);
          alert('Failed to upload thumbnail image');
          setIsSaving(false);
          return;
        }
      }
      
      const courseData = {
        title: formData.title,
        description: formData.description,
        thumbnailUrl: thumbnailUrl,
        category: formData.category,
        instructor: formData.instructor,
        price: parseFloat(formData.price),
        originalPrice: formData.originalPrice ? parseFloat(formData.originalPrice) : parseFloat(formData.price),
        duration: formData.duration || 'Self-paced',
        lessons: formData.lessons ? parseInt(formData.lessons, 10) : 1,
        level: formData.level as 'Beginner' | 'Intermediate' | 'Advanced',
        languages: formData.languages,
        status: formData.status as 'published' | 'draft' | 'archived',
        featured: formData.featured,
        tags: formData.tags,
        courseType: formData.courseType as 'live' | 'recorded'
      };

      console.log('Sending course data:', courseData);
      const result = await courseService.createCourse(courseData);
      console.log('Course created successfully:', result);
      
      // Navigate back to course list
      navigate('/course');
    } catch (error) {
      console.error('Error saving course:', error);
      alert(`Failed to save course: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div style={{ 
      minHeight: '100vh',
      background: '#f8fafc',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    }}>
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        .spin {
          animation: spin 1s linear infinite;
          display: inline-block;
        }
      `}</style>
      {/* Header */}
      <div style={{
        background: 'white',
        borderBottom: '1px solid #e5e7eb',
        padding: '1.5rem 2rem',
        position: 'sticky',
        top: 0,
        zIndex: 10,
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)'
      }}>
        <div style={{
          maxWidth: '1200px',
          margin: '0 auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <button
              onClick={() => navigate('/course')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.5rem 1rem',
                background: 'transparent',
                border: '1px solid #e5e7eb',
                borderRadius: '0.5rem',
                fontSize: '0.875rem',
                color: '#6b7280',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.background = '#f9fafb';
                e.currentTarget.style.borderColor = '#d1d5db';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.background = 'transparent';
                e.currentTarget.style.borderColor = '#e5e7eb';
              }}
            >
              <ArrowLeft size={16} />
              Back
            </button>
            
            <div>
              <h1 style={{ 
                fontSize: '1.5rem', 
                fontWeight: '600',
                color: '#111827',
                margin: 0
              }}>
                Create New Course
              </h1>
            </div>
          </div>

          <button
            onClick={handleSave}
            disabled={isSaving}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.625rem 1.5rem',
              background: isSaving ? '#9ca3af' : '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '0.5rem',
              fontSize: '0.875rem',
              fontWeight: '500',
              cursor: isSaving ? 'not-allowed' : 'pointer',
              boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)',
              transition: 'all 0.2s ease'
            }}
            onMouseOver={(e) => {
              if (!isSaving) {
                e.currentTarget.style.background = '#2563eb';
                e.currentTarget.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)';
              }
            }}
            onMouseOut={(e) => {
              if (!isSaving) {
                e.currentTarget.style.background = '#3b82f6';
                e.currentTarget.style.boxShadow = '0 1px 2px rgba(0, 0, 0, 0.05)';
              }
            }}
          >
            {isSaving && <Loader size={16} className="animate-spin" />}
            {isSaving ? 'Creating...' : 'Create Course'}
          </button>
        </div>
      </div>

      <div style={{ 
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '2rem'
      }}>
        {/* Progress Steps */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '2rem',
          gap: '2rem'
        }}>
          {[
            { key: 'basic', label: 'Basic Info', icon: BookOpen },
            { key: 'pricing', label: 'Pricing & Details', icon: DollarSign }
          ].map((step, index) => (
            <button
              key={step.key}
              onClick={() => setActiveSection(step.key as any)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.75rem 1.5rem',
                background: activeSection === step.key ? '#3b82f6' : 'white',
                color: activeSection === step.key ? 'white' : '#6b7280',
                border: `2px solid ${activeSection === step.key ? '#3b82f6' : '#e5e7eb'}`,
                borderRadius: '0.75rem',
                fontSize: '0.875rem',
                fontWeight: '500',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                position: 'relative'
              }}
            >
              <step.icon size={18} />
              {step.label}
              {index < 1 && (
                <div style={{
                  position: 'absolute',
                  right: '-2rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  width: '2rem',
                  height: '2px',
                  background: activeSection === step.key ? '#3b82f6' : '#e5e7eb'
                }} />
              )}
            </button>
          ))}
        </div>

        {/* Form Content */}
        <div style={{
          background: 'white',
          borderRadius: '1rem',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
          overflow: 'hidden'
        }}>
          {/* Basic Info Section */}
          {activeSection === 'basic' && (
            <div style={{ padding: '2rem' }}>
              <h2 style={{
                fontSize: '1.25rem',
                fontWeight: '600',
                color: '#111827',
                marginBottom: '1.5rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}>
                <BookOpen size={20} />
                Basic Information
              </h2>

              <div style={{ display: 'grid', gap: '1.5rem' }}>
                {/* Title */}
                <div>
                  <label style={{ 
                    display: 'block', 
                    fontSize: '0.875rem', 
                    fontWeight: '500', 
                    marginBottom: '0.5rem',
                    color: '#374151'
                  }}>
                    Course Title *
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => {
                      setFormData({ ...formData, title: e.target.value });
                      if (formErrors.title) {
                        setFormErrors({ ...formErrors, title: '' });
                      }
                    }}
                    placeholder="e.g., Complete Web Development Bootcamp"
                    style={{
                      width: '100%',
                      padding: '0.75rem 1rem',
                      border: `1px solid ${formErrors.title ? '#ef4444' : '#e5e7eb'}`,
                      borderRadius: '0.5rem',
                      fontSize: '0.875rem',
                      outline: 'none',
                      transition: 'all 0.2s ease'
                    }}
                    onFocus={(e) => { 
                      e.target.style.borderColor = formErrors.title ? '#ef4444' : '#3b82f6';
                      e.target.style.boxShadow = `0 0 0 3px ${formErrors.title ? 'rgba(239, 68, 68, 0.1)' : 'rgba(59, 130, 246, 0.1)'}`;
                    }}
                    onBlur={(e) => { 
                      e.target.style.borderColor = formErrors.title ? '#ef4444' : '#e5e7eb';
                      e.target.style.boxShadow = 'none';
                    }}
                  />
                  {formErrors.title && (
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.25rem',
                      marginTop: '0.5rem',
                      color: '#ef4444',
                      fontSize: '0.75rem'
                    }}>
                      <AlertCircle size={12} />
                      {formErrors.title}
                    </div>
                  )}
                </div>

                {/* Description */}
                <div>
                  <label style={{ 
                    display: 'block', 
                    fontSize: '0.875rem', 
                    fontWeight: '500', 
                    marginBottom: '0.5rem',
                    color: '#374151'
                  }}>
                    Description *
                  </label>
                  <RichTextEditor
                    value={formData.description}
                    onChange={(value) => setFormData({ ...formData, description: value })}
                    placeholder="Describe what students will learn in this course..."
                    minHeight="150px"
                    error={!!formErrors.description}
                  />
                  {formData.description.length <= 19 &&  formErrors.description && (
                    <p style={{ 
                      marginTop: '0.25rem', 
                      fontSize: '0.75rem', 
                      color: '#dc2626',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.25rem'
                    }}>
                      <AlertCircle size={12} />
                      {formErrors.description}
                    </p>
                  )}
                </div>

                {/* Category Selection */}
                <div>
                  <label style={{ 
                    display: 'block', 
                    fontSize: '0.875rem', 
                    fontWeight: '500', 
                    marginBottom: '0.5rem',
                    color: '#374151'
                  }}>
                    Category *
                  </label>
                  {loadingCategories ? (
                    <div style={{
                      padding: '2rem',
                      textAlign: 'center',
                      color: '#6b7280'
                    }}>
                      <Loader className="spin" size={24} style={{ margin: '0 auto' }} />
                      <p style={{ marginTop: '0.5rem', fontSize: '0.875rem' }}>Loading categories...</p>
                    </div>
                  ) : categories.length === 0 ? (
                    <div style={{
                      padding: '2rem',
                      textAlign: 'center',
                      color: '#6b7280',
                      background: '#f9fafb',
                      borderRadius: '0.5rem',
                      border: '1px solid #e5e7eb'
                    }}>
                      <p style={{ fontSize: '0.875rem' }}>No categories available</p>
                    </div>
                  ) : (
                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                      gap: '0.75rem'
                    }}>
                      {categories.map((cat) => (
                        <button
                          key={cat.id || cat.name}
                          type="button"
                          onClick={() => setFormData({ ...formData, category: cat.id || '' })}
                          style={{
                            padding: '0.75rem',
                            border: `2px solid ${formData.category === cat.id ? '#3b82f6' : '#e5e7eb'}`,
                            borderRadius: '0.5rem',
                            background: formData.category === cat.id ? '#eff6ff' : 'white',
                            color: formData.category === cat.id ? '#3b82f6' : '#6b7280',
                            fontSize: '0.875rem',
                            fontWeight: '500',
                            cursor: 'pointer',
                            transition: 'all 0.2s ease',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '0.5rem',
                            position: 'relative',
                            overflow: 'hidden'
                          }}
                          onMouseEnter={(e) => {
                            if (formData.category !== cat.id) {
                              e.currentTarget.style.background = '#f9fafb';
                              e.currentTarget.style.borderColor = '#d1d5db';
                            }
                          }}
                          onMouseLeave={(e) => {
                            if (formData.category !== cat.id) {
                              e.currentTarget.style.background = 'white';
                              e.currentTarget.style.borderColor = '#e5e7eb';
                            }
                          }}
                        >
                          <span style={{ fontSize: '1.25rem' }}>{cat.icon || '📁'}</span>
                          {cat.name}
                          {formData.category === cat.id && (
                            <CheckCircle 
                              size={16} 
                              style={{
                                position: 'absolute',
                                top: '0.25rem',
                                right: '0.25rem',
                                color: '#3b82f6'
                              }}
                            />
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                  {formData.category.length ==0 && formErrors.category && (
                    <p style={{ 
                      marginTop: '0.25rem', 
                      fontSize: '0.75rem', 
                      color: '#dc2626',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.25rem'
                    }}>
                      <AlertCircle size={12} />
                      {formErrors.category}
                    </p>
                  )}
                </div>

                {/* Thumbnail Upload */}
                <div>
                  <label style={{ 
                    display: 'block', 
                    fontSize: '0.875rem', 
                    fontWeight: '500', 
                    marginBottom: '0.5rem',
                    color: '#374151'
                  }}>
                    Course Thumbnail
                  </label>
                  <div style={{
                    border: '2px dashed #e5e7eb',
                    borderRadius: '0.75rem',
                    padding: '2rem',
                    textAlign: 'center',
                    background: '#f9fafb',
                    position: 'relative',
                    overflow: 'hidden'
                  }}>
                    {previewUrl ? (
                      <div style={{ position: 'relative' }}>
                        <img 
                          src={previewUrl} 
                          alt="Course thumbnail"
                          style={{
                            width: '100%',
                            maxHeight: '200px',
                            objectFit: 'cover',
                            borderRadius: '0.5rem'
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setFormData({ ...formData, thumbnailUrl: '', thumbnailFile: null });
                            setPreviewUrl('');
                          }}
                          style={{
                            position: 'absolute',
                            top: '0.5rem',
                            right: '0.5rem',
                            background: 'rgba(0, 0, 0, 0.7)',
                            color: 'white',
                            border: 'none',
                            borderRadius: '50%',
                            width: '2rem',
                            height: '2rem',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            transition: 'background 0.2s ease'
                          }}
                          onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(0, 0, 0, 0.9)'; }}
                          onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(0, 0, 0, 0.7)'; }}
                        >
                          <X size={16} />
                        </button>
                      </div>
                    ) : (
                      <div>
                        <input
                          type="file"
                          id="thumbnail-upload"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              setFormData({ ...formData, thumbnailFile: file });
                              const reader = new FileReader();
                              reader.onloadend = () => {
                                setPreviewUrl(reader.result as string);
                              };
                              reader.readAsDataURL(file);
                            }
                          }}
                          style={{ display: 'none' }}
                        />
                        <label
                          htmlFor="thumbnail-upload"
                          style={{
                            cursor: 'pointer',
                            display: 'inline-flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: '0.5rem'
                          }}
                        >
                          <div style={{
                            width: '4rem',
                            height: '4rem',
                            background: '#eff6ff',
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}>
                            <Upload size={24} color="#3b82f6" />
                          </div>
                          <span style={{ 
                            fontSize: '0.875rem', 
                            fontWeight: '500',
                            color: '#374151' 
                          }}>
                            Click to upload thumbnail
                          </span>
                          <span style={{ 
                            fontSize: '0.75rem', 
                            color: '#6b7280' 
                          }}>
                            PNG, JPG up to 5MB
                          </span>
                        </label>
                      </div>
                    )}
                  </div>
                  {formErrors.thumbnail && (
                    <p style={{ 
                      marginTop: '0.25rem', 
                      fontSize: '0.75rem', 
                      color: '#dc2626' 
                    }}>
                      {formErrors.thumbnail}
                    </p>
                  )}
                </div>

                {/* Course Type Selection */}
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '0.875rem',
                    fontWeight: '500',
                    marginBottom: '0.5rem',
                    color: '#374151'
                  }}>
                    Course Type *
                  </label>
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(2, 1fr)',
                    gap: '1rem'
                  }}>
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, courseType: 'recorded' })}
                      style={{
                        padding: '1rem',
                        border: `2px solid ${formData.courseType === 'recorded' ? '#3b82f6' : '#e5e7eb'}`,
                        borderRadius: '0.5rem',
                        background: formData.courseType === 'recorded' ? '#eff6ff' : 'white',
                        color: formData.courseType === 'recorded' ? '#3b82f6' : '#6b7280',
                        fontSize: '0.875rem',
                        fontWeight: '500',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '0.5rem'
                      }}
                    >
                      <Video size={24} />
                      <span style={{ fontSize: '1rem', fontWeight: '600' }}>Recorded Course</span>
                      <span style={{ fontSize: '0.75rem', fontWeight: '400', textAlign: 'center' }}>
                        Pre-recorded videos available anytime
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, courseType: 'live' })}
                      style={{
                        padding: '1rem',
                        border: `2px solid ${formData.courseType === 'live' ? '#3b82f6' : '#e5e7eb'}`,
                        borderRadius: '0.5rem',
                        background: formData.courseType === 'live' ? '#eff6ff' : 'white',
                        color: formData.courseType === 'live' ? '#3b82f6' : '#6b7280',
                        fontSize: '0.875rem',
                        fontWeight: '500',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '0.5rem'
                      }}
                    >
                      <Radio size={24} />
                      <span style={{ fontSize: '1rem', fontWeight: '600' }}>Live Course</span>
                      <span style={{ fontSize: '0.75rem', fontWeight: '400', textAlign: 'center' }}>
                        Scheduled live sessions with instructor
                      </span>
                    </button>
                  </div>
                </div>

                {/* Language Multi-Select */}
                <div ref={languageDropdownRef} style={{ position: 'relative' }}>
                  <label style={{
                    display: 'block',
                    fontSize: '0.875rem',
                    fontWeight: '500',
                    marginBottom: '0.5rem',
                    color: '#374151'
                  }}>
                    Available Languages
                  </label>
                  <div 
                    onClick={() => setShowLanguageDropdown(!showLanguageDropdown)}
                    style={{
                      padding: '0.75rem 1rem',
                      border: '1px solid #e5e7eb',
                      borderRadius: '0.5rem',
                      background: 'white',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      minHeight: '42px',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <div style={{ 
                      display: 'flex', 
                      gap: '0.5rem', 
                      flexWrap: 'wrap',
                      flex: 1
                    }}>
                      {formData.languages.length > 0 ? (
                        formData.languages.map(langCode => {
                          const lang = languages.find(l => l.code === langCode);
                          return lang ? (
                            <span
                              key={langCode}
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '0.25rem',
                                padding: '0.25rem 0.75rem',
                                background: '#eff6ff',
                                borderRadius: '9999px',
                                fontSize: '0.8125rem',
                                color: '#3b82f6',
                                border: '1px solid #dbeafe'
                              }}
                            >
                              <span>{lang.flag || '🌍'}</span>
                              <span>{lang.name}</span>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setFormData({
                                    ...formData,
                                    languages: formData.languages.filter(l => l !== langCode)
                                  });
                                }}
                                style={{
                                  background: 'transparent',
                                  border: 'none',
                                  color: '#3b82f6',
                                  cursor: 'pointer',
                                  padding: '0',
                                  marginLeft: '0.25rem',
                                  display: 'flex',
                                  alignItems: 'center'
                                }}
                              >
                                <X size={14} />
                              </button>
                            </span>
                          ) : null;
                        })
                      ) : (
                        <span style={{ color: '#9ca3af', fontSize: '0.875rem' }}>
                          Select languages...
                        </span>
                      )}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Globe size={16} color="#6b7280" />
                      <ChevronDown 
                        size={16} 
                        color="#6b7280"
                        style={{
                          transform: showLanguageDropdown ? 'rotate(180deg)' : 'rotate(0deg)',
                          transition: 'transform 0.2s ease'
                        }}
                      />
                    </div>
                  </div>

                  {/* Dropdown */}
                  {showLanguageDropdown && (
                    <div style={{
                      position: 'absolute',
                      top: '100%',
                      left: 0,
                      right: 0,
                      marginTop: '0.25rem',
                      background: 'white',
                      border: '1px solid #e5e7eb',
                      borderRadius: '0.5rem',
                      boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
                      zIndex: 10,
                      maxHeight: '300px',
                      overflowY: 'auto'
                    }}>
                      {loadingLanguages ? (
                        <div style={{
                          padding: '2rem',
                          textAlign: 'center',
                          color: '#6b7280'
                        }}>
                          <Loader className="spin" size={24} style={{ margin: '0 auto' }} />
                          <p style={{ marginTop: '0.5rem', fontSize: '0.875rem' }}>Loading languages...</p>
                        </div>
                      ) : languages.length === 0 ? (
                        <div style={{
                          padding: '2rem',
                          textAlign: 'center',
                          color: '#6b7280'
                        }}>
                          <p style={{ fontSize: '0.875rem' }}>No languages available</p>
                        </div>
                      ) : (
                        languages.map(lang => {
                          const isSelected = formData.languages.includes(lang.code);
                          return (
                            <div
                              key={lang.code}
                              onClick={() => {
                                if (isSelected) {
                                  setFormData({
                                    ...formData,
                                    languages: formData.languages.filter(l => l !== lang.code)
                                  });
                                } else {
                                  setFormData({
                                    ...formData,
                                    languages: [...formData.languages, lang.code]
                                  });
                                }
                              }}
                              style={{
                                padding: '0.75rem 1rem',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.75rem',
                                cursor: 'pointer',
                                transition: 'background 0.2s ease',
                                borderBottom: '1px solid #f3f4f6'
                              }}
                              onMouseOver={(e) => {
                                e.currentTarget.style.background = '#f9fafb';
                              }}
                              onMouseOut={(e) => {
                                e.currentTarget.style.background = 'white';
                              }}
                            >
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => {}}
                                style={{
                                  width: '16px',
                                  height: '16px',
                                  cursor: 'pointer'
                                }}
                              />
                              <span style={{ fontSize: '1.25rem' }}>{lang.flag || '🌍'}</span>
                              <span style={{ 
                                fontSize: '0.875rem', 
                                color: '#374151',
                                flex: 1 
                              }}>
                                {lang.name}
                              </span>
                              {isSelected && (
                                <CheckCircle size={16} color="#3b82f6" />
                              )}
                            </div>
                          );
                        })
                      )}
                    </div>
                  )}
                </div>
                {formErrors.languages && (
                  <p style={{ 
                    marginTop: '0.25rem', 
                    fontSize: '0.75rem', 
                    color: '#dc2626',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.25rem'
                  }}>
                    <AlertCircle size={12} />
                    {formErrors.languages}
                  </p>
                )}
              </div>

              <div style={{
                display: 'flex',
                justifyContent: 'flex-end',
                marginTop: '2rem'
              }}>
                <button
                  onClick={() => {
                    if(validateFormBaise()){
                      setActiveSection('pricing')
                    }
                  }}
                  style={{
                    padding: '0.75rem 1.5rem',
                    background: '#3b82f6',
                    color: 'white',
                    border: 'none',
                    borderRadius: '0.5rem',
                    fontSize: '0.875rem',
                    fontWeight: '500',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease'
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.background = '#2563eb';
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.background = '#3b82f6';
                  }}
                >
                  Next: Pricing & Details →
                </button>
              </div>
            </div>
          )}

          {/* Pricing & Details Section */}
          {activeSection === 'pricing' && (
            <div style={{ padding: '2rem' }}>
              <h2 style={{
                fontSize: '1.25rem',
                fontWeight: '600',
                color: '#111827',
                marginBottom: '1.5rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}>
                <DollarSign size={20} />
                Pricing & Details
              </h2>

              <div style={{ display: 'grid', gap: '1.5rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  {/* Instructor */}
                  <div>
                    <label style={{ 
                      display: 'block', 
                      fontSize: '0.875rem', 
                      fontWeight: '500', 
                      marginBottom: '0.5rem',
                      color: '#374151'
                    }}>
                      <User size={14} style={{ display: 'inline', marginRight: '0.25rem' }} />
                      Instructor Name *
                    </label>
                    <input
                      type="text"
                      value={formData.instructor}
                      onChange={(e) => setFormData({ ...formData, instructor: e.target.value })}
                      placeholder="e.g., John Doe"
                      style={{
                        width: '100%',
                        padding: '0.75rem 1rem',
                        border: '1px solid #e5e7eb',
                        borderRadius: '0.5rem',
                        fontSize: '0.875rem',
                        outline: 'none',
                        transition: 'all 0.2s ease'
                      }}
                      onFocus={(e) => { 
                        e.target.style.borderColor = '#3b82f6';
                        e.target.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.1)';
                      }}
                      onBlur={(e) => { 
                        e.target.style.borderColor = '#e5e7eb';
                        e.target.style.boxShadow = 'none';
                      }}
                    />
                    {formData.instructor.length <2 && formErrors.instructor && (
                      <p style={{ 
                        marginTop: '0.25rem', 
                        fontSize: '0.75rem', 
                        color: '#dc2626',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.25rem'
                      }}>
                        <AlertCircle size={12} />
                        {formErrors.instructor}
                      </p>
                    )}
                  </div>

                  {/* Level */}
                  <div>
                    <label style={{ 
                      display: 'block', 
                      fontSize: '0.875rem', 
                      fontWeight: '500', 
                      marginBottom: '0.5rem',
                      color: '#374151'
                    }}>
                      <Sparkles size={14} style={{ display: 'inline', marginRight: '0.25rem' }} />
                      Difficulty Level *
                    </label>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      {['Beginner', 'Intermediate', 'Advanced'].map((level) => (
                        <button
                          key={level}
                          type="button"
                          onClick={() => setFormData({ ...formData, level: level as any })}
                          style={{
                            flex: 1,
                            padding: '0.75rem',
                            border: '2px solid',
                            borderColor: formData.level === level ? '#3b82f6' : '#e5e7eb',
                            background: formData.level === level ? '#eff6ff' : 'white',
                            color: formData.level === level ? '#3b82f6' : '#6b7280',
                            borderRadius: '0.5rem',
                            fontSize: '0.875rem',
                            fontWeight: '500',
                            cursor: 'pointer',
                            transition: 'all 0.2s ease'
                          }}
                        >
                          {level}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  {/* Price */}
                  <div>
                    <label style={{ 
                      display: 'block', 
                      fontSize: '0.875rem', 
                      fontWeight: '500', 
                      marginBottom: '0.5rem',
                      color: '#374151'
                    }}>
                      <DollarSign size={14} style={{ display: 'inline', marginRight: '0.25rem' }} />
                      Price (USD) *
                    </label>
                    <input
                      type="number"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      placeholder="79.99"
                      step="0.01"
                      style={{
                        width: '100%',
                        padding: '0.75rem 1rem',
                        border: '1px solid #e5e7eb',
                        borderRadius: '0.5rem',
                        fontSize: '0.875rem',
                        outline: 'none',
                        transition: 'all 0.2s ease'
                      }}
                      onFocus={(e) => { 
                        e.target.style.borderColor = '#3b82f6';
                        e.target.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.1)';
                      }}
                      onBlur={(e) => { 
                        e.target.style.borderColor = '#e5e7eb';
                        e.target.style.boxShadow = 'none';
                      }}
                    />
                     {Number(formData?.price) <1 && formErrors?.price && (
                      <p style={{ 
                        marginTop: '0.25rem', 
                        fontSize: '0.75rem', 
                        color: '#dc2626',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.25rem'
                      }}>
                        <AlertCircle size={12} />
                        {formErrors?.price}
                      </p>
                    )}
                  </div>

                  {/* Original Price */}
                  <div>
                    <label style={{ 
                      display: 'block', 
                      fontSize: '0.875rem', 
                      fontWeight: '500', 
                      marginBottom: '0.5rem',
                      color: '#374151'
                    }}>
                      <DollarSign size={14} style={{ display: 'inline', marginRight: '0.25rem' }} />
                      Original Price (USD)
                    </label>
                    <input
                      type="number"
                      value={formData.originalPrice}
                      onChange={(e) => setFormData({ ...formData, originalPrice: e.target.value })}
                      placeholder="199.99"
                      step="0.01"
                      style={{
                        width: '100%',
                        padding: '0.75rem 1rem',
                        border: '1px solid #e5e7eb',
                        borderRadius: '0.5rem',
                        fontSize: '0.875rem',
                        outline: 'none',
                        transition: 'all 0.2s ease'
                      }}
                      onFocus={(e) => { 
                        e.target.style.borderColor = '#3b82f6';
                        e.target.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.1)';
                      }}
                      onBlur={(e) => { 
                        e.target.style.borderColor = '#e5e7eb';
                        e.target.style.boxShadow = 'none';
                      }}
                    />
                    
                  </div>
                </div>
                  {
                    formData.courseType =="live"?<div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  {/* Duration */}
                  <div>
                    <label style={{ 
                      display: 'block', 
                      fontSize: '0.875rem', 
                      fontWeight: '500', 
                      marginBottom: '0.5rem',
                      color: '#374151'
                    }}>
                      <Clock size={14} style={{ display: 'inline', marginRight: '0.25rem' }} />
                      Total Duration *
                    </label>
                    <input
                      type="text"
                      value={formData.duration}
                      onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                      placeholder="e.g., 40 hours"
                      style={{
                        width: '100%',
                        padding: '0.75rem 1rem',
                        border: '1px solid #e5e7eb',
                        borderRadius: '0.5rem',
                        fontSize: '0.875rem',
                        outline: 'none',
                        transition: 'all 0.2s ease'
                      }}
                      onFocus={(e) => { 
                        e.target.style.borderColor = '#3b82f6';
                        e.target.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.1)';
                      }}
                      onBlur={(e) => { 
                        e.target.style.borderColor = '#e5e7eb';
                        e.target.style.boxShadow = 'none';
                      }}
                    />
                  </div>

                  {/* Number of Lessons */}
                  <div>
                    <label style={{ 
                      display: 'block', 
                      fontSize: '0.875rem', 
                      fontWeight: '500', 
                      marginBottom: '0.5rem',
                      color: '#374151'
                    }}>
                      <Hash size={14} style={{ display: 'inline', marginRight: '0.25rem' }} />
                      Number of Lessons *
                    </label>
                    <input
                      type="number"
                      value={formData.lessons}
                      onChange={(e) => setFormData({ ...formData, lessons: e.target.value })}
                      placeholder="150"
                      style={{
                        width: '100%',
                        padding: '0.75rem 1rem',
                        border: '1px solid #e5e7eb',
                        borderRadius: '0.5rem',
                        fontSize: '0.875rem',
                        outline: 'none',
                        transition: 'all 0.2s ease'
                      }}
                      onFocus={(e) => { 
                        e.target.style.borderColor = '#3b82f6';
                        e.target.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.1)';
                      }}
                      onBlur={(e) => { 
                        e.target.style.borderColor = '#e5e7eb';
                        e.target.style.boxShadow = 'none';
                      }}
                    />
                  </div>
                </div>:null
                  }
                

                {/* Status */}
                <div>
                  <label style={{ 
                    display: 'block', 
                    fontSize: '0.875rem', 
                    fontWeight: '500', 
                    marginBottom: '0.5rem',
                    color: '#374151'
                  }}>
                    Status
                  </label>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    {[
                      { value: 'draft', label: 'Draft', color: '#6b7280' },
                      { value: 'published', label: 'Published', color: '#10b981' },
                      { value: 'archived', label: 'Archived', color: '#ef4444' }
                    ].map((status) => (
                      <button
                        key={status.value}
                        onClick={() => setFormData({ ...formData, status: status.value as any })}
                        style={{
                          flex: 1,
                          padding: '0.75rem',
                          border: '2px solid',
                          borderColor: formData.status === status.value ? status.color : '#e5e7eb',
                          background: formData.status === status.value ? `${status.color}10` : 'white',
                          color: formData.status === status.value ? status.color : '#6b7280',
                          borderRadius: '0.5rem',
                          fontSize: '0.875rem',
                          fontWeight: '500',
                          cursor: 'pointer',
                          transition: 'all 0.2s ease'
                        }}
                      >
                        {status.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Featured */}
                <div style={{
                  padding: '1rem',
                  background: '#f9fafb',
                  borderRadius: '0.5rem',
                  border: '1px solid #e5e7eb'
                }}>
                  <label style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    cursor: 'pointer',
                    fontSize: '0.875rem',
                    color: '#374151'
                  }}>
                    <input
                      type="checkbox"
                      checked={formData.featured}
                      onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                      style={{
                        width: '20px',
                        height: '20px',
                        cursor: 'pointer',
                        accentColor: '#3b82f6'
                      }}
                    />
                    <div>
                      <div style={{ fontWeight: '500', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Star size={16} color="#f59e0b" />
                        Featured Course
                      </div>
                      <span style={{ color: '#6b7280', fontSize: '0.75rem' }}>
                        Display this course prominently on the homepage
                      </span>
                    </div>
                  </label>
                </div>
              </div>

              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginTop: '2rem'
              }}>
                <button
                  onClick={() => setActiveSection('basic')}
                  style={{
                    padding: '0.75rem 1.5rem',
                    background: 'white',
                    color: '#6b7280',
                    border: '1px solid #e5e7eb',
                    borderRadius: '0.5rem',
                    fontSize: '0.875rem',
                    fontWeight: '500',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease'
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.borderColor = '#d1d5db';
                    e.currentTarget.style.background = '#f9fafb';
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.borderColor = '#e5e7eb';
                    e.currentTarget.style.background = 'white';
                  }}
                >
                  ← Back: Basic Info
                </button>
                <button
                  onClick={handleSave}
                  disabled={isSaving}
                  style={{
                    padding: '0.75rem 1.5rem',
                    background: isSaving ? '#9ca3af' : '#10b981',
                    color: 'white',
                    border: 'none',
                    borderRadius: '0.5rem',
                    fontSize: '0.875rem',
                    fontWeight: '500',
                    cursor: isSaving ? 'not-allowed' : 'pointer',
                    transition: 'all 0.2s ease',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}
                  onMouseOver={(e) => {
                    if (!isSaving) {
                      e.currentTarget.style.background = '#059669';
                    }
                  }}
                  onMouseOut={(e) => {
                    if (!isSaving) {
                      e.currentTarget.style.background = '#10b981';
                    }
                  }}
                >
                  {isSaving && <Loader size={16} className="spin" />}
                  {isSaving ? 'Creating Course...' : 'Create Course'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Course Preview Card */}
        <div style={{
          marginTop: '3rem',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          borderRadius: '1.5rem',
          padding: '2px',
          boxShadow: '0 10px 30px rgba(102, 126, 234, 0.2)'
        }}>
          <div style={{
            background: 'white',
            borderRadius: 'calc(1.5rem - 2px)',
            padding: '2rem',
            position: 'relative',
            overflow: 'hidden'
          }}>
            {/* Decorative elements */}
            <div style={{
              position: 'absolute',
              top: '-50px',
              right: '-50px',
              width: '150px',
              height: '150px',
              background: 'radial-gradient(circle, rgba(102, 126, 234, 0.1) 0%, transparent 70%)',
              borderRadius: '50%'
            }} />
            <div style={{
              position: 'absolute',
              bottom: '-30px',
              left: '-30px',
              width: '100px',
              height: '100px',
              background: 'radial-gradient(circle, rgba(118, 75, 162, 0.1) 0%, transparent 70%)',
              borderRadius: '50%'
            }} />
            
            <h3 style={{ 
              fontSize: '1.25rem', 
              fontWeight: '700', 
              marginBottom: '2rem', 
              color: '#1a202c',
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              position: 'relative',
              zIndex: 1
            }}>
              <div style={{
                width: '40px',
                height: '40px',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                borderRadius: '0.75rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Palette size={20} color="white" />
              </div>
              Live Course Preview
            </h3>
            
            <div style={{
              display: 'grid',
              gridTemplateColumns: '300px 1fr',
              gap: '2rem',
              position: 'relative',
              zIndex: 1
            }}>
              {/* Thumbnail Section */}
              <div style={{
                position: 'relative',
                borderRadius: '1rem',
                overflow: 'hidden',
                boxShadow: '0 10px 25px rgba(0, 0, 0, 0.15)',
                background: '#f7fafc'
              }}>
                {previewUrl ? (
                  <>
                    <img 
                      src={previewUrl} 
                      alt="Course thumbnail"
                      style={{
                        width: '100%',
                        height: '200px',
                        objectFit: 'cover'
                      }}
                    />
                    <div style={{
                      position: 'absolute',
                      top: '0',
                      left: '0',
                      right: '0',
                      bottom: '0',
                      background: 'linear-gradient(to bottom, transparent 0%, rgba(0, 0, 0, 0.7) 100%)'
                    }} />
                  </>
                ) : (
                  <div style={{
                    width: '100%',
                    height: '200px',
                    background: 'linear-gradient(135deg, #f6f9fc 0%, #e9ecef 100%)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem'
                  }}>
                    <BookOpen size={48} color="#cbd5e0" />
                    <span style={{ color: '#a0aec0', fontSize: '0.875rem' }}>No thumbnail uploaded</span>
                  </div>
                )}
                
                {/* Course Type Badge */}
                <div style={{
                  position: 'absolute',
                  top: '1rem',
                  left: '1rem',
                  padding: '0.375rem 0.875rem',
                  background: formData.courseType === 'live' ? 'rgba(239, 68, 68, 0.9)' : 'rgba(16, 185, 129, 0.9)',
                  color: 'white',
                  borderRadius: '9999px',
                  fontSize: '0.75rem',
                  fontWeight: '600',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.375rem',
                  backdropFilter: 'blur(4px)'
                }}>
                  {formData.courseType === 'live' ? <Radio size={12} /> : <Video size={12} />}
                  {formData.courseType === 'live' ? 'LIVE' : 'RECORDED'}
                </div>
                
                {/* Price Tag */}
                <div style={{
                  position: 'absolute',
                  bottom: '1rem',
                  right: '1rem',
                  display: 'flex',
                  alignItems: 'baseline',
                  gap: '0.5rem'
                }}>
                  {formData.originalPrice && parseFloat(formData.originalPrice) > parseFloat(formData.price || '0') && (
                    <span style={{
                      fontSize: '1rem',
                      color: 'white',
                      textDecoration: 'line-through',
                      opacity: 0.7
                    }}>
                      ${formData.originalPrice}
                    </span>
                  )}
                  <span style={{
                    fontSize: '1.75rem',
                    fontWeight: '700',
                    color: 'white'
                  }}>
                    ${formData.price || '0'}
                  </span>
                </div>
              </div>
              
              {/* Course Details */}
              <div style={{ 
                display: 'flex', 
                flexDirection: 'column',
                justifyContent: 'space-between'
              }}>
                <div>
                  <h4 style={{ 
                    fontSize: '1.75rem', 
                    fontWeight: '700', 
                    marginBottom: '0.75rem',
                    color: '#1a202c',
                    lineHeight: '1.3'
                  }}>
                    {formData.title || 'Your Amazing Course Title'}
                  </h4>
                  
                  {/* Category Badge */}
                  {formData.category && (
                    <div style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      padding: '0.375rem 0.875rem',
                      background: '#f7fafc',
                      border: '1px solid #e2e8f0',
                      borderRadius: '0.5rem',
                      marginBottom: '1rem'
                    }}>
                      <span style={{ fontSize: '1.125rem' }}>
                        {categories.find(c => c.id === formData.category)?.icon || '📁'}
                      </span>
                      <span style={{ fontSize: '0.875rem', fontWeight: '500', color: '#4a5568' }}>
                        {categories.find(c => c.id === formData.category)?.name || formData.category}
                      </span>
                    </div>
                  )}
                  
                  <div 
                    style={{ 
                      fontSize: '1rem', 
                      color: '#4a5568', 
                      marginBottom: '1.5rem',
                      lineHeight: '1.7',
                      maxHeight: '4.5rem',
                      overflow: 'hidden',
                      position: 'relative'
                    }}
                  >
                    <div dangerouslySetInnerHTML={{ 
                      __html: formData.description || '<span style="color: #a0aec0; font-style: italic;">Course description will appear here. Explain what students will learn and why they should enroll.</span>' 
                    }} />
                    <div style={{
                      position: 'absolute',
                      bottom: 0,
                      left: 0,
                      right: 0,
                      height: '1.5rem',
                      background: 'linear-gradient(to bottom, transparent, white)'
                    }} />
                  </div>
                  
                  {/* Instructor */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    marginBottom: '1.5rem'
                  }}>
                    <div style={{
                      width: '40px',
                      height: '40px',
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <User size={20} color="white" />
                    </div>
                    <div>
                      <p style={{ fontSize: '0.75rem', color: '#718096', margin: 0 }}>Instructor</p>
                      <p style={{ fontSize: '0.875rem', fontWeight: '600', color: '#2d3748', margin: 0 }}>
                        {formData.instructor || 'Course Instructor'}
                      </p>
                    </div>
                  </div>
                </div>
                
                {/* Course Stats */}
                <div>
                  <div style={{ 
                    display: 'grid', 
                    gridTemplateColumns: 'repeat(3, 1fr)',
                    gap: '1rem',
                    marginBottom: '1.5rem'
                  }}>
                    <div style={{
                      background: '#f7fafc',
                      padding: '1rem',
                      borderRadius: '0.75rem',
                      textAlign: 'center',
                      border: '1px solid #e2e8f0'
                    }}>
                      <BookOpen size={20} color="#667eea" style={{ margin: '0 auto 0.5rem' }} />
                      <p style={{ fontSize: '1.25rem', fontWeight: '700', color: '#2d3748', margin: '0 0 0.25rem' }}>
                        {formData.lessons || '0'}
                      </p>
                      <p style={{ fontSize: '0.75rem', color: '#718096', margin: 0 }}>Lessons</p>
                    </div>
                    
                    <div style={{
                      background: '#f7fafc',
                      padding: '1rem',
                      borderRadius: '0.75rem',
                      textAlign: 'center',
                      border: '1px solid #e2e8f0'
                    }}>
                      <Clock size={20} color="#667eea" style={{ margin: '0 auto 0.5rem' }} />
                      <p style={{ fontSize: '1.25rem', fontWeight: '700', color: '#2d3748', margin: '0 0 0.25rem' }}>
                        {formData.duration || '0 hrs'}
                      </p>
                      <p style={{ fontSize: '0.75rem', color: '#718096', margin: 0 }}>Duration</p>
                    </div>
                    
                    <div style={{
                      background: '#f7fafc',
                      padding: '1rem',
                      borderRadius: '0.75rem',
                      textAlign: 'center',
                      border: '1px solid #e2e8f0'
                    }}>
                      <Sparkles size={20} color="#667eea" style={{ margin: '0 auto 0.5rem' }} />
                      <p style={{ fontSize: '1.25rem', fontWeight: '700', color: '#2d3748', margin: '0 0 0.25rem' }}>
                        {formData.level}
                      </p>
                      <p style={{ fontSize: '0.75rem', color: '#718096', margin: 0 }}>Level</p>
                    </div>
                  </div>
                  
                  {/* Bottom Info */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '1rem'
                  }}>
                    {/* Languages */}
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem'
                    }}>
                      <Globe size={16} color="#718096" />
                      <div style={{ display: 'flex', gap: '0.25rem' }}>
                        {formData.languages.length > 0 ? (
                          formData.languages.slice(0, 3).map(langCode => {
                            const lang = languages.find(l => l.code === langCode);
                            return lang ? (
                              <span
                                key={langCode}
                                style={{
                                  padding: '0.25rem 0.5rem',
                                  background: '#edf2f7',
                                  borderRadius: '0.375rem',
                                  fontSize: '0.75rem',
                                  color: '#4a5568'
                                }}
                              >
                                {lang.flag} {lang.code.toUpperCase()}
                              </span>
                            ) : null;
                          })
                        ) : (
                          <span style={{ fontSize: '0.875rem', color: '#a0aec0' }}>No languages selected</span>
                        )}
                        {formData.languages.length > 3 && (
                          <span style={{
                            padding: '0.25rem 0.5rem',
                            background: '#edf2f7',
                            borderRadius: '0.375rem',
                            fontSize: '0.75rem',
                            color: '#4a5568'
                          }}>
                            +{formData.languages.length - 3}
                          </span>
                        )}
                      </div>
                    </div>
                    
                    {/* Status & Featured */}
                    <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                      <span style={{
                        padding: '0.375rem 0.875rem',
                        background: formData.status === 'published' ? '#c6f6d5' : formData.status === 'archived' ? '#fed7d7' : '#e2e8f0',
                        color: formData.status === 'published' ? '#22543d' : formData.status === 'archived' ? '#742a2a' : '#4a5568',
                        borderRadius: '9999px',
                        fontSize: '0.75rem',
                        fontWeight: '600',
                        textTransform: 'uppercase'
                      }}>
                        {formData.status}
                      </span>
                      
                      {formData.featured && (
                        <span style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.375rem',
                          padding: '0.375rem 0.875rem',
                          background: '#fef3c7',
                          color: '#92400e',
                          borderRadius: '9999px',
                          fontSize: '0.75rem',
                          fontWeight: '600'
                        }}>
                          <Star size={14} fill="#f59e0b" color="#f59e0b" />
                          FEATURED
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseCreate;