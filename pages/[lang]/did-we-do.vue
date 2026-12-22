<script setup lang="ts">
import didWeDoAll from '@/content/didWeDo.json'
import type { DidWeDoMultiLangContent } from '@/types/didWeDo'

// Looks like the iPhone app, on purpose: this page is the app's public face (App
// Store support and privacy URLs), so it shares nothing visual with the portfolio.
definePageMeta({
  validate: (route) => ['fr', 'en'].includes(route.params.lang as string),
  key: (route) => route.name as string,
  ducks: false
})

const SITE_URL = 'https://valentingenest.fr'
const ICON = '/img/did-we-do/icon.svg'
const LANGUAGES = [
  { value: 'fr', label: 'FR', name: 'Français' },
  { value: 'en', label: 'EN', name: 'English' }
]

const route = useRoute()
const { isEnglish, lang } = useLanguage(route.params.lang as string)

const contentSource = didWeDoAll as DidWeDoMultiLangContent
const content = computed(() => isEnglish.value ? contentSource.en : contentSource.fr)
const mailto = computed(() => `mailto:${content.value.contact.email}?subject=Did%20We%20Do`)

useHead(() => {
  const { title, description } = content.value.meta
  const url = `${SITE_URL}/${lang.value}/did-we-do`

  return {
    title,
    htmlAttrs: { lang: lang.value },
    meta: [
      { name: 'description', content: description },
      { name: 'robots', content: 'index, follow' },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:type', content: 'website' },
      { property: 'og:url', content: url },
      { property: 'og:locale', content: isEnglish.value ? 'en_US' : 'fr_FR' },
    ],
    link: [
      { rel: 'canonical', href: url },
      { rel: 'alternate', hreflang: 'fr', href: `${SITE_URL}/fr/did-we-do` },
      { rel: 'alternate', hreflang: 'en', href: `${SITE_URL}/en/did-we-do` },
      { rel: 'alternate', hreflang: 'x-default', href: `${SITE_URL}/fr/did-we-do` },
      // Same keys as in nuxt.config.ts: the app icon replaces the duck paw
      { key: 'icon-light', rel: 'icon', type: 'image/svg+xml', href: ICON, media: '(prefers-color-scheme: light)' },
      { key: 'icon-dark', rel: 'icon', type: 'image/svg+xml', href: ICON, media: '(prefers-color-scheme: dark)' },
      { key: 'icon-ico', rel: 'icon', type: 'image/svg+xml', href: ICON },
      { key: 'icon-touch', rel: 'apple-touch-icon', href: '/img/did-we-do/apple-touch-icon.png' },
    ],
  }
})
</script>

<template>
  <div class="DidWeDoPage">
    <div class="column">
      <header class="top">
        <img :src="ICON" alt="" class="icon" width="56" height="56">
        <nav class="languages" :aria-label="isEnglish ? 'Language' : 'Langue'">
          <NuxtLink
            v-for="language in LANGUAGES"
            :key="language.value"
            :to="`/${language.value}/did-we-do`"
            :lang="language.value"
            :aria-label="language.name"
            class="language"
            replace
          >
            {{ language.label }}
          </NuxtLink>
        </nav>
      </header>

      <!-- The app's page titles: the next one is dimmed and cut by the edge -->
      <div class="titles">
        <h1 class="title">{{ content.title }}</h1>
        <a href="#privacy" class="title next">{{ content.privacy.title }}</a>
      </div>
      <p class="tagline">{{ content.tagline }}</p>

      <section>
        <h2 class="label">{{ content.contact.title }}</h2>
        <div class="card">
          <p>{{ content.contact.text }}</p>
          <a :href="mailto" class="button">{{ content.contact.email }}</a>
        </div>
      </section>

      <section id="privacy" class="privacy">
        <h2 class="title">{{ content.privacy.title }}</h2>
        <p class="tagline">{{ content.privacy.updated }}</p>

        <h3 class="label">{{ content.privacy.summary.title }}</h3>
        <ul class="card rows">
          <li v-for="item in content.privacy.summary.items" :key="item" class="row">
            <span class="pill" aria-hidden="true">
              <svg viewBox="0 0 14 14" width="14" height="14" fill="none">
                <path d="M2.5 7.8 5.6 11 11.5 3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </span>
            <span class="row-text">{{ item }}</span>
          </li>
        </ul>
        <p class="note">{{ content.privacy.summary.note }}</p>

        <template v-for="topic in content.privacy.topics" :key="topic.title">
          <h3 class="label">{{ topic.title }}</h3>
          <!-- Content comes from local JSON, not user input -->
          <!-- eslint-disable-next-line vue/no-v-html -->
          <p class="card" v-html="parseMarkdown(topic.text)" />
        </template>
      </section>

      <!-- eslint-disable-next-line vue/no-v-html -->
      <footer class="credits" v-html="parseMarkdown(content.credits)" />
    </div>

    <!-- Wide screens only. Lazy, so the hidden ones are never downloaded -->
    <div class="panel" aria-hidden="true">
      <img src="/img/did-we-do/iphone-light.webp" alt="" class="phone light" width="1000" height="2060" loading="lazy">
      <img src="/img/did-we-do/iphone-dark.webp" alt="" class="phone dark" width="1000" height="2071" loading="lazy">
    </div>
  </div>
