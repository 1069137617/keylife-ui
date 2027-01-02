/**
 * 交互验收脚本：用本机 Edge（Chromium）驱动组件文档站，验证关键交互并输出截图。
 * 使用前先启动 dev server：npm run dev
 * 运行：npm run verify
 */
import { existsSync, mkdirSync } from 'node:fs'
import { chromium } from 'playwright-core'

const BASE = process.env.KL_BASE_URL || 'http://127.0.0.1:5173'
const OUT = '.preview'
const EDGE_CANDIDATES = [
  process.env.KL_EDGE_PATH,
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
].filter(Boolean)

const executablePath = EDGE_CANDIDATES.find((path) => existsSync(path))
if (!executablePath) throw new Error('未找到本机 Edge，请通过 KL_EDGE_PATH 指定浏览器路径')
if (!existsSync(OUT)) mkdirSync(OUT, { recursive: true })

const results = []
function check(name, condition, detail = '') {
  results.push({ name, ok: Boolean(condition), detail })
  console.log(`${condition ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`)
}

const browser = await chromium.launch({ executablePath, headless: true })
const context = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
  permissions: ['clipboard-read', 'clipboard-write'],
})
const page = await context.newPage()
const errors = []
page.on('pageerror', (error) => errors.push(error.message))
page.on('console', (message) => {
  if (message.type() === 'error') errors.push(message.text())
})
const title = () => page.locator('.pg__title').innerText()

