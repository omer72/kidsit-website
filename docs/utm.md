# Kidsit link template (UTM + App Store ct)

Every link we share outside the site (posts, reels, videos, WhatsApp/Facebook groups, newsletters, partners)
uses one fixed template, so the install source shows up the same way in the app funnel (/admin/stats),
in RevenueCat ($mediaSource / $campaign / $adGroup / $creative) and in App Store Connect (ct).

## The link

Point it at the smart link, not at a store URL:

    https://kidsit.ai/app?l=<he|en>&p=<page>&utm_source=<source>&utm_medium=<medium>&utm_campaign=<campaign>&utm_content=<content>&ct=<ct>

- On an iPhone without the app: App Store, with the ct campaign token (App Store Connect → App Analytics → Campaigns).
- On Android without the app: Google Play, with the utm_* values in the install referrer. The app reads them once
  after install.
- With the app installed (iOS Universal Link / Android App Link): the app opens and stores the same values.
- On a desktop: the site's home page or blog index.

Build it with `buildCampaignLink()` in src/lib/utm.ts. It rejects anything outside the template.

## Fields

All values are lowercase and use only a–z, 0–9, ".", "_" and "-".

| Field | Rule | Values / example |
|---|---|---|
| l | page language | he, en |
| p | page token | a post slug, home, blog-index |
| utm_source | the platform | instagram, tiktok, facebook, whatsapp, youtube, reddit, google, newsletter, kidsit.ai, partner-<name> |
| utm_medium | the kind of placement | social, video, community, paid_social, cpc, email, referral, site |
| utm_campaign | `<yymm>-<topic>` | 2612-gift-meltdown |
| utm_content | `<lang>-<format>-<nn>` | he-reel-01, en-post-03, he-group-02 |
| ct | `<source>-<campaign>`, at most 40 characters (App Store Connect cuts longer tokens) | instagram-2612-gift-meltdown |

Example:

    https://kidsit.ai/app?l=he&p=yeled-mitparek-bematanot&utm_source=instagram&utm_medium=social&utm_campaign=2612-gift-meltdown&utm_content=he-reel-01&ct=instagram-2612-gift-meltdown

## Where each value ends up

| | Android (new install) | iOS (new install) | App already installed |
|---|---|---|---|
| Funnel `source` | utm_source (Play referrer) | not known (the App Store passes nothing to the app) | utm_source from the link |
| RevenueCat attributes | $mediaSource, $adGroup (medium), $campaign, $creative (content) | not set | the same four, plus app_store_ct |
| App Store Connect | – | ct, counts only (not per user) | – |

iOS new installs therefore stay unattributed per user. That gap (a deferred deep link or an in-app
"Where did you hear about Kidsit?" question) is deferred.

## Site buttons

Store buttons on kidsit.ai build their own links (src/lib/store-links.ts): ct = `<lang>-<page>[-<placement>]` and the Play
referrer utm_source=kidsit.ai, utm_medium=home|blog. Those stay as they are; this template is for links shared
elsewhere.
