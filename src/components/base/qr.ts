/**
 * KeyLife UI 二维码编码器
 *
 * 纯 TypeScript 原生实现，不依赖任何第三方库。按 ISO/IEC 18004 标准编码：
 * - 字节模式（UTF-8 文本），自动选择能容纳内容的最小版本（版本 1–10）
 * - 纠错等级 L / M / Q / H，Reed-Solomon 纠错码分块并交错
 * - 8 种掩码逐一评估惩罚分，取最优
 * - 输出模块矩阵，供 KQrCode 渲染为 SVG
 */

export type QrErrorLevel = 'L' | 'M' | 'Q' | 'H'

export interface QrCode {
  /** 每边模块数（不含静区） */
  size: number
  /** 二维码版本 1–10 */
  version: number
  /** 纠错等级 */
  level: QrErrorLevel
  /** 选中的掩码编号 0–7 */
  mask: number
  /** 数据码字数（含模式指示符、长度与填充） */
  dataCodewords: number
  /** 总码字数（数据 + 纠错） */
  totalCodewords: number
  /** modules[y][x] 为 true 表示深色模块 */
  modules: boolean[][]
}

/** 当前实现支持的最大版本；版本 10 已可容纳 271 字节（L 级） */
export const QR_MAX_VERSION = 10
const QR_MIN_VERSION = 1

/** 各纠错等级每块的纠错码字数，下标为版本号（0 占位） */
const ECC_CODEWORDS_PER_BLOCK: Record<QrErrorLevel, readonly number[]> = {
  L: [0, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18],
  M: [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26],
  Q: [0, 13, 22, 18, 26, 18, 24, 18, 22, 20, 24],
  H: [0, 17, 28, 22, 16, 22, 28, 26, 26, 24, 28],
}

/** 各纠错等级的纠错块数量，下标为版本号（0 占位） */
const NUM_ERROR_CORRECTION_BLOCKS: Record<QrErrorLevel, readonly number[]> = {
  L: [0, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4],
  M: [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5],
  Q: [0, 1, 1, 2, 2, 4, 4, 6, 6, 8, 8],
  H: [0, 1, 1, 2, 4, 4, 4, 5, 6, 8, 8],
}

/** 格式信息中纠错等级对应的 2 位值（L=01, M=00, Q=11, H=10） */
const FORMAT_LEVEL_BITS: Record<QrErrorLevel, number> = { L: 1, M: 0, Q: 3, H: 2 }

/** 各版本对齐图案中心坐标（不含版本 1） */
const ALIGNMENT_POSITIONS: readonly (readonly number[])[] = [
  [],
  [],
  [6, 18],
  [6, 22],
  [6, 26],
  [6, 30],
  [6, 34],
  [6, 22, 38],
  [6, 24, 42],
  [6, 26, 46],
  [6, 28, 50],
]

/** 该版本可容纳的原始数据模块数（含功能图案占用的模块） */
function getNumRawDataModules(version: number): number {
  let result = (16 * version + 128) * version + 64
  if (version >= 2) {
    const numAlign = Math.floor(version / 7) + 2
    result -= (25 * numAlign - 10) * numAlign - 55
    if (version >= 7) result -= 36
  }
  return result
}

function getNumDataCodewords(version: number, level: QrErrorLevel): number {
  const total = Math.floor(getNumRawDataModules(version) / 8)
  return total - ECC_CODEWORDS_PER_BLOCK[level][version] * NUM_ERROR_CORRECTION_BLOCKS[level][version]
}

/** 指定版本与纠错等级在字节模式下可容纳的 UTF-8 字节数 */
export function getQrByteCapacity(version: number, level: QrErrorLevel): number {
  const dataBits = getNumDataCodewords(version, level) * 8
  const countBits = version <= 9 ? 8 : 16
  return Math.floor((dataBits - 4 - countBits) / 8)
}

/** 当前实现（版本 10）在各纠错等级下的最大字节容量 */
export function getQrMaxByteCapacity(level: QrErrorLevel): number {
  return getQrByteCapacity(QR_MAX_VERSION, level)
}

function utf8Bytes(text: string): number[] {
  return Array.from(new TextEncoder().encode(text))
}

function appendBits(bits: number[], value: number, length: number): void {
  for (let i = length - 1; i >= 0; i--) bits.push((value >>> i) & 1)
}

