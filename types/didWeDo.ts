import type { AboutPageContent } from './about'

export type DidWeDoPageContent = Pick<AboutPageContent, 'header' | 'sections'> & {
  meta: {
    title: string
    description: string
  }
}

export type DidWeDoMultiLangContent = {
  en: DidWeDoPageContent
  fr: DidWeDoPageContent
}
