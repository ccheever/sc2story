import { parseReplayBytes } from '@/lib/replay/parser';

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get('replay');

    if (!file || !(file instanceof Blob)) {
      return Response.json(
        { error: 'No replay file provided' },
        { status: 400 }
      );
    }

    const filename = file instanceof File ? file.name : 'replay.SC2Replay';

    if (!filename.endsWith('.SC2Replay')) {
      return Response.json(
        { error: 'File must be a .SC2Replay file' },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const gameState = await parseReplayBytes(bytes, filename);

    return Response.json(gameState);
  } catch (error) {
    console.error('Replay parsing error:', error);
    return Response.json(
      { error: error instanceof Error ? error.message : 'Failed to parse replay' },
      { status: 500 }
    );
  }
}
