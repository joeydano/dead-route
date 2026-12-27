import { INK, Pixels } from './pixels.ts'

export const FRAME_W = 24
export const FRAME_H = 32
export const FACING = ['front', 'side', 'back'] as const
export type Facing = typeof FACING[number]

const colors = {
  '#': '#040915', o: '#bf5125', a: '#ff8a28', y: '#ffd267', w: '#fff4b2',
  g: '#48627b', b: '#24364e', n: '#0e1d31', t: '#0f727f', c: '#40dade', l: '#b9fffa',
}
const helmet = [
  '......#######.....',
  '....##yyyyyaa##...',
  '...#yywaaayaaao#..',
  '..#yyaaoayaaoaao#.',
  '..#yaaaoayaaoaao#.',
  '.#yaaaooayayooaao#',
  '.#oaaoo####oooaao#',
  '.#aaay#wlcc#yaaao#',
  '#yyyyyy####aaaaao#',
  '#oaaaaaaaaaaaaaao#',
  '.################.',
]
const masks: Record<Facing, string[]> = {
  front: [
    '.#og#nnggggnn#go#.',
    '.#oo#tllcccct#oo#.',
    '.#oo#tccctttt#oo#.',
    '..###nnnnnnnn###..',
    '...##bn####nb##...',
    '.....##gggg##.....',
  ],
  side: [
    '.#g#oono#nnnggng#.',
    '.#o#ggno#ttllcct#.',
    '.#o#bbno#ttccctt#.',
    '..#####nnnnttnn#..',
    '....#bbg###nn##...',
    '.....###ggg##.....',
  ],
  back: [
    '.#og#bbbbbbbb#go#.',
    '.#oo#nnnnnnnn#oo#.',
    '.#oo#nbggggbn#oo#.',
    '..###nnbbbnnn###..',
    '....##nnnnnn##....',
    '......######......',
  ],
}

function drawFrame(p: Pixels, facing: Facing, stride: number) {
  const side = facing === 'side'
  const lifted = stride === 0 ? 0 : 1
  for (const sign of [-1, 1]) {
    const x = (sign < 0 ? 6 : 12) + (side ? sign * stride * 2 : 0)
    const y = 24 - (sign * stride > 0 ? 2 : 0)
    p.rect(x, y, 6, 7, INK)
    p.rect(x + 1, y + 1, 4, 3, colors.b)
    p.rect(x + 1, y + 4, 4, 1, colors.g)
    p.rect(x, y + 6, 6 + Number(side), 1, colors['#'])
  }
  p.ctx.save()
  p.ctx.translate(0, -lifted)
  p.pixels(5, 16, [
    '.############.',
    '#oogoaaaaogoo#',
    '#aygoa##aogya#',
    '#aygoa##aogya#',
    '#aaooo##oooaa#',
    '##ayyyyyyyya##',
    '.#aaao##oaaa#.',
    '.############.',
    '.#gb##gg##bg#.',
    '.############.',
  ], colors)
  if (facing === 'back') {
    p.panel(7, 18, 10, 9, colors.b, colors.g)
    p.rect(9, 21, 6, 1, colors.c)
  }
  for (const sign of [-1, 1]) {
    const x = (sign < 0 ? 2 : 17) - (side ? sign * 3 : 0)
    const y = 18 + stride * sign
    p.rect(x, y, 5, 8, colors['#'])
    p.rect(x + 1, y, 3, 3, colors.o)
    p.rect(x + 1, y, 3, 1, colors.a)
    p.rect(x + 1, y + 3, 3, 1, colors.y)
    p.rect(x + 1, y + 5, 3, 2, colors.b)
  }
  p.pixels(3, 1, helmet, colors)
  p.pixels(3, 12, masks[facing], colors)
  if (facing !== 'front') {
    p.rect(9, 7, 7, 3, colors.a)
    p.rect(10, 6, 1, 3, colors.o)
    p.rect(11, 6, 1, 3, colors.y)
    if (side) {
      p.rect(17, 7, 4, 3, INK)
      p.rect(18, 8, 3, 2, colors.l)
    }
  }
  p.ctx.restore()
}

export function technicianSheet() {
  const sheet = new Pixels(FRAME_W * 3, FRAME_H * FACING.length)
  for (const [row, direction] of FACING.entries()) {
    for (const [col, stride] of [0, -1, 1].entries()) {
      sheet.ctx.save()
      sheet.ctx.translate(col * FRAME_W, row * FRAME_H)
      drawFrame(sheet, direction, stride)
      sheet.ctx.restore()
    }
  }
  return sheet.canvas
}
