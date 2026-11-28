# 课间十分钟 · KidArcade

给小学生做的浏览器小游戏。打开就能玩：不用注册、不用下载、没有广告、没有统计脚本。

现在有三个游戏：

- **单词飞机** —— 看中文找英文，或者听发音找单词，答对就开炮。
- **口算打靶** —— 20 以内 / 100 以内加减法、乘法口诀，天上掉数字，点掉正确答案。
- **汉字打靶** —— 上面给拼音，天上掉汉字，点掉读音对得上的那个。

全部纯前端。React + TypeScript + Vite，构建产物是静态文件，扔到任何静态托管上都能跑。

<p align="center">
  <img src="docs/words.png" width="200" alt="单词飞机" />
  <img src="docs/math.png" width="200" alt="口算打靶" />
  <img src="docs/hanzi.png" width="200" alt="汉字打靶" />
</p>

## 为什么做这个

因为我家二年级的小孩需要一个"点开就能玩、不弹广告、不要求注册"的网页游戏，
而市面上要么是英文的（还得翻墙），要么是微信小游戏（打不开网页版）。

顺手把它做成了可替换内容的模板：**想换成自己孩子的课本，改一个数组就行。**

## 快速开始

```bash
npm install
npm run dev          # 本地开发
npm run build        # 产出静态文件到 dist/
npm run preview      # 预览构建结果
```

需要 Node 20 以上。

## 换成你自己的内容

所有学习内容都在 `src/content/`，都是普通数组，没有数据库、没有后台。

**英语词表** `src/content/words.ts`

```ts
{ word: 'cat', zh: '猫', emoji: '🐱', category: 'animals' },
```

`emoji` 就是"图片"—— 零素材成本，零版权风险。

**汉字表** `src/content/hanzi.ts`

```ts
['山', 'shān'],
```

按主题分组。注意同一组里要**避开同音字**，否则"看拼音选字"会出现两个都对。

**口算** `src/content/math.ts` —— 改 `makeAdd20 / makeAdd100 / makeTimes`
三个生成器，就能调整数值范围；加一个 `LevelId` 就是新难度。

## 加一个新游戏

引擎（掉落、飞机、开炮、计分）在 `src/engine/`，与科目无关。
一个"玩法"只要描述两件事：

```ts
// src/games/types.ts
interface GameUi {
  Card: FC<CardCtx>   // 掉下来的卡片长什么样
  Panel: FC<PanelCtx> // 屏幕下方怎么出题、怎么作答
  // + distractors / fallSpeed / cardW / cardH / speechLang
}
```

然后把 `ShooterPage` 接上就成局：

```tsx
<ShooterPage title="成语打靶" emoji="📜" deck={deck} ui={ui} onBack={...} />
```

`deck` 是一组 `QuizCard`，每题自带 `prompt`（题面）、`label`（卡片文字）、`answer`（判等键）。

## 部署

**Vercel**：导入仓库即可，框架选 Vite，构建命令 `npm run build`，输出目录 `dist`。

**GitHub Pages**：仓库自带 workflow（`.github/workflows/pages.yml`），推到 main 就自动构建并发布到
`gh-pages` 分支。新仓库第一次需要在 Settings → Pages 里把 Source 设成 `gh-pages` 分支。
项目站点地址形如 `https://<user>.github.io/<repo>/`，所以构建命令用 `npm run build:gh`
（内部是 `--base=/<repo>/`），链接和资源才不会 404。

如果部署在根域名下（Vercel、自有域名），用 `npm run build`，不要带 base。

> 注意：`*.vercel.app` 和 `*.github.io` 的默认域名在中国大陆会被 DNS 污染 / 干扰。
> 如果主要给国内的孩子用，请绑自己的域名，Vercel 的 CNAME 填
> `cname-china.vercel-dns.com`。

## 设计取舍

- **多入口而不是单页路由**：每个游戏一个独立 HTML（`/games/words/`、`/games/math/`），
  搜索引擎能单独收录。SPA 挤在一个 URL 里，SEO 全废。
- **无后端**：进度只存 `localStorage`，孩子的数据不出设备。
- **语音用浏览器自带合成**：零费用、零 API key；不支持的环境自动安静，不报错。
- **没有账号、没有广告、没有追踪**：儿童产品不该有这些东西。

## License

MIT。内容（词表、字表）同样 MIT，随意改、随意商用。

词表里的 emoji 来自各平台系统字体，不是本项目打包的素材。
