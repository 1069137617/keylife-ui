import type { Component } from 'vue'
import type { IconName } from '@/components/base'
import AlertDemo from '@/playground/demos/AlertDemo.vue'
import AppFrameDemo from '@/playground/demos/AppFrameDemo.vue'
import AvatarDemo from '@/playground/demos/AvatarDemo.vue'
import BadgeDemo from '@/playground/demos/BadgeDemo.vue'
import BarChartDemo from '@/playground/demos/BarChartDemo.vue'
import ButtonDemo from '@/playground/demos/ButtonDemo.vue'
import CardDemo from '@/playground/demos/CardDemo.vue'
import CheckboxDemo from '@/playground/demos/CheckboxDemo.vue'
import CodeBlockDemo from '@/playground/demos/CodeBlockDemo.vue'
import DatePickerDemo from '@/playground/demos/DatePickerDemo.vue'
import DividerDemo from '@/playground/demos/DividerDemo.vue'
import DonutChartDemo from '@/playground/demos/DonutChartDemo.vue'
import EmptyDemo from '@/playground/demos/EmptyDemo.vue'
import IconDemo from '@/playground/demos/IconDemo.vue'
import ImagePreviewDemo from '@/playground/demos/ImagePreviewDemo.vue'
import InputDemo from '@/playground/demos/InputDemo.vue'
import LineChartDemo from '@/playground/demos/LineChartDemo.vue'
import MarkdownDemo from '@/playground/demos/MarkdownDemo.vue'
import MenuDemo from '@/playground/demos/MenuDemo.vue'
import ModalDemo from '@/playground/demos/ModalDemo.vue'
import NumberInputDemo from '@/playground/demos/NumberInputDemo.vue'
import OtpDemo from '@/playground/demos/OtpDemo.vue'
import PreloadDemo from '@/playground/demos/PreloadDemo.vue'
import ProgressDemo from '@/playground/demos/ProgressDemo.vue'
import QrCodeDemo from '@/playground/demos/QrCodeDemo.vue'
import RadioDemo from '@/playground/demos/RadioDemo.vue'
import RichTextDemo from '@/playground/demos/RichTextDemo.vue'
import SegmentDemo from '@/playground/demos/SegmentDemo.vue'
import SelectDemo from '@/playground/demos/SelectDemo.vue'
import SidebarDemo from '@/playground/demos/SidebarDemo.vue'
import SidebarItemDemo from '@/playground/demos/SidebarItemDemo.vue'
import SliderDemo from '@/playground/demos/SliderDemo.vue'
import SparklineDemo from '@/playground/demos/SparklineDemo.vue'
import StateDotDemo from '@/playground/demos/StateDotDemo.vue'
import SwitchDemo from '@/playground/demos/SwitchDemo.vue'
import TabsDemo from '@/playground/demos/TabsDemo.vue'
import TagDemo from '@/playground/demos/TagDemo.vue'
import TextareaDemo from '@/playground/demos/TextareaDemo.vue'
import ToastDemo from '@/playground/demos/ToastDemo.vue'
import TooltipDemo from '@/playground/demos/TooltipDemo.vue'

export type DocGroupId = 'base' | 'layout' | 'charts'

export interface DocProp {
  name: string
  type: string
  default?: string
  description: string
}

export interface DocEvent {
  name: string
  payload?: string
  description: string
}

export interface DocSlot {
  name: string
  description: string
}

export interface DocMethod {
  name: string
  description: string
}

export interface ComponentDoc {
  id: string
  /** 侧栏与页面标题，例如「Button 按钮」 */
  name: string
  /** 英文组件名 */
  title: string
  /** 中文别名 */
  subtitle: string
  group: DocGroupId
  icon: IconName
  description: string
  demo: Component
  usage: string
  props?: DocProp[]
  events?: DocEvent[]
  slots?: DocSlot[]
  methods?: DocMethod[]
  notes?: string[]
}

export const DOC_GROUPS: { id: DocGroupId; label: string }[] = [
  { id: 'base', label: '基础组件' },
  { id: 'layout', label: '布局组件' },
  { id: 'charts', label: '图表组件' },
]

