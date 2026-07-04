import React, { useRef, useState, useEffect } from 'react';
import { 
  Bold, Italic, Underline, List, ListOrdered, 
  Quote, Link, Code, Heading1, Heading2 
} from 'lucide-react';

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  minHeight?: string;
  error?: boolean;
}

const RichTextEditor: React.FC<RichTextEditorProps> = ({
  value,
  onChange,
  placeholder = 'Enter text...',
  minHeight = '150px',
  error = false
}) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const [isEditorEmpty, setIsEditorEmpty] = useState(true);

  useEffect(() => {
    if (editorRef.current) {
      // Only update if the content is different to avoid cursor jumping
      if (value && editorRef.current.innerHTML !== value) {
        editorRef.current.innerHTML = value;
        setIsEditorEmpty(false);
      } else if (!value) {
        editorRef.current.innerHTML = '';
        setIsEditorEmpty(true);
      }
    }
  }, [value]);

  const handleFormat = (command: string, value?: string) => {
    if (command === 'createLink') {
      const url = prompt('Enter URL:');
      if (url) {
        document.execCommand(command, false, url);
      }
    } else {
      document.execCommand(command, false, value);
    }
    editorRef.current?.focus();
    handleContentChange();
  };

  const handleContentChange = () => {
    if (editorRef.current) {
      const html = editorRef.current.innerHTML;
      const isEmpty = !html || html === '<br>' || html === '<p><br></p>' || html === '<div><br></div>';
      setIsEditorEmpty(isEmpty);
      onChange(isEmpty ? '' : html);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      document.execCommand('insertText', false, '    ');
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const text = e.clipboardData.getData('text/plain');
    document.execCommand('insertText', false, text);
  };

  const ToolbarButton = ({ 
    icon: Icon, 
    command, 
    commandValue,
    title,
    onClick
  }: { 
    icon: any; 
    command: string; 
    commandValue?: string;
    title: string;
    onClick?: () => void;
  }) => (
    <button
      type="button"
      onClick={onClick || (() => handleFormat(command, commandValue))}
      title={title}
      style={{
        padding: '0.5rem',
        background: 'transparent',
        border: 'none',
        borderRadius: '0.375rem',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#6b7280',
        transition: 'all 0.2s ease'
      }}
      onMouseOver={(e) => {
        e.currentTarget.style.background = '#f3f4f6';
        e.currentTarget.style.color = '#374151';
      }}
      onMouseOut={(e) => {
        e.currentTarget.style.background = 'transparent';
        e.currentTarget.style.color = '#6b7280';
      }}
    >
      <Icon size={18} />
    </button>
  );

  return (
    <div style={{
      border: error ? '1px solid #dc2626' : '1px solid #e5e7eb',
      borderRadius: '0.5rem',
      overflow: 'hidden',
      transition: 'border-color 0.2s ease'
    }}>
      {/* Toolbar */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.25rem',
        padding: '0.5rem',
        borderBottom: '1px solid #e5e7eb',
        background: '#f9fafb',
        flexWrap: 'wrap'
      }}>
        <ToolbarButton icon={Bold} command="bold" title="Bold (Ctrl+B)" />
        <ToolbarButton icon={Italic} command="italic" title="Italic (Ctrl+I)" />
        <ToolbarButton icon={Underline} command="underline" title="Underline (Ctrl+U)" />
        
        <div style={{ width: '1px', height: '20px', background: '#e5e7eb', margin: '0 0.25rem' }} />
        
        <ToolbarButton icon={Heading1} command="formatBlock" commandValue="H2" title="Heading 1" />
        <ToolbarButton icon={Heading2} command="formatBlock" commandValue="H3" title="Heading 2" />
        
        <div style={{ width: '1px', height: '20px', background: '#e5e7eb', margin: '0 0.25rem' }} />
        
        <ToolbarButton icon={List} command="insertUnorderedList" title="Bullet List" />
        <ToolbarButton icon={ListOrdered} command="insertOrderedList" title="Numbered List" />
        <ToolbarButton icon={Quote} command="formatBlock" commandValue="BLOCKQUOTE" title="Quote" />
        
        <div style={{ width: '1px', height: '20px', background: '#e5e7eb', margin: '0 0.25rem' }} />
        
        <ToolbarButton icon={Code} command="formatBlock" commandValue="PRE" title="Code Block" />
        <ToolbarButton 
          icon={Link} 
          command="createLink" 
          title="Insert Link" 
          onClick={() => handleFormat('createLink')}
        />
      </div>

      {/* Editor */}
      <div style={{ position: 'relative' }}>
        <div
          ref={editorRef}
          contentEditable
          onInput={handleContentChange}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          onFocus={(e) => {
            e.currentTarget.style.outline = '2px solid #3b82f6';
            e.currentTarget.style.outlineOffset = '-2px';
          }}
          onBlur={(e) => {
            e.currentTarget.style.outline = 'none';
          }}
          style={{
            minHeight,
            maxHeight: '400px',
            overflowY: 'auto',
            padding: '0.75rem 1rem',
            fontSize: '0.875rem',
            lineHeight: '1.5',
            outline: 'none',
            wordBreak: 'break-word',
            textAlign: 'left'
          }}
        />
        {isEditorEmpty && (
          <div style={{
            position: 'absolute',
            top: '0.75rem',
            left: '1rem',
            color: '#9ca3af',
            pointerEvents: 'none',
            fontSize: '0.875rem'
          }}>
            {placeholder}
          </div>
        )}
      </div>

      <style>{`
        div[contenteditable] {
          font-family: inherit;
          text-align: left !important;
        }
        
        div[contenteditable] * {
          text-align: left !important;
        }
        
        div[contenteditable]:focus {
          outline: none;
        }
        
        div[contenteditable] h2 {
          font-size: 1.25rem;
          font-weight: 600;
          margin: 1rem 0 0.5rem 0;
          color: #111827;
          line-height: 1.5;
          text-align: left;
        }
        
        div[contenteditable] h3 {
          font-size: 1.125rem;
          font-weight: 600;
          margin: 1rem 0 0.5rem 0;
          color: #374151;
          line-height: 1.5;
          text-align: left;
        }
        
        div[contenteditable] p {
          margin: 0.5rem 0;
          line-height: 1.5;
          text-align: left;
        }
        
        div[contenteditable] ul,
        div[contenteditable] ol {
          margin: 0.5rem 0;
          padding-left: 1.5rem;
          line-height: 1.5;
        }
        
        div[contenteditable] li {
          margin: 0.25rem 0;
        }
        
        div[contenteditable] blockquote {
          border-left: 3px solid #e5e7eb;
          margin: 0.5rem 0;
          padding-left: 1rem;
          color: #6b7280;
          font-style: italic;
          text-align: left;
        }
        
        div[contenteditable] pre {
          background: #f3f4f6;
          border-radius: 0.375rem;
          padding: 0.75rem;
          margin: 0.5rem 0;
          font-family: monospace;
          font-size: 0.875rem;
          overflow-x: auto;
          white-space: pre-wrap;
          word-break: break-all;
          text-align: left;
        }
        
        div[contenteditable] code {
          background: #f3f4f6;
          padding: 0.125rem 0.25rem;
          border-radius: 0.25rem;
          font-family: monospace;
          font-size: 0.875rem;
        }
        
        div[contenteditable] a {
          color: #3b82f6;
          text-decoration: underline;
          cursor: pointer;
        }
        
        div[contenteditable] a:hover {
          color: #2563eb;
        }
        
        div[contenteditable] b,
        div[contenteditable] strong {
          font-weight: 600;
        }
        
        div[contenteditable] i,
        div[contenteditable] em {
          font-style: italic;
        }
        
        div[contenteditable] u {
          text-decoration: underline;
        }
      `}</style>
    </div>
  );
};

export default RichTextEditor;