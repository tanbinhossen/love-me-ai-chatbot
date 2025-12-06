import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

interface SaveRequest {
  type: string;
  data: unknown;
}

export async function POST(request: NextRequest) {
  try {
    const body: SaveRequest = await request.json();

    if (body.type !== 'save') {
      return NextResponse.json(
        { error: 'Invalid request type' },
        { status: 400 }
      );
    }

    const dataDir = path.join(process.cwd(), 'data');
    const dataFile = path.join(dataDir, 'data.json');

    // Ensure data directory exists
    try {
      await fs.access(dataDir);
    } catch {
      await fs.mkdir(dataDir, { recursive: true });
    }

    // Read existing data or initialize empty array
    let currentData: unknown[] = [];
    try {
      const fileContent = await fs.readFile(dataFile, 'utf-8');
      currentData = JSON.parse(fileContent);
    } catch {
      // File doesn't exist yet, start with empty array
      currentData = [];
    }

    // Append new data
    currentData.push(body.data);

    // Write back to file
    await fs.writeFile(dataFile, JSON.stringify(currentData, null, 2));

    return NextResponse.json({ message: 'Success' }, { status: 200 });
  } catch (error) {
    console.error('Error saving data:', error);
    return NextResponse.json(
      { error: 'Failed to save data' },
      { status: 500 }
    );
  }
}
