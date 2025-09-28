import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

export async function extractTextWithOCR(filePath: string): Promise<string> {
  try {
    // Check if file exists
    if (!fs.existsSync(filePath)) {
      throw new Error(`File not found: ${filePath}`);
    }

    const ext = path.extname(filePath).toLowerCase();
    
    if (ext === '.pdf') {
      return await extractTextFromPDF(filePath);
    } else if (['.jpg', '.jpeg', '.png', '.tiff', '.bmp'].includes(ext)) {
      return await extractTextFromImage(filePath);
    } else {
      throw new Error(`Unsupported file type for OCR: ${ext}`);
    }
    
  } catch (error) {
    console.error('OCR extraction failed:', error);
    throw new Error(`OCR failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

async function extractTextFromPDF(filePath: string): Promise<string> {
  try {
    // First try to extract text directly from PDF (if it's text-based)
    try {
      const textOutput = execSync(`pdftotext "${filePath}" -`, { encoding: 'utf8' });
      if (textOutput.trim()) {
        return textOutput;
      }
    } catch (error) {
      console.log('Direct PDF text extraction failed, falling back to OCR');
    }

    // If direct extraction fails, convert to images and OCR
    const tempDir = '/tmp/pdf_ocr';
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }

    // Convert PDF to images using pdftoppm
    const baseFilename = path.basename(filePath, '.pdf');
    const imagePrefix = path.join(tempDir, `${baseFilename}_page`);
    
    execSync(`pdftoppm "${filePath}" "${imagePrefix}" -png -r 300`);
    
    // Find generated image files
    const imageFiles = fs.readdirSync(tempDir)
      .filter(file => file.startsWith(`${baseFilename}_page`) && file.endsWith('.png'))
      .sort()
      .map(file => path.join(tempDir, file));

    let extractedText = '';
    
    // OCR each page
    for (const imageFile of imageFiles) {
      try {
        const pageText = await extractTextFromImage(imageFile);
        extractedText += pageText + '\n\n';
      } catch (error) {
        console.error(`Failed to OCR page ${imageFile}:`, error);
      }
      
      // Clean up page image
      if (fs.existsSync(imageFile)) {
        fs.unlinkSync(imageFile);
      }
    }

    return extractedText.trim();

  } catch (error) {
    throw new Error(`PDF OCR failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

async function extractTextFromImage(imagePath: string): Promise<string> {
  try {
    // Use tesseract to extract text from image
    const text = execSync(`tesseract "${imagePath}" stdout -l eng`, { 
      encoding: 'utf8',
      maxBuffer: 10 * 1024 * 1024 // 10MB buffer
    });
    
    return text.trim();
    
  } catch (error) {
    throw new Error(`Image OCR failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

// Check if required OCR tools are available
export function checkOCRDependencies(): { available: boolean; missing: string[] } {
  const requiredTools = [
    { name: 'tesseract', command: 'tesseract --version' },
    { name: 'pdftotext', command: 'pdftotext -v' },
    { name: 'pdftoppm', command: 'pdftoppm -h' }
  ];

  const missing: string[] = [];

  for (const tool of requiredTools) {
    try {
      execSync(tool.command, { stdio: 'ignore' });
    } catch (error) {
      missing.push(tool.name);
    }
  }

  return {
    available: missing.length === 0,
    missing
  };
}

// Initialize OCR check on module load
const ocrStatus = checkOCRDependencies();
if (!ocrStatus.available) {
  console.warn(`OCR dependencies missing: ${ocrStatus.missing.join(', ')}`);
  console.warn('Install with: apt-get install tesseract-ocr poppler-utils');
}
