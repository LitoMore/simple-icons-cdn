<p align="center">
<img width="80" src="https://cdn.simpleicons.org/simpleiconscdn/000/fff" />
<h1 align="center">Simple Icons CDN</h1>
</p>
<p align="center">Colorable and resizable CDN for Simple Icons</p>
<p align="center">
	<a href="https://github.com/LitoMore/simple-icons-cdn/actions"><img src="https://img.shields.io/github/actions/workflow/status/LitoMore/simple-icons-cdn/node.yml?branch=main&logo=nodedotjs&logoColor=5FA04E&label=Node.js&labelColor=fff"/></a>
	<a href="https://fly.io"><img src="https://img.shields.io/badge/Hosted_on_Fly.io-24175B?logo=flydotio&logoColor=fff" /></a>
	<a href="https://cloudflare.com"><img src="https://img.shields.io/badge/Accelerated%20by%20Cloudflare-F38020?logo=cloudflare&logoColor=fff&logoSize=auto" /></a>
	<br />
	<a href="#"><img src="https://img.shields.io/endpoint?url=https%3A%2F%2Fcdn.simpleicons.org%2F_badge%2Frequests&cacheSeconds=86400" /></a>
	<a href="#"><img src="https://img.shields.io/endpoint?url=https%3A%2F%2Fcdn.simpleicons.org%2F_badge%2Funique-visitors&cacheSeconds=86400" /></a>
	<a href="#"><img src="https://img.shields.io/endpoint?url=https%3A%2F%2Fcdn.simpleicons.org%2F_badge%2Fdata-served&cacheSeconds=86400" /></a>
</p>

## Disclaimer

