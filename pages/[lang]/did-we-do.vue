<script setup lang="ts">
import aboutAll from '@/content/about.json'
import didWeDoAll from '@/content/didWeDo.json'
import type { AboutMultiLangContent } from '@/types/about'
import type { DidWeDoMultiLangContent } from '@/types/didWeDo'

definePageMeta({
  validate: (route) => ['fr', 'en'].includes(route.params.lang as string),
  // Same reason as pages/[lang]/index.vue: FR <-> EN must not replay the entrance
  key: (route) => route.name as string
})

const SITE_URL = 'https://valentingenest.fr'
const EMAIL = 'contact@valentingenest.fr'
const MAIL_LABEL_RESET_MS = 2000

const route = useRoute()
const { setLanguage, isEnglish, lang } = useLanguage(route.params.lang as string)
const { isVisible } = usePageTransition()
const pageRef = ref<HTMLElement | null>(null)

useCharRipple(pageRef)

const contentSource = didWeDoAll as DidWeDoMultiLangContent
const footerSource = aboutAll as AboutMultiLangContent
const content = computed(() => isEnglish.value ? contentSource.en : contentSource.fr)
const footer = computed(() => isEnglish.value ? footerSource.en : footerSource.fr)

const mailLabel = ref('email')
let mailLabelTimeout: ReturnType<typeof setTimeout> | undefined

function handleMailClick() {
  copyToClipboard(EMAIL)
  trackEvent('copy_email', { language: lang.value })
  mailLabel.value = isEnglish.value ? 'copied!' : 'copié!'

  clearTimeout(mailLabelTimeout)
  mailLabelTimeout = setTimeout(() => (mailLabel.value = 'email'), MAIL_LABEL_RESET_MS)
}

onUnmounted(() => clearTimeout(mailLabelTimeout))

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
    ],
  }
})
</script>

<template>
  <!-- AboutPage: the class the page-transition mixin looks for -->
  <div ref="pageRef" class="AboutPage DidWeDoPage" :class="{ 'is-visible': isVisible }">
    <div class="container" data-duck-mask>
      <AboutHeader :content="content" :is-english="isEnglish" @language-change="setLanguage" />

      <div class="content">
        <AboutSections :sections="content.sections" />

        <svg class="separator" width="100%" height="1" fill="none" xmlns="http://www.w3.org/2000/svg">
          <line x1="0.5" y1="0.5" x2="100%" y2="0.5" stroke="var(--color-accent)" />
        </svg>

        <AboutFooter :content="footer" :mail="mailLabel" @mail-click="handleMailClick" />
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
@use '~/assets/stylesheets/resources/typography' as *;
@use '~/assets/stylesheets/variables/animations' as *;

.DidWeDoPage {
  display: flex;
  justify-content: center;
  text-wrap: pretty;
  color: var(--color-primary);

  .container {
    display: flex;
    flex-direction: column;
    width: 100%;
    min-height: 100vh;
    margin: 48px 24px 72px;
    max-width: 480px;

    @media (max-width: 640px) {
      margin-top: 64px;
    }
  }

  .content {
    @extend %text-body;
    margin-top: 24px;
    // Not justified like the home page: links and short lines left wide gaps
    text-align: left;

    .separator {
      @include page-transition($page-transition-separator-delay);

      margin: 64px 0 48px 0;
    }
  }

  // The mixin looks for .AboutPage as an ancestor, but here it is this element
  &.is-visible .content .separator {
    opacity: 1;
    transform: translateY(0);
    filter: none;
  }
}
</style>
