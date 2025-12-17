declare module 'qrcode.react' {
  import type { ComponentType } from 'react'

  export interface QRCodeCanvasProps {
    value: string
    size?: number
    includeMargin?: boolean
    level?: 'L' | 'M' | 'Q' | 'H'
    bgColor?: string
    fgColor?: string
  }

  export const QRCodeCanvas: ComponentType<QRCodeCanvasProps>
}