/** 字节模式编码 + 终止符 + 填充字节，得到数据码字 */
function encodeDataCodewords(bytes: number[], version: number, level: QrErrorLevel): number[] {
  const dataBits = getNumDataCodewords(version, level) * 8
  const bits: number[] = []
  appendBits(bits, 0b0100, 4) // 字节模式指示符
  appendBits(bits, bytes.length, version <= 9 ? 8 : 16) // 字符计数指示符
  for (const byte of bytes) appendBits(bits, byte, 8)

  // 终止符：最多 4 个 0
  appendBits(bits, 0, Math.min(4, dataBits - bits.length))
  // 补零到字节边界
  while (bits.length % 8 !== 0) bits.push(0)
  // 交替填充 0xEC / 0x11
  for (let pad = 0xec; bits.length < dataBits; pad ^= 0xec ^ 0x11) appendBits(bits, pad, 8)

  const codewords: number[] = []
  for (let i = 0; i < bits.length; i += 8) {
    let byte = 0
    for (let j = 0; j < 8; j++) byte = (byte << 1) | bits[i + j]
    codewords.push(byte)
  }
  return codewords
}

/** GF(2^8) 乘法，本原多项式 0x11D */
function gfMultiply(x: number, y: number): number {
  let z = 0
  for (let i = 7; i >= 0; i--) {
    z = (z << 1) ^ ((z >>> 7) * 0x11d)
    z ^= ((y >>> i) & 1) * x
  }
  return z
}

/** Reed-Solomon 生成多项式（最高次项省略，返回 degree 个系数） */
function reedSolomonComputeDivisor(degree: number): number[] {
  const result = new Array<number>(degree).fill(0)
  result[degree - 1] = 1
  let root = 1
  for (let i = 0; i < degree; i++) {
    for (let j = 0; j < degree; j++) {
      result[j] = gfMultiply(result[j], root)
      if (j + 1 < degree) result[j] ^= result[j + 1]
    }
    root = gfMultiply(root, 0x02)
  }
  return result
}

/** 计算数据码字的 RS 余数（即纠错码字） */
function reedSolomonComputeRemainder(data: number[], divisor: number[]): number[] {
  const result = new Array<number>(divisor.length).fill(0)
  for (const byte of data) {
    const factor = byte ^ (result.shift() as number)
    result.push(0)
    for (let i = 0; i < divisor.length; i++) result[i] ^= gfMultiply(divisor[i], factor)
  }
  return result
}

/** 分块计算纠错码，并按标准顺序交错数据码字与纠错码字 */
function addEccAndInterleave(data: number[], version: number, level: QrErrorLevel): number[] {
  const numBlocks = NUM_ERROR_CORRECTION_BLOCKS[level][version]
  const blockEccLen = ECC_CODEWORDS_PER_BLOCK[level][version]
  const rawCodewords = Math.floor(getNumRawDataModules(version) / 8)
  const numShortBlocks = numBlocks - (rawCodewords % numBlocks)
  const shortBlockLen = Math.floor(rawCodewords / numBlocks)

  const divisor = reedSolomonComputeDivisor(blockEccLen)
  const blocks: number[][] = []
  for (let i = 0, offset = 0; i < numBlocks; i++) {
    const dataLen = shortBlockLen - blockEccLen + (i < numShortBlocks ? 0 : 1)
    const chunk = data.slice(offset, offset + dataLen)
    offset += dataLen
    const ecc = reedSolomonComputeRemainder(chunk, divisor)
    // 短块在数据末尾插入占位 0，使所有块等长，交错时跳过该位置
    if (i < numShortBlocks) chunk.push(0)
    blocks.push(chunk.concat(ecc))
  }

  const result: number[] = []
  for (let i = 0; i < blocks[0].length; i++) {
    for (let j = 0; j < numBlocks; j++) {
      if (i !== shortBlockLen - blockEccLen || j >= numShortBlocks) result.push(blocks[j][i])
    }
  }
  return result
}

function getBit(value: number, index: number): boolean {
  return ((value >>> index) & 1) !== 0
}

