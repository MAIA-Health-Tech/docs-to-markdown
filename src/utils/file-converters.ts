import mammoth from 'mammoth';
import TurndownService from 'turndown';
import * as pdfjsLib from 'pdfjs-dist';
import { replacePlaceholders } from './smart-replacer';

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.mjs',
  import.meta.url
).toString();

const SIGNATURE_TEMPLATE = `

---
{city}, {day} {month} {year}
{patient_name}
`;

/**
 * Corrige texto con espaciado expandido (ej: "D O C U M E N T O" -> "DOCUMENTO")
 * Común en PDFs con kerning expandido
 */
function fixSpacedText(text: string): string {
  const lines = text.split('\n');
  const fixedLines = lines.map(line => {
    // Detectar si la línea tiene patrón de texto espaciado
    // Patrón: mayoría de "palabras" son de 1 carácter separadas por espacio
    const words = line.trim().split(/\s+/);
    const singleCharWords = words.filter(w => w.length === 1 && /[A-Za-zÀ-ÿ]/.test(w));

    // Si más del 60% son caracteres individuales, es texto espaciado
    if (words.length > 5 && singleCharWords.length / words.length > 0.6) {
      // Reconstruir: juntar caracteres individuales, mantener palabras largas
      let result = '';
      let buffer = '';

      for (const word of words) {
        if (word.length === 1) {
          buffer += word;
        } else {
          if (buffer) {
            result += buffer + ' ';
            buffer = '';
          }
          result += word + ' ';
        }
      }
      if (buffer) {
        result += buffer;
      }

      return result.trim();
    }

    return line;
  });

  return fixedLines.join('\n');
}

export async function convertDocxToMarkdown(file: File): Promise<string> {
  try {
    const arrayBuffer = await file.arrayBuffer();

    const result = await mammoth.convertToHtml(
      { arrayBuffer },
      {
        styleMap: [
          "p[style-name='Heading 1'] => h1:fresh",
          "p[style-name='Heading 2'] => h2:fresh",
          "p[style-name='Heading 3'] => h3:fresh",
          "p[style-name='Title'] => h1:fresh",
          "b => strong",
          "i => em",
          "u => u",
        ],
      }
    );

    const turndownService = new TurndownService({
      headingStyle: 'atx',
      bulletListMarker: '-',
      codeBlockStyle: 'fenced',
    });

    turndownService.addRule('underline', {
      filter: ['u'],
      replacement: (content) => `_${content}_`,
    });

    let markdown = turndownService.turndown(result.value);
    markdown = markdown.replace(/\n{3,}/g, '\n\n');

    // Aplicar reemplazo inteligente de placeholders
    markdown = replacePlaceholders(markdown);

    markdown += SIGNATURE_TEMPLATE;

    return markdown;
  } catch (error) {
    throw new Error(`Error al convertir DOCX: ${error instanceof Error ? error.message : 'Error desconocido'}`);
  }
}

export async function convertPdfToMarkdown(file: File): Promise<string> {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

    let fullText = '';

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();

      let lastY: number | null = null;
      let pageText = '';

      for (const item of textContent.items) {
        if ('str' in item) {
          const currentY = (item as { transform: number[] }).transform[5];

          if (lastY !== null && Math.abs(currentY - lastY) > 5) {
            pageText += '\n';
          } else if (lastY !== null && pageText.length > 0 && !pageText.endsWith(' ')) {
            pageText += ' ';
          }

          pageText += item.str;
          lastY = currentY;
        }
      }

      fullText += pageText + '\n\n';
    }

    fullText = fullText.replace(/\n{3,}/g, '\n\n').trim();

    // Corregir texto con espaciado expandido
    fullText = fixSpacedText(fullText);

    // Aplicar reemplazo inteligente de placeholders
    fullText = replacePlaceholders(fullText);

    fullText += SIGNATURE_TEMPLATE;

    return fullText;
  } catch (error) {
    throw new Error(`Error al convertir PDF: ${error instanceof Error ? error.message : 'Error desconocido'}`);
  }
}

export async function convertFileToMarkdown(file: File): Promise<string> {
  const extension = file.name.split('.').pop()?.toLowerCase();

  switch (extension) {
    case 'docx':
      return convertDocxToMarkdown(file);
    case 'pdf':
      return convertPdfToMarkdown(file);
    default:
      throw new Error(`Formato no soportado: ${extension}. Solo se aceptan archivos .docx y .pdf`);
  }
}
