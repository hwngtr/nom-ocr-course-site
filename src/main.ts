import { Effect, Option, Schema } from 'effect'
import { Command, Runtime, type Update } from 'foldkit'
import type { Document, HtmlBuilder } from 'foldkit/html'
import { openUrl, pushUrl, UrlRequest } from 'foldkit/navigation'
import { Url, toString as urlToString } from 'foldkit/url'

import { findArticle } from './content'
import { Message } from './message'
import { AppRoute, parseHash, routeHash } from './route'
import { view as pageView } from './view'

// MODEL

export const Model = Schema.Struct({
  route: AppRoute,
})
export type Model = typeof Model.Type

// COMMANDS (Effect v4 + Foldkit side-effect boundary)

export const PushUrl = Command.define('PushUrl', {
  args: { url: Url },
  messages: [Message.CompletedPushUrl],
  execute: ({ url }) =>
    Effect.map(pushUrl(urlToString(url)), () => Message.CompletedPushUrl()),
})

export const OpenExternal = Command.define('OpenExternal', {
  args: { href: Schema.String },
  messages: [Message.CompletedOpenExternal],
  execute: ({ href }) =>
    Effect.map(openUrl(href), () => Message.CompletedOpenExternal()),
})

export const ScrollToTop = Command.define('ScrollToTop', {
  args: {},
  messages: [Message.CompletedScrollToTop],
  execute: () =>
    Effect.map(
      Effect.sync(() => {
        window.scrollTo(0, 0)
        const heading = document.querySelector('h1')
        if (heading instanceof HTMLElement) {
          heading.tabIndex = -1
          heading.focus({ preventScroll: true })
        }
      }),
      () => Message.CompletedScrollToTop(),
    ),
})

const isReportRoute = (route: AppRoute): boolean =>
  AppRoute.match(route, {
    Home: () => true,
    Article: ({ slug }) => Option.isSome(findArticle(slug)),
  })

// UPDATE

export const update = (model: Model, message: Message): Update.Return<Model, Message> =>
  Message.match<Update.Return<Model, Message>>(message, {
    ClickedLink: ({ request }) =>
      UrlRequest.match(request, {
        Internal: ({ url }) => ({ model, commands: [PushUrl({ url })] }),
        External: ({ href }) => ({ model, commands: [OpenExternal({ href })] }),
      }),
    ChangedUrl: ({ url }) => {
      const route = parseHash(Option.getOrElse(url.hash, () => ''))
      const moved = routeHash(route) !== routeHash(model.route) && isReportRoute(route)
      return {
        model: { route },
        commands: moved ? [ScrollToTop({})] : [],
      }
    },
    CompletedPushUrl: () => ({ model }),
    CompletedOpenExternal: () => ({ model }),
    CompletedScrollToTop: () => ({ model }),
  })

// INIT (defaults to authentic Distill.pub light paper)

export const init: Runtime.RoutingApplicationInit<Model, Message> = (url) => ({
  model: {
    route: parseHash(Option.getOrElse(url.hash, () => '')),
  },
})

export const view = (model: Model, h: HtmlBuilder<Message>): Document =>
  pageView(model.route, h)
