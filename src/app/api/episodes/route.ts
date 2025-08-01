import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';

// Der Pfad zu unserer JSON-Datei
const dataFilePath = path.join(process.cwd(), 'src/data/episodes.json');

// GET-Handler: Liest die Daten und sendet sie an den Client
export async function GET() {
  try {
    const fileContents = await fs.readFile(dataFilePath, 'utf8');
    const data = JSON.parse(fileContents);
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error reading data file:', error);
    return NextResponse.json({ message: 'Error reading data' }, { status: 500 });
  }
}

// POST-Handler: Empfängt aktualisierte Daten und speichert sie
export async function POST(request: Request) {
  try {
    const updatedData = await request.json();
    
    // Validierung (sehr einfach, kann ausgebaut werden)
    if (!Array.isArray(updatedData)) {
      return NextResponse.json({ message: 'Invalid data format' }, { status: 400 });
    }

    // Schreibe die neuen Daten in die Datei
    await fs.writeFile(dataFilePath, JSON.stringify(updatedData, null, 2), 'utf8');
    
    return NextResponse.json({ message: 'Data updated successfully' });
  } catch (error) {
    console.error('Error writing data file:', error);
    return NextResponse.json({ message: 'Error writing data' }, { status: 500 });
  }
}