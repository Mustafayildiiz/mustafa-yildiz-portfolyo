import type { Metadata } from 'next'
import Moderation from './Moderation'

export const metadata: Metadata = {
  title: 'Yorum yönetimi · Mustafa Yıldız',
  robots: { index: false, follow: false },
}

export default function ModerationPage() {
  return <Moderation />
}
