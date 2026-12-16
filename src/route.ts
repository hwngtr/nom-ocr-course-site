import { Schema } from 'effect'
import { defineRouteUnion } from 'foldkit/route'

export const AppRoute = defineRouteUnion({
  Home: {},
  Article: { slug: Schema.String },
})

export type AppRoute = typeof AppRoute.Type

export const parseHash = (hash: string): AppRoute => {
  /* A share link may append a section: "#/01-slug#the-aisle-test". The route
     is always the first segment; read the trailing one with hashSection. */
  const path = (hash.replace(/^#/, '').split('#')[0] ?? '')
    .replace(/^\/+/, '')
    .replace(/\/+$/, '')

  if (path.length === 0) {
    return AppRoute.Home()
  }

  return AppRoute.Article({ slug: path })
}

export const routeHash = (route: AppRoute): string =>
  AppRoute.match(route, {
    Home: () => '#/',
    Article: ({ slug }) => `#/${slug}`,
  })
