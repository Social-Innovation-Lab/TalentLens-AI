import fs from 'fs';

// Simple JD parser - in production, would use more sophisticated NLP
export async function parseJD(contentOrPath: string, fileExtension?: string): Promise<any> {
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

  // Extract job title
  const title = extractJobTitle(content);
  
  // Extract required and nice-to-have skills
  const { requiredSkills, niceToHaveSkills } = extractSkillsFromJD(content);
  
  // Extract experience requirements
  const minExperience = extractMinExperience(content);
  
  // Extract location
  const location = extractLocation(content);
  
  // Extract seniority level
  const seniority = extractSeniority(content);
  
  // Extract responsibilities
  const responsibilities = extractResponsibilities(content);
  
  // Extract requirements
  const requirements = extractRequirements(content);

  return {
    title,
    requiredSkills,
    niceToHaveSkills,
    minExperience,
    location,
    seniority,
    responsibilities,
    requirements,
    rawContent: content
  };
}

function extractJobTitle(content: string): string {
  const lines = content.split('\n').map(line => line.trim()).filter(line => line);
  
  // Look for common job title patterns
  const titlePatterns = [
    /^(senior|junior|lead|principal|staff)?\s*(software|backend|frontend|full.?stack|data|devops|machine learning|ai)?\s*(engineer|developer|architect|scientist|analyst)/i,
    /^(product|project|engineering|technical)?\s*(manager|director|lead)/i,
    /^(ui|ux)?\s*designer/i
  ];
  
  for (const line of lines.slice(0, 10)) {
    for (const pattern of titlePatterns) {
      if (pattern.test(line)) {
        return line;
      }
    }
  }
  
  return lines[0] || 'Unknown Position';
}

function extractSkillsFromJD(content: string): { requiredSkills: string[], niceToHaveSkills: string[] } {
  const requiredSkills: string[] = [];
  const niceToHaveSkills: string[] = [];
  
  // Find required skills section
  const requiredSection = extractSectionFromJD(content, [
    'required skills', 'requirements', 'must have', 'essential skills',
    'mandatory skills', 'technical requirements'
  ]);
  
  // Find nice-to-have skills section
  const niceToHaveSection = extractSectionFromJD(content, [
    'nice to have', 'preferred', 'bonus', 'plus', 'desired',
    'additional skills', 'preferred qualifications'
  ]);
  
  // Extract skills from both sections
  if (requiredSection) {
    requiredSkills.push(...extractSkillsFromText(requiredSection));
  }
  
  if (niceToHaveSection) {
    niceToHaveSkills.push(...extractSkillsFromText(niceToHaveSection));
  }
  
  // If no clear separation, extract from general content and categorize
  if (requiredSkills.length === 0 && niceToHaveSkills.length === 0) {
    const allSkills = extractSkillsFromText(content);
    // First 70% are required, rest are nice-to-have
    const splitPoint = Math.ceil(allSkills.length * 0.7);
    requiredSkills.push(...allSkills.slice(0, splitPoint));
    niceToHaveSkills.push(...allSkills.slice(splitPoint));
  }
  
  return { requiredSkills, niceToHaveSkills };
}