/** 在矩阵上写入 15 位格式信息（纠错等级 + 掩码） */
function drawFormatBits(
  modules: boolean[][],
  isFunction: boolean[][],
  level: QrErrorLevel,
  mask: number,
): void {
  const size = modules.length
  const data = (FORMAT_LEVEL_BITS[level] << 3) | mask
  let rem = data
  for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537)
  const bits = ((data << 10) | rem) ^ 0x5412

  const set = (x: number, y: number, dark: boolean) => {
    modules[y][x] = dark
    isFunction[y][x] = true
  }

  // 第一份：左上角定位图案周围
  for (let i = 0; i <= 5; i++) set(8, i, getBit(bits, i))
  set(8, 7, getBit(bits, 6))
  set(8, 8, getBit(bits, 7))
  set(7, 8, getBit(bits, 8))
  for (let i = 9; i < 15; i++) set(14 - i, 8, getBit(bits, i))

  // 第二份：右上 / 左下
  for (let i = 0; i < 8; i++) set(size - 1 - i, 8, getBit(bits, i))
  for (let i = 8; i < 15; i++) set(8, size - 15 + i, getBit(bits, i))
  set(8, size - 8, true) // 固定的深色模块
}

/** 版本 7 及以上写入 18 位版本信息 */
function drawVersionBits(modules: boolean[][], isFunction: boolean[][], version: number): void {
  const size = modules.length
  let rem = version
  for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25)
  const bits = (version << 12) | rem

  for (let i = 0; i < 18; i++) {
    const dark = getBit(bits, i)
    const a = size - 11 + (i % 3)
    const b = Math.floor(i / 3)
    modules[b][a] = dark
    isFunction[b][a] = true
    modules[a][b] = dark
    isFunction[a][b] = true
  }
}

/** 掩码条件：返回 true 的模块需要取反 */
function maskBit(mask: number, x: number, y: number): boolean {
  switch (mask) {
    case 0:
      return (x + y) % 2 === 0
    case 1:
      return y % 2 === 0
    case 2:
      return x % 3 === 0
    case 3:
      return (x + y) % 3 === 0
    case 4:
      return (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0
    case 5:
      return ((x * y) % 2) + ((x * y) % 3) === 0
    case 6:
      return (((x * y) % 2) + ((x * y) % 3)) % 2 === 0
    case 7:
      return (((x + y) % 2) + ((x * y) % 3)) % 2 === 0
    default:
      return false
  }
}

/** 构造完整矩阵：功能图案 → 放置数据 → 应用掩码 → 写入格式信息 */
function buildMatrix(
  version: number,
  level: QrErrorLevel,
  codewords: number[],
  mask: number,
): boolean[][] {
  const size = version * 4 + 17
  const modules: boolean[][] = Array.from({ length: size }, () => new Array<boolean>(size).fill(false))
  const isFunction: boolean[][] = Array.from({ length: size }, () =>
    new Array<boolean>(size).fill(false),
  )
  const setFunction = (x: number, y: number, dark: boolean) => {
    modules[y][x] = dark
    isFunction[y][x] = true
  }

  // 定位图案之间的时序图案
  for (let i = 0; i < size; i++) {
    setFunction(6, i, i % 2 === 0)
    setFunction(i, 6, i % 2 === 0)
  }

  // 三个 7×7 定位图案（含 1 模块白边，共 9×9 范围）
  const drawFinder = (cx: number, cy: number) => {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const x = cx + dx
        const y = cy + dy
        if (x < 0 || x >= size || y < 0 || y >= size) continue
        const dist = Math.max(Math.abs(dx), Math.abs(dy))
        setFunction(x, y, dist !== 2 && dist !== 4)
      }
    }
  }
  drawFinder(3, 3)
  drawFinder(size - 4, 3)
  drawFinder(3, size - 4)

  // 对齐图案（跳过与定位图案重叠的三个角）
  const positions = ALIGNMENT_POSITIONS[version]
  const alignCount = positions.length
  for (let i = 0; i < alignCount; i++) {
    for (let j = 0; j < alignCount; j++) {
      const skipCorner =
        (i === 0 && j === 0) ||
        (i === 0 && j === alignCount - 1) ||
        (i === alignCount - 1 && j === 0)
      if (skipCorner) continue
      const cx = positions[i]
      const cy = positions[j]
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          setFunction(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1)
        }
      }
    }
  }

  // 先占位格式信息（占住功能模块位置），版本信息按需写入
  drawFormatBits(modules, isFunction, level, mask)
  if (version >= 7) drawVersionBits(modules, isFunction, version)

  // 数据码字按两列一组蛇形放置，跳过第 6 列
  let bitIndex = 0
  const totalBits = codewords.length * 8
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5
    const upward = ((right + 1) & 2) === 0
    for (let vert = 0; vert < size; vert++) {
      for (let j = 0; j < 2; j++) {
        const x = right - j
        const y = upward ? size - 1 - vert : vert
        if (isFunction[y][x]) continue
        let dark = false
        if (bitIndex < totalBits) {
          dark = ((codewords[bitIndex >>> 3] >>> (7 - (bitIndex & 7))) & 1) !== 0
          bitIndex++
        }
        if (maskBit(mask, x, y)) dark = !dark
        modules[y][x] = dark
      }
    }
  }

  return modules
}

