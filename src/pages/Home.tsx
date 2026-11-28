// 游戏大厅
const GAMES = [
  {
    href: 'games/words/',
    emoji: '✈️',
    title: '单词飞机',
    desc: '看中文找英文，或者听发音找单词。答对就开炮。',
    tag: '英语 · 5 组词表',
  },
  {
    href: 'games/math/',
    emoji: '🔢',
    title: '口算打靶',
    desc: '20 以内、100 以内、乘法口诀，掉下来的数字里挑答案。',
    tag: '数学 · 3 个难度',
  },
  {
    href: 'games/hanzi/',
    emoji: '✍️',
    title: '汉字打靶',
    desc: '上面给拼音，天上掉汉字，点掉读音对得上的那个。',
    tag: '语文 · 7 组字表',
  },
]

export function Home() {
  const base = import.meta.env.BASE_URL
  return (
    <div className="screen home">
      <div className="hero">
        <h1>课间十分钟</h1>
        <p>给小学生做的浏览器小游戏 · 打开就能玩</p>
      </div>

      <div className="game-grid">
        {GAMES.map((g) => (
          <a key={g.href} className="game-card pop" href={`${base}${g.href}`}>
            <span className="big-emoji">{g.emoji}</span>
            <span className="name">{g.title}</span>
            <span className="name-en">{g.desc}</span>
            <span className="card-badge">{g.tag}</span>
          </a>
        ))}
      </div>

      <details className="about">
        <summary>给家长的话</summary>
        <ul>
          <li>纯前端，没有账号、没有广告、没有统计脚本，玩的数据只存在这台设备里。</li>
          <li>声音用浏览器自带的语音合成，不联网、不花钱；浏览器不支持时会自动安静。</li>
          <li>词表、字表、口算难度都是代码里的一个数组，想换成孩子的课本，改一行就行。</li>
          <li>开源项目，代码在 GitHub 上，欢迎提 issue 说要什么游戏。</li>
        </ul>
      </details>
    </div>
  )
}
