import { ProjectRequirement, TechStack, GeneratedCode } from '../types';
import { makeApiRequest, getApiProvider, validateApiConfig, logApiActivity } from './apiClient';
import { generateMockCodeOffline } from './offlineMockGenerator';

/**
 * Generate code using AI (Anthropic Claude or OpenAI)
 * Falls back to intelligent offline mock generator if API not available
 */
export async function generateCodeWithAI(
  requirements: ProjectRequirement[],
  techStack: TechStack[]
): Promise<GeneratedCode[]> {
  
  // Validate API configuration
  const config = validateApiConfig();
  
  // If API not configured, use intelligent offline mode
  if (!config.isValid) {
    console.log('📝 API not configured. Using offline intelligent mock generator...');
    logApiActivity('OFFLINE', 'Mock Generator', 'request', {
      mode: 'offline',
      requirements: requirements.length,
      techStack: techStack.length,
    });
    
    const mockFiles = generateMockCodeOffline(requirements, techStack);
    
    logApiActivity('OFFLINE', 'Mock Generator', 'success', {
      filesGenerated: mockFiles.length,
      mode: 'offline',
    });
    
    return mockFiles;
  }

  const provider = getApiProvider();
  const intent = detectSystemIntent(requirements);
  const architecture = buildArchitecture(intent);
  const prompt = buildSmartPrompt(requirements, techStack, intent, architecture);

  logApiActivity('POST', `API: ${provider}`, 'request', {
    intent,
    requirements: requirements.length,
    techStack: techStack.length,
  });

  try {
    let result: GeneratedCode[];

    if (provider === 'anthropic') {
      result = await generateWithAnthropic(prompt);
    } else {
      result = await generateWithOpenAI(prompt);
    }

    // Validate the generated system
    if (!validateGeneratedSystem(result, intent)) {
      console.warn('⚠️ Generated system validation failed, using intelligent mock data');
      return generateMockCodeOffline(requirements, techStack);
    }

    logApiActivity('POST', `API: ${provider}`, 'success', {
      filesGenerated: result.length,
      intent,
    });

    return result;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error('❌ Code generation failed:', errorMessage);
    
    logApiActivity('POST', `API: ${provider}`, 'error', {
      error: errorMessage,
      intent,
    });

    // Fallback to intelligent mock data
    console.log('📝 Falling back to intelligent mock generator...');
    return generateMockCodeOffline(requirements, techStack);
  }
}

/**
 * Generate code using Anthropic Claude API
 */
async function generateWithAnthropic(prompt: string): Promise<GeneratedCode[]> {
  const apiKey = import.meta.env.VITE_ANTHROPIC_API_KEY;
  
  if (!apiKey) {
    throw new Error('Anthropic API key not configured');
  }

  const systemMessage = `You are an expert full-stack software architect.

Your task is to generate COMPLETE production-ready systems.

IMPORTANT RULES:
1. The system must contain BOTH frontend and backend.
2. The project must contain at least 15–25 files.
3. The architecture must resemble real production systems.

Frontend (TypeScript) must include:
- pages/
- components/
- services/
- state management
- routing

Backend (Python) must include:
- server.py
- routes/
- controllers/
- models/
- database.py

Return ONLY a JSON array of files with this format:
[
  {
    "filename": "path/file.ext",
    "language": "typescript|javascript|python|json",
    "content": "complete file code",
    "explanation": "what this file does"
  }
]`;

  const response = await makeApiRequest<{ content: Array<{ type: string; text: string }> }>(
    'https://api.anthropic.com/v1/messages',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 8000,
        messages: [
          {
            role: 'user',
            content: `${systemMessage}\\n\\n${prompt}`,
          },
        ],
      }),
    }
  );

  if (!response.success) {
    throw new Error(response.error || 'Failed to generate code with Anthropic');
  }

  const content = response.data?.content?.[0]?.text;
  if (!content) {
    throw new Error('No content in Anthropic response');
  }

  return parseGeneratedCode(content);
}

/**
 * Generate code using OpenAI API
 */
async function generateWithOpenAI(prompt: string): Promise<GeneratedCode[]> {
  const apiKey = import.meta.env.VITE_OPENAI_API_KEY;

  if (!apiKey) {
    throw new Error('OpenAI API key not configured');
  }

  const systemMessage = `You are an expert full-stack software architect.

Your task is to generate COMPLETE production-ready systems.

IMPORTANT RULES:
1. The system must contain BOTH frontend and backend.
2. The project must contain at least 15–25 files.
3. The architecture must resemble real production systems.

Frontend (TypeScript) must include:
- pages/
- components/
- services/
- state management
- routing

Backend (Python) must include:
- server.py
- routes/
- controllers/
- models/
- database.py

Return ONLY a JSON array of files with this format:
[
  {
    "filename": "path/file.ext",
    "language": "typescript|javascript|python|json",
    "content": "complete file code",
    "explanation": "what this file does"
  }
]`;

  const response = await makeApiRequest<{ choices: Array<{ message: { content: string } }> }>(
    'https://api.openai.com/v1/chat/completions',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemMessage },
          { role: 'user', content: prompt },
        ],
        temperature: 0.45,
        max_tokens: 8000,
      }),
    }
  );

  if (!response.success) {
    throw new Error(response.error || 'Failed to generate code with OpenAI');
  }

  const content = response.data?.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error('No content in OpenAI response');
  }

  return parseGeneratedCode(content);
}

