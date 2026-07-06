import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';

const CONTENT_DIR = path.join(process.cwd(), 'content');
const DRAFTS_DIR = path.join(CONTENT_DIR, 'drafts');
const PUBLISHED_DIR = path.join(CONTENT_DIR, 'published');

async function ensureDirs() {
  await fs.mkdir(DRAFTS_DIR, { recursive: true });
  await fs.mkdir(PUBLISHED_DIR, { recursive: true });
}

function parseFrontmatter(fileContent: string) {
  let frontmatter: Record<string, any> = {};
  const content = fileContent;

  // Parse YAML-like frontmatter manually (simple approach)
  const lines = content.split('\n');
  let inFrontmatter = false;
  let fmLines: string[] = [];

  for (const line of lines) {
    if (line.trim() === '---') {
      if (inFrontmatter) break;
      inFrontmatter = true;
      continue;
    }
    if (inFrontmatter && line.includes(':')) {
      const [key, ...valueParts] = line.split(':');
      frontmatter[key.trim()] = valueParts.join(':').trim();
    }
  }

  return { frontmatter };
}

function getCardsFromDir(dir: string): Promise<any[]> {
  return fs.readdir(dir).then(files =>
    Promise.all(
      files.filter(f => f.endsWith('.md')).map(async file => {
        const filePath = path.join(dir, file);
        const content = await fs.readFile(filePath, 'utf-8');
        const { frontmatter } = parseFrontmatter(content);

        return {
          id: file.replace('.md', ''),
          title: frontmatter.title || 'Untitled Draft',
          status: dir === PUBLISHED_DIR ? 'published' : 'drafting',
          platform: frontmatter.platform || 'instagram',
          created_at: frontmatter.created_at || new Date().toISOString(),
        };
      })
    )
  );
}

export async function GET() {
  await ensureDirs();

  const drafts = await getCardsFromDir(DRAFTS_DIR);
  const published = await getCardsFromDir(PUBLISHED_DIR);

  return NextResponse.json([...drafts, ...published]);
}

export async function POST(request: Request) {
  await ensureDirs();

  try {
    const body = await request.json();
    const { title, platform, content } = body;

    if (!title || !content) {
      return NextResponse.json(
        { error: 'Title and content are required' },
        { status: 400 }
      );
    }

    const id = `draft-${Date.now()}`;
    const filePath = path.join(DRAFTS_DIR, `${id}.md`);

    const frontmatter = [
      '---',
      `title: ${title}`,
      `platform: ${platform || 'instagram'}`,
      `status: drafting`,
      `created_at: ${new Date().toISOString()}`,
      '---',
      '',
      content,
    ].join('\n');

    await fs.writeFile(filePath, frontmatter);

    return NextResponse.json({ id, title, platform, status: 'drafting' });
  } catch (err) {
    console.error('Failed to create card:', err);
    return NextResponse.json(
      { error: 'Failed to create draft' },
      { status: 500 }
    );
  }
}
