import { loadSession } from './db.js'
import { useChatStore } from './store.js'
import { translate } from '../../i18n/index.js'

export const exportSessionMarkdown = async (id: string) => {
  const session = useChatStore.getState().sessionCache[id] ?? await loadSession(id)
  if (!session) {
    return
  }
  const title = session.title || 'chat'
  const lines = [`# ${title}`, '', `> ${translate('exportedAt')}: ${new Date().toLocaleString()}`, '']
  for (const message of session.messages) {
    lines.push(`## ${message.role === 'user' ? translate('roleUser') : translate('roleAssistant')}`, '')
    if (message.role === 'user') {
      lines.push(message.content)
      for (const file of message.files) {
        lines.push(`\n[${file.name}]`)
      }
    } else {
      for (const block of message.blocks) {
        if (block.type === 'text') {
          lines.push(block.text)
        } else if (block.type === 'thinking') {
          lines.push(block.thinking)
        }
      }
    }
    lines.push('', '')
  }
  const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = `${safeName(title)}.md`
  anchor.click()
  URL.revokeObjectURL(url)
}

const safeName = (value: string) => value.replace(/[\\/:*?"<>|]/g, '_').trim() || 'chat'