/**
 * Detect system intent from requirements
 */
function detectSystemIntent(requirements: ProjectRequirement[]): string {
  const text = requirements
    .map(r => `${r.title} ${r.description}`)
    .join(' ')
    .toLowerCase();

  const patterns: Record<string, string[]> = {
    AUTH_SYSTEM: ['login', 'signup', 'authentication', 'jwt', 'auth'],
    CART_SYSTEM: ['cart', 'ecommerce'],
    PAYMENT_SYSTEM: ['payment', 'transaction', 'checkout'],
  };

  for (const [intent, keywords] of Object.entries(patterns)) {
    if (keywords.some(k => text.includes(k))) {
      return intent;
    }
  }

  return 'GENERIC_SYSTEM';
}

/**
 * Build architecture based on intent
 */
function buildArchitecture(intent: string): string[] {
  const architectures: Record<string, string[]> = {
    AUTH_SYSTEM: [
      'Login UI',
      'Signup UI',
      'Auth API',
      'Password Hashing',
      'JWT Logic',
      'Auth Middleware',
      'User Database Model',
    ],
    CART_SYSTEM: [
      'Product List',
      'Cart State',
      'Add to Cart Logic',
      'Remove Logic',
      'Quantity Update',
      'Total Calculation',
    ],
    PAYMENT_SYSTEM: [
      'Payment UI',
      'Transaction Model',
      'Payment Validation',
      'Payment Flow Logic',
    ],
  };

  return architectures[intent] || ['Full Stack System'];
}

/**
 * Build smart prompt for code generation
 */
function buildSmartPrompt(
  requirements: ProjectRequirement[],
  techStack: TechStack[],
  intent: string,
  architecture: string[]
): string {
  const techNames = techStack.map(t => t.name).join(', ');
  const reqList = requirements.map(r => `- ${r.title}: ${r.description}`).join('\\n');

  return `Generate a FULL production-ready software system.

SYSTEM REQUIREMENTS:
${reqList}

TECH STACK:
${techNames}

REQUIRED MODULES:
${architecture.join(', ')}

The system must contain:
- BOTH frontend and backend
- AT LEAST 15-25 files
- Real working logic (NOT placeholder code)
- Proper error handling
- Security best practices

Example structure:
frontend/
  pages/
  components/
  services/
  hooks/
  store/

backend/
  server.py
  routes/
  controllers/
  models/
  database.py
  config.py

README.md must describe the ACTUAL system requested.

Return ONLY JSON array of files with format:
[
  {
    "filename": "path/file.ext",
    "language": "typescript|javascript|python|json",
    "content": "complete file code",
    "explanation": "brief description"
  }
]`;
}

/**
 * Validate generated system
 */
function validateGeneratedSystem(files: GeneratedCode[], intent: string): boolean {
  if (!Array.isArray(files) || files.length === 0) {
    console.warn('Validation failed: No files generated');
    return false;
  }

  const content = files.map(f => f.content.toLowerCase()).join(' ');

  // Check for minimum files
  if (files.length < 5) {
    console.warn(`Validation failed: Only ${files.length} files generated (minimum 5 required)`);
    return false;
  }

  // Check for intent-specific requirements
  if (intent === 'AUTH_SYSTEM') {
    const hasAuth = content.includes('jwt') || content.includes('password');
    if (!hasAuth) {
      console.warn('Validation failed: Missing authentication logic');
      return false;
    }
  }

  return true;
}

/**
 * Parse generated code from response
 */
function parseGeneratedCode(content: string): GeneratedCode[] {
  try {
    const jsonMatch = content.match(/\\[ [\\s\\S]*\\]/);
    if (!jsonMatch) {
      throw new Error('No JSON array found in response');
    }

    const parsed = JSON.parse(jsonMatch[0]);
    
    // Validate structure
    if (!Array.isArray(parsed)) {
      throw new Error('Parsed content is not an array');
    }

    return parsed.map((item: any) => ({
      filename: item.filename || 'unknown',
      language: item.language || 'text',
      content: item.content || '',
      explanation: item.explanation || '',
    }));
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to parse generated code: ${errorMessage}`);
  }
}