</template>

<style scoped lang="scss">
$panel-from: 960px;

.DidWeDoPage {
  display: grid;
  min-height: 100vh;
  background-color: var(--dwd-background);
  color: var(--dwd-text);
  font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Text', Inter, 'Segoe UI', Roboto, sans-serif;
  font-size: 17px;
  font-weight: 400;
  line-height: 1.4;
  letter-spacing: -0.01em;

  @media (min-width: $panel-from) {
    grid-template-columns: minmax(0, 1fr) minmax(0, 42vw);
  }

  .column {
    --side: 16px;

    width: 100%;
    min-width: 0;
    // Clips the next title at the edge without creating a scroll container
    overflow-x: clip;
    padding: 24px var(--side) 48px;

    @media (min-width: $panel-from) {
      --side: clamp(40px, 6vw, 104px);

      padding-top: 48px;
      padding-bottom: 80px;
    }
  }

  .top {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .icon {
    border-radius: 13px;
    box-shadow: 0 1px 6px rgb(0 0 0 / 12%);
  }

  .languages {
    display: flex;
    padding: 3px;
    border-radius: 999px;
    background-color: var(--dwd-card);

    .language {
      display: grid;
      place-items: center;
      min-width: 46px;
      height: 38px;
      border-radius: 999px;
      color: var(--dwd-text-secondary);
      font-size: 15px;
      font-weight: 500;
      text-decoration: none;

      &[aria-current='page'] {
        background-color: var(--dwd-accent);
        color: var(--dwd-on-accent);
      }
    }
  }

  .titles {
    display: flex;
    gap: 0.27em;
    margin-top: 36px;
    font-size: clamp(56px, 16vw, 62px);

    @media (min-width: $panel-from) {
      margin-top: 72px;
      font-size: clamp(72px, 7.4vw, 112px);
    }

    .title {
      flex: none;
      font-size: inherit;
    }

    .next {
      color: var(--dwd-title-next);
      text-decoration: none;
    }
  }

  .title {
    font-family: var(--font-family-familjen-grotesk);
    font-size: clamp(36px, 12.4vw, 72px);
    font-weight: 600;
    line-height: 1.1;
    letter-spacing: -0.02em;
    white-space: nowrap;
  }

  .tagline {
    margin-top: 6px;
    padding: 0 4px;
    color: var(--dwd-text-secondary);
    text-wrap: balance;
  }

  .label {
    margin: 32px 20px 10px;
    color: var(--dwd-text-secondary);
    font-size: 17px;
    font-weight: 600;
  }

  .card {
    max-width: 640px;
    padding: 18px 20px;
    border-radius: 26px;
    background-color: var(--dwd-card);
    text-wrap: pretty;
  }

  .button {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 50px;
    margin-top: 16px;
    padding: 0 20px;
    border-radius: 999px;
    background-color: var(--dwd-accent);
    color: var(--dwd-on-accent);
    font-weight: 600;
    text-decoration: none;

    @media (hover: hover) {
      &:hover {
        background-color: color-mix(in srgb, var(--dwd-accent) 88%, black);
      }
    }
  }

  .privacy {
    margin-top: 72px;
    scroll-margin-top: 24px;
  }

  .rows {
    padding: 0 20px;
    list-style: none;

    .row {
      display: flex;
      align-items: center;
      gap: 16px;
    }

    // The separator starts under the text, as in the app's lists
    .row-text {
      flex: 1;
      padding: 15px 0;
    }

    .row + .row .row-text {
      border-top: 1px solid var(--dwd-separator);
    }

    .pill {
      display: grid;
      place-items: center;
      width: 40px;
      height: 25px;
      border-radius: 999px;
      background-color: var(--dwd-accent);
      color: var(--dwd-on-accent);
    }
  }

  .note {
    max-width: 640px;
    margin-top: 10px;
    padding: 0 20px;
    color: var(--dwd-text-secondary);
    font-size: 15px;
    text-wrap: pretty;
  }

  .credits {
    max-width: 640px;
    margin-top: 48px;
    color: var(--dwd-text-secondary);
    font-size: 15px;
    text-align: center;
  }

  .card :deep(.link),
  .credits :deep(.link) {
    color: var(--dwd-ink);
    text-decoration: underline;
    text-decoration-thickness: 1px;
    text-underline-offset: 3px;
  }

  a:focus-visible {
    outline: 2px solid var(--dwd-ink);
    outline-offset: 3px;
  }

  .panel {
    display: none;

    @media (min-width: $panel-from) {
      display: block;
      position: sticky;
      top: 0;
      height: 100vh;
      overflow: hidden;
      background-color: var(--dwd-panel);
    }

    .phone {
      position: absolute;
      top: 14vh;
      left: 50%;
      width: min(74%, 560px);
      height: auto;
      transform: translateX(-50%);
      filter: drop-shadow(0 40px 50px rgb(0 0 0 / 35%));
    }

    .dark {
      display: none;
    }
  }
}

[data-theme='dark'] .DidWeDoPage .panel {
  .light {
    display: none;
  }

  .dark {
    display: block;
  }
}
</style>
