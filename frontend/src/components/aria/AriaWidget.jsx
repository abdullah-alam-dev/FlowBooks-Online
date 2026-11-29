import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ChevronLeft, History, Maximize2, SquarePen, Sparkles, X } from 'lucide-react';
import useAriaChat from './useAriaChat';
import AriaChatPanel from './AriaChatPanel';
import ConversationList from './ConversationList';
import { isUrduScript } from './ariaUtils';

/** Floating Aria launcher + chat window, shown on every admin screen. */
export default function AriaWidget() {
  const location = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const chat = useAriaChat({ page: location.pathname });

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const openFullPage = () => {
    setOpen(false);
    navigate(chat.conversationId ? `/admin/aria?c=${chat.conversationId}` : '/admin/aria');
  };

  const headerButton = 'rounded-md p-1.5 text-white/80 transition-colors hover:bg-white/15 hover:text-white';

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-white shadow-2xl sm:inset-auto sm:bottom-24 sm:right-6 sm:h-[min(640px,calc(100vh-8rem))] sm:w-[400px] sm:rounded-2xl sm:border sm:border-slate-200"
          role="dialog"
          aria-label="Aria AI assistant"
        >
          <div className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 px-3 py-2.5 text-white">
            {showHistory ? (
              <button type="button" onClick={() => setShowHistory(false)} className={headerButton} title="Back to chat">
                <ChevronLeft className="h-4 w-4" />
              </button>
            ) : (
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20"><Sparkles className="h-4 w-4" /></div>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold leading-tight">{showHistory ? 'Chat history' : 'Aria'}</p>
              {!showHistory && (
                <p className={`truncate text-[11px] leading-tight text-white/75 ${isUrduScript(chat.title) ? 'aria-urdu' : ''}`} dir="auto">
                  {chat.conversationId ? chat.title : 'AI assistant · FlowBooks Online'}
                </p>
              )}
            </div>
            {!showHistory && (
              <button type="button" onClick={() => { chat.refreshConversations(); setShowHistory(true); }} className={headerButton} title="Chat history">
                <History className="h-4 w-4" />
              </button>
            )}
            <button type="button" onClick={() => { chat.newChat(); setShowHistory(false); }} className={headerButton} title="New chat">
              <SquarePen className="h-4 w-4" />
            </button>
            <button type="button" onClick={openFullPage} className={`${headerButton} hidden sm:block`} title="Open full screen">
              <Maximize2 className="h-4 w-4" />
            </button>
            <button type="button" onClick={() => setOpen(false)} className={headerButton} title="Close (Esc)">
              <X className="h-4 w-4" />
            </button>
          </div>

          {showHistory ? (
            <div className="flex min-h-0 flex-1 flex-col p-3">
              <ConversationList
                conversations={chat.conversations}
                activeId={chat.conversationId}
                loading={chat.conversationsLoading}
                disabled={chat.isStreaming}
                onOpen={(id) => { chat.openConversation(id); setShowHistory(false); }}
                onRename={chat.renameConversation}
                onDelete={chat.deleteConversation}
              />
            </div>
          ) : (
            <AriaChatPanel chat={chat} compact autoFocus={open} />
          )}
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg ring-4 ring-white transition-transform hover:scale-105 sm:bottom-6 sm:right-6 ${open ? 'hidden sm:flex' : ''}`}
        title={open ? 'Close Aria' : 'Ask Aria (AI assistant)'}
        aria-label={open ? 'Close Aria' : 'Open Aria AI assistant'}
      >
        {open ? <X className="h-6 w-6" /> : <Sparkles className="h-6 w-6" />}
        {!open && chat.isStreaming && <span className="absolute right-1 top-1 h-3 w-3 animate-ping rounded-full bg-emerald-400" />}
      </button>
    </>
  );
}
