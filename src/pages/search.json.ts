import { writings } from '../library';

export async function GET() {
  const works = await writings();
  return Response.json(Object.fromEntries(works.map(p => [p.id, p.body])));
}
