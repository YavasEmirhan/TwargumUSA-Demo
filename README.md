# Twargum – Website Demo

Static demo website for Twargum, a rubber compound manufacturer based in Zawidów, Poland, supplying manufacturers worldwide. Production domain: twargumcompounds.com.

## Structure

| URL | Page |
|---|---|
| `/` | Home |
| `/compounds/` | All standard compounds |
| `/compounds/<industry>/` | Industry pages: `automotive-parts`, `conveyor-belts`, `footwear-soles`, `technical-rubber-goods`, `tire-retreading`, `flame-retardant`, `general-purpose` |
| `/compounds/<code>/` | One page per compound, e.g. `/compounds/tw-21/`, `/compounds/tw-5-premium/` |
| `/custom-mixing/` | Custom mixing |
| `/about/` | Company information |
| `/contact/` | Quote request form (`/contact/#tw-21` pre-fills the compound code) |

## Languages

English at the root, Spanish under `/es/` and Polish under `/pl/`, with the same page structure (e.g. `/es/compounds/tw-21/`, `/pl/about/`). An EN / ES / PL switcher sits in the header, and every page links its language versions with `hreflang` tags and in `sitemap.xml`.

The old demo addresses (`compounds.html`, `compound.html#…`, `custom.html`, `about.html`, `contact.html`) forward to the new pages.

## SEO

- Unique title, description and canonical URL on every page, Open Graph and Twitter preview tags
- JSON-LD structured data: Organization, WebSite, CollectionPage, ItemList, FAQPage, BreadcrumbList
- `sitemap.xml`, `robots.txt`, `llms.txt`, `404.html`, favicon and share image

## Status

Demo version. Pages carry a `noindex` tag and `robots.txt` blocks crawling so the demo stays out of search results; both change at launch on twargumcompounds.com. The quote form does not send yet.
