import fs from 'fs';
import path from 'path';

// Simple CV parser - in production, would use more sophisticated NLP
export async function parseCV(contentOrPath: string, fileExtension?: string): Promise<any> {
  let content: string;
  
  if (fileExtension) {
    // It's a file path
    if (fileExtension === '.pdf') {
      // For PDF parsing, you'd use a library like pdf-parse
      content = `Mock PDF content from ${contentOrPath}`;
    } else if (fileExtension === '.doc' || fileExtension === '.docx') {
      // For Word docs, you'd use mammoth or similar
      content = `Mock DOC content from ${contentOrPath}`;
    } else {
      content = fs.readFileSync(contentOrPath, 'utf-8');
    }
  } else {
    // It's already text content
    content = contentOrPath;
  }

  // Simple regex-based parsing (in production, use NLP libraries)
  const lines = content.split('\n').map(line => line.trim()).filter(line => line);
  
  // Extract name (usually first line or after common headers)
  const name = extractName(lines);
  
  // Extract contact info
  const email = extractEmail(content);
  const phone = extractPhone(content);
  
  // Extract skills
  const skills = extractSkills(content);
  
  // Extract experience
  const experience = extractExperience(content);
  
  // Extract education
  const education = extractEducation(content);
  
  // Extract certifications
  const certifications = extractCertifications(content);
  
  // Extract languages
  const languages = extractLanguages(content);

  return {
    name,
    email,
    phone,
    skills,
    experience,
    education,
    certifications,
    languages,
    rawContent: content
  };
}

function extractName(lines: string[]): string {
  // Look for name in first few lines, avoiding common headers
  const skipPatterns = /^(resume|cv|curriculum vitae|bio|profile)$/i;
  
  for (let i = 0; i < Math.min(5, lines.length); i++) {
    const line = lines[i];
    if (!skipPatterns.test(line) && isLikelyName(line)) {
      return line;
    }
  }
  
  return lines[0] || 'Unknown';
}

function isLikelyName(text: string): boolean {
  // Simple heuristics for names
  const words = text.split(/\s+/);
  if (words.length < 1 || words.length > 4) return false;
  
  // Check if words start with capitals and contain only letters
  return words.every(word => 
    /^[A-Z][a-z]+$/.test(word) || /^[A-Z]\.?$/.test(word)
  );
}

function extractEmail(content: string): string | undefined {
  const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/;
  const match = content.match(emailRegex);
  return match ? match[0] : undefined;
}

function extractPhone(content: string): string | undefined {
  const phoneRegex = /(\+?1?[-.\s]?)?\(?([0-9]{3})\)?[-.\s]?([0-9]{3})[-.\s]?([0-9]{4})/;
  const match = content.match(phoneRegex);
  return match ? match[0] : undefined;
}

