export type DidWeDoPageContent = {
  meta: {
    title: string
    description: string
  }
  title: string
  tagline: string
  contact: {
    title: string
    text: string
    email: string
  }
  privacy: {
    title: string
    updated: string
    summary: {
      title: string
      items: string[]
      note: string
    }
    topics: {
      title: string
      text: string
    }[]
  }
  credits: string
}

export type DidWeDoMultiLangContent = {
  en: DidWeDoPageContent
  fr: DidWeDoPageContent
}