export const DOCS: ComponentDoc[] = [
  {
    id: 'card',
    name: 'Card 卡片',
    title: 'Card',
    subtitle: '卡片',
    group: 'base',
    icon: 'layers',
    description:
      '内容容器：封面、标题区、正文与底部操作区一应俱全，可嵌套、可分段，也可开关描边与悬停反馈。',
    demo: CardDemo,
    usage: `<script setup lang="ts">
import { KButton, KCard, KTag } from '@/components/base'
</script>

<template>
  <KCard title="发布新版本" description="修改会立即生效，可随时回滚。" closable>
    <template #extra>
      <KTag tone="accent" size="md">新</KTag>
    </template>
    <p>卡片正文。</p>
    <template #footer>
      <KButton variant="ghost" size="sm">取消</KButton>
      <KButton variant="primary" size="sm">发布</KButton>
    </template>
  </KCard>
</template>`,
    props: [
      { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: '尺寸档位：内边距 12 / 16 / 24px' },
      { name: 'bordered', type: 'boolean', default: 'true', description: '是否显示发丝描边' },
      { name: 'hoverable', type: 'boolean', default: 'false', description: '悬停时切换底色（仅支持悬停的设备生效）' },
      { name: 'embedded', type: 'boolean', default: 'false', description: '嵌套卡片：改用半透明底并去掉描边' },
      { name: 'segmented', type: 'boolean', default: 'false', description: '标题区、正文与操作区之间加发丝分隔线' },
      { name: 'closable', type: 'boolean', default: 'false', description: '显示右上角关闭按钮' },
      { name: 'title', type: 'string', default: "''", description: '标题文字' },
      { name: 'description', type: 'string', default: "''", description: '标题下方的说明文字' },
    ],
    events: [{ name: 'close', description: '点击右上角关闭按钮时触发' }],
    slots: [
      { name: 'cover', description: '封面区，贴顶铺满，圆角由卡片统一裁剪' },
      { name: 'header', description: '自定义标题区，替换默认的标题与描述结构' },
      { name: 'extra', description: '标题行右侧的附加内容' },
      { name: 'default', description: '卡片正文' },
      { name: 'footer', description: '底部操作区，按钮右对齐' },
    ],
    notes: [
      '卡片用细描边和略深一档的底色定界，圆角与字号跟随全局设置。',
      '悬停只换底色，不位移不加阴影；它只是视觉反馈，不代表整张卡片可点击。',
      '有标题时会按分组朗读标题；关闭按钮始终可以获得键盘焦点。',
      '嵌套卡片改用半透明底并去掉描边；开启分段后在各区块之间加通栏细分隔线。',
    ],
  },
  {
    id: 'button',
    name: 'Button 按钮',
    title: 'Button',
    subtitle: '按钮',
    group: 'base',
    icon: 'pointer',
    description: '触发操作的基础控件。主按钮使用深色实底，强调色只用于链接、焦点与状态反馈。',
    demo: ButtonDemo,
    usage: `<script setup lang="ts">
import { KButton, KIcon } from '@/components/base'
</script>

<template>
  <KButton variant="primary">保存</KButton>
  <KButton variant="outline" size="sm">取消</KButton>
  <KButton variant="primary" loading>提交中</KButton>
  <KButton variant="primary">
    <template #leading><KIcon name="plus" :size="16" /></template>
    新建
  </KButton>
</template>`,
    props: [
      { name: 'variant', type: "'primary' | 'ghost' | 'outline' | 'toolbar' | 'danger'", default: "'ghost'", description: '视觉变体' },
      { name: 'size', type: "'md' | 'sm'", default: "'md'", description: '高度 36px / 28px' },
      { name: 'disabled', type: 'boolean', default: 'false', description: '禁用，不响应交互' },
      { name: 'loading', type: 'boolean', default: 'false', description: '显示旋转弧并禁用点击' },
      { name: 'type', type: "'button' | 'submit' | 'reset'", default: "'button'", description: '原生 button 类型' },
      { name: 'block', type: 'boolean', default: 'false', description: '占满整行宽度' },
    ],
    events: [{ name: 'click', payload: 'MouseEvent', description: '点击按钮时触发' }],
    slots: [
      { name: 'default', description: '按钮文案' },
      { name: 'leading', description: '文案前的图标' },
      { name: 'trailing', description: '文案后的图标' },
    ],
    notes: [
      '主按钮使用深色实底，蓝色只用于链接、焦点和状态反馈。',
      '描边按钮用 0.5px 细线勾勒边界，不占用额外布局空间。',
      '禁用与加载状态都会降低透明度，并且不响应悬停与按压。',
    ],
  },
  {
    id: 'input',
    name: 'Input 输入框',
    title: 'Input',
    subtitle: '输入框',
    group: 'base',
    icon: 'text-input',
    description: '单行输入框，带常驻标签、占位提示与错误反馈，交互状态清晰可辨。',
    demo: InputDemo,
    usage: `<script setup lang="ts">
import { ref } from 'vue'
import { KInput } from '@/components/base'

const name = ref('')
</script>

<template>
  <KInput
    v-model="name"
    label="显示名称"
    placeholder="请输入名称"
    hint="将显示在个人资料中"
    clearable
  />
  <KInput v-model="name" label="邮箱" :invalid="true" error="邮箱格式不正确" />
</template>`,
    props: [
      { name: 'modelValue', type: 'string', default: "''", description: '输入值，支持 v-model' },
      { name: 'label', type: 'string', default: "''", description: '常驻字段标签' },
      { name: 'placeholder', type: 'string', default: "''", description: '占位提示，不能替代 label' },
      { name: 'hint', type: 'string', default: "''", description: '辅助说明' },
      { name: 'error', type: 'string', default: "''", description: '错误信息，存在时进入错误态' },
      { name: 'invalid', type: 'boolean', default: 'false', description: '仅标红边框、不显示文案' },
      { name: 'disabled', type: 'boolean', default: 'false', description: '禁用输入' },
      { name: 'clearable', type: 'boolean', default: 'false', description: '有内容时显示清空按钮' },
      { name: 'type', type: 'string', default: "'text'", description: '原生 input 类型' },
    ],
    events: [{ name: 'update:modelValue', payload: 'string', description: '输入变化时触发' }],
    notes: [
      '标签常驻显示，不依赖占位文字说明字段含义。',
      '占位文字使用次级文字色并保持完全不透明，明暗主题下都清晰可读。',
      '错误状态会标记输入框无效，并通过读屏播报错误信息，不只写在占位文字里。',
    ],
  },
  {
    id: 'otp',
    name: 'OtpInput 验证码输入框',
    title: 'OtpInput',
    subtitle: '验证码输入框',
    group: 'base',
    icon: 'keyboard',
    description: '分段式验证码输入框：默认 6 个框，可按需增加位数；可选择隐藏或显示已输入内容，支持整段粘贴与完成回调。',
    demo: OtpDemo,
    usage: `<script setup lang="ts">
import { ref } from 'vue'
import { KOtpInput } from '@/components/base'

const code = ref('')
const masked = ref(true)

function onComplete(value: string) {
  console.log('验证码填满：', value)
}
</script>

<template>
  <KOtpInput v-model="code" :length="6" :masked="masked" @complete="onComplete" />
  <KOtpInput v-model="code" :length="8" :masked="false" />
</template>`,
    props: [
      { name: 'modelValue', type: 'string', default: "''", description: '验证码值，支持 v-model（仅保留数字）' },
      { name: 'length', type: 'number', default: '6', description: '位数 / 框数，范围 1–12，可按需增加' },
      { name: 'masked', type: 'boolean', default: 'false', description: '是否隐藏已输入内容（显示为圆点）' },
      { name: 'showToggle', type: 'boolean', default: 'true', description: 'masked 模式下是否显示显示 / 隐藏切换按钮' },
      { name: 'disabled', type: 'boolean', default: 'false', description: '禁用输入' },
      { name: 'invalid', type: 'boolean', default: 'false', description: '错误态描边' },
      { name: 'ariaLabel', type: 'string', default: "'验证码'", description: '输入框的无障碍名称' },
    ],
    events: [
      { name: 'update:modelValue', payload: 'string', description: '输入变化时触发，仅包含数字' },
      { name: 'complete', payload: 'value: string', description: '填满全部位数时触发' },
    ],
    notes: [
      '默认 6 位，可按 1–12 位调整；位数变化时输入框自动等分宽度，窄屏同步收窄间距。',
      '内部使用单个隐藏输入框，支持整段粘贴与系统一次性验证码填充。',
      '隐藏模式下以圆点显示，可用眼睛按钮临时查看；点击任意一格即可继续输入。',
      '提供 focus() 与 clear() 方法；减弱动效模式下关闭光标闪烁与过渡。',
    ],
  },
  {
    id: 'qrcode',
    name: 'QrCode 二维码',
    title: 'QrCode',
    subtitle: '二维码',
    group: 'base',
    icon: 'qr',
    description: '原生二维码组件：输入任意文本即可实时编码为 SVG 二维码，自动选择最小版本，支持四档纠错等级、自定义尺寸与静区，并可导出 SVG。',
    demo: QrCodeDemo,
    usage: `<script setup lang="ts">
import { ref } from 'vue'
import { KQrCode } from '@/components/base'

const url = ref('https://keylife.example/docs')
</script>

<template>
  <!-- 默认 M 级纠错、160px、静区 4 个模块 -->
  <KQrCode :value="url" :size="160" level="M" label="扫码访问文档" />

  <!-- 高纠错等级，适合印刷或可能被遮挡的场景 -->
  <KQrCode :value="url" :size="200" level="H" :margin="4" />
</template>`,
    props: [
      { name: 'value', type: 'string', description: '要编码的内容（UTF-8 文本，支持中文）' },
      { name: 'size', type: 'number', default: '160', description: '渲染尺寸（像素，正方形）' },
      {
        name: 'level',
        type: "'L' | 'M' | 'Q' | 'H'",
        default: "'M'",
        description: '纠错等级：L 约 7%、M 约 15%、Q 约 25%、H 约 30% 可恢复',
      },
      { name: 'margin', type: 'number', default: '4', description: '静区宽度（模块数）' },
      { name: 'label', type: 'string', default: "'二维码'", description: '无障碍名称' },
    ],
    notes: [
      '纯前端原生编码，支持字节模式与 L / M / Q / H 四档纠错，不依赖第三方库。',
      '自动选择能容纳内容的最小版本（1–10）；超出容量时显示错误提示，不渲染无法识别的二维码。',
      '始终保持深码浅底，明暗主题下都不反转，确保扫描识别率。',
      '支持自定义尺寸与静区；提供 svgString() 与 download()，可导出独立使用的 SVG。',
    ],
  },
  {
    id: 'switch',
    name: 'Switch 开关',
    title: 'Switch',
    subtitle: '开关',
    group: 'base',
    icon: 'toggle',
    description: '二元状态切换。胶囊形轨道搭配圆形滑块，开启态使用深色实底。',
    demo: SwitchDemo,
    usage: `<script setup lang="ts">
import { ref } from 'vue'
import { KSwitch } from '@/components/base'

const enabled = ref(true)
</script>

<template>
  <KSwitch v-model="enabled" label="启用通知" description="有新消息时提醒我" />
  <KSwitch :model-value="false" label="禁用开关" disabled />
</template>`,
    props: [
      { name: 'modelValue', type: 'boolean', default: 'false', description: '开启状态，支持 v-model' },
      { name: 'label', type: 'string', default: "''", description: '主标签，同时作为 aria-label' },
      { name: 'description', type: 'string', default: "''", description: '次级说明' },
      { name: 'disabled', type: 'boolean', default: 'false', description: '禁用，整体透明度 0.5' },
    ],
    events: [{ name: 'update:modelValue', payload: 'boolean', description: '切换时触发' }],
    notes: [
      '胶囊形轨道搭配圆形滑块，状态切换使用短时过渡。',
      '开启态为深色轨道，关闭态为中性轨道；滑块颜色略亮于轨道，保持清晰。',
      '支持键盘切换，焦点环始终清晰可见。',
    ],
  },
  {
    id: 'checkbox',
    name: 'Checkbox 复选框',
    title: 'Checkbox',
    subtitle: '复选框',
    group: 'base',
    icon: 'square-check',
    description: '基于原生 input 的复选框，保留系统可访问性，整行标签均可点击；方框在按下与勾选时收缩回弹。',
    demo: CheckboxDemo,
    usage: `<script setup lang="ts">
import { ref } from 'vue'
import { KCheckbox } from '@/components/base'

const agree = ref(true)
</script>

<template>
  <KCheckbox v-model="agree" label="记住我的选择" description="下次打开时自动恢复" />
  <KCheckbox :model-value="false" label="禁用复选" disabled />
</template>`,
    props: [
      { name: 'modelValue', type: 'boolean', default: 'false', description: '选中状态，支持 v-model' },
      { name: 'label', type: 'string', default: "''", description: '主标签' },
      { name: 'description', type: 'string', default: "''", description: '次级说明' },
      { name: 'disabled', type: 'boolean', default: 'false', description: '禁用' },
    ],
    events: [{ name: 'update:modelValue', payload: 'boolean', description: '勾选变化时触发' }],
    notes: [
      '基于原生复选框，整行标签均可点击，并保留完整的键盘与读屏行为。',
      '选中态为深色填充搭配反色对勾，状态变化不改变圆角。',
      '按下时只收缩方框本体；勾选或取消时方框弹性回弹，标签文字保持不动。',
      '减弱动效模式下关闭缩放与回弹动画。',
    ],
  },
  {
    id: 'radio',
    name: 'RadioGroup 单选框',
    title: 'RadioGroup',
    subtitle: '单选框',
    group: 'base',
    icon: 'circle-dot',
    description: '一组互斥的单选项，支持说明文字、整组或单项禁用，可横向或纵向排列。',
    demo: RadioDemo,
    usage: `<script setup lang="ts">
import { ref } from 'vue'
import { KRadioGroup } from '@/components/base'
import type { KRadioOption } from '@/components/base'

const plans: KRadioOption[] = [
  { label: '普通', value: 'normal', description: '工作日 24 小时内处理' },
  { label: '加急', value: 'urgent', description: '4 小时内响应' },
]

const priority = ref('normal')
</script>

<template>
  <KRadioGroup v-model="priority" :options="plans" label="工单处理方式" />
</template>`,
    props: [
      { name: 'modelValue', type: 'string', default: "''", description: '当前选中项的 value，支持 v-model' },
      {
        name: 'options',
        type: 'KRadioOption[]',
        description: '选项数据：label、value、description、disabled',
      },
      { name: 'label', type: 'string', default: "''", description: '组标题，同时作为单选组的无障碍名称' },
      {
        name: 'direction',
        type: "'horizontal' | 'vertical'",
        default: "'horizontal'",
        description: '排列方向：横向自动换行 / 纵向逐行排列',
      },
      { name: 'disabled', type: 'boolean', default: 'false', description: '整组禁用' },
      { name: 'name', type: 'string', default: "''", description: '原生分组名；不传时自动生成' },
    ],
    events: [{ name: 'update:modelValue', payload: 'string', description: '选中项变化时触发' }],
    notes: [
      '每组只有一个选项处于选中状态，整行文字都可以点击。',
      '每个选项可带一行说明，整组或单个选项都能禁用。',
      '选中圆点以强调色标记，方向键可在可用选项间切换。',
      '横向排列时自动换行，纵向适合选项较多或带说明的表单。',
    ],
  },
  {
    id: 'slider',
    name: 'Slider 滑块',
    title: 'Slider',
    subtitle: '滑块',
    group: 'base',
    icon: 'sliders-horizontal',
    description: '在固定区间内拖动取值，可设置步长与单位后缀，支持键盘微调与禁用状态。',
    demo: SliderDemo,
    usage: `<script setup lang="ts">
import { ref } from 'vue'
import { KSlider } from '@/components/base'

const volume = ref(60)
</script>

<template>
  <KSlider v-model="volume" label="提示音量" suffix="%" />
  <KSlider v-model="volume" label="告警阈值" :min="0" :max="200" :step="5" />
</template>`,
    props: [
      { name: 'modelValue', type: 'number', default: '0', description: '当前数值，支持 v-model' },
      { name: 'min', type: 'number', default: '0', description: '区间下限' },
      { name: 'max', type: 'number', default: '100', description: '区间上限' },
      { name: 'step', type: 'number', default: '1', description: '每次调整的步长' },
      { name: 'label', type: 'string', default: "''", description: '滑块上方的标题，同时作为无障碍名称' },
      { name: 'showValue', type: 'boolean', default: 'true', description: '是否在右上角显示当前值' },
      { name: 'suffix', type: 'string', default: "''", description: '紧跟在数值后的单位后缀，如 %' },
      { name: 'disabled', type: 'boolean', default: 'false', description: '禁用' },
    ],
    events: [{ name: 'update:modelValue', payload: 'number', description: '拖动或用键盘调整时触发' }],
    notes: [
      '已填充的一段使用强调色，滑块手柄为浅色圆点，明暗主题下都清晰可见。',
      '拖动以外也可用方向键微调，Home 与 End 直接跳到区间两端。',
      '右上角实时显示当前值与后缀单位，拖动时同步更新。',
      '禁用时降低标题的可见度，并退出指针与键盘操作。',
    ],
  },
  {
    id: 'numberinput',
    name: 'NumberInput 数字输入框',
    title: 'NumberInput',
    subtitle: '数字输入框',
    group: 'base',
    icon: 'hash',
    description: '带步进按钮的数字输入框，可设定范围与步长，键入越界或无法识别的内容时自动收敛。',
    demo: NumberInputDemo,
    usage: `<script setup lang="ts">
import { ref } from 'vue'
import { KNumberInput } from '@/components/base'

const seats = ref(2)
</script>

<template>
  <KNumberInput v-model="seats" label="席位数量" :min="1" :max="20" />
  <KNumberInput v-model="seats" label="自动保存间隔" :min="0.5" :max="10" :step="0.5" />
</template>`,
    props: [
      { name: 'modelValue', type: 'number', default: '0', description: '当前数值，支持 v-model' },
      { name: 'min', type: 'number', description: '允许的最小值；不传时不设下限' },
      { name: 'max', type: 'number', description: '允许的最大值；不传时不设上限' },
      { name: 'step', type: 'number', default: '1', description: '每次增减的步长，其小数位数决定结算精度' },
      { name: 'label', type: 'string', default: "''", description: '常驻字段标签' },
      { name: 'placeholder', type: 'string', default: "''", description: '占位提示' },
      { name: 'hint', type: 'string', default: "''", description: '辅助说明' },
      { name: 'error', type: 'string', default: "''", description: '错误信息，存在时进入错误态' },
      { name: 'invalid', type: 'boolean', default: 'false', description: '仅标红边框、不显示文案' },
      { name: 'disabled', type: 'boolean', default: 'false', description: '禁用输入与两侧按钮' },
      { name: 'id', type: 'string', default: "''", description: '与标签关联的输入框 id；不传时自动生成' },
    ],
    events: [
      { name: 'update:modelValue', payload: 'number', description: '结算后数值变化时触发' },
      { name: 'focus', payload: 'FocusEvent', description: '输入框获得焦点时触发' },
      { name: 'blur', payload: 'FocusEvent', description: '输入框失去焦点并结算后触发' },
    ],
    notes: [
      '两侧按钮每次按步长增减，达到上下限后对应按钮禁用。',
      '也可以直接键入数字，↑ ↓ 键按步长调整。',
      '失去焦点或按回车时结算：越界值收敛到边界，无法识别的内容恢复为原值。',
      '存在错误提示时边框转为警示色，并通过读屏播报。',
    ],
  },
  {
    id: 'textarea',
    name: 'Textarea 多行输入框',
    title: 'Textarea',
    subtitle: '多行输入框',
    group: 'base',
    icon: 'text-cursor-input',
    description: '多行文本输入，支持字数统计、上限控制与随内容自动增高，也可设为只读或禁用。',
    demo: TextareaDemo,
    usage: `<script setup lang="ts">
import { ref } from 'vue'
import { KTextarea } from '@/components/base'

const detail = ref('')
</script>

<template>
  <KTextarea
    v-model="detail"
    label="需求描述"
    hint="会补充在任务详情页中"
    :rows="4"
    :maxlength="200"
    show-count
    auto-resize
  />
</template>`,
    props: [
      { name: 'modelValue', type: 'string', default: "''", description: '输入文本，支持 v-model' },
      { name: 'label', type: 'string', default: "''", description: '常驻字段标签' },
      { name: 'placeholder', type: 'string', default: "''", description: '占位提示' },
      { name: 'hint', type: 'string', default: "''", description: '辅助说明' },
      { name: 'error', type: 'string', default: "''", description: '错误信息，存在时进入错误态' },
      { name: 'invalid', type: 'boolean', default: 'false', description: '仅标红边框、不显示文案' },
      { name: 'disabled', type: 'boolean', default: 'false', description: '禁用输入' },
      { name: 'readonly', type: 'boolean', default: 'false', description: '只读，仍可选中复制文字' },
      { name: 'rows', type: 'number', default: '3', description: '初始可见行数' },
      { name: 'maxlength', type: 'number', description: '最大字符数；不传时不限制' },
      { name: 'showCount', type: 'boolean', default: 'false', description: '在右下角显示字数统计' },
      { name: 'autoResize', type: 'boolean', default: 'false', description: '随内容自动增高，不出现内部滚动条' },
      { name: 'id', type: 'string', default: "''", description: '与标签关联的输入框 id；不传时自动生成' },
    ],
    events: [{ name: 'update:modelValue', payload: 'string', description: '输入变化时触发' }],
    notes: [
      '默认显示三行，可调整初始行数，右下角仍可手工拖拽高度。',
      '开启字数统计后实时显示已输入字数，设置上限时同时显示上限值。',
      '开启自动增高后输入框随内容撑开，适合评论与描述类长文本。',
      '错误信息显示在输入框下方，同时标记无效状态供读屏识别。',
    ],
  },
  {
    id: 'datepicker',
    name: 'DatePicker 日期选择器',
    title: 'DatePicker',
    subtitle: '日期选择器',
    group: 'base',
    icon: 'calendar',
    description: '按天选择日期，支持上月下月翻页、今天与清空，可限定可选范围；值为 YYYY-MM-DD 格式的字符串。',
    demo: DatePickerDemo,
    usage: `<script setup lang="ts">
import { ref } from 'vue'
import { KDatePicker } from '@/components/base'

const date = ref('')
</script>

<template>
  <KDatePicker v-model="date" label="上线日期" min="2027-01-01" max="2027-12-31" />
</template>`,
    props: [
      {
        name: 'modelValue',
        type: 'string',
        default: "''",
        description: '日期字符串 YYYY-MM-DD；空串表示未选择，支持 v-model',
      },
      { name: 'label', type: 'string', default: "''", description: '字段标签，同时作为日历弹层的无障碍名称' },
      { name: 'placeholder', type: 'string', default: "'请选择日期'", description: '未选择时的占位提示' },
      { name: 'min', type: 'string', default: "''", description: '最早可选日期（YYYY-MM-DD）' },
      { name: 'max', type: 'string', default: "''", description: '最晚可选日期（YYYY-MM-DD）' },
      { name: 'clearable', type: 'boolean', default: 'true', description: '有值时显示清空按钮' },
      { name: 'disabled', type: 'boolean', default: 'false', description: '禁用，不展开日历' },
      { name: 'invalid', type: 'boolean', default: 'false', description: '仅标红边框、不显示文案' },
      { name: 'error', type: 'string', default: "''", description: '错误信息，存在时进入错误态' },
      { name: 'hint', type: 'string', default: "''", description: '辅助说明' },
      { name: 'id', type: 'string', default: "''", description: '与标签关联的触发器 id；不传时自动生成' },
    ],
    events: [
      { name: 'update:modelValue', payload: 'string', description: '选定日期、清空或点「今天」后触发' },
    ],
    notes: [
      '点击输入框展开月历，可在当前月前后翻页，周一为一周的开始。',
      '选定日期后立即回填并收起；选中项以深色填充标出，今天的数字用强调色显示。',
      '设置最早与最晚日期后，范围外的日期格不可点击；今天不在范围内时对应按钮同样禁用。',
      '方向键可在日期格间移动焦点，Esc 收起日历并把焦点还给输入框。',
    ],
  },
  {
    id: 'tag',
    name: 'Tag 标签',
    title: 'Tag',
    subtitle: '标签',
    group: 'base',
    icon: 'tag',
    description: '只读状态标签，提供六种语义色调，用于列表与卡片中的轻量状态标记。',
    demo: TagDemo,
    usage: `<script setup lang="ts">
import { KTag } from '@/components/base'
</script>

<template>
  <KTag tone="neutral">默认</KTag>
  <KTag tone="accent">进行中</KTag>
  <KTag tone="success">已完成</KTag>
  <KTag tone="warn">待确认</KTag>
  <KTag tone="danger">失败</KTag>
  <KTag tone="done" size="md">已归档</KTag>
</template>`,
    props: [
      { name: 'tone', type: "'neutral' | 'accent' | 'success' | 'warn' | 'danger' | 'done'", default: "'neutral'", description: '语义色调' },
      { name: 'size', type: "'sm' | 'md'", default: "'sm'", description: '高度 18px / 22px' },
    ],
    slots: [{ name: 'default', description: '标签内容' }],
    notes: [
      '只读的状态标签，不承担点击操作；需要交互时请使用按钮。',
      '提供六种语义色调，统一为完整胶囊形，适用于列表与卡片中的轻量标记。',
    ],
  },
  {
    id: 'segment',
    name: 'Segment 分段控件',
    title: 'Segment',
    subtitle: '分段控件',
    group: 'base',
    icon: 'columns',
    description: '互斥选项的紧凑切换控件：选中指示块在选项之间平滑滑动，表面色与细描边突出当前选项。',
    demo: SegmentDemo,
    usage: `<script setup lang="ts">
import { ref } from 'vue'
import { KSegment, type KSegmentOption } from '@/components/base'

const size = ref('md')
const options: KSegmentOption[] = [
  { label: '紧凑', value: 'sm' },
  { label: '标准', value: 'md' },
  { label: '宽松', value: 'lg' },
]
</script>

<template>
  <KSegment v-model="size" :options="options" aria-label="控件尺寸" />
  <KSegment v-model="size" :options="options" size="sm" aria-label="小号分段" />
</template>`,
    props: [
      { name: 'modelValue', type: 'string', default: "''", description: '当前选中值，支持 v-model' },
      { name: 'options', type: 'KSegmentOption[]', description: '{ label, value, disabled? } 列表' },
      { name: 'size', type: "'md' | 'sm'", default: "'md'", description: '外高 42px / 34px' },
      { name: 'ariaLabel', type: 'string', default: "'分段选择'", description: 'tablist 的无障碍名称' },
    ],
    events: [{ name: 'update:modelValue', payload: 'string', description: '切换选项时触发' }],
    notes: [
      '选项互斥切换，选中指示块在选项之间左右滑动，宽度随文字长短平滑变化。',
      '使用标签页语义并向读屏播报当前选中项，支持键盘切换。',
      '字号缩放、选项变化或容器尺寸变化后，指示块会自动重新对齐。',
      '按下时轻微收缩后回弹；减弱动效模式下关闭滑动动画。',
    ],
  },
  {
    id: 'menu',
    name: 'Menu 菜单',
    title: 'Menu',
    subtitle: '菜单',
    group: 'base',
    icon: 'list',
    description: '浮层菜单：半透明背景搭配柔和模糊、细描边与轻微投影，支持键盘方向键与 Esc 关闭。',
    demo: MenuDemo,
    usage: `<script setup lang="ts">
import { ref } from 'vue'
import { KButton, KMenu, KMenuItem } from '@/components/base'

const anchor = ref<HTMLElement | null>(null)
const open = ref(false)
</script>

<template>
  <span ref="anchor">
    <KButton :aria-expanded="open" aria-haspopup="menu" @click="open = !open">
      打开菜单
    </KButton>
  </span>

  <KMenu :open="open" :anchor="anchor" label="示例菜单" @close="open = false">
    <KMenuItem icon="copy" shortcut="Ctrl+C" @select="open = false">复制</KMenuItem>
    <KMenuItem icon="trash" danger @select="open = false">删除</KMenuItem>
  </KMenu>
</template>`,
    props: [
      { name: 'open', type: 'boolean', description: '是否显示菜单' },
      { name: 'anchor', type: 'HTMLElement | null', description: '定位锚点元素' },
      { name: 'minWidth', type: 'number', default: '160', description: '最小宽度（px）' },
      { name: 'label', type: 'string', default: "'菜单'", description: 'role="menu" 的无障碍名称' },
      { name: 'placement', type: "'bottom-start' | 'bottom-end' | 'top-start' | 'top-end'", default: "'bottom-start'", description: '首选展开方向，空间不足时翻转' },
    ],
    events: [{ name: 'close', description: '点击外部、滚动、窗口缩放或按 Esc 时触发' }],
    slots: [{ name: 'default', description: '放置 KMenuItem' }],
    notes: [
      '点击触发按钮打开浮层，菜单跟随锚点元素定位。',
      '打开后焦点进入第一项，方向键上下循环，Esc 关闭并将焦点还给触发按钮。',
      '菜单项支持图标、快捷键、危险操作与禁用状态。',
      '浮层带背景模糊与细描边；在弹窗内使用时需注意层级。',
    ],
  },
  {
    id: 'modal',
    name: 'Modal 弹窗',
    title: 'Modal',
    subtitle: '弹窗',
    group: 'base',
    icon: 'window',
    description: '模态对话框：遮罩不模糊背景，面板使用柔和阴影、大圆角与舒适的内容间距。',
    demo: ModalDemo,
    usage: `<script setup lang="ts">
import { ref } from 'vue'
import { KButton, KInput, KModal } from '@/components/base'

const open = ref(false)
const name = ref('')
</script>

<template>
  <KButton variant="primary" @click="open = true">打开弹窗</KButton>

  <KModal :open="open" title="重命名项目" description="修改后立即生效。" @close="open = false">
    <KInput v-model="name" label="项目名称" placeholder="例如：KeyLife 设计系统" />
    <template #footer>
      <KButton variant="ghost" @click="open = false">取消</KButton>
      <KButton variant="primary" @click="open = false">保存</KButton>
    </template>
  </KModal>
</template>`,
    props: [
      { name: 'open', type: 'boolean', description: '是否显示弹窗' },
      { name: 'title', type: 'string', default: "''", description: '标题，自动生成 aria-labelledby' },
      { name: 'description', type: 'string', default: "''", description: '标题下的说明文字' },
      { name: 'width', type: 'number', default: '380', description: '面板宽度上限（px）' },
      { name: 'labelledBy', type: 'string', default: "''", description: '自定义标题元素 id' },
      { name: 'closeOnMask', type: 'boolean', default: 'true', description: '点击遮罩是否关闭' },
    ],
    events: [{ name: 'close', description: '按 Esc、点击遮罩或关闭按钮时触发' }],
    slots: [
      { name: 'default', description: '弹窗内容' },
      { name: 'header', description: '替换整个头部' },
      { name: 'footer', description: '底部操作区' },
    ],
    notes: [
      '打开时焦点进入弹窗，Tab 在内部循环；Esc 或关闭按钮均可关闭。',
      '关闭后焦点回到触发元素，遮罩保持半透明且不模糊背景。',
      '弹窗四周保留安全边距，内容较多时主体区域可滚动。',
    ],
  },
  {
    id: 'tooltip',
    name: 'Tooltip 文字提示',
    title: 'Tooltip',
    subtitle: '文字提示',
    group: 'base',
    icon: 'message-circle',
    description: '悬停或聚焦时出现的短提示，支持四个方向、快捷键标签与自动避让视口边界。',
    demo: TooltipDemo,
    usage: `<script setup lang="ts">
import { KButton, KTooltip } from '@/components/base'
</script>

<template>
  <KTooltip text="上方提示" placement="top">
    <KButton variant="outline">悬停查看</KButton>
  </KTooltip>
  <KTooltip text="带快捷键的提示" shortcut="Ctrl+K">
    <KButton variant="ghost">命令</KButton>
  </KTooltip>
</template>`,
    props: [
      { name: 'text', type: 'string', description: '提示文本' },
      { name: 'placement', type: "'top' | 'bottom' | 'left' | 'right'", default: "'top'", description: '优先方向' },
      { name: 'shortcut', type: 'string', default: "''", description: '右侧快捷键文字，如 Ctrl+K' },
      { name: 'delay', type: 'number', default: '150', description: '显示延迟（ms）' },
    ],
    slots: [{ name: 'default', description: '触发元素' }],
    notes: [
      '悬停或键盘聚焦时显示，延迟约 150ms 出现，移出后立即隐藏。',
      '支持上、下、左、右四个方向，并自动避让视口边缘。',
      '提示层不拦截鼠标事件；键盘用户聚焦时同样可以读到提示。',
    ],
  },
  {
    id: 'toast',
    name: 'Toast 消息提示',
    title: 'Toast',
    subtitle: '消息提示',
    group: 'base',
    icon: 'bell',
    description: '短暂出现的全局反馈，3 秒停留后 1 秒淡出，可附带一个操作按钮。',
    demo: ToastDemo,
    usage: `<script setup lang="ts">
import { KButton } from '@/components/base'
import { useToast } from '@/composables/useToast'

const { show } = useToast()
</script>

<template>
  <KButton @click="show('设置已保存')">普通提示</KButton>
  <KButton
    @click="show({ message: '已删除 1 条记录', actionLabel: '撤销', onAction: () => show('已撤销') })"
  >
    带操作
  </KButton>
  <KToast />
</template>`,
    props: [
      { name: 'message', type: 'string', description: '提示正文（传给 show 的参数）' },
      { name: 'actionLabel', type: 'string', description: '可选操作按钮文案' },
      { name: 'onAction', type: '() => void', description: '点击操作按钮时回调' },
      { name: 'duration', type: 'number', default: '3000', description: '停留时长（ms），之后淡出 1s' },
    ],
    events: [{ name: 'show / dismiss', payload: 'id: number', description: 'useToast 返回的方法' }],
    notes: [
      '全局提示容器，在应用根部放置一次即可。',
      '支持普通消息与带一个操作按钮的消息，默认停留 3 秒后淡出。',
      '最多同时显示 3 条，位于页面顶部居中。',
    ],
  },
  {
    id: 'icon',
    name: 'Icon 图标',
    title: 'Icon',
    subtitle: '图标',
    group: 'base',
    icon: 'shapes',
    description: '统一的图标出口，全量收录 @lucide/vue 的 2212 个规范图标（Lucide，ISC 许可），另附项目语义别名，可按官方 kebab-case 名称或语义名使用。',
    demo: IconDemo,
    usage: `<script setup lang="ts">
import { KIcon } from '@/components/base'
</script>

<template>
  <KIcon name="chart" :size="16" />
  <KIcon name="arrow-right" :size="20" :stroke-width="1.75" />
</template>`,
    props: [
      { name: 'name', type: 'IconName', description: "Lucide 官方 kebab-case 名称（如 'arrow-right'、'house'、'command'）或语义别名（如 'home'、'chart'）" },
      { name: 'size', type: 'number | string', default: '16', description: '宽高，数字按 px 处理' },
      { name: 'strokeWidth', type: 'number', default: '1.5', description: '线宽' },
    ],
    notes: [
      '图标来自 Lucide（ISC），部分源自 Feather（MIT）；升级图标库后运行 npm run icons:sync 重新生成目录。',
      '全量收录 2212 个规范图标，按官方 kebab-case 名称使用，如 arrow-right、command；另有 home、close、spark 等语义别名。',
      '图标页按名称顺序分页展示，默认每页 60 个，可切换 120 或 240 个；搜索会即时过滤并回到第一页。',
      '点击图标打开详情弹窗，可放大预览、切换预设或自定义颜色，并一键复制当前颜色的 SVG。',
      '图标默认对读屏隐藏，含义由相邻文字或无障碍标签提供。',
    ],
  },
  {
    id: 'statedot',
    name: 'StateDot 状态指示点',
    title: 'StateDot',
    subtitle: '状态指示点',
    group: 'base',
    icon: 'circle-dot',
    description: '用小型指示点表达任务状态：空闲、进行中、完成与错误；step 模式用于步骤条。',
    demo: StateDotDemo,
    usage: `<script setup lang="ts">
import { KStateDot } from '@/components/base'
</script>

<template>
  <KStateDot state="running" />
  <KStateDot state="done" step />
  <KStateDot state="idle" step />
</template>`,
    props: [
      { name: 'state', type: "'idle' | 'running' | 'done' | 'error'", default: "'idle'", description: '状态' },
      { name: 'step', type: 'boolean', default: 'false', description: '步骤样式：14px 描边圆，完成时实心勾' },
    ],
    notes: [
      '用小型圆点表达空闲、进行中、完成与错误四种状态。',
      '进行中状态显示旋转弧线；减弱动效模式下降低旋转速度。',
      'step 模式以圆形节点与连接线呈现步骤进度。',
      '仅作装饰元素，状态含义由相邻文字承担。',
    ],
  },
  {
    id: 'codeblock',
    name: 'CodeBlock 代码块',
    title: 'CodeBlock',
    subtitle: '代码块',
    group: 'base',
    icon: 'code-block',
    description: '带标题栏、行号与一键复制的代码展示块；支持多语言高亮，也可在自动模式下识别 Vue、TypeScript、JSON、CSS、Shell、Python 等语言。',
    demo: CodeBlockDemo,
    usage: `<script setup lang="ts">
import { KCodeBlock } from '@/components/base'

const code = [
  'export function greet(name: string) {',
  '  return "Hello, " + name',
  '}',
].join('\\n')
</script>

<template>
  <!-- 自动识别：根据内容特征推断为 TypeScript -->
  <KCodeBlock :code="code" />

  <!-- 手动指定语言与文件名 -->
  <KCodeBlock :code="code" language="ts" filename="greet.ts" />
</template>`,
    props: [
      { name: 'code', type: 'string', description: '代码文本' },
      {
        name: 'language',
        type: 'string',
        default: "'auto'",
        description:
          "语言 id 或别名（vue / ts / js / html / css / json / bash / powershell / python / sql / yaml / markdown / text）；'auto' 或不传时自动识别",
      },
      { name: 'filename', type: 'string', default: "''", description: '文件名，优先于 language 显示' },
      { name: 'showLineNumbers', type: 'boolean', default: 'true', description: '是否显示行号槽' },
    ],
    notes: [
      '支持代码高亮、行号、文件名与一键复制；复制后按钮切换为「已复制」并显示对勾。',
      '默认自动识别语言，也可手动指定语言或别名；无法判断时按纯文本展示。',
      '使用原生高亮引擎，不依赖第三方库；颜色全部来自语义令牌，自动跟随明暗主题。',
      '标题栏在自动识别时显示「语言 · 自动识别」，传入文件名时优先显示文件名。',
    ],
  },
  {
    id: 'markdown',
    name: 'Markdown 编辑器',
    title: 'Markdown',
    subtitle: '编辑器',
    group: 'base',
    icon: 'file-text',
    description:
      'Markdown 编辑器：左侧写源文，右侧实时预览；工具栏按选区改写语法，支持编辑、分栏、预览三种视图。',
    demo: MarkdownDemo,
    usage: `<script setup lang="ts">
import { ref } from 'vue'
import { KMarkdown } from '@/components/base'

const content = ref('# 项目周报\\n\\n- 完成登录页\\n- 修复导出问题')
</script>

<template>
  <KMarkdown v-model="content" label="周报草稿" :height="320" />
</template>`,
    props: [
      { name: 'modelValue', type: 'string', default: "''", description: 'Markdown 源文，支持 v-model' },
      {
        name: 'mode',
        type: "'edit' | 'split' | 'preview'",
        default: "'split'",
        description: '视图模式：仅编辑 / 分栏 / 仅预览，支持 v-model:mode',
      },
      { name: 'label', type: 'string', default: "'Markdown 编辑器'", description: '无障碍名称，同时作为编辑区的隐藏标签' },
      { name: 'placeholder', type: 'string', default: "'在这里写 Markdown…'", description: '编辑区为空时的占位提示' },
      { name: 'height', type: 'number | string', default: '340', description: '编辑区高度，数字按 px 处理' },
      { name: 'toolbar', type: 'boolean', default: 'true', description: '是否显示格式工具栏' },
      { name: 'disabled', type: 'boolean', default: 'false', description: '禁用编辑与工具栏' },
      { name: 'readonly', type: 'boolean', default: 'false', description: '只读：可选中复制，工具栏不可用' },
      {
        name: 'emptyText',
        type: 'string',
        default: "'开始输入后，这里显示渲染结果'",
        description: '内容为空时预览区的提示',
      },
    ],
    events: [
      { name: 'update:modelValue', payload: 'string', description: '输入或工具栏改写后触发' },
      { name: 'update:mode', payload: "'edit' | 'split' | 'preview'", description: '切换视图模式时触发' },
      { name: 'change', payload: 'string', description: '内容发生变化时触发，携带最新文本' },
      { name: 'focus', payload: 'FocusEvent', description: '编辑区获得焦点时触发' },
      { name: 'blur', payload: 'FocusEvent', description: '编辑区失去焦点时触发' },
    ],
    notes: [
      '左侧编辑 Markdown 源文，右侧实时显示排版结果，两栏可独立滚动。',
      '工具栏按当前选区加粗、设标题或插入列表；再次点击同一格式可取消。',
      '在列表或引用里回车会自动续上标记，空条目回车则退出；Tab 缩进两个空格。',
      '原始 HTML 按文字显示，链接只放行常见协议；窄屏下分栏自动改为上下排列。',
    ],
  },
  {
    id: 'preload',
    name: 'Preload 预加载',
    title: 'Preload',
    subtitle: '预加载',
    group: 'base',
    icon: 'loader',
    description: '预加载占位组件：提供骨架屏、旋转指示与进度条三种形态；loading 为 false 时展示默认插槽内容，也可作为覆盖层叠加在内容上方。',
    demo: PreloadDemo,
    usage: `<script setup lang="ts">
import { ref } from 'vue'
import { KPreload } from '@/components/base'

const loading = ref(true)
const progress = ref(40)
</script>

<template>
  <!-- 骨架屏：加载中显示占位，完成后展示内容 -->
  <KPreload :loading="loading" variant="skeleton" :rows="3" avatar label="正在加载列表">
    <YourContent />
  </KPreload>

  <!-- 旋转指示 -->
  <KPreload variant="spinner" label="正在同步数据" />

  <!-- 进度条：传 progress 为确定进度，不传为不确定进度 -->
  <KPreload variant="bar" :progress="progress" label="正在上传文件" />

  <!-- 覆盖层：父容器需要 position: relative -->
  <KPreload overlay :loading="loading" variant="spinner" label="正在保存更改">
    <YourCard />
  </KPreload>
</template>`,
    props: [
      {
        name: 'variant',
        type: "'skeleton' | 'spinner' | 'bar'",
        default: "'skeleton'",
        description: '形态：骨架屏 / 旋转指示 / 进度条',
      },
      { name: 'loading', type: 'boolean', default: 'true', description: '是否加载中；为 false 时渲染默认插槽内容' },
      {
        name: 'label',
        type: 'string',
        default: "'正在加载'",
        description: '无障碍名称，同时作为旋转指示与进度条的可见文案',
      },
      { name: 'rows', type: 'number', default: '3', description: '骨架屏文本行数（1–10）' },
      { name: 'avatar', type: 'boolean', default: 'false', description: '骨架屏是否显示头像占位' },
      { name: 'size', type: 'number', default: '20', description: '旋转指示尺寸（像素）' },
      {
        name: 'progress',
        type: 'number | null',
        default: 'null',
        description: '进度条百分比 0–100；null 表示不确定进度',
      },
      { name: 'overlay', type: 'boolean', default: 'false', description: '覆盖层模式：绝对定位覆盖在父容器上方' },
    ],
    slots: [
      { name: 'default', description: '加载完成后展示的内容（overlay 模式下始终保留在下方）' },
    ],
    notes: [
      '提供骨架屏、旋转指示与进度条三种加载形态。',
      '加载中不渲染插槽内容；loading 为 false 时展示实际内容。',
      '进度条支持确定进度（0–100）与不确定进度（null）。',
      '覆盖层模式在父容器上方叠加指示器，原有内容保留在下方。',
      '通过 status 与 progressbar 语义播报加载状态；减弱动效模式下关闭全部动画。',
    ],
  },
  {
    id: 'imagepreview',
    name: 'ImagePreview 图片预览',
    title: 'ImagePreview',
    subtitle: '图片预览',
    group: 'base',
    icon: 'image',
    description: '图片预览组件：点击缩略图打开全屏查看器，支持缩放、拖拽平移、旋转与重置；传入 images 即可作为图库左右切换，支持键盘操作、焦点陷阱与滚动锁定。',
    demo: ImagePreviewDemo,
    usage: `<script setup lang="ts">
import { ref } from 'vue'
import { KImagePreview, type PreviewImage } from '@/components/base'

const images: PreviewImage[] = [
  {
    src: '/gallery/lake-helen.jpg',
    alt: 'Lake Helen 雪山冰湖风景照',
    caption: 'Lake Helen · 拉森火山国家公园（2022 年 6 月）',
  },
  {
    src: '/gallery/yosemite-sunset.jpg',
    alt: 'Yosemite 山谷日落风景照',
    caption: 'Yosemite Sunset · 优胜美地山谷（Rennett Stowe 摄）',
  },
]

const open = ref(false)
</script>

<template>
  <!-- 单图预览 -->
  <KImagePreview :src="images[0].src" :alt="images[0].alt" :caption="images[0].caption" />

  <!-- 图库：点击缩略图定位到对应图片，可用方向键或按钮翻页 -->
  <KImagePreview :src="images[0].src" :images="images" alt="风景照" v-model:open="open" />
</template>`,
    props: [
      { name: 'src', type: 'string', description: '缩略图地址（必填）' },
      {
        name: 'alt',
        type: 'string',
        default: "''",
        description: '替代文本，同时用于预览按钮与查看器的无障碍名称',
      },
      { name: 'caption', type: 'string', default: "''", description: '单图预览时查看器底部的说明文字' },
      {
        name: 'images',
        type: 'PreviewImage[]',
        default: '[]',
        description: '图库列表 { src, alt?, caption? }；提供后查看器可左右切换',
      },
      {
        name: 'initialIndex',
        type: 'number',
        default: '0',
        description: 'src 不在 images 中时的初始下标',
      },
      {
        name: 'preview',
        type: 'boolean',
        default: 'true',
        description: '是否允许点击预览；false 时仅展示图片',
      },
      { name: 'open', type: 'boolean', default: 'false', description: '查看器开关，支持 v-model:open' },
    ],
    events: [
      { name: 'update:open', payload: 'open: boolean', description: '查看器打开或关闭' },
      {
        name: 'change',
        payload: 'index: number',
        description: '查看器当前图片下标变化（翻页或程序化打开）',
      },
    ],
    notes: [
      '点击缩略图打开全屏查看器，支持单图预览与多图图库。',
      '支持按钮与滚轮缩放（50%–400%）、放大后拖拽平移、旋转 90° 与重置视图；图库可左右切换并显示计数。',
      '键盘支持 Esc 关闭、← / → 翻页、+ / - 缩放、0 重置与 Tab 焦点陷阱。',
      '打开时锁定页面滚动，关闭后还原焦点与滚动位置；加载失败时显示重试按钮。',
      '查看器始终保持深色遮罩与白色控件，不随明暗主题反转。',
      '演示图片均为真实摄影作品并附署名；照片类素材不得用自绘插画替代，许可见 THIRD-PARTY-NOTICES.md。',
    ],
  },
  {
    id: 'divider',
    name: 'Divider 分割线',
    title: 'Divider',
    subtitle: '分割线',
    group: 'base',
    icon: 'minus',
    description: '水平或垂直的分隔线，水平方向可带一段文案；线条统一 0.5px 发丝线。',
    demo: DividerDemo,
    usage: `<script setup lang="ts">
import { KDivider } from '@/components/base'
</script>

<template>
  <KDivider />
  <KDivider>或</KDivider>
  <KDivider align="start">左对齐文案</KDivider>
  <KDivider orientation="vertical" />
</template>`,
    props: [
      { name: 'orientation', type: "'horizontal' | 'vertical'", default: "'horizontal'", description: '方向' },
      { name: 'align', type: "'start' | 'center' | 'end'", default: "'center'", description: '文案位置，仅水平方向且带文案时生效' },
    ],
    slots: [{ name: 'default', description: '水平方向可选的文案内容' }],
    notes: [
      '水平分割线铺满容器，垂直分割线自适应父容器高度。',
      '文案只出现在水平方向，可左对齐、居中或右对齐。',
      '线条使用发丝线，明暗主题自动跟随，不写死颜色。',
    ],
  },
  {
    id: 'alert',
    name: 'Alert 提示条',
    title: 'Alert',
    subtitle: '提示条',
    group: 'base',
    icon: 'info',
    description: '内联提示条，用于在当前页面说明状态；四档色调，可带关闭按钮。',
    demo: AlertDemo,
    usage: `<script setup lang="ts">
import { KAlert } from '@/components/base'
</script>

<template>
  <KAlert tone="info" title="提示">这是一条内联提示。</KAlert>
  <KAlert tone="success" title="保存成功">修改已经同步。</KAlert>
  <KAlert tone="warn" title="配额不足" closable>剩余 10%，请及时续费。</KAlert>
  <KAlert tone="danger" title="连接失败">请检查网络后重试。</KAlert>
</template>`,
    props: [
      { name: 'tone', type: "'info' | 'success' | 'warn' | 'danger'", default: "'info'", description: '色调' },
      { name: 'title', type: 'string', default: "''", description: '标题文字' },
      { name: 'closable', type: 'boolean', default: 'false', description: '显示右上角关闭按钮' },
      { name: 'showIcon', type: 'boolean', default: 'true', description: '是否显示左侧图标' },
      { name: 'icon', type: 'IconName', description: '自定义图标，缺省按 tone 取' },
    ],
    events: [{ name: 'close', description: '点击关闭按钮时触发' }],
    slots: [{ name: 'default', description: '提示正文' }],
    notes: [
      '左侧图标、标题与正文；四档色调只改变底色与图标色。',
      '可关闭时右上角出现关闭按钮，点击只触发 close 事件。',
      '危险档带 alert 语义，出现时读屏会立刻播报。',
    ],
  },
  {
    id: 'avatar',
    name: 'Avatar 头像',
    title: 'Avatar',
    subtitle: '头像',
    group: 'base',
    icon: 'user',
    description: '用户或对象的头像，支持图片与文字缩写，图片加载失败时自动回退。',
    demo: AvatarDemo,
    usage: `<script setup lang="ts">
import { KAvatar } from '@/components/base'
</script>

<template>
  <KAvatar src="/gallery/lake-helen.jpg" alt="海伦湖" :size="40" />
  <KAvatar name="Ada Lovelace" />
  <KAvatar name="听雨" :size="24" />
</template>`,
    props: [
      { name: 'src', type: 'string', default: "''", description: '图片地址' },
      { name: 'alt', type: 'string', default: "''", description: '图片替代文本，同时作为无障碍名称' },
      { name: 'name', type: 'string', default: "''", description: '名称：无图片时取缩写，两个英文单词取首字母' },
      { name: 'size', type: 'number', default: '32', description: '直径（像素）' },
    ],
    notes: [
      '有图片显示图片，没有图片或加载失败时回退为姓名缩写。',
      '地址失效会自动切到回退状态；更换地址后会重新尝试加载图片。',
      '正圆不随圆角设置变形；连名称也没有时显示默认人物图标。',
    ],
  },
  {
    id: 'badge',
    name: 'Badge 徽标',
    title: 'Badge',
    subtitle: '徽标',
    group: 'base',
    icon: 'badge',
    description: '贴在图标或头像右上角的数字徽标与红点。',
    demo: BadgeDemo,
    usage: `<script setup lang="ts">
import { KBadge, KIcon } from '@/components/base'
</script>

<template>
  <KBadge :value="3"><KIcon name="bell" :size="20" /></KBadge>
  <KBadge :value="128" :max="99"><KIcon name="bell" :size="20" /></KBadge>
  <KBadge dot><KIcon name="bell" :size="20" /></KBadge>
  <KBadge tone="accent" value="新"><KIcon name="bell" :size="20" /></KBadge>
</template>`,
    props: [
      { name: 'value', type: 'number | string', default: "''", description: '徽标内容；数字超出 max 时显示 max+' },
      { name: 'max', type: 'number', default: '99', description: '数字上限' },
      { name: 'dot', type: 'boolean', default: 'false', description: '红点模式，只显示圆点' },
      { name: 'hidden', type: 'boolean', default: 'false', description: '隐藏徽标' },
      { name: 'tone', type: "'danger' | 'accent'", default: "'danger'", description: '色调' },
    ],
    slots: [{ name: 'default', description: '被徽标贴角的图标、头像等目标' }],
    notes: [
      '贴在目标右上角，不占用布局空间。',
      '数字超过上限时显示上限加号，例如 99+。',
      '红点模式只显示圆点不显示文字，读屏不朗读；文字徽标按普通文本朗读。',
      '数量为 0 需要隐藏时，由使用方通过 hidden 控制。',
    ],
  },
  {
    id: 'empty',
    name: 'Empty 空状态',
    title: 'Empty',
    subtitle: '空状态',
    group: 'base',
    icon: 'inbox',
    description: '空状态：图标、标题、说明与操作区，告诉用户现在没有什么、可以做什么。',
    demo: EmptyDemo,
    usage: `<script setup lang="ts">
import { KButton, KEmpty } from '@/components/base'
</script>

<template>
  <KEmpty title="还没有任务" description="创建第一个任务，开始跟踪进度。">
    <KButton variant="primary" size="sm">新建任务</KButton>
  </KEmpty>
</template>`,
    props: [
      { name: 'title', type: 'string', default: "'暂无内容'", description: '标题' },
      { name: 'description', type: 'string', default: "''", description: '补充说明' },
      { name: 'icon', type: 'IconName', default: "'inbox'", description: '图标' },
    ],
    slots: [
      { name: 'default', description: '操作区，通常放一个或两个按钮' },
      { name: 'icon', description: '替换默认图标' },
    ],
    notes: [
      '图标、标题、说明与操作区垂直居中排布。',
      '空状态只说现在没有什么、可以做什么，不解释原因。',
      'icon 插槽可替换默认图标，默认插槽放操作按钮。',
    ],
  },
  {
    id: 'tabs',
    name: 'Tabs 标签页',
    title: 'Tabs',
    subtitle: '标签页',
    group: 'base',
    icon: 'panel-top',
    description: '标签页：在同一区域内切换多个视图，选中指示条随标签位置平滑移动。',
    demo: TabsDemo,
    usage: `<script setup lang="ts">
import { ref } from 'vue'
import { KTabs } from '@/components/base'
import type { KTabItem } from '@/components/base'

const active = ref('overview')
const tabs: KTabItem[] = [
  { label: '概览', value: 'overview' },
  { label: '成员', value: 'members' },
  { label: '设置', value: 'settings' },
]
</script>

<template>
  <KTabs v-model="active" :tabs="tabs" aria-label="项目分区" />
</template>`,
    props: [
      { name: 'modelValue', type: 'string', default: "''", description: '当前标签值，支持 v-model' },
      { name: 'tabs', type: 'KTabItem[]', description: '标签数据：label / value / icon? / disabled?' },
      { name: 'size', type: "'md' | 'sm'", default: "'md'", description: '高度 36px / 30px' },
      { name: 'ariaLabel', type: 'string', default: "'标签页'", description: '标签栏的无障碍名称' },
    ],
    events: [{ name: 'update:modelValue', payload: 'string', description: '切换标签时触发' }],
    notes: [
      '选中指示条随标签位置平滑移动，没有选中项时隐藏。',
      '键盘支持左右切换、Home / End 跳到首尾，禁用标签会被跳过。',
      '组件只负责标签栏，内容面板由使用方按当前值渲染。',
      '标签较多时可横向滚动，不撑破容器。',
    ],
  },
  {
    id: 'select',
    name: 'Select 选择器',
    title: 'Select',
    subtitle: '选择器',
    group: 'base',
    icon: 'chevrons-up-down',
    description: '单选下拉选择器：选项弹层、清空、禁用、错误与提示文案。',
    demo: SelectDemo,
    usage: `<script setup lang="ts">
import { ref } from 'vue'
import { KSelect } from '@/components/base'

const region = ref('east-1')
const options = [
  { label: '华东一区', value: 'east-1' },
  { label: '华北一区', value: 'north-1' },
]
</script>

<template>
  <KSelect v-model="region" :options="options" label="部署区域" clearable />
</template>`,
    props: [
      { name: 'modelValue', type: 'string', default: "''", description: '选中项的 value，支持 v-model' },
      { name: 'options', type: 'KSelectOption[]', description: '选项数据：label / value / disabled?' },
      { name: 'label', type: 'string', default: "''", description: '常驻字段标签' },
      { name: 'placeholder', type: 'string', default: "'请选择'", description: '未选择时的占位提示' },
      { name: 'disabled', type: 'boolean', default: 'false', description: '禁用，不响应点击' },
      { name: 'clearable', type: 'boolean', default: 'false', description: '已选择时显示清空按钮' },
      { name: 'invalid', type: 'boolean', default: 'false', description: '校验失败样式' },
      { name: 'error', type: 'string', default: "''", description: '错误文案' },
      { name: 'hint', type: 'string', default: "''", description: '提示文案，error 存在时不显示' },
    ],
    events: [{ name: 'update:modelValue', payload: 'string', description: '选择或清空时触发' }],
    notes: [
      '弹层与菜单共用一套浮层：点外部或按 Esc 收起，禁用项不可选。',
      '弹层宽度跟随触发区，长选项不会被挤压。',
      '清空按钮只在已选择且开启可清空时出现。',
      '选中或清空后焦点回到触发按钮，键盘可以继续操作。',
    ],
  },
  {
    id: 'progress',
    name: 'Progress 进度条',
    title: 'Progress',
    subtitle: '进度条',
    group: 'base',
    icon: 'gauge',
    description: '进度展示：横条或圆环，支持确定进度与不确定进度两种状态。',
    demo: ProgressDemo,
    usage: `<script setup lang="ts">
import { KProgress } from '@/components/base'
</script>

<template>
  <KProgress :value="64" label="正在上传" show-value />
  <KProgress variant="ring" :value="64" :size="72" label="圆环进度" show-value />
  <KProgress indeterminate label="正在同步" />
</template>`,
    props: [
      { name: 'value', type: 'number', default: '0', description: '当前进度值（0–max）' },
      { name: 'max', type: 'number', default: '100', description: '进度上限' },
      { name: 'variant', type: "'bar' | 'ring'", default: "'bar'", description: '形态：横条 / 圆环' },
      { name: 'tone', type: "'accent' | 'ok' | 'warn' | 'danger'", default: "'accent'", description: '色调' },
      { name: 'label', type: 'string', default: "''", description: '可见文案，同时作为无障碍名称' },
      { name: 'showValue', type: 'boolean', default: 'false', description: '是否显示百分比数字' },
      { name: 'indeterminate', type: 'boolean', default: 'false', description: '不确定进度：忽略 value' },
      { name: 'size', type: 'number', default: '64', description: '圆环直径（px）' },
      { name: 'thickness', type: 'number', default: '6', description: '圆环线宽 / 横条高度（px）' },
    ],
    notes: [
      '横条与圆环两种形态；数值超出范围会自动夹到 0–100%。',
      '色调取语义状态色；不确定进度时隐藏数值并改为循环动画。',
      '圆环的百分比显示在中心，横条的百分比显示在右上方。',
      'label 同时作为无障碍名称；减弱动效时关闭过渡与动画。',
    ],
  },
  {
    id: 'richtext',
    name: 'RichText 富文本',
    title: 'RichText',
    subtitle: '富文本',
    group: 'base',
    icon: 'square-pen',
    description:
      '富文本编辑器：带工具栏的编辑区加只读预览，v-model 为 HTML，编辑与预览共用一套 Markdown 排版。',
    demo: RichTextDemo,
    usage: `<script setup lang="ts">
import { ref } from 'vue'
import { KRichText } from '@/components/base'

const content = ref('')
</script>

<template>
  <KRichText v-model="content" label="内容" placeholder="写点什么…" />
</template>`,
    props: [
      { name: 'modelValue', type: 'string', default: "''", description: 'HTML 内容，支持 v-model；按原样渲染，不要传入不可信来源的内容' },
      { name: 'preview', type: 'boolean', default: 'false', description: '是否处于只读预览，支持 v-model:preview' },
      { name: 'label', type: 'string', default: "''", description: '字段标签' },
      { name: 'placeholder', type: 'string', default: "'请输入内容…'", description: '空内容时的占位提示' },
      { name: 'hint', type: 'string', default: "''", description: '提示文案，error 存在时不显示' },
      { name: 'error', type: 'string', default: "''", description: '错误文案' },
      { name: 'invalid', type: 'boolean', default: 'false', description: '校验失败样式' },
      { name: 'disabled', type: 'boolean', default: 'false', description: '禁用：不可编辑也不可聚焦' },
      { name: 'readonly', type: 'boolean', default: 'false', description: '只读：可选中复制，不可编辑' },
      { name: 'minHeight', type: 'number', default: '160', description: '编辑区最小高度（px）' },
      { name: 'toolbar', type: 'boolean', default: 'true', description: '是否显示工具栏' },
      { name: 'maxLength', type: 'number', default: '0', description: '字数上限，0 表示不限；超出时保留上一次的内容' },
      { name: 'showCount', type: 'boolean', default: 'false', description: '显示字数统计；设置 maxLength 时自动显示' },
      { name: 'id', type: 'string', default: "''", description: '标签与编辑区的 id 关联，不传自动生成' },
    ],
    events: [
      { name: 'update:modelValue', payload: 'string', description: '编辑内容变化时触发，值为 HTML' },
      { name: 'update:preview', payload: 'boolean', description: '预览开关切换时触发' },
      { name: 'focus', description: '编辑区获得焦点时触发' },
      { name: 'blur', description: '编辑区失去焦点时触发' },
    ],
    methods: [
      { name: 'focus()', description: '聚焦编辑区' },
      { name: 'blur()', description: '让编辑区失去焦点' },
      { name: 'clear()', description: '清空内容并把 v-model 置空' },
      { name: 'getHTML()', description: '读取当前 HTML，空内容返回空字符串' },
      { name: 'getText()', description: '读取当前纯文本' },
      { name: 'togglePreview()', description: '在编辑与只读预览之间切换' },
    ],
    notes: [
      '编辑和预览共用一套排版，写的时候看到的样子就是最终效果。',
      '工具栏按钮按下时不抢焦点，选区不会丢；不可编辑时按钮全部禁用。',
      '粘贴和拖入保留粗体、列表、链接等常见格式，样式和脚本会被去掉。',
      '图片用地址插入；光标在表格里时工具栏出现表格菜单，可以增删行列。',
      '行首输入 #、>、-、1. 或 ``` 再加空格切换段落样式；预览只读。',
    ],
  },
  {
    id: 'appframe',
    name: 'AppFrame 应用框架',
    title: 'AppFrame',
    subtitle: '应用框架',
    group: 'layout',
    icon: 'layout',
    description: '三栏网格布局：可折叠侧栏、自适应主内容区与可伸缩右栏，支持拖拽列宽与响应式抽屉。',
    demo: AppFrameDemo,
    usage: `<script setup lang="ts">
import { ref } from 'vue'
import { KAppFrame, KSidebar } from '@/components/layout'

const collapsed = ref(false)
const rightbarOpen = ref(false)
</script>

<template>
  <KAppFrame
    v-model:sidebar-collapsed="collapsed"
    v-model:rightbar-open="rightbarOpen"
    :initial-sidebar="280"
    :initial-rightbar="340"
  >
    <template #sidebar="{ rail, toggle }">
      <KSidebar :rail="rail" :groups="groups" @toggle="toggle(!collapsed)" />
    </template>

    <main>中栏内容</main>

    <template #rightbar>右栏面板</template>
  </KAppFrame>
</template>`,
    props: [
      { name: 'initialSidebar', type: 'number', default: '280', description: '侧栏初始宽度，范围 264–420' },
      { name: 'initialRightbar', type: 'number', default: '340', description: '右栏初始宽度，最小 300，上限视口 70%' },
      { name: 'v-model:sidebarCollapsed', type: 'boolean', default: 'false', description: '侧栏是否收起为 rail / 抽屉' },
      { name: 'v-model:rightbarOpen', type: 'boolean', default: 'false', description: '右栏是否打开' },
    ],
    slots: [
      { name: 'sidebar', description: '侧栏内容；作用域参数 rail、collapsed、toggle(next)' },
      { name: 'default', description: '中栏内容；作用域参数 toggleSidebar()' },
      { name: 'rightbar', description: '右栏内容' },
    ],
    notes: [
      '三栏布局：可折叠侧栏、自适应主内容区与可伸缩右栏。',
      '侧栏支持完整展开、56px 图标轨道与小屏抽屉三种形态。',
      '右栏展开与收起带平滑宽度过渡，收起动画结束后再卸载内容。',
      '拖拽调整列宽时关闭过渡；小于 1024px 自动收起侧栏，小于 768px 改为抽屉。',
    ],
  },
  {
    id: 'sidebar',
    name: 'Sidebar 侧栏',
    title: 'Sidebar',
    subtitle: '侧栏',
    group: 'layout',
    icon: 'panel-left',
    description: '应用侧栏：品牌行、可折叠分组导航与底部设置入口，支持 56px 图标轨道形态。',
    demo: SidebarDemo,
    usage: `<script setup lang="ts">
import { ref } from 'vue'
import { KSidebar, type SidebarGroup } from '@/components/layout'

const active = ref('overview')
const groups: SidebarGroup[] = [
  {
    label: '基础组件',
    collapsible: true,
    defaultOpen: true,
    entries: [
      { id: 'overview', label: '总览', icon: 'spark' },
      { id: 'button', label: 'Button 按钮', icon: 'pointer' },
    ],
  },
]
</script>

<template>
  <KSidebar :groups="groups" :active-id="active" logo="/logo-128.png" @select="active = $event" />
</template>`,
    props: [
      { name: 'brand', type: 'string', default: "'KeyLife'", description: '品牌名称' },
      { name: 'logo', type: 'string', default: "''", description: '品牌图标地址；留空时显示内置几何标记' },
      { name: 'groups', type: 'SidebarGroup[]', description: '分组导航；collapsible 控制分组标题可折叠，defaultOpen 控制初始展开' },
      { name: 'activeId', type: 'string', default: "''", description: '当前选中条目 id' },
      { name: 'rail', type: 'boolean', default: 'false', description: '56px 图标轨道形态' },
      { name: 'settingsLabel', type: 'string', default: "'设置'", description: '底部设置入口文案' },
    ],
    events: [
      { name: 'select', payload: 'id: string', description: '选择导航条目' },
      { name: 'settings', description: '点击底部设置' },
      { name: 'toggle', description: '点击品牌行的折叠按钮' },
    ],
    notes: [
      '包含品牌行、可折叠分组导航与底部设置入口。',
      '品牌行可传入自定义图标地址，留空时回退到内置几何标记。',
      '支持完整侧栏与 56px 图标轨道两种宽度；轨道模式下隐藏分组标题，只保留图标。',
      '分组折叠带过渡动画；选中项与悬停项使用同一种填充样式，不额外添加色条。',
      '宽屏默认宽度 280px，可在 264–420px 间拖拽调整。',
    ],
  },
  {
    id: 'sidebaritem',
    name: 'SidebarItem 侧栏项',
    title: 'SidebarItem',
    subtitle: '侧栏项',
    group: 'layout',
    icon: 'list-tree',
    description: '侧栏与导航列表的通用条目：图标、标题与可选尾部信息，支持选中、禁用与仅图标形态。',
    demo: SidebarItemDemo,
    usage: `<script setup lang="ts">
import { ref } from 'vue'
import { KIcon } from '@/components/base'
import { KSidebarItem } from '@/components/layout'

const active = ref('a')
</script>

<template>
  <KSidebarItem :active="active === 'a'" @select="active = 'a'">
    <template #icon><KIcon name="book" :size="16" /></template>
    组件文档整理
    <template #trailing>昨天</template>
  </KSidebarItem>
  <KSidebarItem disabled>已禁用条目</KSidebarItem>
</template>`,
    props: [
      { name: 'active', type: 'boolean', default: 'false', description: '选中态，带 aria-current="page"' },
      { name: 'disabled', type: 'boolean', default: 'false', description: '禁用' },
      { name: 'rail', type: 'boolean', default: 'false', description: '只显示图标并居中' },
      { name: 'iconOnly', type: 'boolean', default: 'false', description: '隐藏文字与尾部，仅保留图标' },
    ],
    events: [{ name: 'select', description: '点击条目时触发' }],
    slots: [
      { name: 'icon', description: '图标槽（16×20）' },
      { name: 'default', description: '标题，超出省略' },
      { name: 'trailing', description: '尾部时间或元信息' },
    ],
    notes: [
      '侧栏与列表的通用条目：图标、标题与可选尾部信息。',
      '支持选中、禁用与仅图标形态；长标题自动省略。',
      '悬停效果仅在支持悬停的设备生效，触屏依赖点击反馈。',
      '焦点环向内绘制，避免在裁切容器中被遮挡。',
    ],
  },
  {
    id: 'linechart',
    name: 'LineChart 折线图',
    title: 'LineChart',
    subtitle: '折线图',
    group: 'charts',
    icon: 'chart',
    description: '原生 SVG 折线图：面积渐变、网格与坐标刻度、数据点、悬停竖线与数值提示，宽度随容器响应式变化。',
    demo: LineChartDemo,
    usage: `<script setup lang="ts">
import { KLineChart, type ChartPoint } from '@/components/charts'

const data: ChartPoint[] = [
  { label: '周一', value: 48 },
  { label: '周二', value: 62 },
  { label: '周三', value: 55 },
]
</script>

<template>
  <KLineChart :data="data" :height="240" tone="accent" label="专注时长趋势" />
</template>`,
    props: [
      { name: 'data', type: 'ChartPoint[]', description: '{ label, value, tone? } 数据点' },
      { name: 'height', type: 'number', default: '240', description: '图表高度（px）' },
      { name: 'tone', type: 'ChartTone', default: "'accent'", description: 'accent / ok / warn / danger / done / neutral' },
      { name: 'showArea', type: 'boolean', default: 'true', description: '是否绘制面积渐变' },
      { name: 'showDots', type: 'boolean', default: 'true', description: '是否绘制数据点' },
      { name: 'label', type: 'string', default: "'趋势图'", description: '无障碍名称前缀' },
      { name: 'valueFormatter', type: '(value: number) => string', description: '自定义数值与刻度格式' },
    ],
    notes: [
      '用原生 SVG 绘制折线、面积渐变与数据点，宽度随容器自适应，无需手动传宽。',
      '悬停显示最近数据点与数值提示；触屏可横向滑动查看。',
      '支持自定义高度、色调与数值格式；颜色取语义令牌，自动跟随明暗主题。',
    ],
  },
  {
    id: 'barchart',
    name: 'BarChart 柱状图',
    title: 'BarChart',
    subtitle: '柱状图',
    group: 'charts',
    icon: 'chart-bar',
    description: '原生 SVG 柱状图：自动计算坐标轴上界、圆角柱体、悬停高亮当前柱并淡化其余柱。',
    demo: BarChartDemo,
    usage: `<script setup lang="ts">
import { KBarChart, type ChartPoint } from '@/components/charts'

const data: ChartPoint[] = [
  { label: '设计', value: 32 },
  { label: '开发', value: 48 },
  { label: '测试', value: 26 },
]
</script>

<template>
  <KBarChart :data="data" :height="240" tone="accent" label="各阶段任务完成数" />
</template>`,
    props: [
      { name: 'data', type: 'ChartPoint[]', description: '{ label, value, tone? } 分类数据' },
      { name: 'height', type: 'number', default: '240', description: '图表高度（px）' },
      { name: 'tone', type: 'ChartTone', default: "'accent'", description: '默认色调；单项可覆盖' },
      { name: 'label', type: 'string', default: "'柱状图'", description: '无障碍名称前缀' },
      { name: 'valueFormatter', type: '(value: number) => string', description: '自定义数值与刻度格式' },
    ],
    notes: [
      '柱体宽度随分类数量自适应，顶部使用统一圆角。',
      '悬停时高亮当前柱并淡化其余柱，同时显示数值与分类提示。',
      '分类较多时自动减少 X 轴标签，首尾标签始终显示。',
      '无数据时显示「还没有数据」占位。',
    ],
  },
  {
    id: 'donutchart',
    name: 'DonutChart 环形图',
    title: 'DonutChart',
    subtitle: '环形图',
    group: 'charts',
    icon: 'chart-pie',
    description: '原生 SVG 环形占比图：扇区间留 2px 间隙，中心显示总计，右侧图例与扇区双向悬停联动。',
    demo: DonutChartDemo,
    usage: `<script setup lang="ts">
import { KDonutChart, type ChartPoint } from '@/components/charts'

const data: ChartPoint[] = [
  { label: '已完成', value: 68, tone: 'ok' },
  { label: '进行中', value: 32, tone: 'accent' },
  { label: '待开始', value: 20, tone: 'neutral' },
]
</script>

<template>
  <KDonutChart :data="data" :size="172" :thickness="18" center-label="项任务" />
</template>`,
    props: [
      { name: 'data', type: 'ChartPoint[]', description: '{ label, value, tone? } 分类数据' },
      { name: 'size', type: 'number', default: '168', description: '环形直径（px）' },
      { name: 'thickness', type: 'number', default: '18', description: '环宽（px）' },
      { name: 'label', type: 'string', default: "'环形占比图'", description: '无障碍名称前缀' },
      { name: 'centerLabel', type: 'string', default: "'总计'", description: '中心总计下方文案' },
      { name: 'valueFormatter', type: '(value: number) => string', description: '自定义数值格式' },
    ],
    notes: [
      '环形图展示占比，扇区之间保留 2px 间隙，中心可显示总计与说明。',
      '右侧图例与扇区双向联动：悬停任一侧时对应扇区突出显示。',
      '未指定色调时按固定顺序循环取色；无数据时显示「还没有数据」。',
    ],
  },
  {
    id: 'sparkline',
    name: 'Sparkline 迷你趋势图',
    title: 'Sparkline',
    subtitle: '迷你趋势图',
    group: 'charts',
    icon: 'activity',
    description: '没有坐标轴的轻量趋势线，适合放入指标卡；自适应容器宽度且线宽不随缩放变形。',
    demo: SparklineDemo,
    usage: `<script setup lang="ts">
import { KSparkline } from '@/components/charts'

const trend = [42, 50, 46, 58, 54, 70, 66]
</script>

<template>
  <KSparkline :data="trend" :height="40" tone="accent" label="本周专注趋势" />
</template>`,
    props: [
      { name: 'data', type: 'number[]', description: '数值序列' },
      { name: 'height', type: 'number', default: '36', description: '高度（px）' },
      { name: 'tone', type: 'ChartTone', default: "'accent'", description: '线条与渐变色调' },
      { name: 'filled', type: 'boolean', default: 'true', description: '是否绘制底部渐变' },
      { name: 'label', type: 'string', default: "'趋势'", description: '无障碍名称前缀' },
    ],
    notes: [
      '无坐标轴的轻量趋势线，适合放入指标卡或列表行。',
      '自适应容器宽度，线宽不随缩放变形；支持填充底色、指定高度与色调。',
      '数据全等时自动绘制水平线；空数组显示「还没有数据」。',
    ],
  },
]

export const DOC_BY_ID: Record<string, ComponentDoc> = Object.fromEntries(
  DOCS.map((doc) => [doc.id, doc]),
)

export function docsByGroup(group: DocGroupId): ComponentDoc[] {
  return DOCS.filter((doc) => doc.group === group)
}