function extractSkills(content: string): string[] {
  const skillsSection = extractSection(content, ['skills', 'technical skills', 'technologies', 'programming languages']);
  if (!skillsSection) return [];
  
  // Common programming languages and technologies
  const techSkills = [
    'JavaScript', 'TypeScript', 'Python', 'Java', 'C++', 'C#', 'Go', 'Rust', 'PHP',
    'React', 'Vue', 'Angular', 'Node.js', 'Express', 'Django', 'Flask', 'Spring',
    'AWS', 'Azure', 'GCP', 'Docker', 'Kubernetes', 'Git', 'SQL', 'MongoDB', 'PostgreSQL',
    'HTML', 'CSS', 'SASS', 'Webpack', 'Babel', 'Jest', 'Cypress', 'Redis', 'GraphQL'
  ];
  
  const foundSkills: string[] = [];
  const lowerContent = skillsSection.toLowerCase();
  
  techSkills.forEach(skill => {
    if (lowerContent.includes(skill.toLowerCase())) {
      foundSkills.push(skill);
    }
  });
  
  // Also extract from bullet points or comma-separated lists
  const bulletRegex = /[•\-\*]\s*([^•\-\*\n]+)/g;
  const commaRegex = /([A-Za-z\s.+#]+)(?:,|$)/g;
  
  let match;
  while ((match = bulletRegex.exec(skillsSection)) !== null) {
    const skill = match[1].trim();
    if (skill.length > 2 && skill.length < 30) {
      foundSkills.push(skill);
    }
  }
  
  return [...new Set(foundSkills)]; // Remove duplicates
}

function extractExperience(content: string): any[] {
  const experienceSection = extractSection(content, ['experience', 'work experience', 'employment', 'professional experience']);
  if (!experienceSection) return [];
  
  const experiences: any[] = [];
  const lines = experienceSection.split('\n').map(line => line.trim()).filter(line => line);
  
  let currentExp: any = null;
  
  for (const line of lines) {
    // Check if line looks like a job title/company (often in bold or has dates)
    const dateMatch = line.match(/(\d{4})\s*[-–]\s*(\d{4}|present|current)/i);
    const titleCompanyMatch = line.match(/^([^,]+),?\s+(.+)$/);
    
    if (dateMatch || titleCompanyMatch) {
      // Save previous experience
      if (currentExp) {
        experiences.push(currentExp);
      }
      
      // Start new experience
      currentExp = {
        title: titleCompanyMatch ? titleCompanyMatch[1].trim() : line,
        company: titleCompanyMatch ? titleCompanyMatch[2].trim() : '',
        startDate: dateMatch ? dateMatch[1] : '',
        endDate: dateMatch ? dateMatch[2] : '',
        description: []
      };
    } else if (currentExp && (line.startsWith('•') || line.startsWith('-') || line.startsWith('*'))) {
      // Add bullet point to current experience
      currentExp.description.push(line.substring(1).trim());
    } else if (currentExp && line.length > 20) {
      // Add description line
      currentExp.description.push(line);
    }
  }
  
  // Add last experience
  if (currentExp) {
    experiences.push(currentExp);
  }
  
  return experiences;
}

function extractEducation(content: string): any[] {
  const educationSection = extractSection(content, ['education', 'academic background', 'qualifications']);
  if (!educationSection) return [];
  
  const education: any[] = [];
  const lines = educationSection.split('\n').map(line => line.trim()).filter(line => line);
  
  for (const line of lines) {
    const degreeMatch = line.match(/(bachelor|master|phd|doctorate|associate|diploma|certificate).*?(in|of)\s+([^,]+)/i);
    const yearMatch = line.match(/(\d{4})/);
    
    if (degreeMatch || yearMatch) {
      education.push({
        degree: degreeMatch ? degreeMatch[0] : line,
        institution: '', // Would need more sophisticated parsing
        year: yearMatch ? yearMatch[1] : '',
        description: line
      });
    }
  }
  
  return education;
}

function extractCertifications(content: string): string[] {
  const certSection = extractSection(content, ['certifications', 'certificates', 'licenses']);
  if (!certSection) return [];
  
  const certifications: string[] = [];
  const lines = certSection.split('\n').map(line => line.trim()).filter(line => line);
  
  lines.forEach(line => {
    if (line.length > 3 && line.length < 100) {
      certifications.push(line.replace(/^[•\-\*]\s*/, ''));
    }
  });
  
  return certifications;
}

function extractLanguages(content: string): string[] {
  const langSection = extractSection(content, ['languages', 'language skills']);
  if (!langSection) return [];
  
  const commonLanguages = [
    'English', 'Spanish', 'French', 'German', 'Italian', 'Portuguese', 'Russian',
    'Chinese', 'Japanese', 'Korean', 'Arabic', 'Hindi', 'Dutch', 'Swedish'
  ];
  
  const foundLanguages: string[] = [];
  const lowerContent = langSection.toLowerCase();
  
  commonLanguages.forEach(lang => {
    if (lowerContent.includes(lang.toLowerCase())) {
      foundLanguages.push(lang);
    }
  });
  
  return foundLanguages;
}

function extractSection(content: string, sectionHeaders: string[]): string | null {
  const lines = content.split('\n');
  let sectionStart = -1;
  let sectionEnd = lines.length;
  
  // Find section start
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].toLowerCase().trim();
    if (sectionHeaders.some(header => line.includes(header))) {
      sectionStart = i + 1;
      break;
    }
  }
  
  if (sectionStart === -1) return null;
  
  // Find section end (next major section)
  const majorSections = ['experience', 'education', 'skills', 'projects', 'certifications', 'contact'];
  for (let i = sectionStart; i < lines.length; i++) {
    const line = lines[i].toLowerCase().trim();
    if (majorSections.some(section => line.startsWith(section)) && 
        !sectionHeaders.some(header => line.includes(header))) {
      sectionEnd = i;
      break;
    }
  }
  
  return lines.slice(sectionStart, sectionEnd).join('\n');
}
