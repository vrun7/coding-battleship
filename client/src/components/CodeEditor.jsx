import Editor from '@monaco-editor/react';
import { useTheme } from '../context/ThemeContext';

function CodeEditor({ code, setCode, language = 'javascript', readOnly = false }) {
  const { theme } = useTheme();

  return (
    <div className="h-full rounded-lg overflow-hidden border border-white/20">
      <Editor
        height="100%"
        language={language}
        theme={theme === 'dark' ? 'vs-dark' : 'light'}
        value={code}
        onChange={(value) => !readOnly && setCode(value)}
        options={{
          fontSize: 14,
          minimap: { enabled: false },
          scrollBeyondLastLine: false,
          automaticLayout: true,
          tabSize: 2,
          readOnly,
          lineNumbers: 'on',
          roundedSelection: false,
          scrollbar: {
            vertical: 'auto',
            horizontal: 'auto'
          }
        }}
      />
    </div>
  );
}

export default CodeEditor;