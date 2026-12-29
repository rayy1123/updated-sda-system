/**
 * Created by Rayvanes Arrasyid
 * 28/12/2026 - rayvanesarrasyid@gmail.com
 * Copyright (c) 2026.
 * All Rights Reserved
 */

import { useEffect, useMemo, useRef, useState, type SyntheticEvent } from 'react';
import {
  ArrowUpRight,
  Bell,
  Hash,
  MessageSquare,
  Plus,
  Send,
} from 'lucide-react';
import {
  canAccessTerminal,
  isManagerRole,
  ROLE_LOGO_PATHS,
} from '../../shared/config/constants';
import { useI18n, type TranslationKey } from '../../shared/i18n/languages';
import { ApiError } from '../../shared/services/mockApi';
import { useAppStore } from '../../shared/store/useAppStore';
import type { ChatProgressCategory } from '../../shared/types';
import { CreateGroupModal } from './CreateGroupModal';

const CHAT_CATEGORY_KEYS: Record<ChatProgressCategory, TranslationKey> = {
  task: 'cat.task',
  cicd: 'cat.cicd',
  qa: 'cat.qa',
  infra: 'cat.infra',
  github: 'cat.github',
};

const CHAT_GRP_DESC_KEYS: Record<string, TranslationKey> = {
  'grp-general': 'chat.grpDesc.general',
  'grp-dev': 'chat.grpDesc.dev',
  'grp-qa': 'chat.grpDesc.qa',
  'grp-cicd': 'chat.grpDesc.cicd',
};

const CHAT_SEED_MSG_KEYS: Record<string, TranslationKey> = {
  'msg-1': 'chat.seedMsg.msg-1',
  'msg-2': 'chat.seedMsg.msg-2',
};

const MESSAGE_TAGS = ['', 'Progress Update', 'Ready for QA', 'Blocker', 'Release'];

