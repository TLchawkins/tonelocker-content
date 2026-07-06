import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';

const CONTENT_DIR = path.join(process.cwd(), 'content');
const DRAFTS_DIR = path.join(CONTENT_DIR, 'drafts');
const PUBLISHED_DIR = path.join(CONTENT_DIR, 'published');

function parseFrontmatter(fileContent: string) {
  let frontmatter: Record<string, any> = {};
  const lines = fileContent.split('\n');
  let inFrontmatter = false;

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

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  if (!id) {
    return NextResponse.json({ error: 'Card ID required' }, { status: 400 });
  }

  // Check drafts first, then published
  for (const dir of [DRAFTS_DIR, PUBLISHED_DIR]) {
    const filePath = path.join(dir, `${id}.md`);
    try {
      const content = await fs.readFile(filePath, 'utf-8');
      const { frontmatter } = parseFrontmatter(content);

      // Get raw content (everything after frontmatter)
      const lines = content.split('\n');
      let startIdx = 0;
      for (let i = 0; i < lines.length; i++) {
        if (lines[i].trim() === '---') startIdx = i + 1;
      }
      // Find closing ---
      let endIdx = startIdx;
      for (let i = startIdx; i < lines.length; i++) {
        if (i > startIdx && lines[i].trim() === '---') { endIdx = i; break; }
      }

      const rawContent = lines.slice(endIdx + 1).join('\n');

      return NextResponse.json({
        id,
        title: frontmatter.title || 'Untitled',
        platform: frontmatter.platform || 'instagram',
        status: dir === PUBLISHED_DIR ? 'published' : 'drafting',
        content: rawContent,
        created_at: frontmatter.created_at || new Date().toISOString(),
      });
    } catch {
      continue;
    }
  }

  return NextResponse.json({ error: 'Card not found' }, { status: 404 });
}

export async function PATCH(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  if (!id) {
    return NextResponse.json({ error: 'Card ID required' }, { status: 400 });
  }

  try {
    const body = await request.json();
    const { status, title, platform, content } = body;

    // Find the card in either directory
    let filePath = path.join(DRAFTS_DIR, `${id}.md`);
    let existsInPublished = false;

    try {
      await fs.access(filePath);
    } catch {
      filePath = path.join(PUBLISHED_DIR, `${id}.md`);
      existsInPublished = true;
    }

    const currentContent = await fs.readFile(filePath, 'utf-8');
    const lines = currentContent.split('\n');

    // Update frontmatter
    let inFrontmatter = false;
    const newLines: string[] = [];

    for (let i = 0; i < lines.length; i++) {
      if (lines[i].trim() === '---') {
        if (!inFrontmatter) {
          inFrontmatter = true;
          newLines.push('---');
          continue;
        } else {
          // End of frontmatter, add updated fields
          const existingTitle = lines.find(l => l.startsWith('title:'));
          const existingPlatform = lines.find(l => l.startsWith('platform:'));
          const existingStatus = lines.find(l => l.startsWith('status:'));

          if (!existingTitle && title) newLines.push(`title: ${title}`);
          if (!existingPlatform && platform) newLines.push(`platform: ${platform}`);
          if (status) newLines.push(`status: ${status}`);

          inFrontmatter = false;
          newLines.push('---');
          continue;
        }
      }

      // Update existing fields
      if (inFrontmatter && title && lines[i].startsWith('title:')) {
        newLines.push(`title: ${title}`);
      } else if (inFrontmatter && platform && lines[i].startsWith('platform:')) {
        newLines.push(`platform: ${platform}`);
      } else if (!inFrontmatter) {
        // Content area - update if provided
        if (content !== undefined) {
          newLines.push(content.split('\n')[i % content.split('\n').length] || '');
        } else {
          newLines.push(lines[i]);
        }
      } else {
        newLines.push(lines[i]);
      }
    }

    // If we didn't find closing ---, add it before content
    if (inFrontmatter) {
      newLines.push('---');
    }

    await fs.writeFile(filePath, newLines.join('\n'));

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Failed to update card:', err);
    return NextResponse.json(
      { error: 'Failed to update draft' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  if (!id) {
    return NextResponse.json({ error: 'Card ID required' }, { status: 400 });
  }

  try {
    // Try to delete from both directories
    for (const dir of [DRAFTS_DIR, PUBLISHED_DIR]) {
      const filePath = path.join(dir, `${id}.md`);
      try {
        await fs.unlink(filePath);
        return NextResponse.json({ success: true });
      } catch {
        continue;
      }
    }

    return NextResponse.json(
      { error: 'Card not found' },
      { status: 404 }
    );
  } catch (err) {
    console.error('Failed to delete card:', err);
    return NextResponse.json(
      { error: 'Failed to delete draft' },
      { status: 500 }
    );
  }
}