function extractSkillsFromText(text: string): string[] {
  const skills: string[] = [];
  
  // Common tech skills and tools
  const techSkills = [
    'JavaScript', 'TypeScript', 'Python', 'Java', 'C++', 'C#', 'Go', 'Rust', 'PHP', 'Ruby',
    'React', 'Vue', 'Angular', 'Node.js', 'Express', 'Django', 'Flask', 'Spring', 'Laravel',
    'AWS', 'Azure', 'GCP', 'Docker', 'Kubernetes', 'Git', 'Jenkins', 'CI/CD',
    'SQL', 'MongoDB', 'PostgreSQL', 'MySQL', 'Redis', 'Elasticsearch',
    'HTML', 'CSS', 'SASS', 'Webpack', 'Babel', 'Jest', 'Cypress', 'GraphQL', 'REST API',
    'Machine Learning', 'Deep Learning', 'TensorFlow', 'PyTorch', 'Pandas', 'NumPy',
    'Agile', 'Scrum', 'Kanban', 'JIRA', 'Confluence'
  ];
  
  const lowerText = text.toLowerCase();
  
  techSkills.forEach(skill => {
    if (lowerText.includes(skill.toLowerCase())) {
      skills.push(skill);
    }
  });
  
  // Extract from bullet points
  const bulletRegex = /[•\-\*]\s*([^•\-\*\n]+)/g;
  let match;
  while ((match = bulletRegex.exec(text)) !== null) {
    const skill = match[1].trim();
    if (skill.length > 2 && skill.length < 50 && !skills.includes(skill)) {
      skills.push(skill);
    }
  }
  
  return [...new Set(skills)]; // Remove duplicates
}

function extractMinExperience(content: string): number | undefined {
  const experienceRegex = /(\d+)\+?\s*years?\s*(of\s+)?(experience|exp)/gi;
  const matches = content.match(experienceRegex);
  
  if (matches && matches.length > 0) {
    const numbers = matches.map(match => {
      const num = match.match(/(\d+)/);
      return num ? parseInt(num[1]) : 0;
    });
    return Math.min(...numbers.filter(n => n > 0));
  }
  
  return undefined;
}

function extractLocation(content: string): string | undefined {
  // Look for location patterns
  const locationPatterns = [
    /location:\s*([^\n]+)/i,
    /based in\s*([^\n]+)/i,
    /office in\s*([^\n]+)/i,
    /(remote|hybrid|on-site)/i,
    /(san francisco|new york|london|berlin|toronto|sydney|singapore)/i
  ];
  
  for (const pattern of locationPatterns) {
    const match = content.match(pattern);
    if (match) {
      return match[1] || match[0];
    }
  }
  
  return undefined;
}

function extractSeniority(content: string): string | undefined {
  const seniorityKeywords = [
    'entry level', 'junior', 'associate', 'mid-level', 'senior', 'lead', 'principal', 'staff', 'director'
  ];
  
  const lowerContent = content.toLowerCase();
  
  for (const keyword of seniorityKeywords) {
    if (lowerContent.includes(keyword)) {
      return keyword;
    }
  }
  
  return undefined;
}

function extractResponsibilities(content: string): string[] {
  const respSection = extractSectionFromJD(content, [
    'responsibilities', 'duties', 'what you will do', 'role', 'day to day'
  ]);
  
  if (!respSection) return [];
  
  const responsibilities: string[] = [];
  const lines = respSection.split('\n').map(line => line.trim()).filter(line => line);
  
  lines.forEach(line => {
    if (line.startsWith('•') || line.startsWith('-') || line.startsWith('*')) {
      responsibilities.push(line.substring(1).trim());
    } else if (line.length > 20 && line.length < 200) {
      responsibilities.push(line);
    }
  });
  
  return responsibilities;
}

function extractRequirements(content: string): string[] {
  const reqSection = extractSectionFromJD(content, [
    'requirements', 'qualifications', 'what we need', 'must have'
  ]);
  
  if (!reqSection) return [];
  
  const requirements: string[] = [];
  const lines = reqSection.split('\n').map(line => line.trim()).filter(line => line);
  
  lines.forEach(line => {
    if (line.startsWith('•') || line.startsWith('-') || line.startsWith('*')) {
      requirements.push(line.substring(1).trim());
    } else if (line.length > 20 && line.length < 200) {
      requirements.push(line);
    }
  });
  
  return requirements;
}

function extractSectionFromJD(content: string, sectionHeaders: string[]): string | null {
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
  const majorSections = [
    'responsibilities', 'requirements', 'qualifications', 'benefits',
    'about', 'company', 'location', 'salary', 'what we offer'
  ];
  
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