export function ChatView() {
  const { t, tRole, locale } = useI18n();
  const user = useAppStore((s) => s.user);
  const chatGroups = useAppStore((s) => s.chatGroups);
  const chatMessages = useAppStore((s) => s.chatMessages);
  const activeChatGroupId = useAppStore((s) => s.activeChatGroupId);
  const tasks = useAppStore((s) => s.tasks);

  const selectChatGroup = useAppStore((s) => s.selectChatGroup);
  const sendChatMessage = useAppStore((s) => s.sendChatMessage);
  const setActiveView = useAppStore((s) => s.setActiveView);
  const showToast = useAppStore((s) => s.showToast);

  const [onlyNotifications, setOnlyNotifications] = useState(false);
  const [draftText, setDraftText] = useState('');
  const [draftTag, setDraftTag] = useState('');
  const [draftRef, setDraftRef] = useState('');
  const [sending, setSending] = useState(false);
  const [createGroupOpen, setCreateGroupOpen] = useState(false);

  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  const isMgr = isManagerRole(user?.role);
  const isViewer = !canAccessTerminal(user?.role);

  const activeGroup = useMemo(
    () => chatGroups.find((g) => g.id === activeChatGroupId) ?? chatGroups[0] ?? null,
    [chatGroups, activeChatGroupId]
  );

  const visibleMessages = useMemo(() => {
    if (!onlyNotifications) return chatMessages;
    return chatMessages.filter((m) => m.kind === 'system_progress');
  }, [chatMessages, onlyNotifications]);

  useEffect(() => {
    if (activeGroup && activeGroup.unreadCount > 0) {
      void selectChatGroup(activeGroup.id);
    }
  }, [activeGroup, selectChatGroup]);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [visibleMessages.length, activeGroup?.id]);

  async function handleSend(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!activeGroup || !draftText.trim() || sending) return;
    setSending(true);
    try {
      await sendChatMessage({
        groupId: activeGroup.id,
        content: draftText,
        tag: draftTag || undefined,
        refLabel: draftRef || undefined,
      });
      setDraftText('');
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Gagal mengirim pesan.');
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="page-scroll chat-page-scroll">
      <div className="page-container chat-container">
        <header className="page-header">
          <div>
            <h1 className="page-title">{t('chat.title')}</h1>
            <p className="page-subtitle">{t('chat.subtitle')}</p>
          </div>
          <div className="page-header-actions">
            <button
              type="button"
              className={`filter-pill ${onlyNotifications ? 'is-active' : ''}`}
              onClick={() => setOnlyNotifications((prev) => !prev)}
            >
              <Bell size={12} aria-hidden="true" />
              <span>{onlyNotifications ? t('common.all') : t('chat.filterBotBtn')}</span>
            </button>

            {isMgr && (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setCreateGroupOpen(true)}
              >
                <Plus size={14} />
                <span>{t('chat.newGroup')}</span>
              </button>
            )}
          </div>
        </header>

        <div className="chat-shell">
          {/* Left Group Channels List */}
          <aside className="chat-groups-rail" aria-label="Daftar grup chat company">
            <div className="chat-rail-head">
              <span>{t('chat.groupsHeading', { count: chatGroups.length })}</span>
            </div>

            <div className="chat-group-list" role="list">
              {chatGroups.map((group) => {
                const isActive = group.id === activeGroup?.id;
                return (
                  <button
                    key={group.id}
                    type="button"
                    role="listitem"
                    className={`chat-group-item ${isActive ? 'is-active' : ''}`}
                    onClick={() => void selectChatGroup(group.id)}
                  >
                    <div className="chat-group-top">
                      <span className="chat-group-name">
                        <Hash size={13} aria-hidden="true" />
                        <span>{group.slug}</span>
                      </span>
                      {group.unreadCount > 0 && (
                        <span className="chat-unread-pill">{group.unreadCount}</span>
                      )}
                    </div>
                    <span className="chat-group-desc">
                      {CHAT_GRP_DESC_KEYS[group.id]
                        ? t(CHAT_GRP_DESC_KEYS[group.id])
                        : group.description}
                    </span>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Right Message Stream + Composer */}
          <section className="chat-main-pane" aria-label="Ruang diskusi grup">
            {activeGroup ? (
              <>
                <header className="chat-pane-header">
                  <div>
                    <div className="chat-pane-title-row">
                      <h2>{activeGroup.name}</h2>
                      <span className="count-pill">
                        {t('chat.messagesCount', { count: visibleMessages.length })}
                      </span>
                    </div>
                    <p>
                      {CHAT_GRP_DESC_KEYS[activeGroup.id]
                        ? t(CHAT_GRP_DESC_KEYS[activeGroup.id])
                        : activeGroup.description}
                    </p>
                  </div>

                  <div className="chat-auto-tags" title="Event progress otomatis ke grup ini">
                    {activeGroup.autoNotifyCategories.map((cat) => (
                      <span key={cat} className="mini-tag">
                        <Bell size={10} aria-hidden="true" /> {t(CHAT_CATEGORY_KEYS[cat])}
                      </span>
                    ))}
                  </div>
                </header>

                <div className="chat-messages-scroll">
                  {visibleMessages.length === 0 ? (
                    <div className="empty-panel">
                      <MessageSquare size={28} aria-hidden="true" />
                      <h3>{t('chat.emptyTitle')}</h3>
                    </div>
                  ) : (
                    visibleMessages.map((msg) => {
                      const timeStr = new Date(msg.createdAt).toLocaleTimeString(locale, {
                        hour: '2-digit',
                        minute: '2-digit',
                      });

                      if (msg.kind === 'system_progress') {
                        return (
                          <article
                            key={msg.id}
                            className={`chat-event-card cat-${msg.category ?? 'task'}`}
                          >
                            <div className="chat-event-head">
                              <div className="chat-event-badges">
                                <span className="chat-bot-pill">
                                  <Bell size={10} aria-hidden="true" />
                                  <span>
                                    {msg.category
                                      ? t(CHAT_CATEGORY_KEYS[msg.category])
                                      : 'Progress Update'}
                                  </span>
                                </span>
                                <img
                                  src={ROLE_LOGO_PATHS[msg.senderRole]}
                                  alt=""
                                  className="role-logo-xs"
                                  aria-hidden="true"
                                />
                                <span className={`role-badge role-${msg.senderRole}`}>
                                  {tRole(msg.senderRole)}
                                </span>
                                <code className="chat-actor-code">{msg.senderUsername}</code>
                              </div>
                              <span className="chat-time">{timeStr}</span>
                            </div>

                            <p className="chat-event-body">
                              {CHAT_SEED_MSG_KEYS[msg.id]
                                ? t(CHAT_SEED_MSG_KEYS[msg.id])
                                : msg.content}
                            </p>

                            {(msg.refLabel || msg.refView) && (
                              <div className="chat-event-foot">
                                {msg.refLabel && (
                                  <span className="task-code">
                                    {msg.refLabel === 'Setup PC & tmux'
                                      ? t('nav.nodes')
                                      : msg.refLabel === 'Task Board'
                                        ? t('nav.taskBoard')
                                        : msg.refLabel}
                                  </span>
                                )}
                                {msg.refView && (
                                  <button
                                    type="button"
                                    className="link-btn"
                                    onClick={() => setActiveView(msg.refView!)}
                                  >
                                    <span>{t('chat.openModule')}</span>
                                    <ArrowUpRight size={12} />
                                  </button>
                                )}
                              </div>
                            )}
                          </article>
                        );
                      }

                      const isSelf = msg.senderUsername === user?.username;
                      return (
                        <article
                          key={msg.id}
                          className={`chat-msg-row ${isSelf ? 'is-self' : ''}`}
                        >
                          <div className="chat-msg-head">
                            <img
                              src={ROLE_LOGO_PATHS[msg.senderRole]}
                              alt=""
                              className="role-logo-xs"
                              aria-hidden="true"
                            />
                            <span className="chat-msg-author">{msg.senderDisplayName}</span>
                            <span className={`role-badge role-${msg.senderRole}`}>
                              {tRole(msg.senderRole)}
                            </span>
                            {msg.tag && <span className="mini-tag">{msg.tag}</span>}
                            {msg.refLabel && (
                              <span className="task-code">
                                {msg.refLabel === 'Task Board' ? t('nav.taskBoard') : msg.refLabel}
                              </span>
                            )}
                            <span className="chat-time">{timeStr}</span>
                          </div>
                          <p className="chat-msg-content">
                            {CHAT_SEED_MSG_KEYS[msg.id]
                              ? t(CHAT_SEED_MSG_KEYS[msg.id])
                              : msg.content}
                          </p>
                        </article>
                      );
                    })
                  )}
                  <div ref={scrollEndRef} />
                </div>

                <form className="chat-composer" onSubmit={handleSend}>
                  {isViewer ? (
                    <div className="chat-readonly-note">{t('chat.viewerNote')}</div>
                  ) : (
                    <>
                      <div className="chat-composer-meta">
                        <select
                          className="compact-select"
                          value={draftTag}
                          onChange={(e) => setDraftTag(e.target.value)}
                          aria-label="Tag pesan progress"
                        >
                          {MESSAGE_TAGS.map((tag) => (
                            <option key={tag || 'none'} value={tag}>
                              {tag || t('chat.normalTag')}
                            </option>
                          ))}
                        </select>

                        <select
                          className="compact-select"
                          value={draftRef}
                          onChange={(e) => setDraftRef(e.target.value)}
                          aria-label="Referensi task"
                        >
                          <option value="">{t('chat.refTaskOpt')}</option>
                          {tasks.map((t) => (
                            <option key={t.id} value={t.code}>
                              {t.code} · {t.title}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="chat-composer-row">
                        <input
                          type="text"
                          className="text-input"
                          placeholder={t('chat.sendPlaceholder', { group: activeGroup.name })}
                          value={draftText}
                          onChange={(e) => setDraftText(e.target.value)}
                          disabled={sending}
                        />
                        <button
                          type="submit"
                          className="btn btn-primary"
                          disabled={sending || !draftText.trim()}
                        >
                          <Send size={14} />
                          <span>{t('chat.sendBtn')}</span>
                        </button>
                      </div>
                    </>
                  )}
                </form>
              </>
            ) : (
              <div className="empty-panel">{t('chat.pickGroupEmpty')}</div>
            )}
          </section>
        </div>
      </div>

      <CreateGroupModal open={createGroupOpen} onClose={() => setCreateGroupOpen(false)} />
    </div>
  );
}
