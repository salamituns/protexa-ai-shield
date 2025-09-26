import Tesseract from 'tesseract.js';
import mammoth from 'mammoth';

export interface OCRResult {
  text: string;
  confidence?: number;
  language?: string;
  processingTime?: number;
}

export interface FileProcessingResult {
  success: boolean;
  text: string;
  error?: string;
  processingTime: number;
  fileType: string;
  metadata?: {
    pageCount?: number;
    wordCount?: number;
    language?: string;
  };
}

class OCRService {
  private static instance: OCRService;
  private worker: Tesseract.Worker | null = null;

  private constructor() {}

  public static getInstance(): OCRService {
    if (!OCRService.instance) {
      OCRService.instance = new OCRService();
    }
    return OCRService.instance;
  }

  /**
   * Initialize Tesseract worker for OCR processing
   */
  private async initializeWorker(): Promise<Tesseract.Worker> {
    if (!this.worker) {
      this.worker = await Tesseract.createWorker(['eng'], undefined, {
        logger: (m: any) => {
          if (m.status === 'recognizing text') {
            console.log(`OCR Progress: ${Math.round(m.progress * 100)}%`);
          }
        },
      });
      await (this.worker as any).loadLanguage('eng');
      await (this.worker as any).initialize('eng');
    }
    return this.worker;
  }

  /**
   * Process different file types and extract text
   */
  public async processFile(file: File): Promise<FileProcessingResult> {
    const startTime = Date.now();
    const fileType = file.type;
    const fileName = file.name.toLowerCase();

    try {
      let text = '';
      let metadata: any = {};

      if (fileType === 'application/pdf') {
        const result = await this.extractTextFromPDF(file);
        text = result.text;
        metadata = result.metadata;
      } else if (fileType.startsWith('image/')) {
        const result = await this.extractTextFromImage(file);
        text = result.text;
        metadata = { language: result.language, confidence: result.confidence };
      } else if (fileName.endsWith('.docx') || fileName.endsWith('.doc')) {
        const result = await this.extractTextFromWord(file);
        text = result.text;
        metadata = result.metadata;
      } else if (fileType === 'text/plain') {
        text = await this.extractTextFromPlainText(file);
        metadata = { wordCount: text.split(/\s+/).length };
      } else {
        throw new Error(`Unsupported file type: ${fileType}`);
      }

      const processingTime = Date.now() - startTime;

      return {
        success: true,
        text: text.trim(),
        processingTime,
        fileType,
        metadata: {
          ...metadata,
          wordCount: text.split(/\s+/).length,
        },
      };
    } catch (error) {
      const processingTime = Date.now() - startTime;
      console.error('OCR Processing Error:', error);

      return {
        success: false,
        text: '',
        error: error instanceof Error ? error.message : 'Unknown error occurred',
        processingTime,
        fileType,
      };
    }
  }

  /**
   * Extract text from PDF files using a browser-compatible approach
   * Note: This is a simplified implementation. For production, consider using a PDF.js-based solution
   */
  private async extractTextFromPDF(file: File): Promise<{ text: string; metadata: any }> {
    // For now, we'll return a placeholder since pdf-parse has browser compatibility issues
    // In production, you would use PDF.js or a similar browser-compatible library
    return new Promise((resolve) => {
      resolve({
        text: `[PDF file: ${file.name}]\n\nNote: PDF text extraction is not available in this browser environment. Please use the AI analysis feature to manually describe the document content.`,
        metadata: {
          pageCount: 1,
          note: 'PDF text extraction requires server-side processing'
        },
      });
    });
  }

  /**
   * Extract text from image files using OCR
   */
  private async extractTextFromImage(file: File): Promise<OCRResult> {
    const worker = await this.initializeWorker();
    
    try {
      const { data } = await worker.recognize(file);
      
      return {
        text: data.text,
        confidence: data.confidence,
        language: 'eng',
      };
    } catch (error) {
      throw new Error(`OCR processing failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Extract text from Word documents
   */
  private async extractTextFromWord(file: File): Promise<{ text: string; metadata: any }> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = async () => {
        try {
          const arrayBuffer = reader.result as ArrayBuffer;
          const result = await mammoth.extractRawText({ arrayBuffer });
          
          resolve({
            text: result.value,
            metadata: {
              messages: result.messages,
            },
          });
        } catch (error) {
          reject(error);
        }
      };
      
      reader.onerror = () => reject(new Error('Failed to read Word document'));
      reader.readAsArrayBuffer(file);
    });
  }

  /**
   * Extract text from plain text files
   */
  private async extractTextFromPlainText(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = () => {
        resolve(reader.result as string);
      };
      
      reader.onerror = () => reject(new Error('Failed to read text file'));
      reader.readAsText(file);
    });
  }

  /**
   * Clean up resources
   */
  public async cleanup(): Promise<void> {
    if (this.worker) {
      await this.worker.terminate();
      this.worker = null;
    }
  }

  /**
   * Get supported file types
   */
  public getSupportedFileTypes(): string[] {
    return [
      'application/pdf',
      'image/jpeg',
      'image/jpg',
      'image/png',
      'image/gif',
      'image/bmp',
      'image/tiff',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/msword',
      'text/plain',
    ];
  }

  /**
   * Check if file type is supported
   */
  public isFileTypeSupported(file: File): boolean {
    const supportedTypes = this.getSupportedFileTypes();
    return supportedTypes.includes(file.type) || 
           file.name.toLowerCase().endsWith('.pdf') ||
           file.name.toLowerCase().endsWith('.docx') ||
           file.name.toLowerCase().endsWith('.doc') ||
           file.name.toLowerCase().endsWith('.txt');
  }
}

export const ocrService = OCRService.getInstance();
export default ocrService;
