import { redirect } from 'react-router';
import { load } from '~/lib/loaders';

/** Legacy /course/:id and /enroll/:id → slug URLs (301), via the API's id→slug map. @param {{ params: { id: string }, request: Request }} args */
export async function loader({ params, request }) {
  if (!/^\d+$/.test(params.id)) throw new Response('Not found', { status: 404 });
  const { data } = await load(`/courses/legacy/${params.id}`);
  const enroll = new URL(request.url).pathname.startsWith('/enroll');
  return redirect(enroll ? `/checkout/course/${data.slug}` : `/courses/${data.slug}`, 301);
}