try {
  // 1. 宣传首页
  await page.goto(`${BASE}/?theme=light`, { waitUntil: 'networkidle' })
  check('页面标题', (await page.title()).includes('KeyLife UI'))
  check('默认浅色主题', (await page.getAttribute('html', 'data-kl-theme')) === 'light')
  check('宣传页首页渲染', (await title()) === '首页' && (await page.locator('.landing').count()) === 1)
  check('组件目录包含 40 个入口', (await page.locator('.category__link').count()) === 40)
  const iconLinks = await page.evaluate(() =>
    Array.from(
      document.querySelectorAll('head link[rel="icon"], head link[rel="apple-touch-icon"]'),
    ).map((el) => el.getAttribute('href')),
  )
  check(
    '站点图标已替换为新 LOGO',
    iconLinks.includes('/favicon.ico') &&
      iconLinks.includes('/logo-128.png') &&
      !iconLinks.includes('/favicon.svg') &&
      !iconLinks.some((href) => (href || '').endsWith('.svg')),
    iconLinks.join(' / '),
  )
  const brandLogo = await page.locator('.k-sidebar__logo-img').evaluate((el) => ({
    src: el.getAttribute('src'),
    complete: el.complete,
    naturalWidth: el.naturalWidth,
    width: Math.round(el.getBoundingClientRect().width),
  }))
  check(
    '侧栏品牌行显示新 LOGO',
    brandLogo.src === '/logo-128.png' &&
      brandLogo.complete &&
      brandLogo.naturalWidth > 0 &&
      brandLogo.width === 26,
    `${brandLogo.src}，渲染宽 ${brandLogo.width}px，原始宽 ${brandLogo.naturalWidth}`,
  )
  check(
    '侧栏已去除新建会话',
    (await page.locator('.k-sidebar').getByRole('button', { name: /新建会话/ }).count()) === 0,
  )
  await page.screenshot({ path: `${OUT}/verify-landing-light.png`, fullPage: false })

  await page.evaluate(() => {
    window.__klFadeSeen = false
    const observer = new MutationObserver(() => {
      if (document.querySelector('.pg-fade-enter-active, .pg-fade-leave-active')) {
        window.__klFadeSeen = true
      }
    })
    observer.observe(document.body, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['class'],
    })
  })
  await page.locator('.hero__actions').getByRole('button', { name: '快速开始' }).click()
  check(
    '页面切换有淡入淡出过渡',
    await page.evaluate(() => window.__klFadeSeen === true),
  )
  await page.locator('.start').waitFor({ state: 'visible' })
  check('首页 CTA 进入快速开始', (await title()) === '快速开始')
  check('快速开始含代码示例', (await page.locator('.k-code').count()) >= 4)

  // 2. 调色盘：主题、字号与圆角
  const inspectorTrigger = page.locator('.pg__header-right').getByRole('button', { name: '调色盘', exact: true })
  const themeTrigger = page
    .locator('.pg__header-right')
    .getByRole('button', { name: /切换到(浅色|深色)主题/ })
  check(
    '调色盘按钮使用调色盘图标',
    ((await inspectorTrigger.locator('svg').first().getAttribute('class')) ?? '').includes(
      'lucide-palette',
    ),
  )
  const headerButtons = page.locator('.pg__header-right .k-btn')
  check(
    '右上角为两个圆形纯图标按钮',
    (await headerButtons.count()) === 2 &&
      (await headerButtons.evaluateAll((els) =>
        els.every((el) => {
          const cs = getComputedStyle(el)
          return (
            cs.width === '32px' &&
            cs.height === '32px' &&
            cs.borderRadius === '50%' &&
            el.innerText.trim() === ''
          )
        }),
      )),
  )
  await inspectorTrigger.hover()
  await page.waitForTimeout(350)
  const tipAfterInspectorHover = await page.locator('.k-tip').count()
  await themeTrigger.hover()
  await page.waitForTimeout(350)
  check(
    '顶栏图标按钮悬停无提示',
    tipAfterInspectorHover === 0 &&
      (await page.locator('.k-tip').count()) === 0 &&
      (await page.locator('.pg__header-right [title]').count()) === 0,
  )
  await page.getByRole('button', { name: '调色盘', exact: true }).click()
  check(
    '调色盘打开时有伸缩动画',
    await page.evaluate(() => {
      const frame = document.querySelector('.k-frame')
      return Boolean(
        frame?.hasAttribute('data-animating') && document.querySelector('.k-frame__rightbar'),
      )
    }),
  )
  await page.locator('.inspector').waitFor({ state: 'visible' })
  check(
    '调色盘可打开并已更名',
    (await page.locator('.inspector').isVisible()) &&
      (await page.locator('.inspector__title').innerText()) === '调色盘',
  )
  const inspectorSections = await page
    .locator('.inspector__section')
    .evaluateAll((nodes) =>
      nodes.map((node) => node.querySelector('.inspector__label')?.textContent?.trim() ?? ''),
    )
  const inspectorText = await page.locator('.inspector').innerText()
  check(
    '调色盘只保留外观、内容字号与圆角',
    inspectorSections.length === 3 &&
      inspectorSections[0] === '外观' &&
      inspectorSections[1] === '内容字号' &&
      inspectorSections[2] === '圆角' &&
      !inspectorText.includes('当前状态') &&
      !inspectorText.includes('所有颜色来自语义令牌'),
    inspectorSections.join(' / '),
  )
  const systemThumb = await page.locator('.appearance__preview--system').evaluate((el) => {
    const style = getComputedStyle(el)
    return { image: style.backgroundImage, origin: style.backgroundOrigin, clip: style.backgroundClip }
  })
  check(
    '跟随系统缩略图为斜向分割且无黑边',
    systemThumb.image.includes('105deg') &&
      systemThumb.image.includes('rgb(255, 255, 255)') &&
      systemThumb.image.includes('rgb(27, 27, 28)') &&
      systemThumb.origin === 'border-box' &&
      systemThumb.clip === 'border-box',
    `${systemThumb.origin} / ${systemThumb.clip}，${systemThumb.image.slice(0, 70)}`,
  )
  await page.waitForTimeout(420)
  await page.getByRole('radio', { name: /深色/ }).click()
  check('切换深色主题', (await page.getAttribute('html', 'data-kl-theme')) === 'dark')
  await page.waitForTimeout(300)
  await page.screenshot({ path: `${OUT}/verify-inspector-dark.png` })

  const titleSize = () =>
    page.locator('.pg__title').evaluate((el) => parseFloat(getComputedStyle(el).fontSize))
  const titleBefore = await titleSize()
  const before = await page.evaluate(() =>
    getComputedStyle(document.body).getPropertyValue('--kl-text-size').trim(),
  )
  await page.getByRole('button', { name: '增大字号' }).click()
  await page.waitForTimeout(120)
  const after = await page.evaluate(() =>
    getComputedStyle(document.body).getPropertyValue('--kl-text-size').trim(),
  )
  check('字号步进生效', before === '14px' && after === '15px', `${before} → ${after}`)
  const titleAfter = await titleSize()
  check(
    '字号真实缩放页面文字',
    titleAfter > titleBefore && Math.abs(titleAfter - (titleBefore * 15) / 14) < 0.05,
    `标题 ${titleBefore}px → ${titleAfter.toFixed(2)}px`,
  )
  check(
    '字号缩放系数写入 html',
    (await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue('--kl-text-scale').trim(),
    )) === '1.0714',
  )
  await page.getByRole('button', { name: '恢复默认 14px' }).click()
  await page.waitForTimeout(120)
  check(
    '字号恢复默认 14px',
    (await titleSize()) === titleBefore &&
      (await page.evaluate(() =>
        getComputedStyle(document.documentElement).getPropertyValue('--kl-text-scale').trim(),
      )) === '1.0000',
  )

  const cardRadius = () =>
    page.locator('.appearance__card').first().evaluate((el) => getComputedStyle(el).borderRadius)
  const radiusScale = () =>
    page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue('--kl-radius-scale').trim(),
    )
  const radiusTab = (name) =>
    page.locator('.inspector').getByRole('tab', { name, exact: true })
  check(
    '默认圆角为 100%',
    (await cardRadius()) === '16px' && (await radiusScale()) === '1',
  )
  await radiusTab('50%').click()
  await page.waitForTimeout(120)
  check(
    '圆角 50% 减半',
    (await cardRadius()) === '8px' && (await radiusScale()) === '0.5',
  )
  await radiusTab('0%').click()
  await page.waitForTimeout(120)
  check(
    '圆角 0% 变为直角',
    (await cardRadius()) === '0px' && (await radiusScale()) === '0',
  )
  await page.screenshot({ path: `${OUT}/verify-inspector-radius0.png` })
  await radiusTab('100%').click()
  await page.waitForTimeout(120)
  check('圆角恢复 100%', (await cardRadius()) === '16px')
  await page.getByRole('button', { name: '关闭调色盘' }).click()
  check(
    '调色盘收起时有伸缩动画',
    await page.evaluate(() => {
      const frame = document.querySelector('.k-frame')
      return Boolean(
        frame?.hasAttribute('data-animating') && document.querySelector('.k-frame__rightbar'),
      )
    }),
  )
  await page.waitForTimeout(420)
  await page.locator('.inspector').waitFor({ state: 'detached' })
  check('调色盘收起动画结束后卸载', (await page.locator('.k-frame__rightbar').count()) === 0)

  // 3. 折叠导航：分组折叠 / 展开
  const baseGroup = page.locator('.k-sidebar').getByRole('button', { name: '基础组件' })
  check('分组默认展开', (await baseGroup.getAttribute('aria-expanded')) === 'true')
  await baseGroup.click()
  await page.waitForTimeout(250)
  check('点击分组标题可折叠', (await baseGroup.getAttribute('aria-expanded')) === 'false')
  check('折叠后分组内容收起', (await page.locator('.k-sidebar__entries.is-collapsed').count()) === 1)
  await baseGroup.click()
  await page.waitForTimeout(250)
  check('再次点击可展开', (await baseGroup.getAttribute('aria-expanded')) === 'true')

  // 4. 侧栏收起为 rail / 展开
  await page.locator('.k-sidebar').getByRole('button', { name: '收起侧栏' }).click()
  await page.waitForTimeout(400)
  check('侧栏可收起为 rail', (await page.locator('.k-sidebar').getAttribute('class'))?.includes('is-rail'))
  await page.locator('.k-sidebar').getByRole('button', { name: '展开侧栏' }).click()
  await page.waitForTimeout(400)
  check('侧栏可重新展开', !(await page.locator('.k-sidebar').getAttribute('class'))?.includes('is-rail'))

  // 5. 独立组件文档页
  await page.goto(`${BASE}/?page=button&theme=light`, { waitUntil: 'networkidle' })
  check('Button 独立页面', (await title()) === 'Button 按钮')
  check('Button 预览区渲染', (await page.locator('.doc__demo .k-btn').count()) >= 5)
  check('使用方法代码块', (await page.locator('.k-code').innerText()).includes('KButton'))
  check('API 表格渲染', (await page.locator('.doc__table tbody tr').count()) >= 6)
  check('设计要点渲染', (await page.locator('.doc__note').count()) >= 3)
  await page.screenshot({ path: `${OUT}/verify-doc-button.png` })

  // 点击弹性：按下轻微缩小，松开沿过冲曲线回弹
  const pressButton = page.locator('.doc__demo .k-btn').first()
  const pressBox = await pressButton.boundingBox()
  const scaleOf = (locator) =>
    locator.evaluate((el) => {
      const value = getComputedStyle(el).transform
      return value === 'none' ? 1 : new DOMMatrixReadOnly(value).a
    })
  if (pressBox) {
    await page.mouse.move(pressBox.x + pressBox.width / 2, pressBox.y + pressBox.height / 2)
    await page.mouse.down()
    await page.waitForTimeout(140)
    const pressed = await scaleOf(pressButton)
    await page.mouse.up()
    await page.waitForTimeout(400)
    const released = await scaleOf(pressButton)
    check('按钮按下时轻微缩小', pressed < 0.99 && pressed > 0.9, pressed.toFixed(3))
    check('按钮松开后弹性回弹归位', Math.abs(released - 1) < 0.001, released.toFixed(3))
  }
  await page.emulateMedia({ reducedMotion: 'reduce' })
  if (pressBox) {
    await page.mouse.move(pressBox.x + pressBox.width / 2, pressBox.y + pressBox.height / 2)
    await page.mouse.down()
    await page.waitForTimeout(140)
    const reducedPressed = await pressButton.evaluate((el) => getComputedStyle(el).transform)
    await page.mouse.up()
    check('reduced-motion 下无点击缩放', reducedPressed === 'none')
  }
  await page.emulateMedia({ reducedMotion: 'no-preference' })

  await page.locator('.k-code__copy').click()
  await page.waitForTimeout(120)
  check('复制代码按钮反馈', (await page.locator('.k-code__copy').innerText()).includes('已复制'))

  await page.locator('.doc__pager').getByRole('button', { name: /Input 输入框/ }).click()
  await page.waitForTimeout(150)
  check('底部翻页到下一个组件', (await title()) === 'Input 输入框')
  check('切换页面回到顶部', await page.evaluate(() => {
    const el = document.querySelector('.pg__scroll')
    return el ? el.scrollTop === 0 : false
  }))

  // 5.0 卡片文档页
  await page.goto(`${BASE}/?page=card&theme=light`, { waitUntil: 'networkidle' })
  check('Card 独立页面', (await title()) === 'Card 卡片')
  check('卡片预览区渲染', (await page.locator('.doc__demo .k-card').count()) >= 12)
  check(
    '分段卡片绘制分隔线',
    await page
      .locator('.doc__demo .k-card.is-segmented .k-card__header')
      .first()
      .evaluate((el) => parseFloat(getComputedStyle(el).borderBottomWidth) > 0),
  )
  check('可关闭卡片有且只有一个关闭按钮', (await page.locator('.doc__demo .k-card__close').count()) === 1)
  await page.locator('.doc__demo .k-card__close').click()
  await page.waitForTimeout(150)
  check(
    '关闭按钮触发 close 事件',
    (await page.locator('.doc__demo .k-card__close').count()) === 0 &&
      (await page.locator('.doc__demo').innerText()).includes('提示卡已关闭'),
  )
  await page.getByRole('button', { name: '重新显示提示卡' }).click()
  await page.waitForTimeout(150)
  check('提示卡可重新显示', (await page.locator('.doc__demo .k-card__close').count()) === 1)
  await page.screenshot({ path: `${OUT}/verify-doc-card.png` })

  // 5.0.2 分割线、提示条、头像、徽标、空状态
  await page.goto(`${BASE}/?page=divider&theme=light`, { waitUntil: 'networkidle' })
  check('Divider 独立页面', (await title()) === 'Divider 分割线')
  check('分割线渲染水平与垂直两种方向', (await page.locator('.doc__demo .k-divider').count()) >= 6)

  await page.goto(`${BASE}/?page=alert&theme=light`, { waitUntil: 'networkidle' })
  check('Alert 独立页面', (await title()) === 'Alert 提示条')
  check('提示条渲染四档色调', (await page.locator('.doc__demo .k-alert').count()) >= 5)
  await page.locator('.doc__demo .k-alert__close').click()
  await page.waitForTimeout(120)
  check(
    '提示条关闭触发 close 事件',
    (await page.locator('.doc__demo .k-alert__close').count()) === 0 &&
      (await page.locator('.doc__demo').innerText()).includes('提示已关闭'),
  )

  await page.goto(`${BASE}/?page=avatar&theme=light`, { waitUntil: 'networkidle' })
  check('Avatar 独立页面', (await title()) === 'Avatar 头像')
  check('头像渲染姓名缩写', (await page.locator('.doc__demo').innerText()).includes('AL'))
  await page.waitForTimeout(250)
  check(
    '头像图片加载失败时回退为文字',
    (await page.locator('.doc__demo .k-avatar__initials').filter({ hasText: '回退' }).count()) === 1,
  )

  await page.goto(`${BASE}/?page=badge&theme=light`, { waitUntil: 'networkidle' })
  check('Badge 独立页面', (await title()) === 'Badge 徽标')
  check(
    '徽标超出上限显示 99+',
    (await page.locator('.doc__demo .k-badge').allInnerTexts()).some((text) => text.trim() === '99+'),
  )
  check('红点徽标不带文字', (await page.locator('.doc__demo .k-badge.is-dot').count()) === 1)

  await page.goto(`${BASE}/?page=empty&theme=light`, { waitUntil: 'networkidle' })
  check('Empty 独立页面', (await title()) === 'Empty 空状态')
  check('空状态渲染标题与说明', (await page.locator('.doc__demo').innerText()).includes('还没有任务'))
  await page.locator('.doc__demo').getByRole('button', { name: '新建任务' }).click()
  await page.waitForTimeout(120)
  check('空状态操作按钮可点击', (await page.locator('.doc__demo').innerText()).includes('已点击新建任务 1 次'))

  // 5.0.3 标签页、选择器、进度
  await page.goto(`${BASE}/?page=tabs&theme=light`, { waitUntil: 'networkidle' })
  check('Tabs 独立页面', (await title()) === 'Tabs 标签页')
  check(
    '标签页渲染 4 个标签',
    (await page.locator('.doc__demo .k-tabs').first().locator('.k-tabs__item').count()) === 4,
  )
  await page.locator('.doc__demo .k-tabs__item').filter({ hasText: '成员' }).click()
  await page.waitForTimeout(120)
  check('点击标签切换当前值', (await page.locator('.tabs-demo__panel').innerText()).includes('成员'))
  await page.keyboard.press('ArrowRight')
  await page.waitForTimeout(120)
  check('方向键切换到下一个可用标签', (await page.locator('.tabs-demo__panel').innerText()).includes('设置'))
  await page.keyboard.press('ArrowRight')
  await page.waitForTimeout(120)
  check('方向键跳过禁用标签', (await page.locator('.tabs-demo__panel').innerText()).includes('概览'))

  await page.goto(`${BASE}/?page=select&theme=light`, { waitUntil: 'networkidle' })
  check('Select 独立页面', (await title()) === 'Select 选择器')
  await page.locator('.doc__demo .k-select__trigger').first().click()
  await page.locator('.k-menu').waitFor({ state: 'visible' })
  check('选择器展开选项弹层', (await page.locator('.k-menu .k-menu-item').count()) >= 4)
  await page.locator('.k-menu .k-menu-item').filter({ hasText: '华北一区' }).click()
  await page.waitForTimeout(150)
  check('选中选项后更新当前值', (await page.locator('.doc__demo').innerText()).includes('当前选择：north-1'))
  await page.locator('.doc__demo .k-select__clear').first().click()
  await page.waitForTimeout(120)
  check('清空按钮清空当前值', (await page.locator('.doc__demo').innerText()).includes('当前选择：（未选择）'))
  await page.locator('.doc__demo .k-select__trigger').first().click()
  await page.locator('.k-menu').waitFor({ state: 'visible' })
  await page.keyboard.press('Escape')
  await page.waitForTimeout(150)
  check(
    'Esc 收起选择器并还原焦点',
    (await page.locator('.k-menu').count()) === 0 &&
      (await page.evaluate(() => document.activeElement?.classList.contains('k-select__trigger'))),
  )

  await page.goto(`${BASE}/?page=progress&theme=light`, { waitUntil: 'networkidle' })
  check('Progress 独立页面', (await title()) === 'Progress 进度条')
  check('进度条显示百分比文本', (await page.locator('.doc__demo').innerText()).includes('64%'))
  await page.locator('.doc__demo').getByRole('button', { name: '进度 +17%' }).click()
  await page.waitForTimeout(120)
  check(
    '进度值变化后同步到文案与无障碍属性',
    (await page.locator('.doc__demo').innerText()).includes('81%') &&
      (await page.locator('.doc__demo .k-progress').first().getAttribute('aria-valuenow')) === '81',
  )

  // 5.0.4 富文本
  await page.goto(`${BASE}/?page=richtext&theme=light`, { waitUntil: 'networkidle' })
  check('RichText 独立页面', (await title()) === 'RichText 富文本')
  const rt = page.locator('.doc__demo .k-richtext').first()
  const rtArea = rt.locator('.k-richtext__area')
  check('富文本编辑区可编辑', (await rtArea.getAttribute('contenteditable')) === 'true')
  check('初始显示占位提示', (await rt.locator('.k-richtext__placeholder').count()) === 1)
  await rtArea.click()
  await page.keyboard.type('hello world')
  await page.waitForTimeout(120)
  check('输入后占位提示消失', (await rt.locator('.k-richtext__placeholder').count()) === 0)
  await page.keyboard.press('Control+A')
  await rt.locator('.k-richtext__btn[aria-label="加粗"]').click()
  await page.waitForTimeout(120)
  check('加粗命令生效', await rtArea.evaluate((el) => /<(b|strong)>/i.test(el.innerHTML)))
  check(
    '加粗按钮回显选中态',
    (await rt.locator('.k-richtext__btn[aria-label="加粗"]').getAttribute('aria-pressed')) === 'true',
  )
  await rt.locator('.k-richtext__btn[aria-haspopup="menu"]').click()
  await page.locator('.k-menu .k-menu-item').filter({ hasText: '标题 1' }).click()
  await page.waitForTimeout(120)
  check('段落样式切换为标题 1', await rtArea.evaluate((el) => /<h1/i.test(el.innerHTML)))
  await rt.locator('.k-richtext__btn[aria-label="预览"]').click()
  await page.waitForTimeout(120)
  check('预览模式渲染内容', (await rt.locator('.k-richtext__preview h1').count()) === 1)
  await rt.locator('.k-richtext__btn[aria-label="返回编辑"]').click()
  await page.waitForTimeout(120)
  check('返回编辑显示编辑区', (await rtArea.isVisible()) === true)
  await rtArea.click()
  await page.keyboard.press('Control+A')
  await rt.locator('.k-richtext__btn[aria-label="插入链接"]').click()
  await page.locator('.k-modal').waitFor({ state: 'visible' })
  await page.locator('.k-modal input').fill('https://example.com')
  await page.locator('.k-modal').getByRole('button', { name: '确定' }).click()
  await page.waitForTimeout(200)
  check(
    '插入链接后 HTML 带 a 标签',
    await rtArea.evaluate((el) => /<a[^>]+href="https:\/\/example\.com"/i.test(el.innerHTML)),
  )
  await rt.locator('.k-richtext__btn[aria-label="插入表格"]').click()
  await page.waitForTimeout(120)
  check('插入表格生成 table', await rtArea.evaluate((el) => /<table/i.test(el.innerHTML)))
  const rtLocked = page.locator('.doc__demo .k-richtext').nth(1)
  check(
    '只读编辑器渲染 v-model 初始内容',
    await rtLocked
      .locator('.k-richtext__area')
      .evaluate((el) => /只读内容/.test(el.innerHTML) && el.getAttribute('contenteditable') === 'false'),
  )
  await rtArea.click()
  await page.keyboard.press('Control+A')
  await page.keyboard.press('Backspace')
  await page.waitForTimeout(120)
  await rtArea.evaluate((el) => {
    const data = new DataTransfer()
    data.setData('text/html', '<b>拖入</b><script>window.__drop=1</script>')
    data.setData('text/plain', '拖入文本')
    el.dispatchEvent(
      new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: data, clientX: 0, clientY: 0 }),
    )
  })
  await page.waitForTimeout(120)
  check(
    '拖入富文本保留格式并剥掉脚本',
    await rtArea.evaluate((el) => /<b>拖入<\/b>/.test(el.innerHTML) && !/<script/i.test(el.innerHTML)),
  )
  await rtArea.click()
  await page.keyboard.press('Control+A')
  await page.keyboard.press('Backspace')
  await page.waitForTimeout(120)
  await rt.locator('.k-richtext__btn[aria-label="行内代码"]').click()
  await page.waitForTimeout(120)
  check('空编辑器插入行内代码后仍算空', (await rt.locator('.k-richtext__placeholder').count()) === 1)
  await rtArea.click()
  await page.keyboard.press('Control+A')
  await page.keyboard.press('Backspace')
  await page.waitForTimeout(120)
  await page.keyboard.type('# 标题')
  await page.waitForTimeout(120)
  check(
    '行首输入 # 加空格变成标题',
    await rtArea.evaluate((el) => /<h1/i.test(el.innerHTML) && (el.textContent ?? '').includes('标题')),
  )
  await page.keyboard.press('Control+A')
  await page.keyboard.press('Backspace')
  await rtArea.evaluate((el) => {
    const data = new DataTransfer()
    data.setData('text/html', '<b>粘贴</b><span style="color: red">红字</span><script>window.__pasted=1</script>')
    data.setData('text/plain', '粘贴红字')
    el.dispatchEvent(new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: data }))
  })
  await page.waitForTimeout(120)
  check(
    '粘贴保留粗体并去掉样式与脚本',
    await rtArea.evaluate(
      (el) => /<b>粘贴<\/b>/.test(el.innerHTML) && !/<script|style=/i.test(el.innerHTML),
    ),
  )
  await rtArea.click()
  await page.keyboard.press('Control+A')
  await page.keyboard.press('Backspace')
  await rt.locator('.k-richtext__btn[aria-label="插入图片"]').click()
  await page.locator('.k-modal').waitFor({ state: 'visible' })
  await page.locator('.k-modal input').first().fill('https://example.com/photo.jpg')
  await page.locator('.k-modal').getByRole('button', { name: '确定' }).click()
  await page.waitForTimeout(200)
  check(
    '插入图片生成 img 标签',
    await rtArea.evaluate((el) => /<img[^>]+src="https:\/\/example\.com\/photo\.jpg"/.test(el.innerHTML)),
  )
  await rtArea.click()
  await rt.locator('.k-richtext__btn[aria-label="插入表格"]').click()
  await page.waitForTimeout(120)
  await rtArea.locator('td').first().click()
  await page.waitForTimeout(120)
  check(
    '光标进入表格后出现表格菜单按钮',
    (await rt.locator('.k-richtext__btn[aria-label="表格操作"]').count()) === 1,
  )
  await rt.locator('.k-richtext__btn[aria-label="表格操作"]').click()
  await page.waitForTimeout(120)
  await page.locator('.k-menu .k-menu-item').filter({ hasText: '下方插入行' }).click()
  await page.waitForTimeout(120)
  check('表格菜单可以插入行', (await rtArea.locator('tr').count()) === 4)
  const rtLimited = page.locator('.doc__demo .k-richtext').nth(3)
  await rtLimited.locator('.k-richtext__area').click()
  await page.keyboard.type('abcdefghijklmnopqrstuvwxyz')
  await page.waitForTimeout(120)
  check(
    '超过字数上限时保留上一次内容',
    (await rtLimited.locator('.k-richtext__area').innerText()).trim() === 'abcdefghijklmnopqrst' &&
      (await rtLimited.locator('.k-richtext__count').innerText()).trim() === '20 / 20',
  )

  // 5.0.5 Markdown 编辑器
  await page.goto(`${BASE}/?page=markdown&theme=light`, { waitUntil: 'networkidle' })
  check('Markdown 编辑器独立页面', (await title()) === 'Markdown 编辑器')
  const editor = page.locator('.doc__demo .k-md')
  check(
    'Markdown 演示渲染编辑器与实时预览',
    (await editor.count()) === 1 && (await editor.locator('.k-md__preview h1').innerText()) === '项目周报',
  )
  check(
    '预览渲染表格与带高亮的代码块',
    (await editor.locator('.k-md__preview table').count()) === 1 &&
      (await editor.locator('.k-md__preview pre .k-md-tok--keyword').count()) >= 1,
  )
  const markdownInput = editor.locator('.k-md__input')
  const selectMarkdown = (start, end) =>
    markdownInput.evaluate(
      (el, [from, to]) => {
        el.focus()
        el.setSelectionRange(from, to)
      },
      [start, end],
    )
  await markdownInput.fill('加粗测试')
  await selectMarkdown(0, 4)
  await editor.getByRole('button', { name: '加粗' }).click()
  await page.waitForTimeout(120)
  check('工具栏加粗选中文字', (await markdownInput.inputValue()) === '**加粗测试**')
  check('加粗后预览同步为粗体', (await editor.locator('.k-md__preview strong').innerText()) === '加粗测试')
  await selectMarkdown(2, 6)
  await editor.getByRole('button', { name: '加粗' }).click()
  await page.waitForTimeout(120)
  check('再次点击加粗取消标记', (await markdownInput.inputValue()) === '加粗测试')

  await markdownInput.fill('第一行\n第二行')
  await selectMarkdown(0, '第一行\n第二行'.length)
  await editor.getByRole('button', { name: '无序列表' }).click()
  await page.waitForTimeout(120)
  check(
    '工具栏为选中行添加列表标记',
    (await markdownInput.inputValue()) === '- 第一行\n- 第二行' &&
      (await editor.locator('.k-md__preview ul li').count()) === 2,
  )

  await markdownInput.fill('快捷键')
  await selectMarkdown(0, 3)
  await page.keyboard.press('Control+b')
  await page.waitForTimeout(120)
  check('Ctrl+B 加粗选中文字', (await markdownInput.inputValue()) === '**快捷键**')

  await editor.getByRole('tab', { name: '预览' }).click()
  await page.waitForTimeout(150)
  check(
    '切到预览模式隐藏编辑区',
    (await editor.locator('.k-md__input').count()) === 0 &&
      (await editor.locator('.k-md__preview strong').innerText()) === '快捷键',
  )
  await editor.getByRole('tab', { name: '分栏' }).click()
  await page.waitForTimeout(150)
  check('切回分栏模式恢复编辑区', (await editor.locator('.k-md__input').count()) === 1)

  await markdownInput.fill('<script>window.__mdXss = 1</script>')
  await page.waitForTimeout(150)
  check(
    '原始 HTML 按文字显示而不执行',
    (await editor.locator('.k-md__preview script').count()) === 0 &&
      (await editor.locator('.k-md__preview').innerText()).includes('<script>') &&
      (await page.evaluate(() => window.__mdXss)) === undefined,
  )

  await markdownInput.fill('```ts\nconst count = 1\n```')
  await page.waitForTimeout(150)
  check(
    '围栏代码块按语言着色',
    (await editor.locator('.k-md__preview pre[data-language="ts"] .k-md-tok--keyword').count()) >= 1,
  )
  await page.screenshot({ path: `${OUT}/verify-doc-markdown.png` })

  // 5.0.5 单选框、滑块、数字输入、多行输入与日期选择器
  await page.goto(`${BASE}/?page=radio&theme=light`, { waitUntil: 'networkidle' })
  check('RadioGroup 独立页面', (await title()) === 'RadioGroup 单选框')
  const radioOptions = page.locator('.doc__demo .k-radio-group .k-radio')
  check(
    '单选框渲染 3 个选项且含 1 个禁用项',
    (await radioOptions.count()) === 3 &&
      (await page.locator('.doc__demo .k-radio__native:disabled').count()) === 1,
  )
  const radioNote = page.locator('.doc__demo .demo-note')
  await page.locator('.doc__demo .k-radio__native:checked').focus()
  await page.keyboard.press('ArrowRight')
  await page.waitForTimeout(120)
  check('方向键切换到下一个单选项', (await radioNote.innerText()).includes('当前选择：加急'))
  await page.locator('.doc__demo .k-radio').filter({ hasText: '普通' }).click()
  await page.waitForTimeout(120)
  check('点击选项更新单选值', (await radioNote.innerText()).includes('当前选择：普通'))

  await page.goto(`${BASE}/?page=slider&theme=light`, { waitUntil: 'networkidle' })
  check('Slider 独立页面', (await title()) === 'Slider 滑块')
  const sliderInputs = page.locator('.doc__demo .k-slider__input')
  check(
    '滑块渲染 3 个实例且含禁用项',
    (await sliderInputs.count()) === 3 &&
      (await page.locator('.doc__demo .k-slider__input:disabled').count()) === 1,
  )
  const sliderNote = page.locator('.doc__demo .demo-note')
  await sliderInputs.first().focus()
  await page.keyboard.press('ArrowRight')
  await page.waitForTimeout(120)
  check('方向键增大滑块数值', (await sliderNote.innerText()).includes('当前音量 61%'))
  await page.keyboard.press('End')
  await page.waitForTimeout(120)
  check('End 键跳到最大值', (await sliderNote.innerText()).includes('当前音量 100%'))
  await page.keyboard.press('Home')
  await page.waitForTimeout(120)
  check('Home 键跳到最小值', (await sliderNote.innerText()).includes('当前音量 0%'))

  await page.goto(`${BASE}/?page=numberinput&theme=light`, { waitUntil: 'networkidle' })
  check('NumberInput 独立页面', (await title()) === 'NumberInput 数字输入框')
  const numberFields = page.locator('.doc__demo .k-number')
  const seatField = numberFields.first()
  const seatInput = seatField.locator('.k-number__input')
  const numberNote = page.locator('.doc__demo .demo-note')
  check('数字输入渲染 2 个实例', (await numberFields.count()) === 2)
  await seatField.getByRole('button', { name: '增加' }).click()
  await page.waitForTimeout(120)
  check('增加按钮按步长加一', (await numberNote.innerText()).includes('当前席位 3 位'))
  await seatInput.fill('99')
  await page.keyboard.press('Tab')
  await page.waitForTimeout(120)
  check(
    '键入越界值在失焦后收敛到上界',
    (await seatInput.inputValue()) === '20' && (await numberNote.innerText()).includes('当前席位 20 位'),
  )
  check('到达上限后增加按钮禁用', await seatField.getByRole('button', { name: '增加' }).isDisabled())
  await seatInput.fill('abc')
  await page.keyboard.press('Tab')
  await page.waitForTimeout(120)
  check('无法识别的内容恢复为原值', (await seatInput.inputValue()) === '20')
  await seatInput.focus()
  await page.keyboard.press('ArrowDown')
  await page.waitForTimeout(120)
  check('↓ 键按步长减小数值', (await numberNote.innerText()).includes('当前席位 19 位'))

  await page.goto(`${BASE}/?page=textarea&theme=light`, { waitUntil: 'networkidle' })
  check('Textarea 独立页面', (await title()) === 'Textarea 多行输入框')
  const textareas = page.locator('.doc__demo .k-textarea__input')
  check(
    '多行输入渲染 2 个实例且含禁用项',
    (await textareas.count()) === 2 &&
      (await page.locator('.doc__demo .k-textarea__input:disabled').count()) === 1,
  )
  await textareas.first().fill('第一行\n第二行')
  check('多行输入保留换行', (await textareas.first().inputValue()) === '第一行\n第二行')
  check(
    '字数统计随输入更新',
    (await page.locator('.doc__demo .k-textarea__count').innerText()).replace(/\s+/g, '') === '7/200',
  )
  const shortHeight = await textareas.first().evaluate((el) => el.getBoundingClientRect().height)
  await textareas.first().fill(Array.from({ length: 8 }, (_, index) => `第 ${index + 1} 行`).join('\n'))
  await page.waitForTimeout(120)
  const tallHeight = await textareas.first().evaluate((el) => el.getBoundingClientRect().height)
  check('自动增高随内容变高', tallHeight > shortHeight, `${shortHeight} → ${tallHeight}`)

  await page.goto(`${BASE}/?page=datepicker&theme=light`, { waitUntil: 'networkidle' })
  check('DatePicker 独立页面', (await title()) === 'DatePicker 日期选择器')
  const firstPicker = page.locator('.doc__demo .k-datepicker').first()
  const firstTrigger = firstPicker.locator('.k-datepicker__trigger')
  const datePanel = page.locator('.k-datepicker__panel')
  check('日期选择器渲染 2 个实例', (await page.locator('.doc__demo .k-datepicker').count()) === 2)
  await firstTrigger.click()
  await datePanel.waitFor({ state: 'visible' })
  check('点击输入框展开日历弹层', (await datePanel.count()) === 1)
  check('日历固定显示 42 个日期格', (await datePanel.locator('.k-datepicker__day').count()) === 42)
  const monthBefore = await datePanel.locator('.k-datepicker__title').innerText()
  await datePanel.getByRole('button', { name: '下个月' }).click()
  await page.waitForTimeout(150)
  check('翻月按钮切换月份标题', (await datePanel.locator('.k-datepicker__title').innerText()) !== monthBefore)
  const pickDay = datePanel.locator('.k-datepicker__day:not(.is-outside):not(:disabled)').nth(2)
  const pickedDate = await pickDay.getAttribute('data-date')
  await pickDay.click()
  await page.waitForTimeout(200)
  check(
    '点选日期后回填并关闭日历',
    (await datePanel.count()) === 0 &&
      (await firstTrigger.locator('.k-datepicker__value').innerText()) === pickedDate,
  )
  check('演示文案显示所选日期', (await page.locator('.doc__demo .demo-note').innerText()).includes(pickedDate ?? '?'))
  await firstTrigger.click()
  await datePanel.waitFor({ state: 'visible' })
  check(
    '再次打开定位到已选日期所在月份',
    (await datePanel.locator('.k-datepicker__day.is-selected').getAttribute('data-date')) === pickedDate,
  )
  const focusBefore = await page.evaluate(() => document.activeElement?.getAttribute('data-date') ?? '')
  await page.keyboard.press('ArrowRight')
  await page.waitForTimeout(100)
  const focusAfter = await page.evaluate(() => document.activeElement?.getAttribute('data-date') ?? '')
  check('方向键在日期格间移动焦点', focusBefore !== '' && focusAfter !== '' && focusAfter !== focusBefore)
  await page.screenshot({ path: `${OUT}/verify-doc-datepicker.png` })
  await firstPicker.locator('.k-datepicker__clear').click()
  await page.waitForTimeout(150)
  check(
    '清空按钮重置为占位提示',
    (await datePanel.count()) === 0 && (await firstTrigger.locator('.k-datepicker__value').innerText()) === '请选择日期',
  )
  await firstTrigger.click()
  await datePanel.waitFor({ state: 'visible' })
  await page.keyboard.press('Escape')
  await page.waitForTimeout(150)
  check(
    'Esc 关闭日历并把焦点还给输入框',
    (await datePanel.count()) === 0 &&
      (await page.evaluate(() => document.activeElement?.className ?? '')).includes('k-datepicker__trigger'),
  )
  const secondPicker = page.locator('.doc__demo .k-datepicker').nth(1)
  await secondPicker.locator('.k-datepicker__trigger').click()
  await datePanel.waitFor({ state: 'visible' })
  check('早于最小日期的格子不可选', await datePanel.locator('.k-datepicker__day[data-date="2027-01-09"]').isDisabled())
  check('范围内日期可选', !(await datePanel.locator('.k-datepicker__day[data-date="2027-01-10"]').isDisabled()))
  await datePanel.getByRole('button', { name: '下个月' }).click()
  await page.waitForTimeout(150)
  check('晚于最大日期的格子不可选', await datePanel.locator('.k-datepicker__day[data-date="2027-02-11"]').isDisabled())
  check('最大日期当天仍可选', !(await datePanel.locator('.k-datepicker__day[data-date="2027-02-10"]').isDisabled()))
  await page.keyboard.press('Escape')
  await page.waitForTimeout(150)
  check('Esc 收起第二个日期弹层', (await datePanel.count()) === 0)

  // 5.1 验证码输入组件
  await page.goto(`${BASE}/?page=otp&theme=light`, { waitUntil: 'networkidle' })
  check('OtpInput 独立页面', (await title()) === 'OtpInput 验证码输入框')
  check('默认渲染 6 个验证码框', (await page.locator('.k-otp__box').count()) === 6)
  const otpInput = page.locator('.k-otp input')
  await otpInput.fill('123456')
  await page.waitForTimeout(120)
  check('填满触发 complete 回调', (await page.locator('.demo-note').first().innerText()).includes('完成值：123456'))
  check('开启隐藏时显示为圆点', (await page.locator('.k-otp__char.is-mask').count()) === 6)
  await page.getByRole('button', { name: '显示验证码' }).click()
  await page.waitForTimeout(120)
  check(
    '点击眼睛可显示验证码',
    (await page.locator('.k-otp__char').allInnerTexts()).join('') === '123456',
  )
  await page.getByRole('tab', { name: '4 位' }).click()
  await page.waitForTimeout(120)
  check('可增加到 4 位', (await page.locator('.k-otp__box').count()) === 4)
  check(
    '缩短位数后值被截断',
    (await page.locator('.k-otp__char').allInnerTexts()).join('') === '1234',
  )
  await page.screenshot({ path: `${OUT}/verify-otp.png` })

  // 5.2 二维码生成组件
  await page.goto(`${BASE}/?page=qrcode&theme=light`, { waitUntil: 'networkidle' })
  check('QrCode 独立页面', (await title()) === 'QrCode 二维码')
  const qrPath = page.locator('.k-qr__fg')
  const qrPathD = () => qrPath.getAttribute('d')
  const qrMeta = () => page.locator('.qr-meta').innerText()
  const initialD = await qrPathD()
  check('二维码 SVG 已渲染', Boolean(initialD) && initialD.length > 200)
  check('二维码元信息显示版本', /v\d+ · \d+ × \d+ 模块/.test(await qrMeta()))
  check(
    '默认尺寸为 160px',
    Math.round((await page.locator('.k-qr').boundingBox()).width) === 160,
  )
  await page.getByRole('tab', { name: 'H · 30%' }).click()
  await page.waitForTimeout(150)
  check(
    '切换纠错等级后重新编码',
    (await qrPathD()) !== initialD && (await qrMeta()).includes('H · 可恢复约 30%'),
  )
  const beforeContent = await qrMeta()
  const levelD = await qrPathD()
  await page.locator('.qr-demo input').fill('KeyLife UI 二维码组件')
  await page.waitForTimeout(150)
  check('修改内容后重新编码', (await qrPathD()) !== levelD && (await qrMeta()) !== beforeContent)
  await page.getByRole('tab', { name: '200', exact: true }).click()
  await page.waitForTimeout(150)
  check(
    '切换尺寸生效',
    Math.round((await page.locator('.k-qr').boundingBox()).width) === 200,
  )
  await page.screenshot({ path: `${OUT}/verify-qrcode.png` })
  await page.getByRole('button', { name: '下载 SVG' }).click()
  await page.locator('.k-toast').waitFor({ state: 'visible' })
  check('可导出 SVG 并给出反馈', (await page.locator('.k-toast').first().innerText()).includes('已导出'))
  await page.goto(`${BASE}/?page=qrcode&theme=dark`, { waitUntil: 'networkidle' })
  check(
    '深色主题下仍为深码浅底',
    await page.evaluate(() => {
      const fg = document.querySelector('.k-qr__fg')
      const qr = document.querySelector('.k-qr')
      if (!fg || !qr) return false
      const fill = getComputedStyle(fg).fill.replace(/\s/g, '')
      const bg = getComputedStyle(qr).backgroundColor.replace(/\s/g, '')
      return fill === 'rgb(15,17,21)' && bg === 'rgb(255,255,255)'
    }),
  )
  await page.screenshot({ path: `${OUT}/verify-qrcode-dark.png` })

  // 5.3 代码块高亮与语言自动识别
  await page.goto(`${BASE}/?page=codeblock&theme=light`, { waitUntil: 'networkidle' })
  check('CodeBlock 独立页面', (await title()) === 'CodeBlock 代码块')
  const demoCode = page.locator('.doc__demo .k-code')
  check(
    '默认自动识别 Vue',
    (await demoCode.getAttribute('data-language')) === 'vue' &&
      (await demoCode.getAttribute('data-language-detected')) === 'true',
  )
  check(
    '代码块多色高亮',
    (await demoCode.locator('.k-code__tok--keyword').count()) > 0 &&
      (await demoCode.locator('.k-code__tok--string').count()) > 0 &&
      (await demoCode.locator('.k-code__tok--tag').count()) > 0 &&
      (await demoCode.locator('.k-code__tok--attr').count()) > 0 &&
      (await demoCode.locator('.k-code__tok--comment').count()) > 0 &&
      (await demoCode.locator('.k-code__tok--function').count()) > 0,
  )
  check(
    '高亮 token 使用不同颜色',
    await page.evaluate(() => {
      const demo = document.querySelector('.doc__demo .k-code')
      if (!demo) return false
      const colors = new Set(
        Array.from(demo.querySelectorAll('.k-code__tok')).map((el) => getComputedStyle(el).color),
      )
      return colors.size >= 4
    }),
  )
  await page.locator('.doc__demo').getByRole('button', { name: 'TypeScript', exact: true }).click()
  await page.waitForTimeout(150)
  check('切换示例后自动识别为 TypeScript', (await demoCode.getAttribute('data-language')) === 'ts')
  await page.locator('.doc__demo').getByRole('tab', { name: 'JSON', exact: true }).click()
  await page.waitForTimeout(150)
  check(
    '手动指定语言覆盖自动识别',
    (await demoCode.getAttribute('data-language')) === 'json' &&
      (await demoCode.getAttribute('data-language-detected')) === 'false' &&
      (await demoCode.locator('.k-code__tok--keyword').count()) === 0,
  )
  await page.locator('.doc__demo').getByRole('tab', { name: '自动识别', exact: true }).click()
  await page.waitForTimeout(150)
  check(
    '恢复自动识别',
    (await demoCode.getAttribute('data-language')) === 'ts' &&
      (await demoCode.getAttribute('data-language-detected')) === 'true',
  )
  await page.screenshot({ path: `${OUT}/verify-codeblock.png` })

  // 5.4 预加载组件
  await page.goto(`${BASE}/?page=preload&theme=light`, { waitUntil: 'networkidle' })
  check('Preload 独立页面', (await title()) === 'Preload 预加载')
  const preloadDemo = page.locator('.doc__demo')
  check(
    '骨架屏渲染 3 行并带头像',
    (await preloadDemo.locator('.preload-section--skeleton .k-preload__line').count()) === 3 &&
      (await preloadDemo.locator('.preload-section--skeleton .k-preload__avatar').count()) === 1,
  )
  check(
    '旋转指示渲染 SVG 弧线',
    (await preloadDemo.locator('.preload-section--spinner .k-preload__spinner svg').count()) === 2 &&
      (await preloadDemo.locator('.preload-section--spinner .k-preload__label').first().innerText()).includes(
        '正在同步数据',
      ),
  )
  const bar = preloadDemo.locator('.preload-section--bar [role="progressbar"]').first()
  check('进度条初始进度 35%', (await bar.getAttribute('aria-valuenow')) === '35')
  await preloadDemo.getByRole('button', { name: '推进进度' }).click()
  await page.waitForTimeout(150)
  check(
    '推进进度更新 aria-valuenow',
    (await bar.getAttribute('aria-valuenow')) === '55' &&
      (await preloadDemo.locator('.preload-section--bar .k-preload__percent').first().innerText()).includes(
        '55%',
      ),
  )
  check(
    '不确定进度条不带 aria-valuenow',
    (await preloadDemo.locator('.preload-section--bar [role="progressbar"]').nth(1).getAttribute('aria-valuenow')) ===
      null,
  )
  check('加载中不渲染插槽内容', (await preloadDemo.locator('.profile-card').count()) === 0)
  await preloadDemo.getByRole('button', { name: '模拟加载完成' }).click()
  await page.waitForTimeout(150)
  check(
    '加载完成后展示插槽内容',
    (await preloadDemo.locator('.profile-card').count()) === 1 &&
      (await preloadDemo.locator('.preload-section--gate .k-preload').count()) === 0,
  )
  check(
    '覆盖层指示器可见',
    (await preloadDemo.locator('.preload-section--overlay .k-preload.is-overlay').count()) === 1,
  )
  await preloadDemo.getByRole('button', { name: '完成保存' }).click()
  await page.waitForTimeout(150)
  check(
    '关闭覆盖层后保留内容',
    (await preloadDemo.locator('.preload-section--overlay .k-preload.is-overlay').count()) === 0 &&
      (await preloadDemo.locator('.overlay-content').count()) === 1,
  )
  await page.screenshot({ path: `${OUT}/verify-preload.png` })
  await page.goto(`${BASE}/?page=preload&theme=dark`, { waitUntil: 'networkidle' })
  check(
    '深色主题下预加载正常渲染',
    (await page.locator('.doc__demo .k-preload').count()) >= 4,
  )
  await page.screenshot({ path: `${OUT}/verify-preload-dark.png` })

  // 5.5 图片预览组件
  await page.goto(`${BASE}/?page=imagepreview&theme=light`, { waitUntil: 'networkidle' })
  check('ImagePreview 独立页面', (await title()) === 'ImagePreview 图片预览')
  const previewDemo = page.locator('.doc__demo')
  const viewer = page.locator('.k-image-preview__viewer')
  const viewerImage = page.locator('.k-image-preview__img')
  const imageLoaded = () =>
    page.evaluate(() => {
      const img = document.querySelector('.k-image-preview__img')
      return Boolean(img && img.complete && img.naturalWidth > 0)
    })
  const zoomText = () => page.locator('.k-image-preview__zoom').innerText()
  const imageStyle = () => viewerImage.getAttribute('style')
  check('缩略图渲染 5 个', (await previewDemo.locator('.k-image-preview').count()) === 5)
  const galleryThumbs = previewDemo.locator('.preview-gallery .k-image-preview__thumb')
  check(
    '图库全部使用真实照片',
    (await galleryThumbs.count()) === 3 &&
      (await galleryThumbs.evaluateAll((imgs) =>
        imgs.every(
          (img) =>
            /\.jpg$/.test(img.getAttribute('src') ?? '') && img.complete && img.naturalWidth > 0,
        ),
      )),
  )
  const singleThumb = previewDemo.locator('.preview-thumb--single .k-image-preview__thumb')
  check(
    '单图预览使用风景照片',
    (await singleThumb.getAttribute('src')) === '/gallery/lake-helen.jpg' &&
      (await singleThumb.evaluate((img) => img.complete && img.naturalWidth === 1600)),
  )
  check(
    'preview=false 仅展示图片',
    (await previewDemo.locator('.k-image-preview--static').count()) === 1 &&
      (await previewDemo.locator('button.k-image-preview--static').count()) === 0,
  )

  const singleTrigger = previewDemo
    .getByRole('button', { name: '预览图片：Lake Helen 雪山冰湖风景照' })
    .first()
  await singleTrigger.click()
  await viewer.waitFor({ state: 'visible' })
  check(
    '点击缩略图打开查看器',
    (await viewer.locator('[role="dialog"][aria-modal="true"]').count()) === 1,
  )
  await page.waitForTimeout(250)
  check('查看器图片加载完成', await imageLoaded())
  check(
    '打开时锁定 body 滚动',
    await page.evaluate(() => document.body.style.overflow === 'hidden'),
  )
  check('单图计数为 1 / 1', (await page.locator('.k-image-preview__counter').innerText()) === '1 / 1')
  await page.keyboard.press('Escape')
  await viewer.waitFor({ state: 'detached' })
  check(
    'Esc 关闭并还原焦点',
    await page.evaluate(
      () =>
        document.activeElement?.getAttribute('aria-label') === '预览图片：Lake Helen 雪山冰湖风景照' &&
        document.body.style.overflow !== 'hidden',
    ),
  )

  await previewDemo.getByRole('button', { name: '预览图片：Yosemite 山谷日落风景照' }).click()
  await viewer.waitFor({ state: 'visible' })
  await page.waitForTimeout(200)
  check(
    '图库定位到对应图片',
    (await page.locator('.k-image-preview__counter').innerText()) === '2 / 3' &&
      (await page.locator('.k-image-preview__caption').innerText()).includes('Yosemite'),
  )
  await page.getByRole('button', { name: '下一张' }).click()
  await page.waitForTimeout(150)
  check('点击下一张切换', (await page.locator('.k-image-preview__counter').innerText()) === '3 / 3')
  await page.keyboard.press('ArrowLeft')
  await page.waitForTimeout(150)
  check('方向键翻页', (await page.locator('.k-image-preview__counter').innerText()) === '2 / 3')
  await page.getByRole('button', { name: '放大', exact: true }).click()
  await page.waitForTimeout(120)
  check('放大后缩放比例为 125%', (await zoomText()) === '125%')
  const imgBox = await viewerImage.boundingBox()
  if (imgBox) {
    const cx = imgBox.x + imgBox.width / 2
    const cy = imgBox.y + imgBox.height / 2
    await page.mouse.move(cx, cy)
    await page.mouse.down()
    await page.mouse.move(cx + 40, cy + 30, { steps: 4 })
    await page.mouse.up()
    await page.waitForTimeout(120)
  }
  check(
    '放大后可拖拽平移',
    ((await imageStyle()) ?? '').includes('translate(40px, 30px)'),
  )
  await page.getByRole('button', { name: '旋转' }).click()
  await page.waitForTimeout(120)
  check('旋转 90°', ((await imageStyle()) ?? '').includes('rotate(90deg)'))
  await page.getByRole('button', { name: '重置视图' }).click()
  await page.waitForTimeout(120)
  check(
    '重置视图恢复初始状态',
    (await zoomText()) === '100%' &&
      ((await imageStyle()) ?? '').includes('scale(1)') &&
      ((await imageStyle()) ?? '').includes('rotate(0deg)'),
  )
  await page.screenshot({ path: `${OUT}/verify-imagepreview.png` })
  await page.locator('.k-image-preview__stage').click({ position: { x: 8, y: 8 } })
  await viewer.waitFor({ state: 'detached' })
  check('点击舞台空白处关闭', (await viewer.count()) === 0)

  await previewDemo.getByRole('button', { name: '用 open(2) 打开图库' }).click()
  await viewer.waitFor({ state: 'visible' })
  await page.waitForTimeout(200)
  check(
    'open(2) 程序化打开图库',
    (await page.locator('.k-image-preview__counter').innerText()) === '3 / 3',
  )
  await page.getByRole('button', { name: '关闭预览' }).click()
  await viewer.waitFor({ state: 'detached' })
  check('关闭按钮关闭查看器', (await viewer.count()) === 0)

  await page.goto(`${BASE}/?page=imagepreview&theme=dark`, { waitUntil: 'networkidle' })
  await page.locator('.doc__demo').getByRole('button', { name: '预览图片：Lake Helen 雪山冰湖风景照' }).first().click()
  await page.locator('.k-image-preview__viewer').waitFor({ state: 'visible' })
  await page.waitForTimeout(300)
  check(
    '深色主题下查看器为深色遮罩',
    await page.evaluate(() => {
      const mask = document.querySelector('.k-image-preview__mask')
      const tool = document.querySelector('.k-image-preview__tool')
      if (!mask || !tool) return false
      const maskColor = getComputedStyle(mask).backgroundColor.replace(/\s/g, '')
      const toolColor = getComputedStyle(tool).color.replace(/\s/g, '')
      return maskColor === 'rgba(12,14,18,0.86)' && toolColor === 'rgb(255,255,255)'
    }),
  )
  await page.screenshot({ path: `${OUT}/verify-imagepreview-dark.png` })
  await page.keyboard.press('Escape')

  // 6. 菜单
  await page.goto(`${BASE}/?page=menu&theme=light`, { waitUntil: 'networkidle' })
  const menuTrigger = page.getByRole('button', { name: /打开菜单/ })
  await menuTrigger.click()
  await page.locator('.k-menu').waitFor({ state: 'visible' })
  check('菜单可打开', await page.locator('.k-menu').isVisible())
  check('菜单首项获得焦点', await page.evaluate(() => document.activeElement?.getAttribute('role') === 'menuitem'))
  await page.keyboard.press('Escape')
  await page.locator('.k-menu').waitFor({ state: 'detached' })
  check('Esc 关闭菜单并还原焦点', await menuTrigger.evaluate((el) => el === document.activeElement))

  // 7. 弹窗
  await page.goto(`${BASE}/?page=modal&theme=light`, { waitUntil: 'networkidle' })
  const modalTrigger = page.getByRole('button', { name: '打开弹窗' })
  await modalTrigger.click()
  await page.getByRole('dialog').waitFor({ state: 'visible' })
  check('弹窗可打开', await page.getByRole('dialog').isVisible())
  await page.waitForTimeout(300)
  await page.screenshot({ path: `${OUT}/verify-modal.png` })
  await page.keyboard.press('Escape')
  await page.getByRole('dialog').waitFor({ state: 'detached' })
  check('Esc 关闭弹窗并还原焦点', await modalTrigger.evaluate((el) => el === document.activeElement))

  // 8. Toast
  await page.goto(`${BASE}/?page=toast&theme=light`, { waitUntil: 'networkidle' })
  await page.getByRole('button', { name: '普通提示' }).click()
  await page.locator('.k-toast').waitFor({ state: 'visible' })
  check('Toast 出现', (await page.locator('.k-toast').first().innerText()).includes('设置已保存'))

  // 9. 开关与分段
  await page.goto(`${BASE}/?page=switch&theme=light`, { waitUntil: 'networkidle' })
  await page.getByRole('switch').first().click()
  check('开关可切换', (await page.getByRole('switch').first().getAttribute('aria-checked')) === 'false')

  await page.goto(`${BASE}/?page=segment&theme=light`, { waitUntil: 'networkidle' })
  const segment = page.locator('.doc__demo .k-segment').first()
  const thumb = segment.locator('.k-segment__thumb')
  await page.waitForTimeout(120)
  check(
    '分段控件滑块对齐选中项',
    await segment.evaluate((root) => {
      const active = root.querySelector('.k-segment__item.is-active')
      const indicator = root.querySelector('.k-segment__thumb')
      if (!active || !indicator) return false
      const a = active.getBoundingClientRect()
      const t = indicator.getBoundingClientRect()
      return Math.abs(a.left - t.left) < 1.5 && Math.abs(a.width - t.width) < 1.5
    }),
  )
  const thumbBefore = await thumb.evaluate((el) => el.style.transform)
  await page.getByRole('tab', { name: '紧凑' }).first().click()
  await page.waitForTimeout(350)
  const thumbAfter = await thumb.evaluate((el) => el.style.transform)
  check(
    '分段控件切换时滑块左右移动',
    thumbBefore !== thumbAfter &&
      (await thumb.evaluate((el) => getComputedStyle(el).transitionProperty)).includes('transform'),
    `${thumbBefore} → ${thumbAfter}`,
  )
  check('分段控件可选中', (await page.getByRole('tab', { name: '紧凑' }).first().getAttribute('aria-selected')) === 'true')

  // 复选框：按下只收缩方框本体，勾选 / 取消时方框弹性回弹，无任何位移
  await page.goto(`${BASE}/?page=checkbox&theme=light`, { waitUntil: 'networkidle' })
  const checkItem = page.locator('.doc__demo .k-check').nth(1)
  const checkBox = checkItem.locator('.k-check__box')
  const checkNative = checkItem.locator('input')
  const checkRect = await checkBox.boundingBox()
  if (checkRect) {
    const checkX = checkRect.x + checkRect.width / 2
    const checkY = checkRect.y + checkRect.height / 2
    const boxCenter = () =>
      checkBox.evaluate((el) => {
        const r = el.getBoundingClientRect()
        return { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) }
      })
    const centerBefore = await boxCenter()
    await page.mouse.move(checkX, checkY)
    await page.mouse.down()
    await page.waitForTimeout(180)
    const boxPressedScale = await scaleOf(checkBox)
    const rowPressedTransform = await checkItem.evaluate((el) => getComputedStyle(el).transform)
    await page.mouse.up()
    await page.waitForTimeout(40)
    const popState = await checkBox.evaluate((el) => ({
      cls: el.classList.contains('is-popping'),
      name: getComputedStyle(el).animationName,
    }))
    check(
      '复选框按下只收缩方框本体',
      boxPressedScale > 0.8 &&
        boxPressedScale < 0.9 &&
        rowPressedTransform === 'none' &&
        (await checkNative.isChecked()),
      `方框 ${boxPressedScale.toFixed(3)}，整行 ${rowPressedTransform}`,
    )
    check('复选框勾选时方框弹性回弹', popState.cls && popState.name.includes('k-check-pop'), popState.name)
    await page.waitForTimeout(450)
    const centerAfter = await boxCenter()
    const settled = await checkBox.evaluate((el) => ({
      transform: getComputedStyle(el).transform,
      cls: el.classList.contains('is-popping'),
    }))
    check(
      '复选框回弹归位且无位移',
      !settled.cls &&
        settled.transform === 'none' &&
        centerAfter.x === centerBefore.x &&
        centerAfter.y === centerBefore.y,
      `${centerBefore.x},${centerBefore.y} → ${centerAfter.x},${centerAfter.y}`,
    )
    await page.mouse.move(checkX, checkY)
    await page.mouse.down()
    await page.mouse.up()
    await page.waitForTimeout(60)
    const uncheckState = await checkBox.evaluate((el) => ({
      cls: el.classList.contains('is-popping'),
      name: getComputedStyle(el).animationName,
    }))
    check(
      '复选框取消勾选同样回弹',
      uncheckState.cls && uncheckState.name.includes('k-check-pop') && !(await checkNative.isChecked()),
      uncheckState.name,
    )
    await page.waitForTimeout(420)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.mouse.move(checkX, checkY)
    await page.mouse.down()
    await page.waitForTimeout(160)
    const reducedCheckScale = await checkBox.evaluate((el) => getComputedStyle(el).transform)
    await page.mouse.up()
    await page.waitForTimeout(60)
    const reducedCheckAnim = await checkBox.evaluate((el) => getComputedStyle(el).animationName)
    check(
      'reduced-motion 下复选框无缩放动画',
      reducedCheckScale === 'none' && reducedCheckAnim === 'none',
      `${reducedCheckScale} / ${reducedCheckAnim}`,
    )
    await page.emulateMedia({ reducedMotion: 'no-preference' })
  }

  // 9.1 图标页：全量收录上游规范图标，默认每页 60 个分页展示
  await page.goto(`${BASE}/?page=icon&theme=light`, { waitUntil: 'networkidle' })
  const iconPageInfo = async () => (await page.locator('[data-testid="icon-page"]').innerText()).trim()
  const iconCountText = (await page.locator('[data-testid="icon-count"]').innerText()).trim()
  const iconFirstNames = await page.locator('.icon-cell__name').allInnerTexts()
  const iconFirstSvg = await page.locator('.icon-cell svg').count()
  check(
    'Icon 图标页默认每页 60 个',
    iconCountText.includes('2229') &&
      iconFirstNames.length === 60 &&
      iconFirstSvg === 60 &&
      (await iconPageInfo()).includes('第 1 / 38 页') &&
      iconFirstNames[0] === 'a-arrow-down' &&
      (await page.getByRole('button', { name: '上一页' }).isDisabled()),
    `${iconFirstNames.length} 个（svg ${iconFirstSvg}），提示：${iconCountText}，${await iconPageInfo()}`,
  )
  await page.getByRole('button', { name: '下一页' }).click()
  await page.waitForTimeout(250)
  const iconSecondNames = await page.locator('.icon-cell__name').allInnerTexts()
  check(
    'Icon 图标页可翻到下一页',
    (await iconPageInfo()).includes('第 2 / 38 页') &&
      iconSecondNames.length === 60 &&
      iconSecondNames[0] === 'arrow-big-down-dash' &&
      iconSecondNames.every((name) => !iconFirstNames.includes(name)),
    `第 2 页 ${iconSecondNames.length} 个，首个 ${iconSecondNames[0]}`,
  )
  await page.getByRole('button', { name: '第 38 页' }).click()
  await page.waitForTimeout(250)
  const iconLastNames = await page.locator('.icon-cell__name').allInnerTexts()
  check(
    'Icon 图标页可跳到末页',
    (await iconPageInfo()).includes('第 38 / 38 页') &&
      iconLastNames.length === 9 &&
      iconLastNames.includes('close') &&
      iconLastNames.includes('qr') &&
      (await page.getByRole('button', { name: '下一页' }).isDisabled()),
    `末页 ${iconLastNames.length} 个：${iconLastNames.join(', ')}`,
  )
  await page.getByRole('button', { name: '上一页' }).click()
  await page.waitForTimeout(250)
  const iconPrevNames = await page.locator('.icon-cell__name').allInnerTexts()
  check(
    'Icon 图标页可翻回上一页',
    (await iconPageInfo()).includes('第 37 / 38 页') &&
      iconPrevNames.length === 60 &&
      iconPrevNames.includes('home'),
    `${await iconPageInfo()}，含语义别名 home`,
  )
  const iconSearch = page.locator('.doc__demo input').first()
  await iconSearch.fill('command')
  await page.waitForTimeout(200)
  check(
    'Icon 图标页可搜索并隐藏分页',
    (await page.locator('.icon-cell').count()) === 1 &&
      (await page.locator('.icon-cell__name').first().innerText()) === 'command' &&
      (await page.locator('[data-testid="icon-count"]').innerText()).includes('1 / 共 2229') &&
      (await page.locator('[data-testid="icon-pager"]').count()) === 0,
  )
  await iconSearch.fill('')
  await page.waitForTimeout(200)
  check(
    'Icon 图标页清空搜索后回到第一页',
    (await iconPageInfo()).includes('第 1 / 38 页') && (await page.locator('.icon-cell').count()) === 60,
    await iconPageInfo(),
  )
  await iconSearch.fill('zzzz-not-exist')
  await page.waitForTimeout(200)
  check(
    'Icon 图标页空状态',
    (await page.locator('.demo-note').last().innerText()).includes('没有匹配的图标') &&
      (await page.locator('[data-testid="icon-pager"]').count()) === 0,
  )
  await iconSearch.fill('')
  await page.waitForTimeout(200)
  await page.locator('.icon-size .k-segment__item', { hasText: /^120$/ }).click()
  await page.waitForTimeout(300)
  check(
    'Icon 图标页可切换每页数量',
    (await iconPageInfo()).includes('第 1 / 19 页') && (await page.locator('.icon-cell').count()) === 120,
    `${await iconPageInfo()}，${await page.locator('.icon-cell').count()} 个`,
  )
  await page.locator('.icon-size .k-segment__item', { hasText: /^60$/ }).click()
  await page.waitForTimeout(300)
  check(
    'Icon 图标页切回每页 60 个',
    (await iconPageInfo()).includes('第 1 / 38 页') && (await page.locator('.icon-cell').count()) === 60,
    await iconPageInfo(),
  )

  // 9.2 图标详情弹窗：放大预览、改色预览与一键复制 SVG
  await page.locator('.icon-cell').first().click()
  await page.locator('.k-modal__panel').waitFor({ state: 'visible' })
  const iconStage = page.locator('[data-testid="icon-detail-stage"]')
  const iconBig = await iconStage.locator('svg').evaluate((el) => {
    const rect = el.getBoundingClientRect()
    return { width: Math.round(rect.width), height: Math.round(rect.height) }
  })
  check(
    'Icon 点击图标打开详情弹窗',
    (await page.locator('.k-modal__title').innerText()).trim() === 'a-arrow-down' &&
      iconBig.width === 112 &&
      iconBig.height === 112,
    `标题 a-arrow-down，预览 ${iconBig.width}×${iconBig.height}`,
  )
  const iconDefaultColor = await iconStage.evaluate((el) => getComputedStyle(el).color)
  const iconAccentColor = await page.evaluate(() => {
    const probe = document.createElement('span')
    probe.style.color = 'var(--kl-accent)'
    document.body.appendChild(probe)
    const color = getComputedStyle(probe).color
    probe.remove()
    return color
  })
  await page.getByRole('button', { name: '强调蓝' }).click()
  await page.waitForTimeout(250)
  const iconAccentPreview = await iconStage.evaluate((el) => getComputedStyle(el).color)
  check(
    'Icon 详情弹窗可改色预览',
    iconDefaultColor !== iconAccentPreview &&
      iconAccentPreview === iconAccentColor &&
      (await page.getByRole('button', { name: '强调蓝' }).getAttribute('aria-pressed')) === 'true',
    `默认 ${iconDefaultColor} → 强调 ${iconAccentPreview}`,
  )
  const accentHex = `#${(iconAccentColor.match(/\d+/g) ?? [])
    .slice(0, 3)
    .map((value) => Number(value).toString(16).padStart(2, '0'))
    .join('')}`
  await page.getByRole('button', { name: '复制 SVG' }).click()
  await page.waitForTimeout(300)
  const iconCopiedSvg = await page.evaluate(() => navigator.clipboard.readText())
  check(
    'Icon 详情弹窗一键复制 SVG',
    iconCopiedSvg.startsWith('<svg xmlns="http://www.w3.org/2000/svg"') &&
      iconCopiedSvg.includes('viewBox="0 0 24 24"') &&
      iconCopiedSvg.includes(`stroke="${accentHex}"`) &&
      iconCopiedSvg.includes('<path') &&
      !iconCopiedSvg.includes('data-v-') &&
      !iconCopiedSvg.includes('class='),
    iconCopiedSvg.slice(0, 190),
  )
  check(
    'Icon 复制 SVG 后给出提示',
    (await page.locator('.k-toast').last().innerText()).includes('已复制 a-arrow-down 的 SVG'),
  )
  await page.locator('.icon-swatch__input').evaluate((el) => {
    el.value = '#ff00aa'
    el.dispatchEvent(new Event('input', { bubbles: true }))
  })
  await page.waitForTimeout(250)
  const iconCustomPreview = await iconStage.evaluate((el) => getComputedStyle(el).color)
  await page.getByRole('button', { name: '复制 SVG' }).click()
  await page.waitForTimeout(300)
  const iconCustomSvg = await page.evaluate(() => navigator.clipboard.readText())
  check(
    'Icon 详情弹窗支持自定义颜色',
    iconCustomPreview === 'rgb(255, 0, 170)' &&
      iconCustomSvg.includes('stroke="#ff00aa"') &&
      (await page.locator('.icon-swatch--custom').getAttribute('class'))?.includes('is-active'),
    `预览 ${iconCustomPreview}，SVG 描边 #ff00aa`,
  )
  await page.keyboard.press('Escape')
  await page.waitForTimeout(300)
  check(
    'Icon 详情弹窗 Esc 关闭并还原焦点',
    (await page.locator('.k-modal__panel').count()) === 0 &&
      (await page.evaluate(() => document.activeElement?.getAttribute('aria-label'))) ===
        '查看 a-arrow-down 图标详情',
  )

  // 10. 图表文档页
  await page.goto(`${BASE}/?page=linechart&theme=light`, { waitUntil: 'networkidle' })
  check('LineChart 独立页面', (await title()) === 'LineChart 折线图')
  const lineBox = await page.locator('.k-line-chart__svg').boundingBox()
  if (lineBox) await page.mouse.move(lineBox.x + lineBox.width * 0.6, lineBox.y + lineBox.height * 0.5)
  await page.locator('.k-line-chart__tip').waitFor({ state: 'visible' })
  check('折线图悬停显示数值', (await page.locator('.k-line-chart__tip').innerText()).includes('分钟'))
  await page.screenshot({ path: `${OUT}/verify-charts-light.png` })
  await page.getByRole('tab', { name: '近 30 天' }).click()
  check(
    '切换时间范围更新折线图',
    ((await page.locator('.k-line-chart__svg').getAttribute('aria-label')) ?? '').includes('共 12 个数据点'),
  )

  await page.goto(`${BASE}/?page=barchart&theme=light`, { waitUntil: 'networkidle' })
  const barBox = await page.locator('.k-bar-chart__svg').boundingBox()
  if (barBox) await page.mouse.move(barBox.x + barBox.width * 0.5, barBox.y + barBox.height * 0.6)
  await page.locator('.k-bar-chart__tip').waitFor({ state: 'visible' })
  check('柱状图悬停显示数值', (await page.locator('.k-bar-chart__tip').innerText()).length > 0)

  await page.goto(`${BASE}/?page=donutchart&theme=light`, { waitUntil: 'networkidle' })
  check('环形图图例有 4 项', (await page.locator('.k-donut-chart__legend-item').count()) === 4)
  await page.locator('.k-donut-chart__legend-item').nth(1).hover()
  check('环形图图例悬停高亮', (await page.locator('.k-donut-chart__legend-item.is-active').count()) === 1)

  await page.goto(`${BASE}/?page=sparkline&theme=light`, { waitUntil: 'networkidle' })
  check('Sparkline 示例渲染 3 条', (await page.locator('.k-sparkline__svg').count()) === 3)

  // 11. 旧深链回退首页
  await page.goto(`${BASE}/?page=chat&theme=light`, { waitUntil: 'networkidle' })
  check('旧会话深链回退首页', (await title()) === '首页')
  check('侧栏不再包含会话预览', (await page.locator('.k-sidebar').getByRole('button', { name: '会话预览' }).count()) === 0)
  await page.goto(`${BASE}/?page=controls&theme=light`, { waitUntil: 'networkidle' })
  check('旧聚合页深链回退首页', (await title()) === '首页')

  // 12. 响应式：<1024 自动收起到 rail
  await page.goto(`${BASE}/?page=linechart&theme=light`, { waitUntil: 'networkidle' })
  await page.setViewportSize({ width: 900, height: 900 })
  await page.waitForTimeout(250)
  check('900px 时侧栏收起到 rail', (await page.locator('.k-sidebar').getAttribute('class'))?.includes('is-rail'))

  // 13. 响应式：<768 变抽屉
  await page.setViewportSize({ width: 700, height: 900 })
  await page.waitForTimeout(250)
  check('700px 时侧栏变抽屉', await page.locator('.k-frame__drawer').isVisible())
  check('抽屉带遮罩', await page.locator('.k-frame__mask').isVisible())
  await page.screenshot({ path: `${OUT}/verify-drawer.png` })
  await page.locator('.k-frame__mask').click({ position: { x: 600, y: 400 } })
  await page.waitForTimeout(400)
  check('点击遮罩关闭抽屉', (await page.locator('.k-frame__drawer').count()) === 0)

  check('无控制台错误', errors.length === 0, errors.join(' | '))
} finally {
  await browser.close()
}

const failed = results.filter((item) => !item.ok)
console.log(`\n${results.length - failed.length}/${results.length} 项通过`)
if (failed.length) process.exitCode = 1