We ask that all users read the [legal disclaimer](https://github.com/simple-icons/simple-icons/blob/develop/DISCLAIMER.md) before using icons from Simple Icons.

## Usage

```text
GET https://cdn.simpleicons.org/:icon_slug/:color?/:dark_mode_color?
```

### Parameters

#### `icon_slug`

You can simply click the icon title on [simpleicons.org](https://simpleicons.org) to copy the slug.

All icon slugs can be found at [slugs.md](https://github.com/simple-icons/simple-icons/blob/master/slugs.md).

#### `color`

Optional. Default to the color of icon from [simpleicons.org](https://simpleicons.org). It supports [hex colors](https://developer.mozilla.org/en-US/docs/Web/CSS/hex-color) and [CSS keywords](https://www.w3.org/wiki/CSS/Properties/color/keywords). Passing in an invalid value will use the default color as a fallback.

#### `dark_mode_color`

Optional. It's used for dark mode and has the same function as `color`. The [CSS prefers-color-scheme](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-color-scheme) will be used when a value is specified.

#### `viewbox`

Optional. The icon is placed in a square viewBox by default. Use the query parameter `viewbox=auto` to adjust the viewBox to the same aspect ratio as the shape.

#### `size`

Optional. It's used for customizing the icon size. Use the query parameter `size` to scale with its original aspect ratio.

### Examples

- <img src="https://cdn.simpleicons.org/simpleicons/111/eee?size=14"/> - https://cdn.simpleicons.org/simpleicons
- <img src="https://cdn.simpleicons.org/simpleicons/blue?size=14"/> - https://cdn.simpleicons.org/simpleicons/blue
- <img src="https://cdn.simpleicons.org/simpleicons/hotpink?size=14"/> - https://cdn.simpleicons.org/simpleicons/hotpink
- <img src="https://cdn.simpleicons.org/simpleicons/0cf?size=14"/> - https://cdn.simpleicons.org/simpleicons/0cf
- <img src="https://cdn.simpleicons.org/simpleicons/0cf9?size=14"/> - https://cdn.simpleicons.org/simpleicons/0cf9
- <img src="https://cdn.simpleicons.org/simpleicons/00ccff?size=14"/> - https://cdn.simpleicons.org/simpleicons/00ccff
- <img src="https://cdn.simpleicons.org/simpleicons/00ccff99?size=14"/> - https://cdn.simpleicons.org/simpleicons/00ccff99
- <img src="https://cdn.simpleicons.org/simpleicons/orange/pink?size=14"/> - https://cdn.simpleicons.org/simpleicons/orange/pink
- <img src="https://cdn.simpleicons.org/simpleicons/_/eee?size=14"/> - https://cdn.simpleicons.org/simpleicons/_/eee
- <img src="https://cdn.simpleicons.org/simpleicons/eee/_?size=14"/> - [https://cdn.simpleicons.org/simpleicons/eee/\_](https://cdn.simpleicons.org/simpleicons/eee/_)

#### Auto-sized

This is useful if you want all icons rendered with consistent size.

```html
<img src="https://cdn.simpleicons.org/javascript?viewbox=auto&size=20" />
<img src="https://cdn.simpleicons.org/python?viewbox=auto&size=20" />
<img src="https://cdn.simpleicons.org/kotlin?viewbox=auto&size=20" />
<img src="https://cdn.simpleicons.org/dart?viewbox=auto&size=20" />
<img src="https://cdn.simpleicons.org/r?viewbox=auto&size=20" />
<img src="https://cdn.simpleicons.org/swift?viewbox=auto&size=20" />
<img src="https://cdn.simpleicons.org/julia?viewbox=auto&size=20" />
<img src="https://cdn.simpleicons.org/haskell?viewbox=auto&size=20" />
<img src="https://cdn.simpleicons.org/clojure?viewbox=auto&size=20" />
```

<p align="center">
	<img src="https://cdn.simpleicons.org/javascript?viewbox=auto&size=20" />
	<img src="https://cdn.simpleicons.org/python?viewbox=auto&size=20" />
	<img src="https://cdn.simpleicons.org/kotlin?viewbox=auto&size=20" />
	<img src="https://cdn.simpleicons.org/dart?viewbox=auto&size=20" />
	<img src="https://cdn.simpleicons.org/r?viewbox=auto&size=20" />
	<img src="https://cdn.simpleicons.org/swift?viewbox=auto&size=20" />
	<img src="https://cdn.simpleicons.org/julia?viewbox=auto&size=20" />
	<img src="https://cdn.simpleicons.org/haskell?viewbox=auto&size=20" />
	<img src="https://cdn.simpleicons.org/clojure?viewbox=auto&size=20" />
</p>

### Other usages

#### Raycast

Easily browse, search, and copy icon SVG source, brand color, guidelines, and CDN links with Raycast.

<p align="center">
	<a title="Install simple-icons Raycast Extension" href="https://www.raycast.com/litomore/simple-icons?via=litomore">
		<img src="https://www.raycast.com/litomore/simple-icons/install_button@2x.png?v=1.1" width="256" style="width: 256px;">
	</a>
</p>

#### Notion

You can use this icon CDN anywhere in Notion which allows you to insert a custom image or icon.

<p align="center">
	<picture>
		<source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/LitoMore/simple-icons-cdn/main/media/notion-screenshot-dark.webp">
  	<source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/LitoMore/simple-icons-cdn/main/media/notion-screenshot-light.webp">
		<img width="400" src="https://raw.githubusercontent.com/LitoMore/simple-icons-cdn/main/media/notion-screenshot-light.webp" />
	</picture>
</p>

#### Kando

This is also useful to customize your icon color for [Kando](https://kando.menu) menu items:

![](https://raw.githubusercontent.com/LitoMore/simple-icons-cdn/main/media/kando-screenshot.webp)

#### Terminal

It's possible to use icons from the terminal emulator since iTerm2 has [special image support](https://www.iterm2.com/documentation-images.html).

```shell
imgcat -u 'https://cdn.simpleicons.org/go'
imgcat -u 'https://cdn.simpleicons.org/go?viewbox=auto'
imgcat -u 'https://cdn.simpleicons.org/go?viewbox=auto&size=48'
```

<p align="center">
	<img width="465" src="https://raw.githubusercontent.com/LitoMore/simple-icons-cdn/main/media/imgcat-screenshot.webp" />
</p>

### Domain aliases

> [!IMPORTANT]\
> The icons.ly domain is expensive to renew. If this project does not receive sponsorship, the domain will be taken offline after December 31, 2027.

- [icons.ly](https://icons.ly/simpleicons)

## Traffic

`GET https://cdn.simpleicons.org/_traffic` returns numeric totals for the last 30 complete UTC days. A sample response is shown below.

```json
{
  "requests": 700000000,
  "uniqueVisitors": 45000000,
  "dataServed": 9000000000
}
```

`requests` and `dataServed` (in bytes) cover `cdn.simpleicons.org`. Cloudflare reports `uniqueVisitors` as unique IP addresses across the entire zone.

The endpoint supports cross-origin requests and `HEAD`. Successful responses are cached for 24 hours. If traffic data is unavailable, the endpoint returns HTTP 503 with `{"error":"Traffic data unavailable"}` and disables caching.

## Related

- [Simple Icons](https://github.com/simple-icons/simple-icons) - Icon provider of the CDN service
- [Brand Icons](https://raycast.com/litomore/simple-icons) - Raycast extension that makes it easy to search and copy CDN links

## License

MIT