function countOccurrences(text: string, pattern: string): number {
  let count = 0
  let index = text.indexOf(pattern)
  while (index !== -1) {
    count++
    index = text.indexOf(pattern, index + 1)
  }
  return count
}

/** 掩码惩罚分：连续同色、2×2 色块、1:1:3:1:1 图案、深浅比例偏差 */
function getPenalty(modules: boolean[][]): number {
  const size = modules.length
  let penalty = 0
  const finderPatternA = '10111010000'
  const finderPatternB = '00001011101'

  // 规则 1：行 / 列中连续 5 个及以上同色模块
  for (let y = 0; y < size; y++) {
    let run = 1
    for (let x = 1; x <= size; x++) {
      if (x < size && modules[y][x] === modules[y][x - 1]) {
        run++
        continue
      }
      if (run >= 5) penalty += 3 + (run - 5)
      run = 1
    }
  }
  for (let x = 0; x < size; x++) {
    let run = 1
    for (let y = 1; y <= size; y++) {
      if (y < size && modules[y][x] === modules[y - 1][x]) {
        run++
        continue
      }
      if (run >= 5) penalty += 3 + (run - 5)
      run = 1
    }
  }

  // 规则 2：2×2 同色块
  for (let y = 0; y < size - 1; y++) {
    for (let x = 0; x < size - 1; x++) {
      const color = modules[y][x]
      if (
        color === modules[y][x + 1] &&
        color === modules[y + 1][x] &&
        color === modules[y + 1][x + 1]
      ) {
        penalty += 3
      }
    }
  }

  // 规则 3：类定位图案（1:1:3:1:1 且一侧有 4 个浅色模块）
  for (let y = 0; y < size; y++) {
    let row = ''
    for (let x = 0; x < size; x++) row += modules[y][x] ? '1' : '0'
    penalty += 40 * (countOccurrences(row, finderPatternA) + countOccurrences(row, finderPatternB))
  }
  for (let x = 0; x < size; x++) {
    let column = ''
    for (let y = 0; y < size; y++) column += modules[y][x] ? '1' : '0'
    penalty +=
      40 * (countOccurrences(column, finderPatternA) + countOccurrences(column, finderPatternB))
  }

  // 规则 4：深色模块比例偏离 50%
  let dark = 0
  for (const row of modules) for (const cell of row) if (cell) dark++
  const total = size * size
  penalty += Math.floor(Math.abs((dark * 100) / total - 50) / 5) * 10

  return penalty
}

/**
 * 将文本编码为二维码模块矩阵。
 * @param text 任意 UTF-8 文本（网址、纯文本等）
 * @param level 纠错等级，默认 M（可恢复约 15% 损坏）
 * @throws 内容超出当前实现的最大容量（版本 10）时抛出
 */
export function encodeQr(text: string, level: QrErrorLevel = 'M'): QrCode {
  const bytes = utf8Bytes(text)

  let version = QR_MIN_VERSION
  while (version <= QR_MAX_VERSION && bytes.length > getQrByteCapacity(version, level)) version++
  if (version > QR_MAX_VERSION) {
    throw new Error(
      `内容过长：${bytes.length} 字节，超出纠错等级 ${level} 的最大容量 ${getQrMaxByteCapacity(level)} 字节`,
    )
  }

  const data = encodeDataCodewords(bytes, version, level)
  const allCodewords = addEccAndInterleave(data, version, level)

  let bestMask = 0
  let bestPenalty = Number.POSITIVE_INFINITY
  let bestModules: boolean[][] = []
  for (let mask = 0; mask < 8; mask++) {
    const modules = buildMatrix(version, level, allCodewords, mask)
    const penalty = getPenalty(modules)
    if (penalty < bestPenalty) {
      bestPenalty = penalty
      bestMask = mask
      bestModules = modules
    }
  }

  return {
    size: bestModules.length,
    version,
    level,
    mask: bestMask,
    dataCodewords: data.length,
    totalCodewords: Math.floor(getNumRawDataModules(version) / 8),
    modules: bestModules,
  }
}
