import { NextResponse } from 'next/server';
import * as fs from 'fs/promises';
import * as path from 'path';

const CONTENT_DIR = path.join(process.cwd(), 'content');
const DRAFTS_DIR = path.join(CONTENT_DIR, 'drafts');
const PUBLISHED_DIR = path.join(CONTENT_DIR, 'published');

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
      return NextResponse.json(content);
    } catch {
      continue;
    }
  }

  return NextResponse.json({ error: 'Card not found' }, { status: 404 });
}
