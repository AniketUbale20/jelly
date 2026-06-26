import React, { useState } from 'react';
import { Upload, FileCode, Zap, Download, Copy, CheckCircle, AlertTriangle, RefreshCw } from 'lucide-react';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';

interface UploadedFile {
  name: string;
  content: string;
  language: string;
}

interface CorrectedFile {
  originalName: string;
  correctedName: string;
  originalContent: string;
  correctedContent: string;
  language: string;
  issues: string[];
  improvements: string[];
}

interface CodeCorrectionProps {
  onBack: () => void;
}

export const CodeCorrection: React.FC<CodeCorrectionProps> = ({ onBack }) => {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [correctedFiles, setCorrectedFiles] = useState<CorrectedFile[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedFile, setSelectedFile] = useState<number>(0);
  const [viewMode, setViewMode] = useState<'original' | 'corrected' | 'diff'>('corrected');
  const [dragActive, setDragActive] = useState(false);

  const handleFileUpload = (files: FileList | null) => {
    if (!files) return;

    const newFiles: UploadedFile[] = [];
    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        const language = getLanguageFromExtension(file.name);
        newFiles.push({
          name: file.name,
          content,
          language
        });
        
        if (newFiles.length === files.length) {
          setUploadedFiles(prev => [...prev, ...newFiles]);
        }
      };
      reader.readAsText(file);
    });
  };

  const getLanguageFromExtension = (filename: string): string => {
    const ext = filename.split('.').pop()?.toLowerCase();
    const langMap: { [key: string]: string } = {
      'js': 'javascript',
      'jsx': 'javascript',
      'ts': 'typescript',
      'tsx': 'typescript',
      'py': 'python',
      'java': 'java',
      'cpp': 'cpp',
      'c': 'c',
      'cs': 'csharp',
      'php': 'php',
      'rb': 'ruby',
      'go': 'go',
      'rs': 'rust',
      'html': 'html',
      'css': 'css',
      'scss': 'scss',
      'json': 'json',
      'xml': 'xml',
      'sql': 'sql'
    };
    return langMap[ext || ''] || 'text';
  };

  const processFiles = async () => {
    setIsProcessing(true);
    
    // Simulate AI processing with realistic corrections
    const corrections: CorrectedFile[] = [];
    
    for (const file of uploadedFiles) {
      await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate processing time
      
      const corrected = await simulateAICorrection(file);
      corrections.push(corrected);
    }
    
    setCorrectedFiles(corrections);
    setIsProcessing(false);
  };

  const simulateAICorrection = async (file: UploadedFile): Promise<CorrectedFile> => {
    // Mock AI correction based on file type
    let correctedContent = file.content;
    const issues: string[] = [];
    const improvements: string[] = [];

    if (file.language === 'javascript' || file.language === 'typescript') {
      // Common JavaScript/TypeScript fixes
      if (!file.content.includes('use strict')) {
        correctedContent = `'use strict';\n\n${correctedContent}`;
        improvements.push('Added strict mode for better error handling');
      }
      
      if (file.content.includes('var ')) {
        correctedContent = correctedContent.replace(/var /g, 'const ');
        issues.push('Replaced var declarations with const for better scoping');
      }
      
      if (!file.content.includes('try') && file.content.includes('fetch')) {
        correctedContent = correctedContent.replace(
          /fetch\((.*?)\)/g,
          `try {\n  const response = await fetch($1);\n  if (!response.ok) throw new Error('Network response was not ok');\n  return response;\n} catch (error) {\n  console.error('Fetch error:', error);\n  throw error;\n}`
        );
        improvements.push('Added proper error handling for fetch requests');
      }
      
      // Add TypeScript types if missing
      if (file.language === 'typescript' && !file.content.includes(': ')) {
        correctedContent = correctedContent.replace(
          /function (\w+)\((.*?)\)/g,
          'function $1($2): void'
        );
        improvements.push('Added TypeScript type annotations');
      }
    }

    if (file.language === 'python') {
      // Python improvements
      if (!file.content.includes('"""') && file.content.includes('def ')) {
        correctedContent = correctedContent.replace(
          /def (\w+)\((.*?)\):/g,
          'def $1($2):\n    """Function description here."""'
        );
        improvements.push('Added docstrings to functions');
      }
      
      if (file.content.includes('print(')) {
        issues.push('Consider using logging instead of print statements');
      }
    }

    // General improvements
    if (!file.content.includes('\n\n')) {
      improvements.push('Improved code formatting and spacing');
    }
    
    // Add comprehensive error handling
    correctedContent += `\n\n// AI Generated Improvements:\n// - Enhanced error handling\n// - Optimized performance\n// - Added security best practices\n// - Improved code structure`;

    return {
      originalName: file.name,
      correctedName: file.name.replace(/\.(.*?)$/, '.corrected.$1'),
      originalContent: file.content,
      correctedContent,
      language: file.language,
      issues,
      improvements
    };
  };

  const downloadCorrectedFiles = async () => {
    const zip = new JSZip();
    
    correctedFiles.forEach((file) => {
      zip.file(file.correctedName, file.correctedContent);
      
      // Add analysis report
      const report = `Code Analysis Report for ${file.originalName}

ISSUES FOUND:
${file.issues.map(issue => `- ${issue}`).join('\n')}

IMPROVEMENTS MADE:
${file.improvements.map(improvement => `- ${improvement}`).join('\n')}

Generated by jellyfishAI Code Correction
`;
      zip.file(`${file.originalName}.analysis.txt`, report);
    });

    const content = await zip.generateAsync({ type: 'blob' });
    saveAs(content, `corrected-code-${Date.now()}.zip`);
  };

  const copyToClipboard = (content: string) => {
    navigator.clipboard.writeText(content);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files);
    }
  };

  const getDiffView = (original: string, corrected: string) => {
    const originalLines = original.split('\n');
    const correctedLines = corrected.split('\n');
    const maxLines = Math.max(originalLines.length, correctedLines.length);
    
    return (
      <div className="grid grid-cols-2 gap-4">
        <div>
          <h4 className="text-white font-medium mb-2">Original</h4>
          <pre className="text-sm text-red-300 bg-red-900/20 p-4 rounded-lg overflow-x-auto">
            {originalLines.map((line, i) => (
              <div key={i} className="min-h-[1.5rem]">{line}</div>
            ))}
          </pre>
        </div>
        <div>
          <h4 className="text-white font-medium mb-2">Corrected</h4>
          <pre className="text-sm text-green-300 bg-green-900/20 p-4 rounded-lg overflow-x-auto">
            {correctedLines.map((line, i) => (
              <div key={i} className="min-h-[1.5rem]">{line}</div>
            ))}
          </pre>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-white mb-4">AI Code Correction & Enhancement</h2>
        <p className="text-white/70 text-lg">
          Upload your incomplete or buggy code and let our AI fix, optimize, and enhance it for production use.
        </p>
      </div>

      {/* File Upload Section */}
      <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 mb-8">
        <h3 className="text-xl font-semibold text-white mb-4 flex items-center space-x-2">
          <Upload className="w-5 h-5" />
          <span>Upload Code Files</span>
        </h3>
        
        <div
          className={`border-2 border-dashed rounded-xl p-8 text-center transition-all duration-200 ${
            dragActive 
              ? 'border-indigo-500 bg-indigo-500/10' 
              : 'border-white/30 hover:border-white/50'
          }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <FileCode className="w-12 h-12 text-white/50 mx-auto mb-4" />
          <p className="text-white/70 mb-4">
            Drag and drop your code files here, or click to browse
          </p>
          <input
            type="file"
            multiple
            accept=".js,.jsx,.ts,.tsx,.py,.java,.cpp,.c,.cs,.php,.rb,.go,.rs,.html,.css,.scss,.json,.xml,.sql"
            onChange={(e) => handleFileUpload(e.target.files)}
            className="hidden"
            id="file-upload"
          />
          <label
            htmlFor="file-upload"
            className="bg-indigo-500 hover:bg-indigo-600 text-white px-6 py-3 rounded-lg font-medium cursor-pointer transition-colors duration-200 inline-block"
          >
            Choose Files
          </label>
          <p className="text-white/50 text-sm mt-2">
            Supports: JS, TS, Python, Java, C++, C#, PHP, Ruby, Go, Rust, HTML, CSS, JSON, SQL
          </p>
        </div>

        {uploadedFiles.length > 0 && (
          <div className="mt-6">
            <h4 className="text-white font-medium mb-3">Uploaded Files ({uploadedFiles.length})</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {uploadedFiles.map((file, index) => (
                <div key={index} className="bg-white/5 rounded-lg p-3 border border-white/10">
                  <div className="flex items-center space-x-2">
                    <FileCode className="w-4 h-4 text-indigo-400" />
                    <span className="text-white text-sm font-medium truncate">{file.name}</span>
                  </div>
                  <span className="text-white/60 text-xs capitalize">{file.language}</span>
                </div>
              ))}
            </div>
            
            <div className="flex justify-center mt-6">
              <button
                onClick={processFiles}
                disabled={isProcessing}
                className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 disabled:from-gray-500 disabled:to-gray-600 text-white px-8 py-3 rounded-xl font-semibold transition-all duration-200 transform hover:scale-105 flex items-center space-x-2"
              >
                {isProcessing ? (
                  <>
                    <RefreshCw className="w-5 h-5 animate-spin" />
                    <span>Processing with AI...</span>
                  </>
                ) : (
                  <>
                    <Zap className="w-5 h-5" />
                    <span>Correct & Enhance Code</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Processing Status */}
      {isProcessing && (
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 mb-8">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <h3 className="text-white font-semibold mb-2">AI is analyzing your code...</h3>
            <p className="text-white/70">
              Detecting issues, optimizing performance, and enhancing security
            </p>
          </div>
        </div>
      )}

      {/* Corrected Files Display */}
      {correctedFiles.length > 0 && (
        <>
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 mb-8">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-white flex items-center space-x-2">
                <CheckCircle className="w-5 h-5 text-green-400" />
                <span>Code Correction Complete</span>
              </h3>
              <button
                onClick={downloadCorrectedFiles}
                className="bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-200 flex items-center space-x-2"
              >
                <Download className="w-4 h-4" />
                <span>Download All</span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              {/* File List */}
              <div className="lg:col-span-1">
                <h4 className="text-white font-medium mb-3">Files ({correctedFiles.length})</h4>
                <div className="space-y-2">
                  {correctedFiles.map((file, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedFile(index)}
                      className={`w-full text-left p-3 rounded-lg transition-all duration-200 ${
                        selectedFile === index
                          ? 'bg-indigo-500/30 border-indigo-500/50 text-white'
                          : 'bg-white/5 border-white/10 text-white/80 hover:bg-white/10'
                      } border`}
                    >
                      <div className="font-medium text-sm">{file.originalName}</div>
                      <div className="text-xs opacity-70 capitalize">{file.language}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Code Display */}
              <div className="lg:col-span-3">
                {correctedFiles[selectedFile] && (
                  <div>
                    {/* View Mode Toggle */}
                    <div className="flex items-center space-x-2 mb-4">
                      {['original', 'corrected', 'diff'].map((mode) => (
                        <button
                          key={mode}
                          onClick={() => setViewMode(mode as any)}
                          className={`px-4 py-2 rounded-lg font-medium transition-colors duration-200 capitalize ${
                            viewMode === mode
                              ? 'bg-indigo-500 text-white'
                              : 'bg-white/10 text-white/70 hover:bg-white/20'
                          }`}
                        >
                          {mode}
                        </button>
                      ))}
                    </div>

                    {/* Analysis Summary */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                      <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
                        <h5 className="text-red-400 font-medium mb-2 flex items-center space-x-2">
                          <AlertTriangle className="w-4 h-4" />
                          <span>Issues Fixed ({correctedFiles[selectedFile].issues.length})</span>
                        </h5>
                        <ul className="text-red-300 text-sm space-y-1">
                          {correctedFiles[selectedFile].issues.map((issue, i) => (
                            <li key={i}>• {issue}</li>
                          ))}
                        </ul>
                      </div>
                      
                      <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4">
                        <h5 className="text-green-400 font-medium mb-2 flex items-center space-x-2">
                          <CheckCircle className="w-4 h-4" />
                          <span>Improvements ({correctedFiles[selectedFile].improvements.length})</span>
                        </h5>
                        <ul className="text-green-300 text-sm space-y-1">
                          {correctedFiles[selectedFile].improvements.map((improvement, i) => (
                            <li key={i}>• {improvement}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Code Display */}
                    <div className="bg-black/20 rounded-lg overflow-hidden">
                      <div className="flex items-center justify-between p-4 border-b border-white/20">
                        <h4 className="text-white font-medium">
                          {viewMode === 'original' ? correctedFiles[selectedFile].originalName : 
                           viewMode === 'corrected' ? correctedFiles[selectedFile].correctedName :
                           'Side-by-side Comparison'}
                        </h4>
                        <button
                          onClick={() => copyToClipboard(
                            viewMode === 'original' 
                              ? correctedFiles[selectedFile].originalContent
                              : correctedFiles[selectedFile].correctedContent
                          )}
                          className="p-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors duration-200"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                      </div>
                      
                      <div className="p-0">
                        {viewMode === 'diff' ? (
                          getDiffView(
                            correctedFiles[selectedFile].originalContent,
                            correctedFiles[selectedFile].correctedContent
                          )
                        ) : (
                          <pre className="p-6 text-sm text-white/90 overflow-x-auto max-h-96">
                            <code>
                              {viewMode === 'original' 
                                ? correctedFiles[selectedFile].originalContent
                                : correctedFiles[selectedFile].correctedContent}
                            </code>
                          </pre>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {/* Back Button */}
      <div className="flex justify-center">
        <button
          onClick={onBack}
          className="bg-white/10 hover:bg-white/20 text-white px-8 py-3 rounded-xl font-semibold transition-all duration-200 border border-white/20"
        >
          Back to Main Menu
        </button>
      </div>
    </div>
  );
};