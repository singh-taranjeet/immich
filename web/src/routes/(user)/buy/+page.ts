import { redirect } from '@sveltejs/kit';
import { Route } from '$lib/route';
import type { PageLoad } from './$types';

// Photos has no licence to buy or activate: anyone who lands here (an old link, a bookmark) goes home.
export const load = (() => {
  redirect(302, Route.photos());
}) satisfies PageLoad;
