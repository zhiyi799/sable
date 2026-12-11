import { useEffect, useMemo, useRef, useState } from 'react'
import { useTranslate } from '../../i18n/index.js'
import { useSettings, setLocale, setThemePreference } from '../../services/settings.js'
import { useChatStore, newChat, selectSession } from '../../services/chat/store.js'
import { openSettings } from '../settings/settingsDialogState.js'
import { Modal } from './Modal.js'
import styles from './CommandPalette.module.css'

export const CommandPalette = ({ open, onClose }: { open: boolean; onClose: () => void }) => {
  const t = useTranslate()
  const sessions = useChatStore((state) => state.sessions)
  const locale = useSettings((state) => state.locale)
  const input = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const commands = useMemo(() => [
    ...sessions.map((session) => ({ key: `session:${session.id}`, label: session.title || t('untitledChat'), detail: t('commandOpenSession'), keywords: 'open session chat 对话 会话', run: () => selectSession(session.id) })),
    { key: 'new', label: t('newChat'), detail: t('commandAction'), keywords: 'new create 新建', run: newChat },
    { key: 'settings', label: t('settings'), detail: t('commandAction'), keywords: 'settings 设置', run: () => openSettings('general') },
    { key: 'theme', label: t('commandToggleTheme'), detail: t('commandAction'), keywords: 'theme dark light 主题 深色 浅色', run: () => setThemePreference(document.body.classList.contains('dark') ? 'light' : 'dark') },
    { key: 'locale', label: t('commandToggleLanguage'), detail: t('commandAction'), keywords: 'language locale 中文 English 语言', run: () => setLocale(locale === 'zh-CN' ? 'en-US' : 'zh-CN') },
  ], [sessions, t, locale])
  const filtered = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase()
    if (!needle) {
      return commands
    }
    return commands.map((command) => ({ command, score: fuzzyScore(needle, `${command.label} ${command.detail} ${command.keywords}`.toLocaleLowerCase()) }))
      .filter((item) => item.score >= 0).sort((a, b) => b.score - a.score).map((item) => item.command)
  }, [commands, query])
  useEffect(() => {
    if (open) {
      setQuery('')
      setActive(0)
      requestAnimationFrame(() => input.current?.focus())
    }
  }, [open])
  if (!open) {
    return null
  }
  return <Modal title={t('commandPaletteTitle')} onClose={onClose} className={styles.modal} mainClassName={styles.main}>
    <input ref={input} className={styles.input} value={query} placeholder={t('commandPalettePlaceholder')} onChange={(event) => { setQuery(event.target.value); setActive(0) }} onKeyDown={(event) => {
      if (event.key === 'ArrowDown') { event.preventDefault(); setActive((value) => Math.min(value + 1, filtered.length - 1)) }
      else if (event.key === 'ArrowUp') { event.preventDefault(); setActive((value) => Math.max(value - 1, 0)) }
      else if (event.key === 'Enter' && filtered[active]) { event.preventDefault(); filtered[active].run(); onClose() }
    }} />
    <div className={styles.results} role="listbox">{filtered.map((command, index) => <button key={command.key} type="button" className={`${styles.option} ${index === active ? styles.selected : ''}`} onMouseEnter={() => setActive(index)} onClick={() => { command.run(); onClose() }}><span>{command.label}</span><small>{command.detail}</small></button>)}{filtered.length === 0 ? <div className={styles.empty}>{t('commandNoResults')}</div> : null}</div>
  </Modal>
}

const fuzzyScore = (query: string, target: string) => {
  let cursor = 0
  let score = 0
  for (const char of query) {
    const found = target.indexOf(char, cursor)
    if (found < 0) {
      return -1
    }
    score += found === cursor ? 3 : 1
    cursor = found + 1
  }
  return score - target.length * 0.01
}
